"""O modo exato — código com efeito colateral, gerado como texto Python.

O acelerador (`acelerador.py`) só gera código para o que é PURO, porque a
segurança dele é desistir e refazer do começo. Um laço que chama
`conta.depositar(1)`, imprime ou escreve num campo não pode ser refeito:
o depósito aconteceria duas vezes.

Este modo nunca desiste. Cada operação tem um caminho rápido em linha —
só onde ele dá, comprovadamente, o mesmo valor do interpretador — e, no
resto, chama ALI MESMO o mesmo auxiliar que o compilador de fechamentos
chama: `_operar`, `_comparar`, `_ler_membro`, `_chamar_metodo`,
`_escrever_indice`… O erro sai do mesmo lugar, com a mesma linha, e cada
instrução gerada tem o mesmo 'protegido' de `compilador.py` em volta.

O ganho vem do que some: o fechamento por nó, a consulta ao dicionário de
escopo por variável local, o escopo novo por volta de laço.

A regra ao mexer aqui é a do `compilador.py`: espelhar o fechamento, e
não o `exec_`/`eval_`. Os dois divergem em detalhes — o `assert`, o
ternário e o `and`/`or` usam a verdade do Python, o `given` e o
`persist` usam `_verdade`; `x += v` lê o atual ANTES do lado direito —,
e o que roda por padrão é o fechamento.
"""

from __future__ import annotations

from . import ast_nodes as ast
from .acelerador import (Gerador, NaoSuportado, _Escopo, _seguro, _ARIT, _CMP,
                         _classe_do_literal, _literal_numerico)
from .errors import (ControlSignal, DataForgeError, IndexError_, RuntimeError_,
                     TypeError_, YieldSignal)


class _Falta:
    pass


FALTA = _Falta()


_CURTO = object()
_FALTA = object()
_DFInstance = None


def _metodo_curto(bp, nome):
    """A acao que 'obj.nome(…)' chama, se o atalho vale para ela; ou None.

    Guardada em 'cache_magico', que 'esquecer_caches' zera quando um
    metodo muda em execucao ('augment', 'Reflexo.definir_metodo'). O que
    muda por OBJETO — um campo com o nome do metodo, uma vigia — e
    conferido a cada chamada.
    """
    from .interpreter import DFAction
    if nome in bp.nao_publicos or bp.leitura_magica:
        return None
    acao = None
    for atual in bp.linhagem():
        if nome in atual.methods:
            acao = atual.methods[nome]
            break
        if nome in atual.statics:
            return None
    if not isinstance(acao, DFAction) or acao.extras is not None \
            or acao.param_types or acao.return_type \
            or getattr(acao, "is_generator", False) \
            or getattr(acao, "is_async", False):
        return None
    if acao.tem_cauda is None:
        from .cauda import analisar
        acao.tem_cauda = analisar(acao)
    if acao.tem_cauda:
        return None
    return acao


def _leitura_rapida(t, m, k):
    """'t.m' com o objeto já em 't': o caminho rápido de '_ler_membro_cru'.

    As mesmas condições da leitura de 'e_MemberAccess'. Um membro
    embutido ('fields', 'methods'…) vai sempre pelo caminho inteiro.
    """
    if m in _EMBUTIDOS:
        return f"R.membro({t}, {k}, ENV)"
    return (f"({t}._valores[{m!r}] if ({t}.__class__ is DFI and "
            f"{t}.blueprint.leitura_simples and {m!r} not in {t}.blueprint.nao_publicos "
            f"and {t}._indice is None and {m!r} in {t}._valores) "
            f"else R.membro({t}, {k}, ENV))")


