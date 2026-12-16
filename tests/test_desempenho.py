"""
Testes de desempenho e das otimizações que o motivaram.

Não medem tempo absoluto — isso varia com a máquina e tornaria o teste
instável. Medem o que **causava** a lentidão: alocação de escopo por
volta de laço e construção de nós de AST em tempo de execução.

Junto vão os testes de correção das otimizações. Uma otimização que
muda o resultado não é otimização, é bug.
"""

import io
import os
import re
import sys
from contextlib import redirect_stdout

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)

from dataforge import ast_nodes as ast                           # noqa: E402
from dataforge.environment import Environment                    # noqa: E402
from dataforge.interpreter import Interpreter                    # noqa: E402
from dataforge.lexer import tokenize                             # noqa: E402
from dataforge.parser import parse                               # noqa: E402


#: Um programa que passa pelo despacho: o compilador nao conhece "match".
FONTE_MATCH = 'match 1:\n    point 1:\n        out "um"\n'\
              '    default:\n        out "outro"'

#: Um que nao passa: tudo nele e compilado.
FONTE_ACAO = "action dobro(n):\n    yield n * 2\n\nout dobro(21)"


def run(fonte):
    buffer = io.StringIO()
    with redirect_stdout(buffer):
        Interpreter().run(parse(tokenize(fonte)))
    return buffer.getvalue().strip()


# ── Despacho por tabela ──────────────────────────────────────

def test_o_despacho_memoriza_por_classe():
    """Montar f"exec_{nome}" a cada nó era 15% do tempo de execução.

    A tabela continua valendo para tudo o que o compilador de
    fechamentos não conhece — e é por lá que passa qualquer recurso novo
    da linguagem. `x := 1` e `out x + 1` já são compilados e não a
    tocam; um `match` não é, e toca.
    """
    interpretador = Interpreter()
    assert interpretador._tabela_exec == {}

    with redirect_stdout(io.StringIO()):
        interpretador.run(parse(tokenize(FONTE_MATCH)))

    assert interpretador._tabela_exec, "a tabela de exec ficou vazia"
    # A tabela é indexada pela classe, não pelo nome.
    assert all(isinstance(c, type) for c in interpretador._tabela_exec)


def test_o_caminho_compilado_nao_toca_a_tabela_de_despacho():
    """A prova de que a compilação está de fato no caminho.

    Se um dia o corpo compilado voltasse a chamar `evaluate`, o ganho
    sumiria sem nenhum teste falhar — a saída continuaria certa.
    """
    interpretador = Interpreter()
    with redirect_stdout(io.StringIO()):
        interpretador.run(parse(tokenize(FONTE_ACAO)))

    assert not interpretador._tabela_eval, (
        f"o caminho compilado voltou a passar pelo despacho: "
        f"{sorted(c.__name__ for c in interpretador._tabela_eval)}")


def test_no_desconhecido_ainda_da_erro_claro():
    from dataforge.errors import DataForgeError

    class NoInventado(ast.ASTNode):
        pass

    with pytest.raises(DataForgeError, match="Cannot evaluate"):
        Interpreter().evaluate(NoInventado(), Environment())


# ── Escopo reaproveitado ─────────────────────────────────────

def test_laco_simples_reaproveita_o_escopo():
    """Sem captura, uma volta não precisa de escopo novo."""
    no = parse(tokenize("cycle i from 1 to 3:\n    x := i")).body[0]
    assert Interpreter._corpo_captura_escopo(no.body) is False


@pytest.mark.parametrize("corpo,motivo", [
    ("    action f():\n        yield i", "ação declarada"),
    ("    lista.append(lambda => i)", "lambda numa expressão"),
    ("    lista.append({\"f\": lambda => i})", "lambda aninhado num vault"),
    ("    blueprint B:\n        action f():\n            yield 1", "blueprint"),
    ("    thread:\n        out i", "thread"),
])
def test_corpo_que_captura_ganha_escopo_proprio(corpo, motivo):
    """Reaproveitar o escopo aqui daria 'todas veem o último valor'."""
    fonte = f"lista := []\ncycle i from 1 to 3:\n{corpo}"
    no = parse(tokenize(fonte)).body[1]
    assert Interpreter._corpo_captura_escopo(no.body) is True, motivo


