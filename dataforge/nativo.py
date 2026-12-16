"""O degrau nativo — uma ação numérica pura vira C, compilado uma vez.

Por que existe
--------------
O acelerador (`acelerador.py`) leva uma ação pura ao bytecode do
CPython: é a velocidade do Python, e nada além. Passar dela exige sair
do Python. Este módulo pega a mesma ação, **especializada nos tipos que
os argumentos têm de verdade** (todos inteiros, ou reais), e a escreve
em C — `int64_t` e `double`, sem objeto, sem contagem de referência.

A exatidão — por que o resultado é o mesmo do Python
-----------------------------------------------------
O C não é o Python, e a diferença mora em quatro lugares. Cada um é
tratado, e na dúvida o código nativo DESISTE e o caminho Python refaz:

* **Inteiro sem limite.** Um `Integer` da linguagem não estoura; um
  `int64_t` estoura. Toda soma, subtração, multiplicação e potência é
  feita com `__builtin_*_overflow`: estourou, desiste — e o Python faz a
  conta com o inteiro grande, exata.
* **Resto e divisão inteira.** `-7 % 3` é 2 no Python e -1 no C; `~/`
  arredonda para baixo, o C para zero. Os dois são corrigidos aqui.
* **Divisão por zero, raiz de negativo, potência negativa de inteiro.**
  O Python levanta (ou muda de tipo); o nativo desiste, e o interpretador
  desenha o erro com a linha certa.
* **Comparar inteiro com real.** O Python compara exato; converter um
  inteiro acima de 2^53 para `double` perde precisão. Comparação mista
  fica de fora já na análise.

A ação só entra se TODO o corpo couber no subconjunto: números,
booleanos, `given`, `cycle from/to`, `persist`, `halt`, `skip`, `yield`,
e chamadas a outras ações que também couberem. Qualquer outra coisa — um
texto, uma lista, um `out` — e ela fica no degrau Python.

Compilar custa ~100 ms, por isso: o resultado vai para
`~/.dataforge/cache/nativo/` (a mesma pasta confiável do cache de
árvores, e cada biblioteca assinada com a mesma chave), e a compilação
roda numa thread à parte enquanto o programa segue no degrau Python. Uma
recursão longa troca de degrau no meio: a próxima chamada já é nativa.

`DF_NATIVO=0` desliga só este degrau.
"""

from __future__ import annotations

import ctypes
import hashlib
import os
import shutil
import subprocess
import sys
import threading

from . import ast_nodes as ast

LIGADO = os.environ.get("DF_NATIVO", "1") not in ("0", "no", "false", "")

_I, _F, _B = "i", "f", "b"
_CTIPO = {_I: "int64_t", _F: "double", _B: "int"}
_MAX_EXATO = 2 ** 53
_INT64 = (-(2 ** 63), 2 ** 63 - 1)


class NaoCabe(Exception):
    """A ação usa algo fora do subconjunto numérico."""


# ═══════════════════════════════════════════════════════════════
#  Do corpo para C
# ═══════════════════════════════════════════════════════════════