class RuntimeExato:
    """Os auxiliares do código exato: sempre o método do interpretador."""

    def __init__(self, interp):
        global _DFInstance
        from .interpreter import DFInstance
        _DFInstance = DFInstance
        self.interp = interp
        self.DFInstance = DFInstance
        i = interp
        self.op = i._operar
        self.cmp = i._comparar
        self.un = i._aplicar_unario
        self.verdade = i._verdade
        self.pertence = i._pertence
        self.ler = i._ler_indice
        self.escrever = i._escrever_indice
        self.membro = i._ler_membro
        self.escrever_membro = i._escrever_membro
        self._chamar_metodo = i._chamar_metodo
        from .interpreter import (_METODOS_DE_CLUSTER, _METODOS_DE_TEXTO,
                                  _METODOS_DE_VAULT, _ligar_ao_objeto)
        self._tabelas = {list: _METODOS_DE_CLUSTER, str: _METODOS_DE_TEXTO,
                         dict: _METODOS_DE_VAULT}
        self._ligar = _ligar_ao_objeto
        self.chamar = i._call
        self._corpo = i._metodo_curto
        self.texto = i._to_str
        self.formatar = i._formatar
        self.traduzir = i._traduzir_excecao

    def metodo(self, obj, args, kwargs, no, env):
        """`obj.m(…)` — para lista, texto e vault, a tabela do interpretador.

        É o caminho que '_chamar_metodo_cru' faz para esses três, sem as
        camadas do meio: '_ler_membro' devolveria a função da tabela
        ligada ao objeto, e '_invocar' a chamaria traduzindo o erro pelo
        nome do método. Um vault de MÓDULO ('__name__' e o nome dentro)
        e qualquer outro objeto vão pelo caminho inteiro.
        """
        # O metodo de um blueprint SIMPLES vai direto ao corpo. O caminho
        # inteiro passa por cinco funcoes (a casca da posicao, o despacho
        # por tipo, a busca na MRO, '_call_action' e a aridade) e todas
        # respondem a mesma coisa para um metodo sem extras, sem tipos,
        # sem vigia e chamado com a quantidade exata de argumentos — o
        # caso de quase toda chamada. O que nao cabe aqui segue abaixo.
        if obj.__class__ is _DFInstance and not kwargs:
            bp = obj.blueprint
            chave = (_CURTO, no.method)
            acao = bp.cache_magico.get(chave, _FALTA)
            if acao is _FALTA:
                acao = bp.cache_magico[chave] = _metodo_curto(bp, no.method)
            if acao is not None and len(args) == len(acao.params) \
                    and acao.corpo_exato and bp.vigias is None \
                    and not obj._tem_campo(no.method):
                return self._corpo(acao, args, no, obj)
        tabela = self._tabelas.get(obj.__class__)
        if tabela is not None and not kwargs:
            nome = no.method
            f = tabela.get(nome)
            if f is not None and not (tabela is self._tabelas[dict]
                                      and "__name__" in obj and nome in obj):
                try:
                    return f(obj, *args)
                except (DataForgeError, ControlSignal):
                    raise
                except Exception as e:
                    try:
                        e.__df_alvo__ = self._ligar(f, obj)
                    except Exception:           # noqa: BLE001
                        pass
                    raise self._chamar_metodo_erro(e, no, nome) from None
        return self._chamar_metodo(obj, args, kwargs, no, env)

    def _chamar_metodo_erro(self, e, no, nome):
        erro = self.interp._traduzir_excecao(e, no, nome)
        if isinstance(erro, DataForgeError) and not erro.line:
            erro.line, erro.column = no.line, no.column
            erro.args = (erro.format(),)
        return erro

    @staticmethod
    def faixa(a, b, s):
        from .acelerador import Runtime
        return Runtime.faixa(a, b, s)

    def itens(self, colecao, nomes, no):
        """O que `_cycle_em` faz antes da primeira volta."""
        i = self.interp
        if isinstance(colecao, self.DFInstance):
            colecao = i._percorrer(colecao, no)
        if not hasattr(colecao, "__iter__"):
            raise TypeError_(
                f"Cannot cycle over {i._type_of(colecao)}: "
                f"expected a Cluster, Vault or String",
                no.line, no.column)
        return i._itens_do_laco(colecao, nomes)

    def espalhar(self, nomes, item, no):
        """`cycle a, b in …`: os valores, pela regra de `_espalhar_no_laco`."""
        caixa = _Caixa()
        self.interp._espalhar_no_laco(nomes, item, caixa, no)
        return tuple(caixa.valores[n] for n in nomes)

    def ler_talvez(self, obj, indice, no, env):
        """O lado esquerdo de um `??` por índice: ausente é FALTA."""
        try:
            return self.interp._ler_indice(obj, indice, no, env)
        except IndexError_:
            return FALTA

    @staticmethod
    def indulgente(ler):
        """O lado esquerdo de um `??` com leitura: ausente é FALTA."""
        try:
            return ler()
        except IndexError_:
            return FALTA

    def membro_talvez(self, obj, no, env):
        try:
            return self.interp._ler_membro(obj, no, env)
        except IndexError_:
            return FALTA

    def composta_indice(self, direita, obj, idx, op, alvo, no, env):
        """`v[k] += x` — a mesma ordem e as mesmas mensagens de
        `_atribuicao_composta` (o fechamento recua para ela)."""
        i = self.interp
        from .interpreter import _SEM_MAGICO
        from .errors import NotIndexableError
        if isinstance(obj, self.DFInstance):
            atual = i._chamar_magico(obj, "__getitem__", [idx], alvo)
            if atual is _SEM_MAGICO:
                raise NotIndexableError(
                    f"'{obj.blueprint.name}' does not accept '[ ]'.",
                    alvo.line, alvo.column,
                    dica="declare  action __getitem__(chave):",
                    doc="oop/magicos")
            novo = i._operar(atual, op, direita, no, env)
            i._chamar_magico(obj, "__setitem__", [idx, novo], alvo)
            return novo
        try:
            atual = obj[idx]
        except KeyError:
            raise i._erro_chave(obj, idx, alvo)
        except IndexError:
            raise i._erro_indice(obj, idx, alvo)
        novo = i._operar(atual, op, direita, no, env)
        obj[idx] = novo
        return novo

    def falha_assert(self, no, env, locais, mensagem):
        """O erro do `assert`, com a explicação que olha os valores.

        A explicação avalia as partes da condição num escopo: os nomes
        locais do código gerado são postos num escopo filho, só aqui —
        no caminho de erro.
        """
        from .environment import Environment
        escopo = Environment(parent=env, name="<assert>")
        escopo.variables.update(locais)
        texto = self.interp._to_str(mensagem) if no.message else "Assertion failed"
        return RuntimeError_(texto, no.line, no.column,
                             nota=self.interp._explicar_assert(no.condition, escopo))

    def corrigir(self, erro, no):
        """O que o 'protegido' de `compilador.py` faz com um erro da linguagem."""
        if not erro.line:
            erro.line, erro.column = no.line, no.column
            erro.args = (erro.format(),)


class _Caixa:
    """Um escopo de mentira: `_espalhar_no_laco` só chama `set_local`."""

    def __init__(self):
        self.valores = {}

    def set_local(self, nome, valor):
        self.valores[nome] = valor


def runtime_de(interp):
    rt = getattr(interp, "_exato_rt", None)
    if rt is None:
        rt = interp._exato_rt = RuntimeExato(interp)
    return rt