def test_acao_dentro_do_laco_captura_cada_volta():
    assert run('''
acoes := []
cycle i from 1 to 3:
    action guardar():
        yield i
    acoes.append(guardar)
out [f() cycle f in acoes]''') == "[1, 2, 3]"


def test_lambda_dentro_do_laco_captura_cada_volta():
    """Foi uma regressão real: o lambda vive dentro de uma expressão,
    e olhar só as instruções o deixava passar."""
    assert run('''
fs := []
cycle j from 1 to 3:
    fs.append(lambda => j)
out [f() cycle f in fs]''') == "[1, 2, 3]"


def test_lambda_aninhado_fundo_tambem_captura():
    assert run('''
gs := []
cycle k from 1 to 3:
    gs.append({"f": lambda => k}["f"])
out [g() cycle g in gs]''') == "[1, 2, 3]"


def test_cycle_in_tambem_captura():
    assert run('''
fs := []
cycle x in [1, 2, 3]:
    fs.append(lambda => x)
out [f() cycle f in fs]''') == "[1, 2, 3]"


def test_persist_tambem_captura():
    assert run('''
fs := []
n := 1
persist n smaller_eq 3:
    m := n
    fs.append(lambda => m)
    n += 1
out [f() cycle f in fs]''') == "[1, 2, 3]"


def test_variavel_do_laco_nao_vaza_entre_voltas():
    """Reaproveitar o escopo não pode deixar lixo da volta anterior.

    Uma variável criada dentro de um 'given' fica no escopo do bloco,
    não no do laço — por isso o teste usa uma criada direto no corpo,
    que é onde o reaproveitamento poderia vazar.
    """
    assert run('''
cycle i from 1 to 3:
    given i is 1:
        marca := "primeira"
        out marca
    otherwise:
        out "sem marca"''') == "primeira\nsem marca\nsem marca"


def test_o_escopo_reaproveitado_e_limpo_a_cada_volta():
    """A limpeza acontece — o que a variável faz depois é outra coisa.

    Uma variável atribuída no corpo do laço **sobrevive** entre voltas
    mas **não escapa** do laço: ela vive no escopo da iteração, que é o
    mesmo objeto reaproveitado, e some quando o laço acaba.

    Isso vale desde antes desta otimização e não mudou com ela — o
    teste fixa o comportamento para que uma mudança futura no
    reaproveitamento não o altere sem querer.
    """
    assert run('''
cycle i from 1 to 3:
    out exists("marca")
    marca := i''') == "yes\nyes\nyes"

    # E não escapa do laço.
    from dataforge.errors import DataForgeError
    with pytest.raises(DataForgeError, match="marca"):
        run('''
cycle i from 1 to 3:
    marca := i
out marca''')


def test_a_limpeza_do_escopo_reaproveitado_de_fato_ocorre():
    """No nível do Environment, onde não há cadeia para atrapalhar."""
    escopo = Environment()
    filho = escopo.child("<cycle>")
    filho.set_local("i", 1)
    filho.set_local("temporario", "lixo")
    filho.limpar()
    assert filho.variables == {}


# ── Atribuição composta sem construir AST ────────────────────

def test_alvo_da_atribuicao_composta_e_avaliado_uma_vez():
    """'v[f()] += 1' chamando f() duas vezes foi um bug real, achado
    porque uma amostragem ponderada dava 50/50 em vez de 10/90."""
    assert run('''
chamadas := 0
action indice():
    chamadas += 1
    yield 0

v := [10]
v[indice()] += 5
out v[0], chamadas''') == "15 1"


