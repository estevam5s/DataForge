"""O acelerador — a árvore vira código Python de verdade, e o CPython o roda.

O problema
----------
`compilador.py` troca o despacho por fechamentos, e chega a ~1,7×. O
teto dessa técnica está escrito lá: cada nó continua sendo uma chamada
de função do Python, e cada variável uma consulta num dicionário de
escopo. Um `fib(24)` paga isso 300 mil vezes.

A ideia
-------
Gerar **texto Python** — `if n < 2: return n` — e entregá-lo ao
`compile()` do próprio Python. As variáveis viram variáveis locais do
CPython (uma posição num vetor, sem dicionário), a conta de dois
inteiros vira uma instrução da máquina virtual dele, e uma chamada entre
duas ações aceleradas vira uma chamada de função comum.

A segurança — por que o resultado é SEMPRE o do interpretador
--------------------------------------------------------------
O acelerador não reimplementa a semântica: ele só gera código para o
caso em que ela coincide com a do Python, e para todo o resto **desiste**.
Desistir (`Desistir`, uma exceção) é barato e sempre correto, porque:

* **Uma ação só é acelerada se for PURA**: não imprime, não escreve fora
  de si, não muta o que recebeu. Então, se qualquer coisa der errado no
  meio — um tipo inesperado, uma divisão por zero, um índice fora —, a
  ação é simplesmente executada DE NOVO pelo interpretador, desde o
  começo, com os mesmos argumentos. Como nada aconteceu fora dela, rodar
  de novo dá exatamente o resultado (ou o erro, com a linha, a pilha e a
  mensagem) que o interpretador daria.

* **Um laço é acelerado por VOLTA.** O laço pode escrever variáveis de
  fora, imprimir e escrever em coleções: cada volta guarda o estado do
  começo, a saída de `out` fica num buffer até a volta terminar, e cada
  escrita numa coleção deixa a forma de se desfazer. Se uma volta
  desiste, ela é desfeita inteira e o laço continua, daquela volta em
  diante, no interpretador.

O que fica de fora é dito na hora de analisar (`NaoSuportado`), e o
programa roda pelo caminho de sempre: um recurso novo da linguagem nunca
quebra aqui, só deixa de ficar mais rápido.

O que não muda
--------------
`DF_ACELERAR=0` desliga tudo. O depurador e a cobertura desligam junto
(`interp.compilar_corpos = False`), pela mesma razão do compilador de
fechamentos: um depurador que enxerga metade das instruções é pior que um
interpretador lento.
"""

from __future__ import annotations

import os

from . import ast_nodes as ast


class Desistir(Exception):
    """O caminho rápido não sabe continuar: volte ao interpretador."""


class NaoSuportado(Exception):
    """Algo na árvore que o gerador não traduz — decidido antes de rodar."""


LIGADO = os.environ.get("DF_ACELERAR", "1") not in ("0", "no", "false", "")

#: Quantas chamadas uma ação recebe antes de ser analisada. Uma ação
#: chamada uma vez não paga a análise; uma recursiva passa disto logo.
LIMIAR_DE_CHAMADAS = 8

#: Quantas voltas um laço dá no interpretador antes de trocar de motor.
#: Um laço de três voltas nunca paga a geração de código.
LIMIAR_DE_VOLTAS = 48

#: Desistências seguidas antes de uma ação ou laço voltar de vez ao
#: interpretador — um caso que sempre desiste pagaria a tentativa à toa.
TETO_DE_DESISTENCIAS = 4

_NUM = (int, float, bool)
_PRIM = (int, float, bool, str, type(None))


def _ok_para_operar(classe):
    return classe in _SEGUROS


# Tipos que nunca rodam código do usuário quando somados, comparados ou
# indexados. Preenchido em `_montar_runtime` (precisa das classes do
# interpretador).
_SEGUROS = set()


# ═══════════════════════════════════════════════════════════════
#  O runtime que o código gerado chama
# ═══════════════════════════════════════════════════════════════

class Runtime:
    """Os auxiliares do código gerado, presos a um interpretador.

    Cada um faz o caso que o código gerado não fez em linha, sempre pelo
    MESMO método do interpretador — e desiste quando aquele método
    poderia chamar código do usuário.
    """

    def __init__(self, interp):
        from .interpreter import (DFAction, _METODOS_DE_CLUSTER,
                                  _METODOS_DE_TEXTO, _METODOS_DE_VAULT)
        from .builtins import BuiltinFunction
        self.interp = interp
        self.DFAction = DFAction
        self.BuiltinFunction = BuiltinFunction
        self.Desistir = Desistir
        self.cluster = _METODOS_DE_CLUSTER
        self.texto = _METODOS_DE_TEXTO
        self.vault = _METODOS_DE_VAULT
        _montar_seguros()
        self.seguros = frozenset(_SEGUROS)
        self.puras = _embutidas_puras(interp)

    # ── operadores ───────────────────────────────────────────
    def op(self, a, op, b, no):
        if a.__class__ in self.seguros and b.__class__ in self.seguros:
            return self.interp._operar(a, op, b, no, None)
        raise Desistir

    def cmp(self, a, op, b, no):
        if a.__class__ in self.seguros and b.__class__ in self.seguros:
            return self.interp._comparar(a, op, b, no, None)
        raise Desistir

    def un(self, a, op, no):
        if a.__class__ in self.seguros:
            return self.interp._aplicar_unario(a, op, no)
        raise Desistir

    def verdade(self, x):
        if x.__class__ in self.seguros:
            return bool(x)
        raise Desistir

    def pertence(self, el, rec, negado, no):
        if rec.__class__ in self.seguros and el.__class__ in self.seguros:
            return self.interp._pertence(el, rec, negado, no)
        raise Desistir

    def para_texto(self, x):
        if x.__class__ in self.seguros:
            return self.interp._to_str(x)
        raise Desistir

    def formatar(self, x, formato, no):
        if x.__class__ in self.seguros:
            return self.interp._formatar(x, formato, no)
        raise Desistir

    # ── coleções ─────────────────────────────────────────────
    def ler(self, obj, i, no):
        if obj.__class__ in self.seguros:
            return self.interp._ler_indice(obj, i, no, None)
        raise Desistir

    @staticmethod
    def ler_talvez(obj, i):
        """A leitura à esquerda de um '??': ausente é void."""
        c = obj.__class__
        if c is dict:
            return obj.get(i)
        if c is list or c is str or c is tuple:
            if i.__class__ is not int:
                raise Desistir
            try:
                return obj[i]
            except IndexError:
                return None
        raise Desistir

    def escrever(self, obj, i, v, desfazer):
        c = obj.__class__
        if c is list:
            if i.__class__ is not int:
                raise Desistir
            antigo = obj[i]
            obj[i] = v
            if desfazer is not None:
                desfazer.append((obj.__setitem__, i, antigo))
            return
        if c is dict:
            if desfazer is not None:
                if i in obj:
                    desfazer.append((obj.__setitem__, i, obj[i]))
                else:
                    desfazer.append((_apagar_chave, obj, i))
            obj[i] = v
            return
        raise Desistir

    def anexar(self, obj, v, desfazer):
        if obj.__class__ is not list:
            raise Desistir
        obj.append(v)
        if desfazer is not None:
            desfazer.append((_tirar_ultimo, obj, None))

    def metodo(self, obj, nome, args):
        c = obj.__class__
        if c is list or c is tuple:
            tabela = self.cluster
        elif c is str:
            tabela = self.texto
        elif c is dict:
            tabela = self.vault
        else:
            raise Desistir
        f = tabela.get(nome)
        if f is None:
            raise Desistir
        for a in args:
            if a.__class__ not in self.seguros:
                raise Desistir
        return f(obj, *args)

    def itens(self, colecao, dois):
        c = colecao.__class__
        if c not in self.seguros or c in _PRIM_NAO_ITERAVEIS:
            raise Desistir
        if dois and c is dict:
            return colecao.items()
        return colecao

    @staticmethod
    def faixa(a, b, s):
        """'cycle i from a to b step s', com a conta do interpretador."""
        if a.__class__ is int and b.__class__ is int and s.__class__ is int:
            if s > 0:
                return range(a, b + 1, s)
            if s < 0:
                return range(a, b - 1, s)
            return ()
        return _faixa_geral(a, b, s)

    def par(self, item, n):
        if item.__class__ is list or item.__class__ is tuple:
            if len(item) == n:
                return item
        raise Desistir

    # ── chamadas ─────────────────────────────────────────────
    def chamar(self, alvo, args, d):
        """Uma chamada que o código gerado não resolveu em linha."""
        if alvo.__class__ is self.DFAction:
            fn = alvo.rapida_fn
            if fn is None:
                fn = acao_pura(self.interp, alvo)
            if fn is None:
                raise Desistir
            if d > self.interp.MAX_CALL_DEPTH:
                raise Desistir
            return fn(*args, d)
        if alvo.__class__ is self.BuiltinFunction:
            pura = self.puras.get(id(alvo))
            if pura is not None and pura is alvo:
                for a in args:
                    if a.__class__ not in self.seguros:
                        raise Desistir
                return alvo.func(*args)
        raise Desistir