class _Funcao:
    """Uma ação, numa assinatura de tipos, a caminho do C."""

    def __init__(self, unidade, acao, tipos_args):
        self.unidade = unidade
        self.acao = acao
        self.escopo = acao.closure if acao is not None else unidade.escopo
        self.nivel_da_volta = None
        self.tipos_args = tuple(tipos_args)
        self.nome_c = unidade.nome_c(acao, self.tipos_args)
        self.retorno = None           # inferido
        self.locais = {}              # nome da linguagem -> (nome C, tipo)
        self.declarar = {}            # nome C -> tipo
        self.linhas = []
        self.n = 0
        self.laco = 0
        self.cai_no_fim = True

    def novo(self, tipo):
        self.n += 1
        nome = f"t{self.n}"
        self.declarar[nome] = tipo
        return nome

    def emitir(self, nivel, texto):
        self.linhas.append("    " * nivel + texto)

    # ── expressões: devolvem (texto C, tipo), emitindo o que precisam ──
    def expr(self, no, nivel):
        f = getattr(self, "e_" + no.__class__.__name__, None)
        if f is None:
            raise NaoCabe(no.__class__.__name__)
        return f(no, nivel)

    def e_IntegerLiteral(self, no, nivel):
        v = no.value
        if v.__class__ is not int or not (_INT64[0] < v <= _INT64[1]):
            raise NaoCabe("inteiro grande")
        return f"INT64_C({v})", _I

    def e_FloatLiteral(self, no, nivel):
        v = no.value
        if v.__class__ is not float or v != v or v in (float("inf"), float("-inf")):
            raise NaoCabe("real especial")
        return repr(v), _F

    def e_BooleanLiteral(self, no, nivel):
        return ("1" if no.value else "0"), _B

    def e_Identifier(self, no, nivel):
        achado = self.locais.get(no.name)
        if achado is None:
            raise NaoCabe(f"nome de fora: {no.name}")
        return achado

    def e_UnaryOp(self, no, nivel):
        x, t = self.expr(no.operand, nivel)
        if no.op != "-" or t == _B:
            raise NaoCabe("unário")
        r = self.novo(t)
        if t == _I:
            self.emitir(nivel, f"if ({x} == INT64_MIN) FALHA;")
        self.emitir(nivel, f"{r} = -{x};")
        return r, t

    def e_BinaryOp(self, no, nivel):
        a, ta = self.expr(no.left, nivel)
        b, tb = self.expr(no.right, nivel)
        if _B in (ta, tb):
            raise NaoCabe("conta com booleano")
        op = no.op
        if ta == _I and tb == _I:
            r = self.novo(_I)
            if op in ("+", "-", "*"):
                fn = {"+": "add", "-": "sub", "*": "mul"}[op]
                self.emitir(nivel, f"if (__builtin_{fn}_overflow({a}, {b}, &{r})) FALHA;")
                return r, _I
            if op == "%":
                self.emitir(nivel, f"if ({b} == 0) FALHA;")
                self.emitir(nivel, f"{r} = ({b} == -1) ? 0 : {a} % {b};")
                self.emitir(nivel, f"if ({r} != 0 && (({r} < 0) != ({b} < 0))) {r} += {b};")
                return r, _I
            if op == "//":
                self.emitir(nivel, f"if ({b} == 0 || ({a} == INT64_MIN && {b} == -1)) FALHA;")
                self.emitir(nivel, f"{r} = {a} / {b};")
                self.emitir(nivel, f"if (({a} % {b} != 0) && (({a} < 0) != ({b} < 0))) {r} -= 1;")
                return r, _I
            if op == "**":
                self.emitir(nivel, f"if ({b} < 0) FALHA;")
                self.emitir(nivel, f"if (df_pot({a}, {b}, &{r})) FALHA;")
                return r, _I
            if op == "/":
                f = self.novo(_F)
                self.emitir(nivel, f"if ({b} == 0 || {a} > MAXEXATO || {a} < -MAXEXATO "
                                   f"|| {b} > MAXEXATO || {b} < -MAXEXATO) FALHA;")
                self.emitir(nivel, f"{f} = (double){a} / (double){b};")
                return f, _F
            raise NaoCabe(op)
        # algum real: a conta é em double, como no Python
        fa = a if ta == _F else f"(double){a}"
        fb = b if tb == _F else f"(double){b}"
        r = self.novo(_F)
        if op in ("+", "-", "*"):
            self.emitir(nivel, f"{r} = {fa} {op} {fb};")
        elif op == "/":
            self.emitir(nivel, f"if ({fb} == 0.0) FALHA;")
            self.emitir(nivel, f"{r} = {fa} / {fb};")
        elif op == "%":
            self.emitir(nivel, f"if ({fb} == 0.0) FALHA;")
            self.emitir(nivel, f"{r} = df_mod_real({fa}, {fb});")
        elif op == "**":
            self.emitir(nivel, f"if (df_pot_real({fa}, {fb}, &{r})) FALHA;")
        else:
            raise NaoCabe(op)
        return r, _F

    def e_ComparisonOp(self, no, nivel):
        a, ta = self.expr(no.left, nivel)
        b, tb = self.expr(no.right, nivel)
        if ta != tb:
            raise NaoCabe("comparação mista")
        op = {"is": "==", "isnt": "!=", "bigger": ">", "smaller": "<",
              "bigger_eq": ">=", "smaller_eq": "<="}.get(no.op)
        if op is None or (ta == _B and op not in ("==", "!=")):
            raise NaoCabe("comparação")
        r = self.novo(_B)
        self.emitir(nivel, f"{r} = ({a} {op} {b});")
        return r, _B

    def e_NotOp(self, no, nivel):
        c = self.condicao(no.operand, nivel)
        r = self.novo(_B)
        self.emitir(nivel, f"{r} = !({c});")
        return r, _B

    def e_LogicalOp(self, no, nivel):
        if no.op not in ("and", "or"):
            raise NaoCabe("lógico")
        a, ta = self.expr(no.left, nivel)
        if ta != _B:
            raise NaoCabe("and/or devolve o VALOR, e ele não é booleano")
        r = self.novo(_B)
        self.emitir(nivel, f"{r} = {a};")
        self.emitir(nivel, f"if ({'' if no.op == 'and' else '!'}{r}) {{")
        b, tb = self.expr(no.right, nivel + 1)
        if tb != _B:
            raise NaoCabe("and/or devolve o VALOR, e ele não é booleano")
        self.emitir(nivel + 1, f"{r} = {b};")
        self.emitir(nivel, "}")
        return r, _B

    def e_TernaryExpression(self, no, nivel):
        c = self.condicao(no.condition, nivel)
        marca = len(self.linhas)
        self.emitir(nivel, f"if ({c}) {{")
        a, ta = self.expr(no.then_value, nivel + 1)
        r = self.novo(ta)
        self.emitir(nivel + 1, f"{r} = {a};")
        self.emitir(nivel, "} else {")
        b, tb = self.expr(no.else_value, nivel + 1)
        if tb != ta:
            raise NaoCabe("ternário com dois tipos")
        self.emitir(nivel + 1, f"{r} = {b};")
        self.emitir(nivel, "}")
        del marca
        return r, ta

    def e_FunctionCall(self, no, nivel):
        if no.kwargs or not isinstance(no.callee, ast.Identifier):
            raise NaoCabe("chamada")
        nome = no.callee.name
        if nome in self.locais:
            raise NaoCabe("chamada de variável")
        args = [self.expr(a, nivel) for a in no.args]
        embutida = self.unidade.embutida(nome, self.escopo)
        if embutida is not None:
            return self.chamar_embutida(embutida, args, nivel)
        acao = self.unidade.acao_de_fora(nome, self.escopo)
        tipos = tuple(t for _x, t in args)
        alvo = self.unidade.funcao(acao, tipos)
        if alvo.retorno is None:
            raise _RetornoAindaDesconhecido()
        r = self.novo(alvo.retorno)
        lista = ", ".join([x for x, _t in args] + ["d + 1"])
        self.emitir(nivel, f"{r} = {alvo.nome_c}({lista});")
        self.emitir(nivel, "if (df_erro) FALHA;")
        return r, alvo.retorno

    def chamar_embutida(self, nome, args, nivel):
        if nome == "abs" and len(args) == 1:
            x, t = args[0]
            r = self.novo(t)
            if t == _I:
                self.emitir(nivel, f"if ({x} == INT64_MIN) FALHA;")
                self.emitir(nivel, f"{r} = {x} < 0 ? -{x} : {x};")
            elif t == _F:
                self.emitir(nivel, f"{r} = fabs({x});")
            else:
                raise NaoCabe("abs")
            return r, t
        if nome in ("min", "max") and len(args) == 2:
            (a, ta), (b, tb) = args
            if ta != tb or ta == _B:
                raise NaoCabe(nome)
            r = self.novo(ta)
            sinal = "<" if nome == "min" else ">"
            # o Python devolve o primeiro, a menos que o segundo vença
            self.emitir(nivel, f"{r} = ({b} {sinal} {a}) ? {b} : {a};")
            return r, ta
        if nome == "sqrt" and len(args) == 1:
            x, t = args[0]
            if t == _B:
                raise NaoCabe("sqrt")
            fx = x if t == _F else f"(double){x}"
            r = self.novo(_F)
            self.emitir(nivel, f"if ({fx} < 0.0) FALHA;")
            self.emitir(nivel, f"{r} = sqrt({fx});")
            return r, _F
        raise NaoCabe(f"embutida {nome}")

    def condicao(self, no, nivel):
        x, t = self.expr(no, nivel)
        if t == _B:
            return x
        return f"({x} != 0)"

    # ── instruções ─────────────────────────────────────────────
    def bloco(self, instrucoes, nivel):
        termina = False
        for i in instrucoes:
            if termina:
                break
            termina = self.instrucao(i, nivel)
        return termina

    def instrucao(self, no, nivel):
        f = getattr(self, "s_" + no.__class__.__name__, None)
        if f is None:
            raise NaoCabe(no.__class__.__name__)
        return f(no, nivel)

    def s_Assignment(self, no, nivel):
        if no.declared_type or not isinstance(no.target, ast.Identifier):
            raise NaoCabe("atribuição")
        nome = no.target.name
        if no.compound_op:
            alvo = ast.BinaryOp(left=no.target, op=no.compound_op, right=no.value)
            x, t = self.e_BinaryOp(alvo, nivel)
        else:
            x, t = self.expr(no.value, nivel)
        atual = self.locais.get(nome)
        if atual is None:
            if self.unidade.nome_de_fora_existe(self.escopo, nome):
                raise NaoCabe("escreve um nome de fora")
            c = f"v_{_seguro(nome)}"
            self.locais[nome] = (c, t)
            self.declarar[c] = t
        elif atual[1] != t:
            # o tipo de uma variável muda no meio: o C não acompanha
            raise NaoCabe(f"'{nome}' muda de tipo")
        self.emitir(nivel, f"{self.locais[nome][0]} = {x};")
        return False

    def s_YieldStatement(self, no, nivel):
        if no.value is None:
            raise NaoCabe("yield vazio")
        try:
            x, t = self.expr(no.value, nivel)
        except _RetornoAindaDesconhecido:
            # a chamada recursiva ainda não tem tipo: este caminho não
            # decide o retorno nesta passada
            self.unidade.pendente = True
            self.emitir(nivel, "return 0;")
            return True
        if self.retorno is None:
            self.retorno = t
        elif self.retorno != t:
            raise NaoCabe("dois tipos de retorno")
        self.emitir(nivel, f"return {x};")
        return True

    def s_GivenBlock(self, no, nivel):
        ramos = [(no.condition, no.body)] + list(no.orif_blocks)
        termina_todos = True
        antes = dict(self.locais)
        for i, (cond, corpo) in enumerate(ramos):
            if i == 0:
                c = self.condicao(cond, nivel)
                self.emitir(nivel, f"if ({c}) {{")
            else:
                self.emitir(nivel, "} else {")
                c = self.condicao(cond, nivel + 1)
                self.emitir(nivel + 1, f"if ({c}) {{")
                nivel += 1
            t = self.bloco(corpo, nivel + 1)
            termina_todos = termina_todos and t
        self.emitir(nivel, "} else {")
        if no.otherwise_body:
            t = self.bloco(no.otherwise_body, nivel + 1)
            termina_todos = termina_todos and t
        else:
            termina_todos = False
        self.emitir(nivel, "}")
        for _ in range(len(ramos) - 1):
            nivel -= 1
            self.emitir(nivel, "}")
        # Um nome criado dentro de um ramo só existe depois se TODO ramo o
        # cria; o C declara no topo, então a regra é cobrada aqui.
        for nome in list(self.locais):
            if nome not in antes:
                self.locais.pop(nome)
                self.unidade.criado_em_ramo.add(nome)
        return termina_todos

    def _corpo_de_laco(self, corpo, nivel):
        antes = dict(self.locais)
        self.laco += 1
        self.bloco(corpo, nivel)
        self.laco -= 1
        for nome in list(self.locais):
            if nome not in antes:
                self.locais.pop(nome)     # o escopo da volta morre com ela

    def s_CycleFromTo(self, no, nivel):
        a, ta = self.expr(no.start, nivel)
        b, tb = self.expr(no.end, nivel)
        if no.step is not None:
            s, ts = self.expr(no.step, nivel)
        else:
            s, ts = "INT64_C(1)", _I
        if (ta, tb, ts) != (_I, _I, _I):
            raise NaoCabe("cycle com real")
        i, e, p = self.novo(_I), self.novo(_I), self.novo(_I)
        self.emitir(nivel, f"{i} = {a}; {e} = {b}; {p} = {s};")
        var = f"v_{_seguro(no.var)}_{self.n}"
        self.declarar[var] = _I
        antes = self.locais.get(no.var)
        self.locais[no.var] = (var, _I)
        self.emitir(nivel, f"while (({p} > 0 && {i} <= {e}) || ({p} < 0 && {i} >= {e})) {{")
        self.emitir(nivel + 1, f"{var} = {i};")
        # o 'skip' (continue) precisa avançar: o avanço vai antes do corpo
        self.emitir(nivel + 1, f"if (__builtin_add_overflow({i}, {p}, &{i})) {{ "
                               f"if ({var} == {e}) {i} = {e}, {p} = 0; else FALHA; }}")
        self._corpo_de_laco(no.body, nivel + 1)
        self.emitir(nivel, "}")
        if antes is None:
            self.locais.pop(no.var, None)
        else:
            self.locais[no.var] = antes
        return False

    def s_PersistBlock(self, no, nivel):
        self.emitir(nivel, "for (;;) {")
        c = self.condicao(no.condition, nivel + 1)
        self.emitir(nivel + 1, f"if (!({c})) break;")
        self._corpo_de_laco(no.body, nivel + 1)
        self.emitir(nivel, "}")
        return False

    def s_HaltStatement(self, no, nivel):
        if no.rotulo or not self.laco:
            raise NaoCabe("halt")
        if self.laco == self.nivel_da_volta:
            self.emitir(nivel, "parar = 1;")
        self.emitir(nivel, "break;")
        return True

    def s_SkipStatement(self, no, nivel):
        if no.rotulo or not self.laco:
            raise NaoCabe("skip")
        self.emitir(nivel, "continue;")
        return True

    def s_AssertStatement(self, no, nivel):
        c = self.condicao(no.condition, nivel)
        self.emitir(nivel, f"if (!({c})) FALHA;")
        return False

    # ── a função inteira ───────────────────────────────────────
    def gerar(self):
        acao = self.acao
        if acao.defaults or acao.is_generator or acao.is_async:
            raise NaoCabe("forma")
        if len(acao.params) != len(self.tipos_args):
            raise NaoCabe("aridade")
        self.locais, self.declarar, self.linhas, self.n = {}, {}, [], 0
        params = []
        for p, t in zip(acao.params, self.tipos_args):
            c = f"p_{_seguro(p)}"
            self.locais[p] = (c, t)
            params.append(f"{_CTIPO[t]} {c}")
        retorno_antes = self.retorno
        self.retorno = retorno_antes
        self.emitir(1, "if (d > LIMITE) FALHA;")
        termina = self.bloco(acao.body, 1)
        if not termina:
            raise NaoCabe("pode terminar sem yield")
        if self.retorno is None:
            raise NaoCabe("retorno sem tipo")
        decl = [f"    {_CTIPO[t]} {n} = 0;" for n, t in self.declarar.items()
                if not n.startswith("p_")]
        cabeca = f"static {_CTIPO[self.retorno]} {self.nome_c}({', '.join(params + ['int64_t d'])})"
        self.texto = cabeca + " {\n" + "\n".join(decl + self.linhas) + "\n}\n"
        self.prototipo = cabeca + ";"