@pytest.mark.parametrize("fonte,esperado", [
    ("x := 10\nx += 5\nout x", "15"),
    ("x := 10\nx -= 3\nout x", "7"),
    ("x := 10\nx *= 3\nout x", "30"),
    ("x := 10\nx /= 4\nout x", "2.5"),
    ("x := 10\nx %= 3\nout x", "1"),
    ('s := "a"\ns += "b"\nout s', "ab"),
    ("l := [1]\nl += [2]\nout l", "[1, 2]"),
])
def test_toda_forma_de_atribuicao_composta(fonte, esperado):
    assert run(fonte) == esperado


def test_atribuicao_composta_em_campo_e_indice():
    assert run('''
blueprint C:
    n: Integer := 10
c := spawn C()
c.n += 5

m := {"k": 1}
m["k"] += 41

out c.n, m["k"]''') == "15 42"


def test_sobrecarga_de_operador_vale_na_atribuicao_composta():
    """'+=' passa pelo mesmo caminho de '+', inclusive a sobrecarga."""
    assert run('''
blueprint Dinheiro(valor):
    operator +(outro):
        yield spawn Dinheiro(self.valor + outro.valor)

d := spawn Dinheiro(10)
d += spawn Dinheiro(32)
out d.valor''') == "42"


# ── Environment com __slots__ ────────────────────────────────

def test_environment_usa_slots():
    """Um laço de 200 mil voltas criava 200 mil dicts de atributo."""
    assert hasattr(Environment, "__slots__")
    with pytest.raises(AttributeError):
        Environment().atributo_qualquer = 1


def test_os_atributos_dinamicos_continuam_permitidos():
    """'defer' e 'relay' anexam campos ao escopo; com __slots__ eles
    precisam estar declarados, senão o erro aparece longe da causa."""
    escopo = Environment()
    escopo._deferred = []
    escopo._exports = {}
    assert escopo._deferred == []


def test_limpar_esvazia_o_escopo():
    escopo = Environment()
    escopo.set_local("x", 1)
    escopo.limpar()
    assert escopo.variables == {}


# ── O programa de carga roda certo ───────────────────────────

def test_a_carga_de_referencia_da_o_resultado_certo():
    """Se uma otimização mudar o resultado, este teste pega."""
    assert run('''
action fib(n):
    given n smaller 2:
        yield n
    yield fib(n - 1) + fib(n - 2)

soma := 0
cycle i from 1 to 1000:
    soma += i

nums := [i cycle i in range(0, 500)]
total := 0
cycle n in nums:
    total += n

contagem := {}
cycle i from 0 to 500:
    chave := str(i % 10)
    contagem[chave] := (contagem[chave] ?? 0) + 1

out soma, fib(15), total, len(contagem)''') == "500500 610 124750 10"


# ── Compilação para closures ─────────────────────────────────

def test_o_corpo_compilado_e_montado_uma_vez_so():
    """Recompilar a cada chamada apagaria o ganho inteiro.

    O fechamento fica guardado na `DFAction`, e não no nó da árvore: o
    interpretador que compilou está amarrado dentro dos fechamentos, e
    dois interpretadores sobre a mesma árvore — o REPL, os testes — não
    podem herdar o compilado um do outro.
    """
    from dataforge.interpreter import Interpreter

    interp = Interpreter()
    interp.run(parse(tokenize('''
action dobro(n):
    yield n * 2

dobro(1)
dobro(2)
dobro(3)''', "t"), "t"), "t")

    acao = interp.global_env.get("dobro")
    # Quem roda o corpo pode ser o fechamento ou o modo exato
    # ('exato.py'); o que não pode é nenhum dos dois ficar guardado.
    feito = acao.corpo_exato or acao.corpo_compilado
    assert feito, "o corpo nao foi compilado"

    interp.run(parse(tokenize("dobro(4)", "t"), "t"), "t")
    assert (acao.corpo_exato or acao.corpo_compilado) is feito, "recompilou"