_PRIM_NAO_ITERAVEIS = (int, float, bool, type(None))


def _faixa_geral(i, fim, passo):
    while (passo > 0 and i <= fim) or (passo < 0 and i >= fim):
        yield i
        i += passo


# Cada registro do DESFAZER é (função, a, b), chamado como função(a, b).

def _apagar_chave(obj, chave):
    obj.pop(chave, None)


def _tirar_ultimo(obj, _sem_uso):
    obj.pop()


def _montar_seguros():
    if _SEGUROS:
        return
    from decimal import Decimal
    from .colecoes_tipadas import Tupla
    _SEGUROS.update({int, float, bool, str, type(None), list, dict, tuple,
                     set, frozenset, Tupla, Decimal, range})


#: Embutidas que não têm efeito fora do valor que devolvem.
_NOMES_PUROS = (
    "len", "abs", "min", "max", "sum", "round", "int", "float", "str",
    "bool", "range", "sorted", "reversed", "any", "all", "divmod", "pow",
    "sqrt", "floor", "ceil", "zip", "enumerate", "list", "typeof",
    "contains", "keys", "values", "items", "upper", "lower", "trim",
    "split", "join", "replace", "starts_with", "ends_with", "chr", "ord",
    "hex", "bin", "oct", "is_int", "is_float", "is_string",
)


def _embutidas_puras(interp):
    from .builtins import BuiltinFunction
    puras = {}
    originais = getattr(interp, "_embutidas_originais", None) or {}
    if not originais:
        try:
            originais = dict(interp.global_env.variables)
        except Exception:               # noqa: BLE001
            originais = {}
    for nome in _NOMES_PUROS:
        valor = originais.get(nome)
        if isinstance(valor, BuiltinFunction):
            puras[id(valor)] = valor
    return puras


def runtime_de(interp):
    rt = getattr(interp, "_acelerador_rt", None)
    if rt is None:
        rt = interp._acelerador_rt = Runtime(interp)
    return rt


# ═══════════════════════════════════════════════════════════════
#  O gerador
# ═══════════════════════════════════════════════════════════════

_ARIT = {'+': '+', '-': '-', '*': '*', '/': '/', '%': '%', '**': '**'}
_CMP = {'is': '==', 'isnt': '!=', 'bigger': '>', 'smaller': '<',
        'bigger_eq': '>=', 'smaller_eq': '<='}


class _Escopo:
    """Um escopo da linguagem, visto pelo gerador.

    `certos` são os nomes que, neste ponto, com certeza já existem aqui;
    `talvez` os que existem só por um dos caminhos (um ramo de `given`).
    Ler um nome 'talvez' é recusado: o interpretador decidiria em
    execução, e o gerador não sabe qual dos dois.
    """

    def __init__(self, pai, laco=False):
        self.pai = pai
        self.laco = laco
        self.certos = {}         # nome da linguagem -> nome no Python
        self.talvez = {}

    def achar(self, nome):
        e = self
        while e is not None:
            if nome in e.certos:
                return e, e.certos[nome], True
            if nome in e.talvez:
                return e, e.talvez[nome], False
            e = e.pai
        return None, None, None