# ═══════════════════════════════════════════════════════════════
#  O gerador
# ═══════════════════════════════════════════════════════════════

class GeradorExato(Gerador):
    """O mesmo gerador, com outra regra: nada desiste, tudo é exato."""

    def __init__(self, interp, legiveis, escreviveis):
        super().__init__(interp, "laco", externos_existentes=escreviveis)
        self.legiveis = legiveis          # nomes que existem fora (leitura)
        self.escreviveis = escreviveis    # nomes que são VARIÁVEL fora
        self.no_atual = None

    # ── nomes ────────────────────────────────────────────────
    def ler_nome(self, escopo, nome):
        if nome in ("self", "this", "root", "__dono__"):
            # num laço de método, 'self' é um nome de fora como os outros
            if nome == "root":
                raise NaoSuportado("root")
        dono, py, certo = escopo.achar(nome)
        if dono is not None:
            if not certo:
                raise NaoSuportado(f"'{nome}' talvez exista")
            return py
        if nome not in self.legiveis:
            raise NaoSuportado(f"'{nome}' não existe fora")
        self.fora_lidos.setdefault(nome, f"g_{_seguro(nome)}")
        return f"D_{_seguro(nome)}[{nome!r}]"

    def escrever_nome(self, escopo, nome, nivel, valor_py, fresco=False):
        if nome in ("self", "this", "root", "__dono__"):
            raise NaoSuportado(nome)
        dono, py, certo = escopo.achar(nome)
        self.atribuidos.add(nome)
        if dono is not None and not certo:
            if dono is not escopo:
                raise NaoSuportado(f"'{nome}' talvez exista fora do bloco")
            del dono.talvez[nome]
            dono.certos[nome] = py
        if dono is None:
            if nome in self.escreviveis:
                self.fora_lidos.setdefault(nome, f"g_{_seguro(nome)}")
                self.fora_escritos.add(nome)
                self.emitir(nivel, f"D_{_seguro(nome)}[{nome!r}] = {valor_py}")
                return None
            py = f"l_{_seguro(nome)}_{self.novo('v')[1:]}"
            escopo.certos[nome] = py
            self.emitir(nivel, f"{py} = {valor_py}")
            return py
        self.emitir(nivel, f"{py} = {valor_py}")
        return py

    # ── expressões ───────────────────────────────────────────
    def e_BinaryOp(self, no, escopo, nivel):
        a = self.expr(no.left, escopo, nivel)
        b = self.expr(no.right, escopo, nivel)
        k = self.k(no)
        op = _ARIT.get(no.op)
        ta, tb = self.novo(), self.novo()
        geral = f"R.op({ta}, {no.op!r}, {tb}, {k}, ENV)"
        if op is None or no.op == "**":
            return f"R.op(({a}), {no.op!r}, ({b}), {k}, ENV)"
        guarda = f"((({ta} := ({a})).__class__ in NUM) & (({tb} := ({b})).__class__ in NUM))"
        if no.op in ("/", "%"):
            # o zero vai ao auxiliar, que desenha o erro certo
            guarda = f"({guarda} and {tb} != 0)"
        return f"(({ta} {op} {tb}) if {guarda} else {geral})"

    def e_ComparisonOp(self, no, escopo, nivel):
        a = self.expr(no.left, escopo, nivel)
        b = self.expr(no.right, escopo, nivel)
        k = self.k(no)
        op = _CMP.get(no.op)
        if op is None:
            return f"R.cmp(({a}), {no.op!r}, ({b}), {k}, ENV)"
        lit = _classe_do_literal(no.right)
        if lit is not None and _classe_do_literal(no.left) is None:
            ta = self.novo()
            return (f"(({ta} {op} {b}) if (({ta} := ({a})).__class__ is {lit}) "
                    f"else R.cmp({ta}, {no.op!r}, {b}, {k}, ENV))")
        ta, tb = self.novo(), self.novo()
        return (f"(({ta} {op} {tb}) if ((({ta} := ({a})).__class__ is "
                f"({tb} := ({b})).__class__) and {ta}.__class__ in CMPT) "
                f"else R.cmp({ta}, {no.op!r}, {tb}, {k}, ENV))")

    def verdade(self, no, escopo, nivel):
        """A decisão de 'given' e 'persist': `_verdade` do valor."""
        if no.__class__ is ast.BooleanLiteral:
            return "True" if no.value else "False"
        return self._verdade_de(no, escopo, nivel)

    def _verdade_de(self, no, escopo, nivel):
        t = self.novo()
        x = self.expr(no, escopo, nivel)
        return f"({t} if (({t} := ({x})).__class__ is bool) else R.verdade({t}, {self.k(no)}))"

    def e_LogicalOp(self, no, escopo, nivel):
        # o fechamento decide pela verdade do PYTHON e devolve o valor
        a = self.expr(no.left, escopo, nivel)
        b = self.expr(no.right, escopo, nivel)
        t = self.novo()
        if no.op == "and":
            return f"(({b}) if ({t} := ({a})) else {t})"
        if no.op == "or":
            return f"({t} if ({t} := ({a})) else ({b}))"
        raise NaoSuportado("LogicalOp " + no.op)

    def e_NotOp(self, no, escopo, nivel):
        return f"(not {self._verdade_de(no.operand, escopo, nivel)})"

    def e_UnaryOp(self, no, escopo, nivel):
        if no.op not in ("-", "+", "~"):
            raise NaoSuportado("unário")
        x = self.expr(no.operand, escopo, nivel)
        t = self.novo()
        if no.op == "-":
            return (f"((-{t}) if (({t} := ({x})).__class__ is int or "
                    f"{t}.__class__ is float) else R.un({t}, '-', {self.k(no)}))")
        return f"R.un(({x}), {no.op!r}, {self.k(no)})"

    def e_TernaryExpression(self, no, escopo, nivel):
        c = self.expr(no.condition, escopo, nivel)
        a = self.expr(no.then_value, escopo, nivel)
        b = self.expr(no.else_value, escopo, nivel)
        return f"(({a}) if ({c}) else ({b}))"

    def e_IndexAccess(self, no, escopo, nivel):
        o = self.expr(no.object, escopo, nivel)
        i = self.expr(no.index, escopo, nivel)
        to, ti, tv = self.novo(), self.novo(), self.novo()
        k = self.k(no)
        # cluster por inteiro dentro do alcance, e vault por chave presente:
        # o mesmo 'obj[index]' que '_ler_indice' faz; o resto, por ele
        return (f"({to}[{ti}] if ((({to} := ({o})).__class__ is list) & "
                f"(({ti} := ({i})).__class__ is int) and -len({to}) <= {ti} < len({to})) "
                f"else {tv} if ({to}.__class__ is dict and {ti}.__class__ in CHAVES and "
                f"({tv} := {to}.get({ti}, FALTA)) is not FALTA) "
                f"else R.ler({to}, {ti}, {k}, ENV))")

    def e_MembershipOp(self, no, escopo, nivel):
        el = self.expr(no.element, escopo, nivel)
        rec = self.expr(no.container, escopo, nivel)
        return f"R.pertence(({el}), ({rec}), {bool(no.negated)!r}, {self.k(no)})"

    def e_MemberAccess(self, no, escopo, nivel):
        o = self.expr(no.object, escopo, nivel)
        m = no.member
        k = self.k(no)
        if m in ("blueprint_name", "fields", "methods"):
            return f"R.membro(({o}), {k}, ENV)"
        t = self.novo()
        # o caminho rápido de '_ler_membro_cru', com as mesmas condições
        return (f"({t}._valores[{m!r}] if (({t} := ({o})).__class__ is DFI and "
                f"{t}.blueprint.leitura_simples and {m!r} not in {t}.blueprint.nao_publicos "
                f"and {t}._indice is None and {m!r} in {t}._valores) "
                f"else R.membro({t}, {k}, ENV))")

    def e_MethodCall(self, no, escopo, nivel):
        if no.kwargs or any(isinstance(a, ast.SpreadElement) for a in no.args):
            raise NaoSuportado("método com nome/espalhamento")
        o = self.expr(no.object, escopo, nivel)
        args = [self.expr(a, escopo, nivel) for a in no.args]
        self.tem_chamada = True
        if no.method in ("append", "push") and len(args) == 1:
            # a entrada da tabela é 'obj.append(item)', e devolve void
            t = self.novo()
            return (f"({t}.append({args[0]}) if ({t} := ({o})).__class__ is list "
                    f"else R.metodo({t}, [{args[0]}], {{}}, {self.k(no)}, ENV))")
        return f"R.metodo(({o}), [{', '.join(args)}], {{}}, {self.k(no)}, ENV)"

    def e_FunctionCall(self, no, escopo, nivel):
        if no.kwargs or any(isinstance(a, ast.SpreadElement) for a in no.args):
            raise NaoSuportado("chamada com nome/espalhamento")
        alvo = self.expr(no.callee, escopo, nivel)
        args = [self.expr(a, escopo, nivel) for a in no.args]
        self.tem_chamada = True
        return f"R.chamar(({alvo}), [{', '.join(args)}], {{}}, {self.k(no)}, ENV)"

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
                partes.append(f"({t} if (({t} := ({x})).__class__ is str) else "
                              f"STR({t}) if {t}.__class__ is int else R.texto({t}))")
        if not partes:
            return "''"
        return "''.join((" + ", ".join(partes) + ",))"

    def e_CoalesceOp(self, no, escopo, nivel):
        """`a ?? b` — como o fechamento: com uma leitura por índice ou
        membro à esquerda, a ausência em QUALQUER ponto dela conta como
        void (`ev["pr"]["numero"] ?? void` com 'pr' faltando)."""
        t = self.novo()
        b = self.expr(no.right, escopo, nivel)
        a = self.expr(no.left, escopo, nivel)
        if isinstance(no.left, (ast.IndexAccess, ast.MemberAccess)):
            # o lado esquerdo inteiro dentro da tolerância: uma função sem
            # argumento, para o IndexError_ de dentro dela ser apanhado
            return (f"(({b}) if ((({t} := R.indulgente(lambda: ({a}))) is FALTA) "
                    f"or {t} is None) else {t})")
        return f"(({b}) if (({t} := ({a})) is None) else {t})"

    def e_ListComprehension(self, no, escopo, nivel):
        raise NaoSuportado("compreensão no modo exato")

    # ── instruções: cada uma com o 'protegido' do compilador ──
    def instrucao(self, no, escopo, nivel):
        marca = len(self.linhas)
        self.emitir(nivel, "try:")
        termina = super().instrucao(no, escopo, nivel + 1)
        k = self.k(no)
        if termina and self.linhas[-1].strip() in ("break", "continue") \
                or self.linhas[-1].strip().startswith(("return", "raise YieldSignal")):
            pass
        self.emitir(nivel, "except DFERRO as _erro:")
        self.emitir(nivel + 1, f"R.corrigir(_erro, {k})")
        self.emitir(nivel + 1, "raise")
        self.emitir(nivel, "except SINAL:")
        self.emitir(nivel + 1, "raise")
        self.emitir(nivel, "except Exception as _erro:")
        self.emitir(nivel + 1, f"raise R.traduzir(_erro, {k}) from None")
        del marca
        return termina

    def s_Assignment(self, no, escopo, nivel):
        if no.declared_type:
            raise NaoSuportado("anotação de tipo")
        alvo = no.target
        op = no.compound_op
        k = self.k(no)
        if isinstance(alvo, ast.Identifier):
            if op:
                atual = self.ler_nome(escopo, alvo.name)
                t1, t2 = self.novo(), self.novo()
                self.emitir(nivel, f"{t1} = {atual}")          # o atual primeiro
                self.emitir(nivel, f"{t2} = {self.expr(no.value, escopo, nivel)}")
                aop = _ARIT.get(op)
                if aop is not None and op not in ("**", "/", "%"):
                    novo = (f"(({t1} {aop} {t2}) if (({t1}.__class__ in NUM) & "
                            f"({t2}.__class__ in NUM)) else R.op({t1}, {op!r}, {t2}, {k}, ENV))")
                else:
                    novo = f"R.op({t1}, {op!r}, {t2}, {k}, ENV)"
                self.escrever_nome(escopo, alvo.name, nivel, novo)
                return False
            from .interpreter import _NASCE_AQUI
            if isinstance(no.value, _NASCE_AQUI) and alvo.name in self.escreviveis \
                    and escopo.achar(alvo.name)[0] is None:
                # 'novo' só importa para coleção tipada, e o escopo dono com
                # tipos já ficou de fora na entrada
                pass
            self.escrever_nome(escopo, alvo.name, nivel, self.expr(no.value, escopo, nivel))
            return False
        if isinstance(alvo, ast.MemberAccess):
            o = self.expr(alvo.object, escopo, nivel)
            if op:
                to, t2 = self.novo(), self.novo()
                self.emitir(nivel, f"{to} = {o}")
                self.emitir(nivel, f"{t2} = {_leitura_rapida(to, alvo.member, self.k(alvo))}")
                v = self.expr(no.value, escopo, nivel)
                self.emitir(nivel, f"R.escrever_membro({to}, {alvo.member!r}, "
                                   f"R.op({t2}, {op!r}, ({v}), {k}, ENV), {k}, ENV, {self.k(alvo)})")
                return False
            to = self.novo()
            self.emitir(nivel, f"{to} = {o}")
            v = self.expr(no.value, escopo, nivel)
            self.emitir(nivel, f"R.escrever_membro({to}, {alvo.member!r}, ({v}), {k}, ENV, {self.k(alvo)})")
            return False
        if isinstance(alvo, ast.IndexAccess):
            if op:
                tv, to, ti = self.novo(), self.novo(), self.novo()
                self.emitir(nivel, f"{tv} = {self.expr(no.value, escopo, nivel)}")
                self.emitir(nivel, f"{to} = {self.expr(alvo.object, escopo, nivel)}")
                self.emitir(nivel, f"{ti} = {self.expr(alvo.index, escopo, nivel)}")
                self.emitir(nivel, f"R.composta_indice({tv}, {to}, {ti}, {op!r}, "
                                   f"{self.k(alvo)}, {k}, ENV)")
                return False
            tv, to, ti = self.novo(), self.novo(), self.novo()
            self.emitir(nivel, f"{tv} = {self.expr(no.value, escopo, nivel)}")   # o valor primeiro
            self.emitir(nivel, f"{to} = {self.expr(alvo.object, escopo, nivel)}")
            self.emitir(nivel, f"{ti} = {self.expr(alvo.index, escopo, nivel)}")
            self.emitir(nivel, f"if {to}.__class__ is dict and {ti}.__class__ in CHAVES: {to}[{ti}] = {tv}")
            self.emitir(nivel, f"else: R.escrever({to}, {ti}, {tv}, {k})")
            return False
        raise NaoSuportado("atribuição a " + alvo.__class__.__name__)

    def s_OutStatement(self, no, escopo, nivel):
        partes = []
        for e in no.expressions:
            t = self.novo()
            x = self.expr(e, escopo, nivel)
            partes.append(f"({t} if (({t} := ({x})).__class__ is str) else R.texto({t}))")
        if len(partes) == 1:
            self.emitir(nivel, f"print({partes[0]})")
        else:
            self.emitir(nivel, f"print(' '.join(({', '.join(partes)},)))")
        return False

    def s_AssertStatement(self, no, escopo, nivel):
        c = self.expr(no.condition, escopo, nivel)
        visiveis = {}
        e = escopo
        while e is not None:
            for nome, py in e.certos.items():
                visiveis.setdefault(nome, py)
            e = e.pai
        locais = "{" + ", ".join(f"{n!r}: {p}" for n, p in visiveis.items()) + "}"
        m = self.expr(no.message, escopo, nivel) if no.message is not None else "None"
        self.emitir(nivel, f"if not ({c}): raise R.falha_assert({self.k(no)}, ENV, {locais}, {m})")
        return False

    def s_YieldStatement(self, no, escopo, nivel):
        from .cauda import MARCA
        if not self.dentro_de_acao or getattr(no, MARCA, None) is not None:
            raise NaoSuportado("yield")
        v = "None" if no.value is None else self.expr(no.value, escopo, nivel)
        self.emitir(nivel, f"raise YieldSignal({v})")
        return True

    def s_CycleIn(self, no, escopo, nivel):
        nomes = getattr(no, "vars", None) or []
        fonte = self.expr(no.collection, escopo, nivel)
        interno = _Escopo(escopo, laco=True)
        k = self.k(no)
        if nomes:
            item = self.novo("it")
            pys = [f"l_{_seguro(n)}_{self.novo('v')[1:]}" for n in nomes]
            for n, p in zip(nomes, pys):
                interno.certos[n] = p
            self.emitir(nivel, f"for {item} in R.itens(({fonte}), {list(nomes)!r}, {k}):")
            self.emitir(nivel + 1, f"{', '.join(pys)}{',' if len(pys) == 1 else ''} = "
                                   f"R.espalhar({list(nomes)!r}, {item}, {k})")
        else:
            var = f"l_{_seguro(no.var)}_{self.novo('v')[1:]}"
            interno.certos[no.var] = var
            self.emitir(nivel, f"for {var} in R.itens(({fonte}), [], {k}):")
        self.profundidade_laco += 1
        self.bloco(no.body, interno, nivel + 1)
        self.profundidade_laco -= 1
        return False