class _RetornoAindaDesconhecido(Exception):
    pass


class _Unidade:
    """Um arquivo C: a ação de entrada e todas as que ela chama."""

    def __init__(self, interp, raiz, escopo=None):
        self.interp = interp
        self.raiz = raiz
        self.escopo = escopo if escopo is not None else raiz.closure
        self.funcoes = {}              # (id(acao), tipos) -> _Funcao
        self.acoes = {}                # id -> acao (vivas)
        self.chamadas = {}             # nome -> acao, para conferir na entrada
        self.pendente = False
        self.criado_em_ramo = set()
        from .acelerador import _embutidas_puras
        self._puras = _embutidas_puras(interp)

    def nome_c(self, acao, tipos):
        if acao is None:
            return "df_laco"
        return f"df_{_seguro(acao.name)}_{''.join(tipos)}_{len(self.acoes)}"

    def embutida(self, nome, escopo):
        valor = self._ler_de_fora(escopo, nome)
        if valor is None:
            return None
        if id(valor) in self._puras and nome in ("abs", "min", "max", "sqrt"):
            self._lembrar(escopo, nome, valor)
            return nome
        return None

    def _lembrar(self, escopo, nome, valor):
        anterior = self.chamadas.get((id(escopo), nome))
        if anterior is not None and anterior[2] is not valor:
            raise NaoCabe("nome muda de valor")
        self.chamadas[(id(escopo), nome)] = (escopo, nome, valor)

    def _ler_de_fora(self, escopo, nome):
        try:
            return escopo.get(nome)
        except Exception:               # noqa: BLE001
            return None

    def nome_de_fora_existe(self, escopo, nome):
        e = escopo
        while e is not None:
            if nome in e.variables and nome not in e.embutidas:
                return True
            e = e.parent
        return False

    def acao_de_fora(self, nome, escopo):
        valor = self._ler_de_fora(escopo, nome)
        if valor.__class__.__name__ != "DFAction":
            raise NaoCabe(f"'{nome}' não é uma ação")
        if valor.extras is not None or valor.dono is not None \
                or valor.self_do_enum is not None or valor.param_types \
                or valor.return_type or valor.is_generator or valor.is_async:
            raise NaoCabe("ação de outra forma")
        self._lembrar(escopo, nome, valor)
        return valor

    def funcao(self, acao, tipos):
        chave = (id(acao), tipos)
        f = self.funcoes.get(chave)
        if f is None:
            self.acoes[id(acao)] = acao
            f = self.funcoes[chave] = _Funcao(self, acao, tipos)
            f.gerar()          # recursão: a 1ª passada pode deixar pendente
        return f

    def montar(self, tipos):
        """Gera até o tipo de retorno de todas parar de mudar."""
        for _ in range(4):
            self.pendente = False
            antigas = {k: f.retorno for k, f in self.funcoes.items()}
            for f in list(self.funcoes.values()):
                f.gerar()
            entrada = self.funcao(self.raiz, tipos)
            if not self.pendente and antigas == {
                    k: f.retorno for k, f in self.funcoes.items()} and antigas:
                return entrada
        if self.pendente:
            raise NaoCabe("retorno não se resolve")
        return self.funcao(self.raiz, tipos)

    def texto(self, entrada):
        partes = [_CABECALHO,
                  f"#define LIMITE INT64_C({int(self.interp.MAX_CALL_DEPTH)})"]
        partes += [f.prototipo for f in self.funcoes.values()]
        partes += [f.texto for f in self.funcoes.values()]
        args = ", ".join(f"{_CTIPO[t]} a{i}" for i, t in enumerate(entrada.tipos_args))
        nomes = ", ".join([f"a{i}" for i in range(len(entrada.tipos_args))] + ["d"])
        partes.append(
            f"EXPORTA {_CTIPO[entrada.retorno]} df_entrada({args}{', ' if args else ''}int64_t d) "
            f"{{ df_erro = 0; return {entrada.nome_c}({nomes}); }}\n")
        partes.append("EXPORTA int df_falhou(void) { return df_erro; }\n")
        return "\n".join(partes)