class Gerador:
    """Uma ação (`modo='acao'`) ou um laço (`modo='laco'`) em texto Python."""

    def __init__(self, interp, modo, externos_existentes=None):
        self.interp = interp
        self.modo = modo
        self.linhas = []
        self.consts = []
        self._ids_consts = {}
        self.n = 0
        self.fora_lidos = {}         # nome -> variável Python
        self.fora_escritos = set()   # (modo laço) nomes de fora escritos
        self.atribuidos = set()      # todo nome escrito (para a conferência)
        self.frescos = set()         # nomes Python que só guardam coleção nova
        self.externos = externos_existentes   # (laço) nomes que existem fora
        self.profundidade_laco = 0
        self.nivel_da_volta = None   # (laço) a profundidade do corpo da volta
        self.usa_saida = False
        self.usa_desfazer = False
        self.tem_chamada = False
        #: (laço) a instrução em geração é a ÚLTIMA da volta, no nível da
        #: volta: depois dela nada pode falhar, e a escrita dela não
        #: precisa de caminho de volta
        self.ultima_da_volta = False
        self.fontes = None           # o escopo de onde vêm os nomes de fora
        self.acao_atual = None

    # ── utilidades ───────────────────────────────────────────
    def novo(self, prefixo="t"):
        self.n += 1
        return f"_{prefixo}{self.n}"

    def k(self, obj):
        chave = id(obj)
        i = self._ids_consts.get(chave)
        if i is None:
            i = len(self.consts)
            self.consts.append(obj)
            self._ids_consts[chave] = i
        return f"K[{i}]"

    def emitir(self, nivel, texto):
        self.linhas.append("    " * nivel + texto)

    # ── nomes ────────────────────────────────────────────────
    def ler_nome(self, escopo, nome):
        if nome in ("self", "this", "root", "__dono__"):
            raise NaoSuportado(nome)
        dono, py, certo = escopo.achar(nome)
        if dono is not None:
            if not certo:
                raise NaoSuportado(f"'{nome}' talvez exista")
            return py
        if self.modo == "laco" and self.externos is not None \
                and nome not in self.externos:
            raise NaoSuportado(f"'{nome}' não existe fora")
        if nome in self.atribuidos and self.modo == "acao":
            # lido de fora E escrito aqui: a escrita iria para fora
            raise NaoSuportado(f"'{nome}' lido de fora e escrito")
        py = self.fora_lidos.get(nome)
        if py is None:
            py = self.fora_lidos[nome] = f"g_{_seguro(nome)}"
        return py

    def escrever_nome(self, escopo, nome, nivel, valor_py, fresco=False):
        if nome in ("self", "this", "root", "__dono__"):
            raise NaoSuportado(nome)
        dono, py, certo = escopo.achar(nome)
        self.atribuidos.add(nome)
        if dono is None and nome in self.fora_lidos:
            if self.modo == "acao":
                raise NaoSuportado(f"'{nome}' lido de fora e escrito")
        if dono is not None and not certo:
            if dono is not escopo:
                raise NaoSuportado(f"'{nome}' talvez exista fora do bloco")
            # 'talvez' no MESMO escopo: um ramo anterior criou; agora fica certo
            del dono.talvez[nome]
            dono.certos[nome] = py
        if dono is None:
            if self.modo == "laco" and self.externos is not None \
                    and nome in self.externos:
                # existe fora do laço: a escrita vai para lá
                py = self.fora_lidos.get(nome) or f"g_{_seguro(nome)}"
                self.fora_lidos[nome] = py
                self.fora_escritos.add(nome)
                self.frescos.discard(py)
                self.emitir(nivel, f"{py} = {valor_py}")
                return py
            py = f"l_{_seguro(nome)}_{self.novo('v')[1:]}"
            escopo.certos[nome] = py
            if fresco:
                self.frescos.add(py)
            self.emitir(nivel, f"{py} = {valor_py}")
            return py
        if not fresco:
            self.frescos.discard(py)
        self.emitir(nivel, f"{py} = {valor_py}")
        return py

    # ── expressões ───────────────────────────────────────────
    def expr(self, no, escopo, nivel):
        classe = no.__class__.__name__
        f = getattr(self, "e_" + classe, None)
        if f is None:
            raise NaoSuportado(classe)
        return f(no, escopo, nivel)

    def e_IntegerLiteral(self, no, escopo, nivel):
        return repr(no.value) if no.value.__class__ is int else self.k(no.value)

    def e_FloatLiteral(self, no, escopo, nivel):
        v = no.value
        if v.__class__ is float and v == v and v not in (float("inf"), float("-inf")):
            return repr(v)
        return self.k(v)

    def e_StringLiteral(self, no, escopo, nivel):
        return repr(no.value)

    def e_BooleanLiteral(self, no, escopo, nivel):
        return "True" if no.value else "False"

    def e_VoidLiteral(self, no, escopo, nivel):
        return "None"

    def e_DecimalLiteral(self, no, escopo, nivel):
        return self.k(no.value)

    def e_Identifier(self, no, escopo, nivel):
        return self.ler_nome(escopo, no.name)

    def e_BinaryOp(self, no, escopo, nivel):
        a = self.expr(no.left, escopo, nivel)
        b = self.expr(no.right, escopo, nivel)
        op = _ARIT.get(no.op)
        if op is None:
            return f"(R.op(({a}), {no.op!r}, ({b}), {self.k(no)}))"
        # Zero e potência negativa levantam: o 'except' da entrada
        # desiste, e o interpretador desenha o erro certo.
        num_a, num_b = _literal_numerico(no.left), _literal_numerico(no.right)
        if num_b and not num_a:
            ta = self.novo()
            return (f"(({ta} {op} {b}) if (({ta} := ({a})).__class__ in NUM) "
                    f"else R.op({ta}, {no.op!r}, {b}, {self.k(no)}))")
        if num_a and not num_b:
            tb = self.novo()
            return (f"(({a} {op} {tb}) if (({tb} := ({b})).__class__ in NUM) "
                    f"else R.op({a}, {no.op!r}, {tb}, {self.k(no)}))")
        ta, tb = self.novo(), self.novo()
        return (f"(({ta} {op} {tb}) if ((({ta} := ({a})).__class__ in NUM) "
                f"& (({tb} := ({b})).__class__ in NUM)) else "
                f"R.op({ta}, {no.op!r}, {tb}, {self.k(no)}))")

    def e_ComparisonOp(self, no, escopo, nivel):
        a = self.expr(no.left, escopo, nivel)
        b = self.expr(no.right, escopo, nivel)
        op = _CMP.get(no.op)
        if op is None:
            return f"(R.cmp(({a}), {no.op!r}, ({b}), {self.k(no)}))"
        # Contra um literal, a guarda é a classe exata dele: a mesma
        # pergunta que o caminho rápido de '_comparar' faz.
        lit = _classe_do_literal(no.right)
        if lit is not None and _classe_do_literal(no.left) is None:
            ta = self.novo()
            return (f"(({ta} {op} {b}) if (({ta} := ({a})).__class__ is {lit}) "
                    f"else R.cmp({ta}, {no.op!r}, {b}, {self.k(no)}))")
        ta, tb = self.novo(), self.novo()
        return (f"(({ta} {op} {tb}) if ((({ta} := ({a})).__class__ is "
                f"({tb} := ({b})).__class__) and {ta}.__class__ in CMPT) "
                f"else R.cmp({ta}, {no.op!r}, {tb}, {self.k(no)}))")

    def verdade(self, no, escopo, nivel):
        """O texto Python de 'given <no>:' — sempre um bool do Python."""
        if no.__class__ is ast.ComparisonOp and no.op in _CMP:
            return self.expr(no, escopo, nivel)
        if no.__class__ is ast.NotOp:
            return f"(not {self.verdade(no.operand, escopo, nivel)})"
        if no.__class__ is ast.BooleanLiteral:
            return "True" if no.value else "False"
        if no.__class__ is ast.LogicalOp and no.op in ("and", "or"):
            a = self.verdade(no.left, escopo, nivel)
            b = self.verdade(no.right, escopo, nivel)
            return f"({a} {no.op} {b})"
        t = self.novo()
        x = self.expr(no, escopo, nivel)
        return f"(({t}) if (({t} := ({x})).__class__ is bool) else R.verdade({t}))"

    def e_LogicalOp(self, no, escopo, nivel):
        a = self.expr(no.left, escopo, nivel)
        b = self.expr(no.right, escopo, nivel)
        t = self.novo()
        if no.op == "and":
            return f"(({b}) if ((({t} := ({a})) is True) or ({t} is not False and R.verdade({t}))) else {t})"
        if no.op == "or":
            return f"({t} if ((({t} := ({a})) is True) or ({t} is not False and R.verdade({t}))) else ({b}))"
        raise NaoSuportado("LogicalOp " + no.op)

    def e_NotOp(self, no, escopo, nivel):
        return f"(not {self.verdade(no.operand, escopo, nivel)})"

    def e_UnaryOp(self, no, escopo, nivel):
        x = self.expr(no.operand, escopo, nivel)
        t = self.novo()
        if no.op == "-":
            return (f"((-{t}) if (({t} := ({x})).__class__ is int or "
                    f"{t}.__class__ is float) else R.un({t}, '-', {self.k(no)}))")
        return f"(R.un(({x}), {no.op!r}, {self.k(no)}))"

    def e_TernaryExpression(self, no, escopo, nivel):
        c = self.verdade(no.condition, escopo, nivel)
        a = self.expr(no.then_value, escopo, nivel)
        b = self.expr(no.else_value, escopo, nivel)
        return f"(({a}) if {c} else ({b}))"

    def e_CoalesceOp(self, no, escopo, nivel):
        """`a ?? b` — e, quando 'a' é uma leitura por índice, a ausência
        conta como void (chave que não existe, posição fora)."""
        t = self.novo()
        b = self.expr(no.right, escopo, nivel)
        if isinstance(no.left, ast.IndexAccess):
            o = self.expr(no.left.object, escopo, nivel)
            i = self.expr(no.left.index, escopo, nivel)
            to, ti = self.novo(), self.novo()
            a = (f"({to}.get({ti}) if ((({to} := ({o})).__class__ is dict) & "
                 f"(({ti} := ({i})).__class__ in CHAVES)) else R.ler_talvez({to}, {ti}))")
        elif isinstance(no.left, ast.MemberAccess):
            raise NaoSuportado("?? sobre membro")
        else:
            a = self.expr(no.left, escopo, nivel)
        return f"({t} if (({t} := {a}) is not None) else ({b}))"

    def e_ListLiteral(self, no, escopo, nivel):
        if any(isinstance(e, ast.SpreadElement) for e in no.elements):
            raise NaoSuportado("spread")
        return "[" + ", ".join(self.expr(e, escopo, nivel) for e in no.elements) + "]"

    def e_DictLiteral(self, no, escopo, nivel):
        partes = []
        for k, v in no.pairs:
            if isinstance(k, ast.SpreadElement) or isinstance(v, ast.SpreadElement):
                raise NaoSuportado("spread")
            partes.append(f"({self.expr(k, escopo, nivel)}): ({self.expr(v, escopo, nivel)})")
        return "{" + ", ".join(partes) + "}"

    def e_IndexAccess(self, no, escopo, nivel):
        o = self.expr(no.object, escopo, nivel)
        i = self.expr(no.index, escopo, nivel)
        to, ti = self.novo(), self.novo()
        return (f"({to}[{ti}] if ((({to} := ({o})).__class__ is list) & "
                f"(({ti} := ({i})).__class__ is int)) else R.ler({to}, {ti}, {self.k(no)}))")

    def e_MembershipOp(self, no, escopo, nivel):
        el = self.expr(no.element, escopo, nivel)
        rec = self.expr(no.container, escopo, nivel)
        return f"(R.pertence(({el}), ({rec}), {bool(no.negated)!r}, {self.k(no)}))"

    def e_InterpolatedString(self, no, escopo, nivel):
        partes = []
        for tipo, conteudo in no.parts:
            if tipo == "text":
                partes.append(repr(conteudo))
            elif tipo == "fmt":
                expressao, formato = conteudo
                partes.append(f"R.formatar(({self.expr(expressao, escopo, nivel)}), "
                              f"{formato!r}, {self.k(no)})")
            else:
                t = self.novo()
                x = self.expr(conteudo, escopo, nivel)
                # um inteiro sai como o Python o escreve — é o que o
                # '_to_str' faz com ele; booleano e real passam por lá
                partes.append(f"({t} if (({t} := ({x})).__class__ is str) else "
                              f"STR({t}) if {t}.__class__ is int else R.para_texto({t}))")
        if not partes:
            return "''"
        return "''.join((" + ", ".join(partes) + ",))"

    def e_FunctionCall(self, no, escopo, nivel):
        if no.kwargs or any(isinstance(a, ast.SpreadElement) for a in no.args):
            raise NaoSuportado("chamada com nome/espalhamento")
        if not isinstance(no.callee, ast.Identifier):
            raise NaoSuportado("chamada de expressão")
        alvo = self.expr(no.callee, escopo, nivel)
        args = [self.expr(a, escopo, nivel) for a in no.args]
        tupla = "(" + "".join(f"{a}, " for a in args) + ")"
        self.tem_chamada = True
        args_d = ", ".join(args + ["_d1"])
        conhecida = self.acao_conhecida(no.callee.name, escopo)
        if conhecida is not None:
            acao_k, fn = conhecida
            t = self.novo()
            return (f"({fn}({args_d}) if ({t} := {alvo}) is {acao_k} "
                    f"else R.chamar({t}, {tupla}, _d1))")
        # Uma ação acelerada é chamada direto; o resto passa por R.chamar.
        t, f = self.novo(), self.novo()
        return (f"({f}({args_d}) if ((({t} := {alvo}).__class__ is DFAction) "
                f"and ({f} := {t}.rapida_fn) is not None) "
                f"else R.chamar({t}, {tupla}, _d1))")

    def e_MethodCall(self, no, escopo, nivel):
        if no.kwargs or any(isinstance(a, ast.SpreadElement) for a in no.args):
            raise NaoSuportado("método com nome/espalhamento")
        nome = no.method
        args = [self.expr(a, escopo, nivel) for a in no.args]
        if nome in _MUTAM:
            alvo_py = self._alvo_mutavel(no.object, escopo)
            if alvo_py is None:
                raise NaoSuportado(f"método que muta: {nome}")
            if nome in ("append", "push") and len(args) == 1:
                if self.modo == "laco" and not self.ultima_da_volta:
                    self.usa_desfazer = True
                    return f"R.anexar({alvo_py}, ({args[0]}), DESFAZER)"
                t = self.novo()
                return (f"({t}.append({args[0]}) if ({t} := {alvo_py}).__class__ is list "
                        f"else R.anexar({t}, ({args[0]}), None))")
            if self.modo != "acao":
                # num laço só se desfaz o que tem caminho de volta
                raise NaoSuportado(f"método que muta num laço: {nome}")
            o = alvo_py
        else:
            if nome not in _METODOS_PUROS:
                raise NaoSuportado(f"método {nome}")
            o = self.expr(no.object, escopo, nivel)
        tupla = "(" + "".join(f"{a}, " for a in args) + ")"
        return f"R.metodo(({o}), {nome!r}, {tupla})"

    def acao_conhecida(self, nome, escopo):
        """A ação que 'nome' guarda AGORA, se ela é pura: chamada direto.

        A guarda é a identidade (`g_f is K[n]`): se alguém trocar o que o
        nome guarda, a chamada cai no caminho geral.
        """
        if self.fontes is None:
            return None
        dono, _py, _c = escopo.achar(nome)
        if dono is not None:
            return None
        try:
            valor = self.fontes.get(nome)
        except Exception:               # noqa: BLE001
            return None
        if valor.__class__.__name__ != "DFAction":
            return None
        if valor is self.acao_atual:
            return self.k(valor), "EU"
        fn = acao_pura(self.interp, valor)
        if fn is None:
            return None
        return self.k(valor), self.k(fn)

    def _alvo_mutavel(self, objeto, escopo):
        """O nome Python de uma coleção que este código pode mutar.

        Numa ação: só a coleção que nasceu aqui dentro (desfazer seria
        impossível, e a ação é executada de novo do começo). Num laço:
        qualquer nome — a mutação deixa o caminho de volta no DESFAZER.
        """
        if not isinstance(objeto, ast.Identifier):
            return None
        py = self.ler_nome(escopo, objeto.name)
        if self.modo == "acao" and py not in self.frescos:
            return None
        return py

    def e_ListComprehension(self, no, escopo, nivel):
        if len(no.clauses) != 1:
            raise NaoSuportado("compreensão com várias cláusulas")
        c = no.clauses[0]
        if getattr(c, "targets", None):
            raise NaoSuportado("compreensão com vários nomes")
        fonte = self.expr(c.source, escopo, nivel)
        interno = _Escopo(escopo, laco=True)
        var = f"c_{_seguro(c.var)}_{self.novo('c')[1:]}"
        interno.certos[c.var] = var
        corpo = self.expr(no.expression, interno, nivel)
        filtro = ""
        if c.condition is not None:
            filtro = " if " + self.verdade(c.condition, interno, nivel)
        return f"[{corpo} for {var} in R.itens(({fonte}), False){filtro}]"

    # ── instruções ───────────────────────────────────────────
    def bloco(self, instrucoes, escopo, nivel):
        if not instrucoes:
            self.emitir(nivel, "pass")
            return False
        termina = False
        for i in instrucoes:
            if termina:
                break                 # código depois de yield/halt/skip
            termina = self.instrucao(i, escopo, nivel)
        return termina

    def instrucao(self, no, escopo, nivel):
        classe = no.__class__.__name__
        f = getattr(self, "s_" + classe, None)
        if f is not None:
            return f(no, escopo, nivel)
        if classe in _EXPRESSOES_SOLTAS:
            self.emitir(nivel, self.expr(no, escopo, nivel))
            return False
        raise NaoSuportado(classe)

    def s_Assignment(self, no, escopo, nivel):
        if no.declared_type:
            raise NaoSuportado("anotação de tipo")
        alvo = no.target
        op = no.compound_op
        if isinstance(alvo, ast.Identifier):
            if op:
                v = self.expr(no.value, escopo, nivel)
                atual = self.ler_nome(escopo, alvo.name)
                fake = ast.BinaryOp(left=ast.Identifier(name="__x"), op=op,
                                    right=ast.Identifier(name="__y"))
                fake.line, fake.column = no.line, no.column
                t1, t2 = self.novo(), self.novo()
                self.emitir(nivel, f"{t2} = {v}")
                self.emitir(nivel, f"{t1} = {atual}")
                aop = _ARIT.get(op)
                if aop is not None:
                    novo = (f"(({t1} {aop} {t2}) if (({t1}.__class__ in NUM) & "
                            f"({t2}.__class__ in NUM)) else R.op({t1}, {op!r}, {t2}, {self.k(no)}))")
                else:
                    novo = f"R.op({t1}, {op!r}, {t2}, {self.k(no)})"
                self.escrever_nome(escopo, alvo.name, nivel, novo)
                return False
            v = self.expr(no.value, escopo, nivel)
            fresco = isinstance(no.value, (ast.ListLiteral, ast.DictLiteral,
                                           ast.ListComprehension))
            self.escrever_nome(escopo, alvo.name, nivel, v, fresco=fresco)
            return False
        if isinstance(alvo, ast.IndexAccess):
            obj = self._alvo_mutavel(alvo.object, escopo)
            if obj is None:
                raise NaoSuportado("escrita em coleção que não nasceu aqui")
            precisa_desfazer = self.modo == "laco" and not self.ultima_da_volta
            if precisa_desfazer:
                self.usa_desfazer = True
            i = self.expr(alvo.index, escopo, nivel)
            v = self.expr(no.value, escopo, nivel)
            ti, tv = self.novo(), self.novo()
            self.emitir(nivel, f"{tv} = {v}")
            self.emitir(nivel, f"{ti} = {i}")
            if op:
                aop = _ARIT.get(op)
                atual = self.novo()
                self.emitir(nivel, f"{atual} = R.ler({obj}, {ti}, {self.k(alvo)})")
                if aop is not None:
                    self.emitir(nivel, f"{tv} = (({atual} {aop} {tv}) if (({atual}.__class__ in NUM) & ({tv}.__class__ in NUM)) else R.op({atual}, {op!r}, {tv}, {self.k(no)}))")
                else:
                    self.emitir(nivel, f"{tv} = R.op({atual}, {op!r}, {tv}, {self.k(no)})")
            # o vault, em linha; o resto pelo runtime
            if precisa_desfazer:
                self.emitir(nivel, f"if {obj}.__class__ is dict and {ti}.__class__ in CHAVES:")
                self.emitir(nivel + 1, f"DESFAZER.append(({obj}.__setitem__, {ti}, {obj}[{ti}]) "
                                       f"if {ti} in {obj} else (APAGAR, {obj}, {ti}))")
                self.emitir(nivel + 1, f"{obj}[{ti}] = {tv}")
            else:
                self.emitir(nivel, f"if {obj}.__class__ is dict and {ti}.__class__ in CHAVES:")
                self.emitir(nivel + 1, f"{obj}[{ti}] = {tv}")
            self.emitir(nivel, "else:")
            self.emitir(nivel + 1, f"R.escrever({obj}, {ti}, {tv}, "
                                   f"{'DESFAZER' if precisa_desfazer else 'None'})")
            return False
        raise NaoSuportado("atribuição a " + alvo.__class__.__name__)

    def s_YieldStatement(self, no, escopo, nivel):
        if self.modo != "acao":
            raise NaoSuportado("yield num laço solto")
        v = "None" if no.value is None else self.expr(no.value, escopo, nivel)
        self.emitir(nivel, f"return {v}")
        return True

    def s_GivenBlock(self, no, escopo, nivel):
        ramos = [(no.condition, no.body)] + list(no.orif_blocks)
        antes_certos = dict(escopo.certos)
        resultados = []        # (certos depois do ramo, terminou?)
        for i, (cond, corpo) in enumerate(ramos):
            c = self.verdade(cond, escopo, nivel)
            self.emitir(nivel, ("if " if i == 0 else "elif ") + c + ":")
            escopo.certos = dict(antes_certos)
            termina = self.bloco(corpo, escopo, nivel + 1)
            resultados.append((escopo.certos, termina))
        if no.otherwise_body:
            self.emitir(nivel, "else:")
            escopo.certos = dict(antes_certos)
            termina = self.bloco(no.otherwise_body, escopo, nivel + 1)
            resultados.append((escopo.certos, termina))
        else:
            resultados.append((dict(antes_certos), False))
        vivos = [c for c, t in resultados if not t]
        if not vivos:
            escopo.certos = antes_certos
            return True
        novos = {}
        for certos, _t in resultados:
            for nome, py in certos.items():
                if nome not in antes_certos:
                    novos.setdefault(nome, set()).add(py)
        certos_final = dict(antes_certos)
        for nome, pys in novos.items():
            if len(pys) != 1:
                raise NaoSuportado(f"'{nome}' nasce com dois nomes")
            py = next(iter(pys))
            if all(nome in c for c in vivos):
                certos_final[nome] = py
            else:
                escopo.talvez[nome] = py
        escopo.certos = certos_final
        return False

    def _corpo_de_laco(self, corpo, escopo, nivel):
        interno = _Escopo(escopo, laco=True)
        self.profundidade_laco += 1
        self.bloco(corpo, interno, nivel)
        self.profundidade_laco -= 1
        return interno

    def s_CycleFromTo(self, no, escopo, nivel):
        ini = self.expr(no.start, escopo, nivel)
        fim = self.expr(no.end, escopo, nivel)
        passo = self.expr(no.step, escopo, nivel) if no.step else "1"
        var = f"l_{_seguro(no.var)}_{self.novo('v')[1:]}"
        interno = _Escopo(escopo, laco=True)
        interno.certos[no.var] = var
        # três inteiros viram um range do Python; o resto, um gerador com
        # a mesma conta do interpretador
        self.emitir(nivel, f"for {var} in R.faixa({ini}, {fim}, {passo}):")
        self.profundidade_laco += 1
        self.bloco(no.body, interno, nivel + 1)
        self.profundidade_laco -= 1
        return False

    def s_CycleIn(self, no, escopo, nivel):
        nomes = getattr(no, "vars", None) or []
        fonte = self.expr(no.collection, escopo, nivel)
        interno = _Escopo(escopo, laco=True)
        if nomes:
            if len(nomes) != 2:
                raise NaoSuportado("cycle com mais de dois nomes")
            item = self.novo("it")
            pys = [f"l_{_seguro(n)}_{self.novo('v')[1:]}" for n in nomes]
            for n, p in zip(nomes, pys):
                interno.certos[n] = p
            self.emitir(nivel, f"for {item} in R.itens(({fonte}), True):")
            self.emitir(nivel + 1, f"{', '.join(pys)} = R.par({item}, 2)")
        else:
            var = f"l_{_seguro(no.var)}_{self.novo('v')[1:]}"
            interno.certos[no.var] = var
            self.emitir(nivel, f"for {var} in R.itens(({fonte}), False):")
        self.profundidade_laco += 1
        self.bloco(no.body, interno, nivel + 1)
        self.profundidade_laco -= 1
        return False

    def s_PersistBlock(self, no, escopo, nivel):
        c = self.verdade(no.condition, escopo, nivel)
        self.emitir(nivel, f"while {c}:")
        self._corpo_de_laco(no.body, escopo, nivel + 1)
        return False

    def s_HaltStatement(self, no, escopo, nivel):
        if no.rotulo or self.profundidade_laco == 0:
            raise NaoSuportado("halt fora de laço ou com rótulo")
        if self.profundidade_laco == self.nivel_da_volta:
            # a volta que para também confirma o que fez
            self.emitir(nivel, "#CONFIRMAR#")
        self.emitir(nivel, "break")
        return True

    def s_SkipStatement(self, no, escopo, nivel):
        if no.rotulo or self.profundidade_laco == 0:
            raise NaoSuportado("skip fora de laço ou com rótulo")
        if self.profundidade_laco == self.nivel_da_volta:
            self.emitir(nivel, "#CONFIRMAR#")
            self.emitir(nivel, "#AVANCAR#")
        self.emitir(nivel, "continue")
        return True

    def s_AssertStatement(self, no, escopo, nivel):
        c = self.verdade(no.condition, escopo, nivel)
        self.emitir(nivel, f"if not {c}: raise Desistir")
        return False

    def s_OutStatement(self, no, escopo, nivel):
        if self.modo != "laco":
            raise NaoSuportado("out numa ação")
        partes = []
        for e in no.expressions:
            t = self.novo()
            x = self.expr(e, escopo, nivel)
            partes.append(f"({t} if (({t} := ({x})).__class__ is str) else PARA_TEXTO({t}))")
        self.usa_saida = True
        if len(partes) == 1:
            self.emitir(nivel, f"SAIDA.append({partes[0]})")
        else:
            self.emitir(nivel, f"SAIDA.append(' '.join(({', '.join(partes)},)))")
        return False