# ═══════════════════════════════════════════════════════════════
#  Laços: o resto do laço, a partir de uma volta, sem desistir
# ═══════════════════════════════════════════════════════════════

def _onde_le(env, nome):
    """O escopo em que 'nome' é ENCONTRADO numa leitura (embutidas inclusive)."""
    e = env
    while e is not None:
        if nome in e.variables:
            return e
        e = e.parent
    return None


def _onde_escreve(env, nome):
    """O escopo em que 'nome := …' escreveria — a subida de 'Environment.set'."""
    e = env
    while e is not None:
        if nome in e.embutidas:
            return None
        if nome in e.variables:
            return e
        e = e.parent
    return None


def gerar_laco(interp, no, legiveis, escreviveis, dentro_de_acao):
    g = GeradorExato(interp, legiveis, escreviveis)
    g.dentro_de_acao = dentro_de_acao
    topo = _Escopo(None)
    interno = _Escopo(topo, laco=True)
    corpo = []
    g.linhas = corpo
    g.profundidade_laco = 1
    nivel = 2
    if isinstance(no, ast.CycleFromTo):
        var = f"l_{_seguro(no.var)}_{g.novo('v')[1:]}"
        interno.certos[no.var] = var
        cabeca = ["_i = ESTADO['i']; _e = ESTADO['e']; _s = ESTADO['s']",
                  f"for {var} in R2.faixa(_i, _e, _s):"]
    elif isinstance(no, ast.CycleIn):
        nomes = getattr(no, "vars", None) or []
        k = g.k(no)
        if nomes:
            pys = [f"l_{_seguro(n)}_{g.novo('v')[1:]}" for n in nomes]
            for n, p in zip(nomes, pys):
                interno.certos[n] = p
            cabeca = ["_it = ESTADO['it']", "for _item in _it:"]
            g.emitir(nivel, f"{', '.join(pys)}{',' if len(pys) == 1 else ''} = "
                            f"R.espalhar({list(nomes)!r}, _item, {k})")
        else:
            var = f"l_{_seguro(no.var)}_{g.novo('v')[1:]}"
            interno.certos[no.var] = var
            cabeca = ["_it = ESTADO['it']", f"for {var} in _it:"]
    elif isinstance(no, ast.PersistBlock):
        cabeca = ["while True:"]
        c = g.verdade(no.condition, topo, nivel)
        g.emitir(nivel, f"if not {c}: break")
    else:
        raise NaoSuportado(type(no).__name__)
    g.bloco(no.body, interno, nivel)
    texto = ["def laco(DONOS, ESTADO, ENV):"]
    for nome in g.fora_lidos:
        texto.append(f"    D_{_seguro(nome)} = DONOS[{nome!r}]")
    texto += ["    " + x for x in cabeca[:-1]]
    texto.append("    " + cabeca[-1])
    texto += corpo
    texto.append("    return True")
    return "\n".join(texto) + "\n", g