_CABECALHO = r"""
#include <stdint.h>
#include <math.h>
#if defined(_WIN32)
#define EXPORTA __declspec(dllexport)
#else
#define EXPORTA __attribute__((visibility("default")))
#endif
#define FALHA do { df_erro = 1; return 0; } while (0)
#define MAXEXATO INT64_C(9007199254740992)
static int df_erro = 0;
static int df_pot(int64_t b, int64_t e, int64_t *r) {
    int64_t acc = 1;
    while (e > 0) {
        if (e & 1) { if (__builtin_mul_overflow(acc, b, &acc)) return 1; }
        e >>= 1;
        if (e > 0 && __builtin_mul_overflow(b, b, &b)) return 1;
    }
    *r = acc; return 0;
}
static double df_mod_real(double a, double b) {
    double r = fmod(a, b);
    if (r != 0.0) { if ((b < 0) != (r < 0)) r += b; }
    else r = copysign(0.0, b);
    return r;
}
static int df_pot_real(double a, double b, double *r) {
    if (a == 0.0 && b < 0.0) return 1;
    if (a < 0.0 && b != floor(b)) return 1;
    *r = pow(a, b);
    if (isinf(*r) && !isinf(a) && !isinf(b)) return 1;
    if (isnan(*r) && !isnan(a) && !isnan(b)) return 1;
    return 0;
}
"""