_EXPRESSOES_SOLTAS = {"FunctionCall", "MethodCall"}

_MUTAM = {"append", "push", "pop", "insert", "remove", "sort", "reverse",
          "extend", "clear", "add", "discard", "update", "set", "delete",
          "remove_at", "put"}

_METODOS_PUROS = {
    "length", "is_empty", "contains", "includes", "index", "index_of",
    "count", "first", "last", "take", "drop", "slice", "reversed", "sorted",
    "join", "unique", "upper", "lower", "trim", "strip", "split", "replace",
    "starts_with", "ends_with", "startswith", "endswith", "keys", "values",
    "items", "get", "has", "has_key", "capitalize", "title", "find",
    "repeat", "pad_left", "pad_right", "chars", "words", "lines",
    "is_digit", "is_alpha", "isdigit", "isalpha", "sum", "min", "max",
}


def _literal_numerico(no):
    return (no.__class__ is ast.IntegerLiteral and no.value.__class__ is int) \
        or (no.__class__ is ast.FloatLiteral and no.value.__class__ is float)


def _classe_do_literal(no):
    if no.__class__ is ast.IntegerLiteral and no.value.__class__ is int:
        return "int"
    if no.__class__ is ast.FloatLiteral and no.value.__class__ is float:
        return "float"
    if no.__class__ is ast.StringLiteral:
        return "str"
    return None


