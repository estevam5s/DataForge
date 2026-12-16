"""O acelerador e o degrau nativo: o resultado é SEMPRE o do interpretador.

Cada programa roda duas vezes — acelerador desligado e ligado — e a
saída e o erro precisam sair idênticos, caractere por caractere. Os
casos são os que quebram um JIT: a volta que desiste no meio, o erro
dentro de uma ação pura, o inteiro que passa de 64 bits, o gerador que
falha, a ação trocada entre duas chamadas, a recursão sem fim.

E há os testes que provam que o caminho rápido foi USADO: sem eles, um
acelerador que desiste sempre passaria em todos os outros.
"""

import io
import os
import sys
from contextlib import redirect_stdout

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)

from dataforge.errors import DataForgeError          # noqa: E402
from dataforge.interpreter import Interpreter        # noqa: E402
from dataforge.lexer import tokenize                 # noqa: E402
from dataforge.parser import parse                   # noqa: E402
from dataforge import nativo                         # noqa: E402


def rodar(fonte, acelerar):
    interp = Interpreter()
    interp.acelerar = acelerar
    interp.filename = "acel.df"
    saida = io.StringIO()
    erro = None
    with redirect_stdout(saida):
        try:
            interp.run(parse(tokenize(fonte), "acel.df"))
        except DataForgeError as e:
            erro = (type(e).__name__, e.line, str(e.message))
    return saida.getvalue(), erro, interp


def igual(fonte):
    """Roda nos dois motores e exige o mesmo resultado. Devolve o interp acelerado."""
    lento = rodar(fonte, False)
    rapido = rodar(fonte, True)
    assert rapido[0] == lento[0], "a saída mudou com o acelerador"
    assert rapido[1] == lento[1], f"o erro mudou: {lento[1]} -> {rapido[1]}"
    return rapido


# ═══ O mesmo resultado ═════════════════════════════════════