def _seguro(nome):
    return "".join(c if c.isalnum() else "_" for c in nome)


# ═══════════════════════════════════════════════════════════════
#  Compilar, guardar, carregar
# ═══════════════════════════════════════════════════════════════

def _compilador():
    return shutil.which("cc") or shutil.which("clang") or shutil.which("gcc")


def _pasta():
    from .cache import _criar_pasta
    raiz = os.environ.get("DATAFORGE_CACHE") or os.path.join(
        os.path.expanduser("~"), ".dataforge", "cache")
    pasta = os.path.join(raiz, "nativo")
    if not _criar_pasta(raiz) or not _criar_pasta(pasta):
        return None
    return pasta


_EXT = ".dll" if os.name == "nt" else (".dylib" if sys.platform == "darwin" else ".so")


def _biblioteca(texto, so_cache=False, em_segundo_plano=False):
    """O caminho da biblioteca compilada deste texto — do cache ou nova.

    A biblioteca é ASSINADA com a chave do cache de árvores: um arquivo
    trocado na pasta não é carregado, porque carregar é executar.
    """
    from .cache import _assinatura, _segredo
    cc = _compilador()
    if cc is None:
        return None
    pasta = _pasta()
    chave_hmac = _segredo()
    if pasta is None or chave_hmac is None:
        return None
    resumo = hashlib.sha256((cc + "\0" + texto).encode()).hexdigest()[:40]
    alvo = os.path.join(pasta, resumo + _EXT)
    selo = alvo + ".assinatura"
    if os.path.exists(alvo) and os.path.exists(selo):
        try:
            with open(alvo, "rb") as f:
                dados = f.read()
            with open(selo, "rb") as f:
                assinado = f.read()
            import hmac
            if hmac.compare_digest(assinado, _assinatura(dados, chave_hmac)):
                return alvo
        except OSError:
            pass
    if so_cache:
        return None
    fonte = os.path.join(pasta, f"{resumo}.{os.getpid()}.{threading.get_ident()}.c")
    with open(fonte, "w", encoding="utf-8") as f:
        f.write(texto)
    if em_segundo_plano:
        return _destacar(fonte, alvo)
    return alvo if _compilar(cc, fonte, alvo, chave_hmac) else None