def _seguro(nome):
    return "".join(c if c.isalnum() or c == "_" else "_" for c in nome)


# ═══════════════════════════════════════════════════════════════
#  Ações puras
# ═══════════════════════════════════════════════════════════════

def _tipos_simples(interp, acao):
    """Os tipos dos parâmetros e do retorno, como conjuntos de classes.

    Só os embutidos que '_ACEITOS_POR_TIPO' conhece: qualquer outro
    tipo declarado faz a ação ficar de fora.
    """
    from .interpreter import _ACEITOS_POR_TIPO, Interpreter
    if acao.type_params or acao.type_bounds:
        raise NaoSuportado("genérico")

    def resolver(t):
        nome = Interpreter.TYPE_ALIASES.get(t)
        aceitos = _ACEITOS_POR_TIPO.get(nome)
        if aceitos is None:
            raise NaoSuportado(f"tipo {t}")
        return aceitos
    params = {p: resolver(t) for p, t in (acao.param_types or {}).items() if t}
    retorno = resolver(acao.return_type) if acao.return_type else None
    return params, retorno


def gerar_acao(interp, acao):
    """O texto Python de uma ação pura, ou NaoSuportado."""
    if acao.is_generator or acao.is_async or acao.extras is not None:
        raise NaoSuportado("forma de ação")
    if acao.dono is not None or acao.self_do_enum is not None:
        raise NaoSuportado("método")
    params, retorno = _tipos_simples(interp, acao)
    from .cauda import analisar
    if analisar(acao):
        # a recursão de cauda já tem caminho próprio, sem teto de quadros
        raise NaoSuportado("recursão de cauda")
    g = Gerador(interp, "acao")
    g.fontes = acao.closure
    g.acao_atual = acao
    topo = _Escopo(None)
    nomes_py = []
    for p in acao.params:
        py = f"p_{_seguro(p)}"
        topo.certos[p] = py
        nomes_py.append(py)
    padroes = []
    for p in acao.params:
        if p in acao.defaults:
            d = acao.defaults[p]
            if not isinstance(d, (ast.IntegerLiteral, ast.FloatLiteral,
                                  ast.StringLiteral, ast.BooleanLiteral,
                                  ast.VoidLiteral)):
                raise NaoSuportado("padrão calculado")
            padroes.append(p)
    if padroes:
        raise NaoSuportado("parâmetro com padrão")
    corpo = []
    g.linhas = corpo
    for p, aceitos in params.items():
        g.emitir(1, f"if {topo.certos[p]}.__class__ not in {g.k(aceitos)}: raise Desistir")
    g.emitir(1, "if _d > LIMITE: raise Desistir")
    g.emitir(1, "_d1 = _d + 1")
    marca = len(corpo)
    termina = g.bloco(acao.body, topo, 1)
    if not termina:
        g.emitir(1, "return None")
    for nome in params:
        if nome in g.atribuidos:
            raise NaoSuportado("parâmetro tipado reatribuído")
    # os nomes de fora são lidos UMA vez, na entrada: uma ação pura não
    # tem como mudá-los no meio
    # Um nome que mora no escopo da própria closure é lido direto do
    # dicionário dele — é o mais próximo, ninguém o sombreia. O resto
    # sobe a cadeia como o interpretador sobe.
    vizinhos = acao.closure.variables
    leituras = [(f"    {py} = G0[{nome!r}]" if nome in vizinhos
                 else f"    {py} = LER({nome!r})")
                for nome, py in g.fora_lidos.items()]
    corpo[marca:marca] = leituras
    texto = (f"def acao_{_seguro(acao.name)}({', '.join(nomes_py + ['_d'])}):\n"
             + "\n".join(corpo) + "\n")
    if retorno is not None:
        texto = _embrulhar_retorno(texto, g, retorno, acao)
    return texto, g