def test_o_depurador_desliga_a_compilacao():
    """Um depurador que enxerga metade das instruções é pior que lento.

    O corpo compilado passa **por fora** de `execute` — é assim que ele
    economiza o despacho. O depurador para em cada linha sombreando
    justamente `execute`: com a compilação ligada, ele veria as
    instruções de topo e nenhuma de dentro de ação.
    """
    from dataforge.depurador import Depurador
    from dataforge.interpreter import Interpreter

    interp = Interpreter()
    assert interp.compilar_corpos is True

    dep = Depurador(interp, "t.df", "out 1")
    dep.ligar()
    assert interp.compilar_corpos is False, \
        "o depurador nao desligou a compilacao"

    dep.desligar()
    assert interp.compilar_corpos is True, "e nao religou depois"


def test_o_que_o_compilador_nao_conhece_recua_para_o_interpretador():
    """A garantia que torna o compilador seguro.

    Um nó sem construtor próprio vira `interp.execute(no, env)` — o
    comportamento de hoje, byte por byte. É o que permite acrescentar
    recursos à linguagem sem tocar no compilador: eles continuam
    funcionando, só não ficam mais rápidos.
    """
    from dataforge import ast_nodes as df_ast
    from dataforge.compilador import _EXPRESSOES, _INSTRUCOES
    from dataforge.interpreter import Interpreter

    interp = Interpreter()

    # 'match' nao esta em nenhuma das tabelas — e roda igual.
    assert df_ast.MatchBlock not in _INSTRUCOES
    assert df_ast.MatchBlock not in _EXPRESSOES
    assert run('''
action rotular(n):
    match n:
        point 0:
            yield "zero"
        default:
            yield "outro"

out rotular(0), rotular(7)''') == "zero outro"


def test_a_compilacao_nao_muda_o_resultado_de_nenhum_exercicio():
    """A prova de que 'mais rapido' nao virou 'diferente'.

    Roda uma amostra dos exercícios com a compilação ligada e desligada
    e compara a saída caractere por caractere. Se algum fechamento
    divergir do método que ele espelha, a diferença aparece aqui.
    """
    import glob
    import io as _io
    import re as _re
    from contextlib import redirect_stdout

    from dataforge.interpreter import Interpreter

    #: Um exercicio que MEDE tempo imprime um numero diferente a cada
    #: execucao, e isso nao e divergencia de semantica. So o que vem
    #: colado numa unidade de tempo e neutralizado — um numero solto
    #: continua sendo comparado.
    tempo = _re.compile(r"\d+(?:[.,]\d+)?\s*(ms|µs|us|s)\b")

    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    arquivos = sorted(glob.glob(os.path.join(
        raiz, "exercicios", "*", "[0-9]*.df")))
    assert arquivos, "nenhum exercicio encontrado"

    def rodar(arvore, caminho, compilar):
        interp = Interpreter()
        interp.compilar_corpos = compilar
        buffer = _io.StringIO()
        try:
            with redirect_stdout(buffer):
                interp.run(arvore, caminho)
        except Exception as erro:                # noqa: BLE001
            buffer.write(f"\n<erro> {type(erro).__name__}: {erro}")
        return tempo.sub("<tempo>", buffer.getvalue())

    # Um de cada cinco: cobre os 26 módulos sem custar a suíte inteira.
    comparados = 0
    concorrentes = 0
    for caminho in arquivos[::5]:
        fonte = open(caminho, encoding="utf-8").read()
        # Um programa com 'thread', 'parallel' ou 'wait' tem a saída
        # decidida pelo escalonador. Rodar duas vezes e comparar filtra a
        # MAIORIA dos casos, mas não todos: uma corrida rara passa nas duas
        # primeiras e muda na terceira — foi assim que o 171 reprovou de
        # novo, num macOS carregado. Esses ficam fora por construção.
        if re.search(r"^\s*(thread|parallel)\s*:|^\s*wait\s", fonte, re.M):
            concorrentes += 1
            continue
        arvore = parse(tokenize(fonte, caminho), caminho)

        desligado = rodar(arvore, caminho, False)
        # A pergunta "este programa dá a mesma saída duas vezes?" vem
        # ANTES de a compilação entrar na conta. Um exercício de
        # CONCORRÊNCIA não dá: a ordem em que as threads imprimem é do
        # escalonador, e `171_threads.df` reprovou no CI por isso —
        # acusando a compilação de mudar um resultado que muda sozinho.
        # O filtro é o mesmo de
        # `test_a_otimizacao_e_equivalente_nos_exercicios_do_repositorio`.
        if rodar(arvore, caminho, False) != desligado:
            continue
        assert rodar(arvore, caminho, True) == desligado, (
            f"{os.path.relpath(caminho, raiz)} muda de resultado com a "
            f"compilacao ligada")
        comparados += 1

    # Sem este piso, um filtro largo demais esvaziaria o teste em
    # silêncio — que é o jeito mais rápido de uma trava virar decoração.
    assert comparados >= (len(arquivos[::5]) - concorrentes) * 0.8, (
        f"só {comparados} de {len(arquivos[::5])} exercícios deram saída "
        f"reprodutível — o filtro de não-determinismo ficou largo")