def _compilar(cc, fonte, alvo, chave_hmac):
    """Compila 'fonte' em 'alvo' e assina. Apaga a fonte."""
    from .cache import _assinatura
    temp = fonte[:-2] + _EXT
    try:
        r = subprocess.run([cc, "-O2", "-shared", "-fPIC", "-o", temp, fonte, "-lm"],
                           capture_output=True, timeout=120)
    except (OSError, subprocess.TimeoutExpired):
        return False
    finally:
        try:
            os.remove(fonte)
        except OSError:
            pass
    if r.returncode != 0:
        return False
    with open(temp, "rb") as f:
        dados = f.read()
    with open(temp + ".assinatura", "wb") as f:
        f.write(_assinatura(dados, chave_hmac))
    os.replace(temp + ".assinatura", alvo + ".assinatura")
    os.replace(temp, alvo)
    return True


def _destacar(fonte, alvo):
    """Compila num PROCESSO à parte, que sobrevive ao programa.

    Uma thread daemon morre junto com o programa — e um script curto
    terminava antes do compilador, sem deixar nada no cache. O processo
    destacado termina a compilação, assina, e a próxima execução já
    encontra a biblioteca pronta. Devolve o processo (para quem quiser
    esperar por ele).
    """
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    ambiente = dict(os.environ)
    ambiente["PYTHONPATH"] = raiz + os.pathsep + ambiente.get("PYTHONPATH", "")
    if getattr(sys, "frozen", False):
        # No executável único, 'sys.executable' é o próprio 'dataforge':
        # '-c' não existe ali. A entrada dele reconhece este subcomando.
        comando = [sys.executable, SUBCOMANDO, fonte, alvo]
    else:
        comando = [sys.executable, "-c",
                   "import sys; from dataforge.nativo import _compilar_destacado; "
                   "_compilar_destacado(sys.argv[1], sys.argv[2])", fonte, alvo]
    try:
        return subprocess.Popen(
            comando,
            stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL, env=ambiente,
            start_new_session=(os.name == "posix"))
    except OSError:
        return None


#: O subcomando interno do executável único que compila em segundo plano.
SUBCOMANDO = "__compilar-nativo"


def _compilar_destacado(fonte, alvo):
    from .cache import _segredo
    cc = _compilador()
    chave = _segredo()
    if cc is None or chave is None:
        return
    _compilar(cc, fonte, alvo, chave)


_CTYPES = {_I: ctypes.c_int64, _F: ctypes.c_double, _B: ctypes.c_int}


class Nativa:
    """A função nativa de uma ação, numa assinatura de tipos."""

    def __init__(self, caminho, entrada, chamadas, acao):
        lib = ctypes.CDLL(caminho)
        self.lib = lib
        f = lib.df_entrada
        f.argtypes = [_CTYPES[t] for t in entrada.tipos_args] + [ctypes.c_int64]
        f.restype = _CTYPES[entrada.retorno]
        self.f = f
        self.falhou = lib.df_falhou
        self.falhou.restype = ctypes.c_int
        self.tipos = entrada.tipos_args
        self.retorno = entrada.retorno
        self.chamadas = chamadas      # nome -> o valor que tinha ao compilar
        self.acao = acao

    def chamar(self, args, d):
        """O valor, ou _FALHOU quando o nativo desiste."""
        # os nomes que o C chama ainda são as mesmas ações?
        for escopo, nome, valor in self.chamadas.values():
            try:
                if escopo.get(nome) is not valor:
                    return _FALHOU
            except Exception:           # noqa: BLE001
                return _FALHOU
        r = self.f(*args, d)
        if self.falhou():
            return _FALHOU
        if self.retorno == _B:
            return bool(r)
        return r


_FALHOU = object()


def tipos_de(args):
    """A assinatura destes argumentos — ou None se algum não cabe."""
    tipos = []
    for a in args:
        c = a.__class__
        if c is int:
            if not (_INT64[0] < a <= _INT64[1]):
                return None
            tipos.append(_I)
        elif c is float:
            tipos.append(_F)
        else:
            return None
    return tuple(tipos)


def _montar(interp, acao, tipos):
    """(texto C, entrada, chamadas) — ou None se a ação não cabe."""
    try:
        u = _Unidade(interp, acao)
        entrada = u.montar(tipos)
        if u.pendente or entrada.retorno is None:
            return None
        return u.texto(entrada), entrada, dict(u.chamadas)
    except (NaoCabe, _RetornoAindaDesconhecido, RecursionError):
        return None