def _embrulhar_retorno(texto, g, aceitos, acao):
    linhas = texto.split("\n")
    saida = []
    for linha in linhas:
        corpo = linha.lstrip()
        if corpo.startswith("return "):
            recuo = linha[:len(linha) - len(corpo)]
            t = g.novo("r")
            saida.append(f"{recuo}{t} = {corpo[7:]}")
            saida.append(f"{recuo}if {t}.__class__ not in {g.k(aceitos)}: raise Desistir")
            saida.append(f"{recuo}return {t}")
        else:
            saida.append(linha)
    return "\n".join(saida)


def acao_pura(interp, acao):
    """A função rápida de uma ação, compilando se preciso. None se não dá."""
    fn = acao.rapida_fn
    if fn is not None:
        return fn
    if acao.rapida is False or acao.rapida is _GERANDO:
        return None
    acao.rapida = _GERANDO       # recursão mútua: a outra não espera esta
    try:
        texto, g = gerar_acao(interp, acao)
    except (NaoSuportado, RecursionError):
        acao.rapida = False
        return None
    rt = runtime_de(interp)
    closure = acao.closure
    ns = _namespace(rt, g)
    ns["LER"] = closure.get
    ns["G0"] = closure.variables
    ns["LIMITE"] = interp.MAX_CALL_DEPTH
    try:
        codigo = compile(texto, f"<acelerado {acao.name}>", "exec")
        exec(codigo, ns)
    except SyntaxError:
        acao.rapida = False
        return None
    fn = ns[f"acao_{_seguro(acao.name)}"]
    ns["EU"] = fn
    entrada = _Entrada(interp, acao, fn, sorted(g.atribuidos))
    entrada.ns = ns
    entrada.pesada = _e_pesada(acao)
    acao.rapida = entrada
    acao.rapida_fn = fn
    acao.texto_acelerado = texto
    return fn


def _e_pesada(acao):
    """Recursiva ou com laço: o trabalho por chamada pode ser grande.

    Só estas trocam para o nativo. Uma ação pequena chamada um milhão de
    vezes pelo degrau Python pagaria a ponte do ctypes (~1 µs) em cada
    uma — mais que a ação inteira custa no Python.
    """
    import dataclasses
    pesada = [False]

    def ver(no):
        if pesada[0]:
            return
        if isinstance(no, (ast.CycleFromTo, ast.CycleIn, ast.PersistBlock)):
            pesada[0] = True
            return
        if isinstance(no, ast.FunctionCall) and isinstance(no.callee, ast.Identifier) \
                and no.callee.name == acao.name:
            pesada[0] = True
            return
        if isinstance(no, list):
            for x in no:
                ver(x)
        elif isinstance(no, tuple):
            for x in no:
                ver(x)
        elif dataclasses.is_dataclass(no) and not isinstance(no, type):
            for f in dataclasses.fields(no):
                ver(getattr(no, f.name))
    ver(acao.body)
    return pesada[0]


_GERANDO = "gerando"


def _namespace(rt, g):
    from .interpreter import _COMPARACAO_RAPIDA  # noqa: F401  (só garante o import)
    return {
        "R": rt, "K": g.consts, "NUM": frozenset(_NUM),
        "CMPT": frozenset((int, float, bool, str)),
        "Desistir": Desistir, "DFAction": rt.DFAction,
        "DESFAZER": None, "PARA_TEXTO": rt.para_texto, "STR": str,
        # chaves cujo hash e igualdade nunca rodam código do usuário
        "CHAVES": frozenset((int, str, float, bool, type(None))),
        "APAGAR": _apagar_chave,
    }


class _Entrada:
    """A porta do interpretador para uma ação acelerada."""

    __slots__ = ("interp", "acao", "fn", "atribuidos", "desistencias", "ns",
                 "pesada", "nativas", "pedidas")

    def __init__(self, interp, acao, fn, atribuidos):
        self.interp = interp
        self.acao = acao
        self.fn = fn
        self.atribuidos = atribuidos
        self.desistencias = 0
        self.ns = None
        self.pesada = False
        self.nativas = {}        # assinatura de tipos -> Nativa
        self.pedidas = set()

    def _pedir_nativo(self, args):
        from . import nativo
        if not nativo.LIGADO:
            self.pesada = False
            return
        tipos = nativo.tipos_de(args)
        if tipos is None or tipos in self.pedidas:
            return
        self.pedidas.add(tipos)
        nativo.pedir(self.interp, self.acao, tipos, self._nativa_pronta)

    def _nativa_pronta(self, nativa):
        """Chamado pela thread que compilou: a próxima chamada é nativa."""
        self.nativas[nativa.tipos] = nativa
        python = self.fn
        tipos_de = _tipos_nativos

        def via_nativo(*args):
            d = args[-1]
            puros = args[:-1]
            n = self.nativas.get(tipos_de(puros))
            if n is not None:
                r = n.chamar(puros, d)
                if r is not _FALHOU_NATIVO[0]:
                    return r
            return python(*args)
        # A recursão que já está rodando no degrau Python chama 'EU' a
        # cada nível: trocar o nome troca o degrau no meio dela.
        self.ns["EU"] = via_nativo
        self.acao.rapida_fn = via_nativo

    def entrar(self, args):
        acao = self.acao
        # Um nome escrito pela ação que exista fora dela seria ESCRITO lá
        # pelo interpretador ('Environment.set' sobe a cadeia). Isso não
        # é puro: aí quem roda é o interpretador.
        if self.atribuidos:
            escopo = acao.closure
            while escopo is not None:
                variaveis = escopo.variables
                for nome in self.atribuidos:
                    if nome in variaveis and nome not in escopo.embutidas:
                        raise Desistir
                escopo = escopo.parent
        d = self.interp._por_thread.depth + 1
        if self.pesada:
            if self.nativas:
                from .nativo import _FALHOU
                n = self.nativas.get(_tipos_nativos(args))
                if n is not None:
                    r = n.chamar(args, d)
                    if r is not _FALHOU:
                        return r
            else:
                self._pedir_nativo(args)
        try:
            return self.fn(*args, d)
        except Desistir:
            self._desistiu()
            raise
        except Exception:
            self._desistiu()
            raise Desistir from None

    def _desistiu(self):
        self.desistencias += 1
        if self.desistencias >= TETO_DE_DESISTENCIAS:
            self.acao.rapida = False
            self.acao.rapida_fn = None