#: Construções onde um fechamento fácil de escrever erra fácil.
#:
#: A amostra de exercícios do teste acima cobre volume; esta cobre os
#: cantos — escopo, sinais de controle, curto-circuito que devolve valor
#: em vez de booleano, método mágico e propriedade com `set`.
CANTOS = {
    "escopo do given nao vaza": '''
given yes:
    dentro := 99
monitor:
    out dentro
handle e:
    out "nao vazou"''',

    "halt e skip no laco": '''
r := []
cycle i from 1 to 10:
    given i is 3:
        skip
    given i is 6:
        halt
    r.append(i)
out r''',

    "erro em instrucao compilada e capturavel": '''
monitor:
    x := 1 / 0
handle e:
    out e.type''',

    "closure no laco ve o proprio valor": '''
fs := []
cycle i from 1 to 3:
    fs.append(lambda => i)
out [f() cycle f in fs]''',

    "and e or devolvem o VALOR": '''
out ("" or "padrao"), (0 and 9), ("a" and "b")''',

    "yield dentro de monitor": '''
action f():
    monitor:
        yield "do monitor"
    ensure:
        out "ensure rodou"
out f()''',

    "interpolacao com formato": 'out $"{3.14159:.2f} e {255:x}"',

    "indice chama __missing__": '''
blueprint Padrao:
    action __missing__(k):
        yield "vazio"
out spawn Padrao()["qualquer"]''',

    "membro passa pelo set da propriedade": '''
blueprint C:
    get v():
        yield self._v ?? 0
    set v(novo):
        self._v := novo * 2
c := spawn C()
c.v := 5
out c.v''',

    "composta num indice de vault": '''
v := {"n": 1}
v["n"] += 41
out v["n"]''',
}


@pytest.mark.parametrize("nome", sorted(CANTOS))
def test_o_fechamento_concorda_com_o_interpretador(nome):
    """O mesmo programa, compilado e interpretado, dá o mesmo resultado.

    Cada construtor do compilador espelha um método do interpretador. Um
    que divirja não quebra nada visivelmente — devolve outro valor, ou
    perde um efeito colateral, e a suíte continua verde porque nenhum
    outro teste roda o caminho interpretado.
    """
    import io as _io
    from contextlib import redirect_stdout

    arvore = parse(tokenize(CANTOS[nome], "c"), "c")

    saidas = []
    for compilar in (True, False):
        interp = Interpreter()
        interp.compilar_corpos = compilar
        buffer = _io.StringIO()
        try:
            with redirect_stdout(buffer):
                interp.run(arvore, "c")
        except BaseException as erro:            # noqa: BLE001
            buffer.write(f"<{type(erro).__name__}: {erro}>")
        saidas.append(buffer.getvalue().strip())

    assert saidas[0] == saidas[1], (
        f"compilado deu {saidas[0]!r}, interpretado deu {saidas[1]!r}")