def _carregar(caminho, montado, acao):
    try:
        return Nativa(caminho, montado[1], montado[2], acao)
    except (OSError, AttributeError):
        return None


def preparar(interp, acao, tipos):
    """A Nativa desta ação nesta assinatura, compilando (pode demorar)."""
    montado = _montar(interp, acao, tipos)
    if montado is None:
        return None
    caminho = _biblioteca(montado[0])
    return None if caminho is None else _carregar(caminho, montado, acao)


def cabe(interp, acao, tipos):
    """Só a análise, sem compilar: a ação cabe no subconjunto?"""
    return _montar(interp, acao, tipos) is not None


# ═══════════════════════════════════════════════════════════════
#  A troca de degrau, em segundo plano
# ═══════════════════════════════════════════════════════════════

_fila_lock = threading.Lock()
_em_andamento = set()


def pedir(interp, acao, tipos, quando_pronta):
    """A versão nativa, assim que existir: 'quando_pronta(nativa)'.

    Do cache, ela é carregada AGORA, nesta thread (~4 ms). Compilar vai
    para uma thread à parte: o compilador é outro processo, e esperar por
    ele solta o GIL. Carregar do cache numa thread à parte NÃO funciona —
    cada leitura de arquivo devolve o GIL, a recursão que está rodando o
    retoma, e a thread espera 5 ms por vez: ela só terminava junto com o
    programa.
    """
    if not LIGADO or _compilador() is None:
        return
    chave = (id(acao), tipos)
    with _fila_lock:
        if chave in _em_andamento:
            return
        _em_andamento.add(chave)
    montado = _montar(interp, acao, tipos)
    if montado is None:
        return
    pronto = _biblioteca(montado[0], so_cache=True)
    if pronto is not None:
        n = _carregar(pronto, montado, acao)
        if n is not None:
            quando_pronta(n)
        return

    processo = _biblioteca(montado[0], em_segundo_plano=True)
    if processo is None:
        return

    def trabalho():
        # esperar o processo solta o GIL; quem compila é ele, e ele
        # termina mesmo que este programa acabe antes
        try:
            processo.wait()
            caminho = _biblioteca(montado[0], so_cache=True)
            if caminho is not None:
                n = _carregar(caminho, montado, acao)
                if n is not None:
                    quando_pronta(n)
        except Exception:               # noqa: BLE001
            pass

    t = threading.Thread(target=trabalho, name="df-nativo", daemon=True)
    t.start()
    return t


# ═══════════════════════════════════════════════════════════════
#  Laços soltos
# ═══════════════════════════════════════════════════════════════
#
# 'cycle i from a to b' e 'persist' no corpo de um programa — que é como
# quase todo script começa — viram uma função C que recebe as variáveis
# de fora por PONTEIRO. Cada volta trabalha em cópias locais e só as
# escreve de volta no fim ('commit'): se uma volta estoura, os ponteiros
# guardam o estado do começo dela, e o degrau Python continua dali.

class _FuncaoLaco(_Funcao):

    def __init__(self, unidade, no, tipos_de_fora):
        super().__init__(unidade, None, ())
        self.no = no
        self.tipos_de_fora = dict(tipos_de_fora)
        self.escritos = set()

    def s_Assignment(self, no, nivel):
        if isinstance(no.target, ast.Identifier) and no.target.name in self.tipos_de_fora:
            self.escritos.add(no.target.name)
        return super().s_Assignment(no, nivel)

    def gerar(self):
        no = self.no
        self.locais, self.declarar, self.linhas, self.n = {}, {}, [], 0
        externos = sorted(self.tipos_de_fora)
        params = []
        if isinstance(no, ast.CycleFromTo):
            params += ["int64_t *ip", "int64_t e", "int64_t s"]
        for nome in externos:
            t = self.tipos_de_fora[nome]
            c = f"o_{_seguro(nome)}"
            self.locais[nome] = (c, t)
            params.append(f"{_CTIPO[t]} *x_{_seguro(nome)}")
        self.laco = 1
        self.nivel_da_volta = 1
        nivel = 2
        if isinstance(no, ast.CycleFromTo):
            var = f"v_{_seguro(no.var)}"
            self.declarar[var] = _I
            self.locais[no.var] = (var, _I)
            self.emitir(1, "int64_t i = *ip;")
            self.emitir(1, "while ((s > 0 && i <= e) || (s < 0 && i >= e)) {")
            self.emitir(2, "*ip = i;")
            self.emitir(2, f"{var} = i;")
        elif isinstance(no, ast.PersistBlock):
            self.emitir(1, "for (;;) {")
            self.emitir(2, "fase = 1;")
            c = self.condicao(no.condition, 2)
            self.emitir(2, f"if (!({c})) break;")
            self.emitir(2, "fase = 2;")
        else:
            raise NaoCabe("laço")
        antes = dict(self.locais)
        self.emitir(nivel, "do {")
        self.bloco(no.body, nivel + 1)
        self.emitir(nivel, "} while (0);")
        for nome in list(self.locais):
            if nome not in antes:
                self.locais.pop(nome)
        # confirmar a volta
        for nome in sorted(self.escritos):
            self.emitir(nivel, f"*x_{_seguro(nome)} = o_{_seguro(nome)};")
        self.emitir(nivel, "if (parar) break;")
        if isinstance(no, ast.CycleFromTo):
            # passar do maior int64 é passar do fim: o laço acabou
            self.emitir(nivel, "if (__builtin_add_overflow(i, s, &i)) break;")
        self.emitir(1, "}")
        if isinstance(no, ast.CycleFromTo):
            self.emitir(1, "*ip = i;")
        self.emitir(1, "return 0;")
        decl = [f"    {_CTIPO[t]} {n} = 0;" for n, t in self.declarar.items()]
        decl += [f"    {_CTIPO[self.tipos_de_fora[n]]} o_{_seguro(n)} = *x_{_seguro(n)};"
                 for n in externos]
        decl += ["    int parar = 0;", "    int fase = 2;", "    df_erro = 0;"]
        self.texto = ("#undef FALHA\n#define FALHA do { df_erro = 1; return fase; } while (0)\n"
                      f"EXPORTA int df_laco_entrada({', '.join(params + ['int64_t d'])})"
                      " {\n" + "\n".join(decl + self.linhas) + "\n}\n")
        self.externos = externos