def _tipos_nativos(args):
    from .nativo import tipos_de
    return tipos_de(args)


class _FalhouPreguicoso(list):
    def __getitem__(self, i):
        from .nativo import _FALHOU
        return _FALHOU


_FALHOU_NATIVO = _FalhouPreguicoso()


def entrar_acao(interp, acao, args):
    """Chamado por '_call_action'. Devolve (True, valor) ou (False, None)."""
    rapida = acao.rapida
    if rapida is None or rapida is _GERANDO:
        if rapida is _GERANDO:
            return False, None
        acao.chamadas_lentas += 1
        if acao.chamadas_lentas < LIMIAR_DE_CHAMADAS:
            return False, None
        if acao_pura(interp, acao) is None:
            return False, None
        rapida = acao.rapida
    try:
        return True, rapida.entrar(args)
    except Desistir:
        return False, None




# ═══════════════════════════════════════════════════════════════
#  Laços
# ═══════════════════════════════════════════════════════════════
#
# Um laço é acelerado a partir da volta em que o interpretador o
# entrega, e devolvido na volta em que desistir. O código gerado tem o
# laço inteiro dentro de UM 'try'; o que torna a volta desfazível é o
# que ele guarda no começo de cada uma:
#
#   * as variáveis de fora que o corpo escreve (uma atribuição local);
#   * a saída de 'out', num buffer que só sai quando a volta termina;
#   * cada escrita em coleção, com o caminho de volta (DESFAZER).
#
# Os três só existem se o corpo os usa: um laço que soma não paga o
# buffer de saída nem o registro de desfazer.

def _nomes_do_no(no, saida):
    """Todo nome citado dentro de um nó — para saber quais existem fora."""
    import dataclasses
    if isinstance(no, ast.Identifier):
        saida.add(no.name)
        return
    if isinstance(no, (list, tuple)):
        for x in no:
            _nomes_do_no(x, saida)
        return
    if dataclasses.is_dataclass(no) and not isinstance(no, type):
        for f in dataclasses.fields(no):
            _nomes_do_no(getattr(no, f.name), saida)
        nome = getattr(no, "var", None)
        if isinstance(nome, str):
            saida.add(nome)
        for n in getattr(no, "vars", None) or []:
            if isinstance(n, str):
                saida.add(n)


def _onde_mora(env, nome):
    """O escopo onde 'nome' é variável — a mesma subida de 'Environment.set'."""
    e = env
    while e is not None:
        if nome in e.embutidas:
            return None
        if nome in e.variables:
            return e
        e = e.parent
    return None


def gerar_laco(interp, no, externos):
    """O texto Python de um laço, a partir de um ESTADO dado."""
    g = Gerador(interp, "laco", externos_existentes=externos)
    topo = _Escopo(None)
    corpo = []
    g.linhas = corpo
    nivel = 2                       # dentro de 'try:'
    g.profundidade_laco = 1
    g.nivel_da_volta = 1
    interno = _Escopo(topo, laco=True)

    if isinstance(no, ast.CycleFromTo):
        var = f"l_{_seguro(no.var)}_{g.novo('v')[1:]}"
        interno.certos[no.var] = var
        # R.faixa: um 'range' do Python quando os três são inteiros (sem
        # as quatro comparações por volta), e a conta do interpretador
        # quando não são. Numa desistência '_i' é a volta que desistiu.
        cabeca = ["_i = ESTADO['i']; _e = ESTADO['e']; _s = ESTADO['s']",
                  "for _i in R.faixa(_i, _e, _s):"]
        entrada = f"{var} = _i"
        avancar = None
        para_estado = ["ESTADO['i'] = _i"]
    elif isinstance(no, ast.CycleIn):
        nomes = getattr(no, "vars", None) or []
        if nomes:
            if len(nomes) != 2:
                raise NaoSuportado("cycle com mais de dois nomes")
            pys = [f"l_{_seguro(n)}_{g.novo('v')[1:]}" for n in nomes]
            for n, p in zip(nomes, pys):
                interno.certos[n] = p
            entrada = f"{', '.join(pys)} = R.par(_item, 2)"
        else:
            var = f"l_{_seguro(no.var)}_{g.novo('v')[1:]}"
            interno.certos[no.var] = var
            entrada = f"{var} = _item"
        cabeca = ["_it = ESTADO['it']", "for _item in _it:"]
        avancar = None
        para_estado = ["ESTADO['item'] = _item"]
    elif isinstance(no, ast.PersistBlock):
        cabeca = ["while True:"]
        entrada = None
        avancar = None
        para_estado = ["ESTADO['fase'] = _fase"]
    else:
        raise NaoSuportado(type(no).__name__)

    # o corpo — gerado primeiro, para saber o que ele usa
    linhas_corpo = []
    g.linhas = linhas_corpo
    if isinstance(no, ast.PersistBlock):
        g.emitir(nivel + 1, "_fase = 'condicao'")
        c = g.verdade(no.condition, topo, nivel + 1)
        g.emitir(nivel + 1, f"if not {c}: break")
        g.emitir(nivel + 1, "_fase = 'corpo'")
    elif entrada:
        g.emitir(nivel + 1, entrada)
    if no.body:
        g.bloco(no.body[:-1], interno, nivel + 1)
        g.ultima_da_volta = True
        g.instrucao(no.body[-1], interno, nivel + 1)
        g.ultima_da_volta = False
    else:
        g.emitir(nivel + 1, "pass")
    g.emitir(nivel + 1, "#CONFIRMAR#")
    if avancar:
        g.emitir(nivel + 1, avancar)

    escritos = sorted(g.fora_escritos)
    pys_escritos = [g.fora_lidos[n] for n in escritos]
    # Escrever de volta a cada volta só é preciso se o corpo chama alguma
    # ação: ela pode ler o nome lá fora. Sem chamada, basta no fim.
    por_volta = g.tem_chamada

    # Confirmar a volta: a saída sai, e o que está guardado passa a ser o
    # estado de agora. A guarda é tirada no FIM da volta, e não no
    # começo: o que falha entre duas voltas (o iterador, a condição) não
    # pode desfazer a volta anterior, que já terminou.
    confirmar = []
    if g.usa_saida:
        confirmar.append("for _linha in SAIDA: print(_linha)")
        confirmar.append("SAIDA.clear()")
    if por_volta:
        confirmar += [f"D_{py}[{n!r}] = {py}" for n, py in zip(escritos, pys_escritos)]
    confirmar += [f"{py}_g = {py}" for py in pys_escritos]
    if g.usa_desfazer:
        confirmar.append("DESFAZER.clear()")
    if isinstance(no, ast.CycleIn):
        # a volta terminou: uma falha agora é do iterador, não dela
        confirmar.append("_item = NADA")

    def expandir(linhas):
        saida = []
        for linha in linhas:
            corpo_linha = linha.lstrip()
            recuo = linha[:len(linha) - len(corpo_linha)]
            if corpo_linha == "#CONFIRMAR#":
                saida += [recuo + x for x in confirmar] or [recuo + "pass"]
            elif corpo_linha == "#AVANCAR#":
                if avancar:
                    saida.append(recuo + avancar)
            else:
                saida.append(linha)
        return saida

    texto = ["def laco(DONOS, ESTADO, _d):", "    _d1 = _d + 1"]
    for nome, py in g.fora_lidos.items():
        texto.append(f"    D_{py} = DONOS[{nome!r}]")
        texto.append(f"    {py} = D_{py}[{nome!r}]")
    texto += [f"    {py}_g = {py}" for py in pys_escritos]
    texto.append("    _fase = 'corpo'")
    texto.append("    _item = NADA")
    if g.usa_desfazer:
        texto.append("    DESFAZER = []")
    if g.usa_saida:
        texto.append("    SAIDA = []")
    texto += ["    " + x for x in cabeca[:-1]]
    texto.append("    try:")
    texto.append("        " + cabeca[-1])
    texto += expandir(linhas_corpo)
    texto.append("    except Exception:")
    if g.usa_desfazer:
        texto.append("        for _f, _a, _b in reversed(DESFAZER): _f(_a, _b)")
    for n, py in zip(escritos, pys_escritos):
        texto.append(f"        D_{py}[{n!r}] = {py}_g")
    if isinstance(no, ast.CycleIn):
        # Quem falhou foi o ITERADOR, e não uma volta: o erro é o do
        # programa, e sobe como está. Desistir aqui seria pior que
        # errado — um gerador que levantou está encerrado, e o laço
        # lento o acharia vazio e terminaria calado.
        texto.append("        if _item is NADA: raise")
    texto += ["        " + x for x in para_estado]
    texto.append("        raise Desistir from None")
    for n, py in zip(escritos, pys_escritos):
        texto.append(f"    D_{py}[{n!r}] = {py}")
    texto.append("    return True")
    return "\n".join(texto) + "\n", g