class _LacoExato:
    __slots__ = ("fn", "lidos", "escritos", "texto")


def laco_exato(interp, no, env, dentro_de_acao):
    cache = interp.__dict__.setdefault("_lacos_exatos", {})
    nomes = getattr(no, "_nomes_do_laco", None)
    if nomes is None:
        from .acelerador import _nomes_do_no
        nomes = set()
        _nomes_do_no(no, nomes)
        nomes = frozenset(nomes)
        no._nomes_do_laco = nomes
    legiveis = frozenset(n for n in nomes if _onde_le(env, n) is not None)
    escreviveis = frozenset(n for n in nomes if _onde_escreve(env, n) is not None)
    chave = (id(no), legiveis, escreviveis, dentro_de_acao)
    pronto = cache.get(chave)
    if pronto is not None:
        return pronto or None
    try:
        texto, g = gerar_laco(interp, no, legiveis, escreviveis, dentro_de_acao)
        ns = {
            "R": runtime_de(interp), "K": g.consts, "NUM": frozenset((int, float, bool)),
            "CMPT": frozenset((int, float, bool, str)),
            "CHAVES": frozenset((int, str, float, bool, type(None))),
            "FALTA": FALTA, "STR": str, "print": print, "YieldSignal": YieldSignal,
            "DFERRO": DataForgeError, "SINAL": ControlSignal,
        }
        from .acelerador import Runtime
        from .interpreter import DFInstance
        ns["R2"] = Runtime
        ns["DFI"] = DFInstance
        exec(compile(texto, "<exato laço>", "exec"), ns)
        lc = _LacoExato()
        lc.fn = ns["laco"]
        lc.lidos = tuple(g.fora_lidos)
        lc.escritos = frozenset(g.fora_escritos)
        lc.texto = texto
    except (NaoSuportado, RecursionError, SyntaxError):
        lc = False
    cache[chave] = lc
    cache.setdefault("_vivos", []).append(no)
    return lc or None