CASOS = {
    "recursao": """
action fib(n):
    given n smaller 2:
        yield n
    yield fib(n - 1) + fib(n - 2)
out fib(20)
""",
    "laco_com_out_e_skip": """
total := 0
cycle i from 1 to 300:
    given i % 7 is 0:
        skip
    given i % 50 is 0:
        out $"marco {i}"
    total += i
out total
""",
    "laco_com_halt": """
n := 0
persist yes:
    n += 3
    given n bigger 400:
        halt
out n
""",
    "vault_e_coalesce": """
v := {}
cycle i from 1 to 5000:
    k := i % 13
    v[k] := (v[k] ?? 0) + 1
out v
""",
    "lista_que_cresce": """
xs := []
cycle i in range(0, 200):
    xs.append(i * i)
out len(xs), xs[199]
""",
    # a volta 120 divide por zero: o laço desiste ali, e o erro tem de ser
    # o do interpretador — com a saída das voltas anteriores, UMA vez
    "erro_no_meio_do_laco": """
s := 0
cycle i from 1 to 300:
    given i % 100 is 0:
        out $"passou {i}"
    s += 100 / (120 - i)
out s
""",
    # a escrita na lista e o 'out' da volta que falhou são desfeitos
    "desfazer_a_volta": """
xs := []
cycle i from 1 to 200:
    xs.append(i)
    out $"volta {i}" given i is 199 otherwise void
    given i is 199:
        out 1 / 0
out len(xs)
""",
    # chave nova e chave existente, escritas na volta que falha
    "desfazer_no_vault": """
v := {"fixa": 0}
cycle i from 1 to 150:
    v["fixa"] := i
    v[$"k{i}"] := i
    given i is 140:
        out v["nao existe"]
out len(v)
""",
    "erro_dentro_de_acao_pura": """
action pega(xs, i):
    yield xs[i] * 2
cycle i from 0 to 60:
    out pega([1, 2, 3], i % 3)
out pega([1, 2, 3], 9)
""",
    "inteiro_grande": """
action fat(n):
    given n smaller 2:
        yield 1
    yield n * fat(n - 1)
cycle i from 1 to 40:
    out fat(i)
""",
    "soma_que_passa_de_64_bits": """
s := 9223372036854775000
cycle i from 1 to 100000:
    s += i
out s
""",
    "resto_e_divisao_negativos": """
action conta(a, b):
    yield (a % b) + (a ~/ b) * 1000
cycle i from -40 to 40:
    out conta(i * 7, -3), conta(-i, 4)
""",
    "real": """
action f(x):
    yield (x * 1.5) % 2.25 + x / 7
t := 0.0
cycle i from 1 to 200:
    t += f(i)
out t
""",
    "recursao_sem_fim": """
action sempre(n):
    yield 1 + sempre(n + 1)
cycle i from 1 to 20:
    out i
out sempre(0)
""",
    "acao_trocada": """
action a(n):
    yield n + 1
action b(n):
    yield n * 10
action usa(n):
    yield f(n)
f := a
cycle i from 1 to 60:
    out usa(i)
f := b
cycle i from 1 to 60:
    out usa(i)
""",
    "global_escrito_nao_e_puro": """
contador := 0
action conta(n):
    contador := contador + n
    yield contador
cycle i from 1 to 60:
    conta(i)
out contador
""",
    "texto_e_interpolacao": """
partes := []
cycle i from 1 to 100:
    partes.append($"{i}:{i * 2}")
out partes[99], len(partes)
""",
    "pipeline": """
out range(0, 5000) >> sift n: n % 3 is 0 >> morph n: n * n >> distill a, v: a + v 0
out [1, 2, 3] >> morph x: x * 2
""",
    "cycle_sobre_vault_com_dois_nomes": """
v := {}
cycle i from 1 to 100:
    v[$"k{i}"] := i
s := 0
cycle k, x in v:
    s += x
out s
""",
    "variavel_da_volta_e_da_volta": """
cycle i from 1 to 100:
    dentro := i * 2
out dentro ?? "nao existe fora"
""",
    # ── o modo exato: código com efeito colateral ──
    "metodo_que_muda_o_objeto": """
blueprint Conta(saldo):
    action depositar(v):
        self.saldo := self.saldo + v
        yield self.saldo
c := spawn Conta(0)
cycle i from 1 to 300:
    c.depositar(i)
out c.saldo
""",
    "privado_estatico_e_propriedade": """
blueprint Caixa(valor):
    private segredo := 7
    static action dobro(n):
        yield n * 2
    get triplo():
        yield self.valor * 3
    action usa(x):
        yield self.segredo + x + self.triplo
cx := spawn Caixa(2)
t := 0
cycle i from 1 to 120:
    t += cx.usa(i) + Caixa.dobro(i)
out t
""",
    "erro_dentro_de_metodo_com_pilha": """
blueprint Div(base):
    action por(n):
        yield self.base / n
action chama(d, n):
    yield d.por(n)
d := spawn Div(10)
cycle i from -60 to 60:
    out chama(d, i)
""",
    "assert_explica_os_valores": """
action confere(xs):
    total := 0
    cycle x in xs:
        total += x
    assert total smaller 100, "passou de cem"
    yield total
cycle i from 1 to 60:
    out confere([i, i])
""",
    "acao_que_imprime_e_escreve_global": """
log := []
action registra(n):
    out $"n={n}"
    log.append(n)
    yield n
cycle i from 1 to 80:
    registra(i)
out len(log)
""",
    "global_aparece_depois": """
action f(n):
    total := n * 2
    yield total
cycle i from 1 to 30:
    out f(i)
total := 1000
cycle i from 1 to 30:
    out f(i)
out total
""",
    # a ausência em QUALQUER nível da leitura à esquerda do '??' conta:
    # o modo exato só a tolerava no último, e um bloco da doc pegou
    "coalesce_aninhado_com_efeito": """
vistos := []
action numero(ev):
    vistos.append(1)
    yield ev["pull_request"]["number"] ?? void
cycle i from 1 to 60:
    out numero({}) ?? "sem"
    out numero({"pull_request": {"number": i}})
out len(vistos)
""",
    "texto_e_metodos_de_lista": """
action monta(n):
    partes := []
    cycle i from 1 to n:
        partes.append($"{i}")
    yield ", ".join(partes).upper().length()
cycle k from 1 to 60:
    out monta(k)
""",
}


@pytest.mark.parametrize("nome", sorted(CASOS))
def test_o_resultado_e_o_do_interpretador(nome):
    igual(CASOS[nome])


def test_gerador_que_falha_no_meio_ainda_falha():
    """O caso que achou o defeito: o iterador que levanta é encerrado."""
    fonte = """
blueprint SemFim:
    action __next__():
        yield 1
cycle x in spawn SemFim():
    given x is 1:
        skip
"""
    _saida, erro, _i = igual(fonte)
    assert erro is not None


# ═══ E o caminho rápido foi usado ═══════════════════════════

def test_a_acao_pura_e_acelerada():
    _s, _e, interp = rodar(CASOS["recursao"], True)
    fib = interp.global_env.variables["fib"]
    assert fib.rapida not in (None, False)
    assert "def acao_fib" in fib.texto_acelerado