#: '_item' antes da primeira volta: nada a refazer.
NADA = object()


class _LacoCompilado:
    __slots__ = ("fn", "lidos", "escritos", "desistencias", "texto")


def laco_compilado(interp, no, env):
    """O laço acelerado para este nó, neste escopo — ou None."""
    cache = interp.__dict__.setdefault("_lacos_acelerados", {})
    nomes = getattr(no, "_nomes_do_laco", None)
    if nomes is None:
        nomes = set()
        _nomes_do_no(no, nomes)
        nomes = frozenset(nomes)
        no._nomes_do_laco = nomes
    externos = frozenset(n for n in nomes if _onde_mora(env, n) is not None)
    chave = (id(no), externos)
    pronto = cache.get(chave)
    if pronto is not None:
        return pronto or None
    try:
        texto, g = gerar_laco(interp, no, externos)
    except (NaoSuportado, RecursionError):
        cache[chave] = False
        cache.setdefault("_vivos", []).append(no)
        return None
    rt = runtime_de(interp)
    ns = _namespace(rt, g)
    ns["print"] = print
    ns["NADA"] = NADA
    try:
        exec(compile(texto, "<acelerado laço>", "exec"), ns)
    except SyntaxError:
        cache[chave] = False
        cache.setdefault("_vivos", []).append(no)
        return None
    lc = _LacoCompilado()
    lc.fn = ns["laco"]
    lc.lidos = tuple(g.fora_lidos)
    lc.escritos = frozenset(g.fora_escritos)
    lc.desistencias = 0
    lc.texto = texto
    cache[chave] = lc
    # o nó fica vivo junto do cache: o id não pode ser de mais ninguém
    cache.setdefault("_vivos", []).append(no)
    return lc


def rodar_laco(interp, no, env, estado):
    """Roda o laço acelerado a partir de 'estado'.

    Devolve True se ele terminou, False se uma volta desistiu (e então
    'estado' diz de onde continuar), None se este laço não acelera.
    """
    if no.__class__ is ast.CycleFromTo:
        # Só com os três limites inteiros: aí o cabeçalho é um 'range',
        # que nunca falha entre duas voltas. Com real, o laço fica no
        # interpretador — uma falha do cabeçalho depois de uma volta
        # confirmada não teria como dizer de onde continuar.
        for chave in ("i", "e", "s"):
            if estado.get(chave).__class__ is not int:
                return None
    lc = laco_compilado(interp, no, env)
    if lc is None:
        return None
    donos = {}
    for nome in lc.lidos:
        dono = _onde_mora(env, nome)
        if dono is None:
            return None
        if nome in lc.escritos:
            if nome in dono.constants:
                return None
            if dono.tipos is not None and nome in dono.tipos:
                return None
        donos[nome] = dono.variables
    d = interp._por_thread.depth + 1
    # O degrau nativo, quando o laço é numérico e o C está à mão.
    if no.__class__ is not ast.CycleIn:
        from . import nativo
        previstas = None
        if no.__class__ is ast.CycleFromTo:
            try:
                if estado["s"]:
                    previstas = (estado["e"] - estado["i"]) // estado["s"]
            except Exception:           # noqa: BLE001
                previstas = None
        ln = nativo.laco(interp, no, env, donos, previstas)
        if ln is not None:
            feito = ln.rodar(donos, estado, d)
            if feito:
                return True
            if feito is False and no.__class__ is ast.PersistBlock \
                    and estado.get("fase") == "corpo":
                return False
    try:
        lc.fn(donos, estado, d)
        return True
    except Desistir:
        lc.desistencias += 1
        if lc.desistencias >= TETO_DE_DESISTENCIAS:
            cache = interp.__dict__.get("_lacos_acelerados", {})
            for chave, valor in list(cache.items()):
                if valor is lc:
                    cache[chave] = False
        return False



# ═══════════════════════════════════════════════════════════════
#  Pipelines
# ═══════════════════════════════════════════════════════════════
#
# `xs >> sift x: … >> morph x: … >> distill a, v: … 0` é uma expressão
# pura quando os corpos são: cada estágio vira uma compreensão de lista
# (ou um laço, no 'distill') numa função só. Se ela desistir, nada
# aconteceu fora, e o compilador de fechamentos avalia o pipeline de novo.

def gerar_pipeline(interp, no, env):
    g = Gerador(interp, "acao")
    g.fontes = env
    topo = _Escopo(None)
    corpo = []
    g.linhas = corpo
    g.emitir(1, "_d1 = _d + 1")
    marca = len(corpo)
    atual = "dados"
    for n, op in enumerate(no.operations):
        destino = f"_e{n}"
        if isinstance(op, ast.SiftOperation) and not op.func_ref:
            interno = _Escopo(topo, laco=True)
            var = f"c_{_seguro(op.param)}_{n}"
            interno.certos[op.param] = var
            cond = g.verdade(op.condition, interno, 1)
            g.emitir(1, f"{destino} = [{var} for {var} in {atual} if {cond}]")
        elif isinstance(op, ast.MorphOperation) and not op.func_ref:
            interno = _Escopo(topo, laco=True)
            var = f"c_{_seguro(op.param)}_{n}"
            interno.certos[op.param] = var
            x = g.expr(op.expression, interno, 1)
            g.emitir(1, f"{destino} = [{x} for {var} in {atual}]")
        elif isinstance(op, ast.DistillOperation) and not op.func_ref:
            interno = _Escopo(topo, laco=True)
            acc = f"c_{_seguro(op.acc_param)}_{n}"
            val = f"c_{_seguro(op.val_param)}_{n}"
            interno.certos[op.acc_param] = acc
            interno.certos[op.val_param] = val
            if op.initial is not None:
                g.emitir(1, f"{acc} = {g.expr(op.initial, topo, 1)}")
                g.emitir(1, f"for {val} in {atual}:")
            else:
                g.emitir(1, f"{acc} = {atual}[0]")
                g.emitir(1, f"for {val} in {atual}[1:]:")
            x = g.expr(op.expression, interno, 2)
            g.emitir(2, f"{acc} = {x}")
            g.emitir(1, f"{destino} = {acc}")
        else:
            raise NaoSuportado(type(op).__name__)
        atual = destino
    g.emitir(1, f"return {atual}")
    leituras = [f"    {py} = LER({nome!r})" for nome, py in g.fora_lidos.items()]
    corpo[marca:marca] = leituras
    return "def pipeline(dados, LER, _d):\n" + "\n".join(corpo) + "\n", g


def pipeline_compilado(interp, no, env):
    cache = interp.__dict__.setdefault("_pipelines_acelerados", {})
    pronto = cache.get(id(no))
    if pronto is not None:
        return pronto or None
    try:
        texto, g = gerar_pipeline(interp, no, env)
        ns = _namespace(runtime_de(interp), g)
        ns["LIMITE"] = interp.MAX_CALL_DEPTH
        exec(compile(texto, "<acelerado pipeline>", "exec"), ns)
        fn = ns["pipeline"]
    except (NaoSuportado, RecursionError, SyntaxError):
        fn = False
    cache[id(no)] = fn
    cache.setdefault("_vivos", []).append(no)
    return fn or None


def rodar_pipeline(interp, no, env, dados):
    """O valor do pipeline, ou NADA se o caminho rápido desistiu."""
    fn = pipeline_compilado(interp, no, env)
    if fn is None:
        return NADA
    try:
        return fn(dados, env.get, interp._por_thread.depth + 1)
    except Exception:                   # noqa: BLE001
        return NADA