def rodar_laco(interp, no, env, estado):
    """O resto do laço, no modo exato. True se rodou; None se não dá."""
    if no.__class__ is ast.CycleFromTo:
        for chave in ("i", "e", "s"):
            if estado.get(chave).__class__ is not int:
                return None
    dentro_de_acao = _dentro_de_acao(env)
    lc = laco_exato(interp, no, env, dentro_de_acao)
    if lc is None:
        return None
    donos = {}
    for nome in lc.lidos:
        dono = _onde_le(env, nome)
        if dono is None:
            return None
        if nome in lc.escritos:
            dono_w = _onde_escreve(env, nome)
            if dono_w is not dono or nome in dono.constants \
                    or (dono.tipos is not None and nome in dono.tipos):
                return None
        donos[nome] = dono.variables
    lc.fn(donos, estado, env)
    return True


def _dentro_de_acao(env):
    e = env
    while e is not None:
        if e.name.startswith("<action"):
            return True
        e = e.parent
    return False


# ═══════════════════════════════════════════════════════════════
#  O corpo inteiro de uma ação ou método
# ═══════════════════════════════════════════════════════════════
#
# O corpo compilado em fechamentos devolve o valor LEVANTANDO um
# 'YieldSignal' — uma exceção do Python por chamada, ~1 µs, em toda ação
# que devolve alguma coisa. Aqui o corpo é uma função Python comum: os
# parâmetros e as variáveis são locais dela, e 'yield' é 'return'.
#
# Ela roda DENTRO de '_corpo_da_acao', no escopo que ele criou — a pilha,
# o teto de quadros, o arquivo corrente, o 'defer' e a conferência do
# retorno continuam lá, iguais. Só o corpo muda de forma.