# ═══════════════════════════════════════════════════════════
#  O erro que rodava no caminho de SUCESSO
# ═══════════════════════════════════════════════════════════
#
# `v["k"] ?? padrao` num laço pagava, a cada chave ausente, uma
# comparação do `difflib` contra TODAS as chaves do vault — para montar
# a sugestão "você quis dizer?" de um erro que o `??` engole em
# seguida. Medido: um programa que conta 997 chaves distintas gastava
# **sete segundos** dentro do `difflib`, mais que o resto do programa
# inteiro.
#
# A correção é a nota e a dica serem ADIADAS: elas aceitam uma ação, e
# ela só roda quando alguém desenha a mensagem.

def _tempo(fonte, repeticoes=3):
    """O MENOR tempo de N execuções, em milissegundos."""
    import time

    arvore = parse(tokenize(fonte, "t.df"), "t.df")
    melhor = None
    for _ in range(repeticoes):
        buf = io.StringIO()
        inicio = time.perf_counter()
        with redirect_stdout(buf):
            Interpreter().run(arvore)
        gasto = time.perf_counter() - inicio
        melhor = gasto if melhor is None else min(melhor, gasto)
    return melhor * 1000


def test_a_chave_ausente_sob_coalescencia_nao_paga_a_sugestao():
    """A prova é um FATOR, e não um prazo: um limite em milissegundos
    mediria a máquina.

    Com 600 chaves distintas contra 60, o trabalho cresce 10×. Com a
    sugestão no caminho, o `difflib` fazia o custo crescer com o
    QUADRADO — e a razão passava de 50. Sem ela, a razão fica perto do
    trabalho de verdade.
    """
    def programa(distintas):
        return f'''
action trabalho():
    v := {{}}
    cycle i in range(0, {distintas * 8}):
        chave := $"k{{i % {distintas}}}"
        v[chave] := (v[chave] ?? 0) + 1
    yield len(v)

out trabalho()
'''

    pequeno = _tempo(programa(60))
    grande = _tempo(programa(600))
    razao = grande / max(pequeno, 0.001)

    # O trabalho cresce 10x. Com a sugestao no caminho, a razao passava
    # de 50 — e o teto de 25 deixa folga de sobra para uma maquina
    # carregada sem deixar o defeito voltar.
    assert razao < 25, (
        f"a chave ausente voltou a pagar a sugestao: {razao:.1f}x para "
        f"10x de trabalho ({pequeno:.1f} ms → {grande:.1f} ms)")


def test_a_nota_adiada_continua_dizendo_a_mesma_coisa():
    """Adiar não pode mudar a mensagem: ela é o que a pessoa lê."""
    from dataforge.errors import DataForgeError

    erro = DataForgeError("x", nota=lambda: "a nota", dica=lambda: "a dica")
    assert erro.nota == "a nota"
    assert erro.dica == "a dica"

    # E ela roda UMA vez: a segunda leitura devolve o texto guardado.
    contagem = []
    outro = DataForgeError("y", nota=lambda: (contagem.append(1), "n")[1])
    assert outro.nota == "n" and outro.nota == "n"
    assert len(contagem) == 1


def test_a_nota_continua_aceitando_TEXTO():
    """A forma antiga é a esmagadora maioria das chamadas, e ela não
    podia passar a exigir uma ação."""
    from dataforge.errors import DataForgeError

    erro = DataForgeError("x", nota="direto", dica="tambem")
    assert erro.nota == "direto" and erro.dica == "tambem"
    erro.nota = "trocada"
    assert erro.nota == "trocada"