def _montar_laco(interp, no, env, tipos_de_fora):
    try:
        u = _Unidade(interp, None, escopo=env)
        f = _FuncaoLaco(u, no, tipos_de_fora)
        f.gerar()
        if u.pendente:
            return None
        partes = [_CABECALHO,
                  f"#define LIMITE INT64_C({int(interp.MAX_CALL_DEPTH)})"]
        partes += [g.prototipo for g in u.funcoes.values()]
        partes += [g.texto for g in u.funcoes.values()]
        partes.append(f.texto)
        partes.append("EXPORTA int df_falhou(void) { return df_erro; }\n")
        return "\n".join(partes), f, dict(u.chamadas)
    except (NaoCabe, _RetornoAindaDesconhecido, RecursionError, AttributeError):
        return None


class LacoNativo:
    def __init__(self, caminho, f, chamadas, no):
        lib = ctypes.CDLL(caminho)
        self.lib = lib
        self.fn = lib.df_laco_entrada
        self.fn.restype = ctypes.c_int
        self.externos = f.externos
        self.tipos = [f.tipos_de_fora[n] for n in f.externos]
        self.escritos = f.escritos
        self.chamadas = chamadas
        self.ciclo = isinstance(no, ast.CycleFromTo)

    def rodar(self, donos, estado, d):
        """True: terminou. False: uma volta desistiu (estado diz onde)."""
        for escopo, nome, valor in self.chamadas.values():
            try:
                if escopo.get(nome) is not valor:
                    return None
            except Exception:           # noqa: BLE001
                return None
        caixas = []
        for nome, t in zip(self.externos, self.tipos):
            v = donos[nome][nome]
            if (_I if v.__class__ is int else _F if v.__class__ is float else None) != t:
                return None
            if t == _I and not (_INT64[0] < v <= _INT64[1]):
                return None
            caixas.append(_CTYPES[t](v))
        args = []
        if self.ciclo:
            i, e, s = estado["i"], estado["e"], estado["s"]
            for x in (i, e, s):
                if x.__class__ is not int or not (_INT64[0] < x <= _INT64[1]):
                    return None
            ip = ctypes.c_int64(i)
            args = [ctypes.byref(ip), e, s]
        args += [ctypes.byref(c) for c in caixas]
        r = self.fn(*args, d)
        for nome, caixa in zip(self.externos, caixas):
            if nome in self.escritos:
                donos[nome][nome] = caixa.value
        if self.ciclo:
            estado["i"] = ip.value
        if r == 0:
            return True
        estado["fase"] = "condicao" if r == 1 else "corpo"
        return False


_lacos = {}


def laco(interp, no, env, donos, voltas_previstas):
    """O laço nativo para estes tipos — já pronto, ou None.

    Quando não está no cache, compila: na hora se o laço é longo o
    bastante para pagar a compilação, senão numa thread (e a próxima
    execução já o encontra pronto).
    """
    if not LIGADO or _compilador() is None:
        return None
    if not isinstance(no, (ast.CycleFromTo, ast.PersistBlock)):
        return None
    tipos = {}
    for nome, variaveis in donos.items():
        v = variaveis[nome]
        if v.__class__ is int and _INT64[0] < v <= _INT64[1]:
            tipos[nome] = _I
        elif v.__class__ is float:
            tipos[nome] = _F
        # o resto (ações, embutidas) é resolvido pelo nome
    chave = (id(no), tuple(sorted(tipos.items())))
    pronto = _lacos.get(chave)
    if pronto is not None:
        return pronto or None
    montado = _montar_laco(interp, no, env, tipos)
    if montado is None:
        _lacos[chave] = False
        return None
    texto, f, chamadas = montado
    caminho = _biblioteca(texto, so_cache=True)
    if caminho is None:
        if voltas_previstas is not None and voltas_previstas > 8_000_000:
            caminho = _biblioteca(texto)
        else:
            _lacos[chave] = False      # nesta execução, fica no Python
            _biblioteca(texto, em_segundo_plano=True)   # a próxima o acha
            return None
    if caminho is None:
        _lacos[chave] = False
        return None
    try:
        ln = LacoNativo(caminho, f, chamadas, no)
    except (OSError, AttributeError):
        _lacos[chave] = False
        return None
    _lacos[chave] = ln
    _lacos.setdefault("_vivos", []).append(no)
    return ln