class GeradorCorpo(GeradorExato):
    """O modo exato para um corpo de ação: os nomes de fora são DINÂMICOS.

    Num laço, quem é de fora é conhecido na entrada. Numa ação, o escopo
    de fora é o da closure, e ele muda entre as chamadas — então a leitura
    é 'ENV.get' (a subida de sempre) e a escrita 'ENV.set'.
    """

    def __init__(self, interp, parametros):
        super().__init__(interp, frozenset(), frozenset())
        self.parametros = parametros

    def ler_nome(self, escopo, nome):
        if nome == "root":
            raise NaoSuportado("root")
        dono, py, certo = escopo.achar(nome)
        if dono is not None:
            if not certo:
                raise NaoSuportado(f"'{nome}' talvez exista")
            return py
        return f"LER({nome!r})"

    def escrever_nome(self, escopo, nome, nivel, valor_py, fresco=False):
        if nome in ("self", "this", "root", "__dono__"):
            raise NaoSuportado(nome)
        dono, py, certo = escopo.achar(nome)
        self.atribuidos.add(nome)
        if dono is not None and not certo:
            if dono is not escopo:
                raise NaoSuportado(f"'{nome}' talvez exista fora do bloco")
            del dono.talvez[nome]
            dono.certos[nome] = py
        if dono is None:
            # Nasce aqui. A entrada confere, a cada chamada, que nenhum
            # nome escrito existe fora: se existisse, 'Environment.set'
            # escreveria lá, e aí roda o corpo de sempre.
            py = f"l_{_seguro(nome)}_{self.novo('v')[1:]}"
            escopo.certos[nome] = py
            self.emitir(nivel, f"{py} = {valor_py}")
            return py
        if nome in self.parametros and dono.pai is None:
            # um parâmetro reatribuído: o escopo da chamada também
            # precisa saber (um auxiliar pode lê-lo por ENV)
            self.emitir(nivel, f"{py} = {valor_py}")
            self.emitir(nivel, f"VARS[{nome!r}] = {py}")
            return py
        self.emitir(nivel, f"{py} = {valor_py}")
        return py

    def e_MemberAccess(self, no, escopo, nivel):
        o = self.expr(no.object, escopo, nivel)
        m = no.member
        k = self.k(no)
        if m in _EMBUTIDOS:
            return f"R.membro(({o}), {k}, ENV)"
        t = self.novo()
        # o caminho rápido de '_ler_membro_cru', com as mesmas condições
        return (f"({t}._valores[{m!r}] if (({t} := ({o})).__class__ is DFI and "
                f"{t}.blueprint.leitura_simples and {m!r} not in {t}.blueprint.nao_publicos "
                f"and {t}._indice is None and {m!r} in {t}._valores) "
                f"else R.membro({t}, {k}, ENV))")

    def s_Assignment(self, no, escopo, nivel):
        alvo = no.target
        if isinstance(alvo, ast.MemberAccess) and not no.declared_type:
            k = self.k(no)
            to = self.novo()
            self.emitir(nivel, f"{to} = {self.expr(alvo.object, escopo, nivel)}")
            if no.compound_op:
                # a ordem do fechamento: o objeto, o membro, e só então a direita
                t2 = self.novo()
                self.emitir(nivel, f"{t2} = {_leitura_rapida(to, alvo.member, self.k(alvo))}")
                v = self.expr(no.value, escopo, nivel)
                op = no.compound_op
                aop = _ARIT.get(op)
                t3 = self.novo()
                if aop is not None and op not in ("**", "/", "%"):
                    self.emitir(nivel, f"{t3} = {v}")
                    valor = (f"(({t2} {aop} {t3}) if (({t2}.__class__ in NUM) & "
                             f"({t3}.__class__ in NUM)) else R.op({t2}, {op!r}, {t3}, {k}, ENV))")
                else:
                    valor = f"R.op({t2}, {op!r}, ({v}), {k}, ENV)"
            else:
                valor = self.expr(no.value, escopo, nivel)
            m = alvo.member
            tv = self.novo()
            self.emitir(nivel, f"{tv} = {valor}")
            # o caminho rápido de '_escrever_membro', com as mesmas condições
            self.emitir(nivel, f"if {to}.__class__ is DFI and {to}.blueprint.escrita_simples "
                               f"and {to}._estado is None and {to}._tipos is None "
                               f"and {m!r} not in {to}.blueprint.nao_publicos: {to}.set({m!r}, {tv})")
            self.emitir(nivel, f"else: R.escrever_membro({to}, {m!r}, {tv}, {k}, ENV, {self.k(alvo)})")
            return False
        return super().s_Assignment(no, escopo, nivel)

    def s_YieldStatement(self, no, escopo, nivel):
        from .cauda import MARCA
        if getattr(no, MARCA, None) is not None:
            raise NaoSuportado("yield de cauda")
        v = "None" if no.value is None else self.expr(no.value, escopo, nivel)
        self.emitir(nivel, f"return {v}")
        return True