def test_a_acao_que_escreve_fora_nao_e_acelerada():
    _s, _e, interp = rodar(CASOS["global_escrito_nao_e_puro"], True)
    assert interp.global_env.variables["conta"].rapida is False


def test_o_laco_quente_e_acelerado():
    _s, _e, interp = rodar(CASOS["vault_e_coalesce"], True)
    compilados = [v for k, v in interp._lacos_acelerados.items()
                  if k != "_vivos" and v]
    assert compilados, "o laço ficou no interpretador"


def test_desligado_nada_e_gerado():
    _s, _e, interp = rodar(CASOS["recursao"], False)
    assert interp.global_env.variables["fib"].rapida is None


# ═══ O degrau nativo ═══════════════════════════════════════

precisa_de_cc = pytest.mark.skipif(nativo._compilador() is None,
                                   reason="sem compilador C nesta máquina")


@precisa_de_cc
def test_o_nativo_devolve_o_mesmo_que_o_python(tmp_path, monkeypatch):
    monkeypatch.setenv("DATAFORGE_CACHE", str(tmp_path))
    _s, _e, interp = rodar("""
action fib(n):
    given n smaller 2:
        yield n
    yield fib(n - 1) + fib(n - 2)
action resto(a, b):
    given b is 0:
        yield 0
    yield a % b + a ~/ b
action media(a, b):
    yield (a + b) / 2
""", True)
    v = interp.global_env.variables
    for nome, args, esperado in (
            ("fib", (25,), 75025),
            ("resto", (-7, 3), (-7 % 3) + (-7 // 3)),
            ("resto", (7, -3), (7 % -3) + (7 // -3)),
            ("media", (3, 4), 3.5),
            ("media", (2.5, 0.25), 1.375)):
        n = nativo.preparar(interp, v[nome], nativo.tipos_de(args))
        assert n is not None, nome
        assert n.chamar(args, 1) == esperado, (nome, args)


@precisa_de_cc
def test_o_nativo_desiste_quando_o_inteiro_passa_de_64_bits(tmp_path, monkeypatch):
    monkeypatch.setenv("DATAFORGE_CACHE", str(tmp_path))
    _s, _e, interp = rodar("""
action fat(n):
    given n smaller 2:
        yield 1
    yield n * fat(n - 1)
""", True)
    n = nativo.preparar(interp, interp.global_env.variables["fat"], ("i",))
    assert n is not None
    assert n.chamar((20,), 1) == 2432902008176640000
    assert n.chamar((21,), 1) is nativo._FALHOU     # 21! não cabe em int64


@precisa_de_cc
def test_o_nativo_desiste_na_divisao_por_zero(tmp_path, monkeypatch):
    monkeypatch.setenv("DATAFORGE_CACHE", str(tmp_path))
    _s, _e, interp = rodar("action d(a, b):\n    yield a / b\n", True)
    n = nativo.preparar(interp, interp.global_env.variables["d"], ("i", "i"))
    assert n.chamar((1, 0), 1) is nativo._FALHOU
    assert n.chamar((1, 4), 1) == 0.25


@precisa_de_cc
def test_texto_e_lista_nao_cabem_no_nativo():
    _s, _e, interp = rodar("""
action t(n):
    yield $"{n}"
action l(n):
    xs := [n]
    yield len(xs)
""", True)
    v = interp.global_env.variables
    assert not nativo.cabe(interp, v["t"], ("i",))
    assert not nativo.cabe(interp, v["l"], ("i",))


@precisa_de_cc
def test_a_biblioteca_em_cache_e_assinada(tmp_path, monkeypatch):
    """Carregar é executar: um arquivo trocado na pasta não é aberto."""
    monkeypatch.setenv("DATAFORGE_CACHE", str(tmp_path))
    texto = "int df_falhou(void) { return 0; }\n"
    caminho = nativo._biblioteca(texto)
    assert caminho is not None
    assert nativo._biblioteca(texto, so_cache=True) == caminho
    with open(caminho, "ab") as f:
        f.write(b"plantado")
    assert nativo._biblioteca(texto, so_cache=True) is None


def test_o_corpo_do_metodo_roda_no_modo_exato():
    _s, _e, interp = rodar(CASOS["metodo_que_muda_o_objeto"], True)
    conta = interp.global_env.variables["Conta"]
    corpo = conta.methods["depositar"].corpo_exato
    assert corpo not in (None, False)
    assert "return" in corpo.texto