_EMBUTIDOS = frozenset(("blueprint_name", "fields", "methods"))


def gerar_corpo(interp, acao):
    if acao.is_generator or acao.is_async or acao.extras is not None:
        raise NaoSuportado("forma de ação")
    if acao.defaults or acao.param_types:
        # o padrão é avaliado no escopo da chamada, e o tipo do parâmetro
        # vale no corpo: os dois ficam com o caminho de sempre
        raise NaoSuportado("parâmetro com padrão ou tipo")
    from .cauda import analisar
    if analisar(acao):
        raise NaoSuportado("recursão de cauda")
    parametros = list(acao.params)
    g = GeradorCorpo(interp, set(parametros))
    g.dentro_de_acao = True
    topo = _Escopo(None)
    prologo = []
    for p in parametros:
        py = f"p_{_seguro(p)}"
        topo.certos[p] = py
        prologo.append(f"    {py} = VARS[{p!r}]")
    if acao.dono is not None or acao.self_do_enum is not None:
        # Um método ESTÁTICO não tem 'self' no escopo: aí o corpo cede ao
        # de sempre, que dá o erro certo se ele for usado.
        prologo.append("    if 'self' not in VARS: return NAO")
        for p in ("self", "this"):
            topo.certos[p] = f"p_{p}"
            prologo.append(f"    p_{p} = VARS[{p!r}]")
    corpo = []
    g.linhas = corpo
    termina = g.bloco(acao.body, topo, 1)
    if not termina:
        g.emitir(1, "return None")
    texto = ("def corpo(ENV):\n    VARS = ENV.variables\n    LER = ENV.get\n"
             + "\n".join(prologo) + ("\n" if prologo else "") + "\n".join(corpo) + "\n")
    locais = sorted(n for n in g.atribuidos if n not in parametros)
    return texto, g, locais


def _entrada(fn, locais):
    """A porta do corpo exato: uma FUNÇÃO, e não um objeto com __call__.

    Chamar um objeto passa pela pilha C do CPython; uma função Python
    chamando outra, não. Com um objeto, cada nível de recursão da
    linguagem gastava pilha C, e no Windows — pilha menor — o limite do
    Python estourava antes do teto de mil quadros da linguagem: a
    mensagem mudava e a dica da chamada de cauda sumia.
    """
    if not locais:
        def entrar(call_env, closure):
            return fn(call_env)
        return entrar

    def entrar(call_env, closure):
        # um nome escrito no corpo que exista fora seria escrito LÁ
        e = closure
        while e is not None:
            variaveis = e.variables
            for nome in locais:
                if nome in variaveis and nome not in e.embutidas:
                    return _NAO
            e = e.parent
        return fn(call_env)
    return entrar


_NAO = object()
NAO = _NAO


def corpo_exato(interp, acao):
    """A função do corpo, ou False se a ação não cabe no modo exato."""
    try:
        texto, g, locais = gerar_corpo(interp, acao)
    except (NaoSuportado, RecursionError):
        return False
    from .interpreter import DFInstance
    ns = {
        "R": runtime_de(interp), "K": g.consts, "NUM": frozenset((int, float, bool)),
        "CMPT": frozenset((int, float, bool, str)),
        "CHAVES": frozenset((int, str, float, bool, type(None))),
        "FALTA": FALTA, "STR": str, "print": print, "YieldSignal": YieldSignal,
        "DFERRO": DataForgeError, "SINAL": ControlSignal, "DFI": DFInstance,
        "NAO": _NAO,
    }
    from .acelerador import Runtime
    ns["R2"] = Runtime
    try:
        exec(compile(texto, f"<exato {acao.name}>", "exec"), ns)
    except SyntaxError:
        return False
    entrar = _entrada(ns["corpo"], tuple(locais))
    entrar.texto = texto
    return entrar
