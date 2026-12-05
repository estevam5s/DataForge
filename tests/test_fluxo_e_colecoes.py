"""Corpo na mesma linha, `defer` de uma linha, laço com rótulo, os métodos
de coleção por chave — e os defeitos achados escrevendo-os.

Cada recurso de fluxo roda nos DOIS modos do interpretador (com e sem o
compilador de fechamentos): um construtor compilado que diverge do método
que espelha faz a linguagem responder duas coisas conforme a otimização
esteja ligada, e esse é o defeito que só um teste nos dois modos pega.
"""
import io
import os
import subprocess
import sys
from contextlib import redirect_stdout

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)

from dataforge import ast_nodes as ast                     # noqa: E402
from dataforge.errors import DataForgeError, ParseError     # noqa: E402
from dataforge.interpreter import Interpreter               # noqa: E402
from dataforge.lexer import tokenize                        # noqa: E402
from dataforge.parser import parse                          # noqa: E402
from dataforge.typechecker import check_program             # noqa: E402


def rodar(fonte, compilar=True):
    interp = Interpreter()
    interp.compilar_corpos = compilar
    saida = io.StringIO()
    with redirect_stdout(saida):
        interp.run(parse(tokenize(fonte + "\n"), "t.df"))
    return saida.getvalue().strip()


def nos_dois_modos(fonte):
    compilado, interpretado = rodar(fonte, True), rodar(fonte, False)
    assert compilado == interpretado, (compilado, interpretado)
    return compilado


def diagnosticos(fonte):
    arvore = parse(tokenize(fonte + "\n"), "t.df")
    return [(d.severity, d.code, d.message)
            for d in check_program(arvore, "t.df")]


def erro_de(fonte, compilar=True):
    with pytest.raises(DataForgeError) as info:
        rodar(fonte, compilar)
    return info.value


# ── corpo na mesma linha ────────────────────────────────────

def test_corpo_de_uma_instrucao_na_mesma_linha():
    fonte = (
        "action dobro(x): yield x * 2\n"
        "action sinal(n):\n"
        "    given n smaller 0: yield \"-\"\n"
        "    orif n is 0: yield \"0\"\n"
        "    otherwise: yield \"+\"\n"
        "t := 0\n"
        "cycle v in [1, 2, 3]: t += v\n"
        "monitor: trigger \"x\"\n"
        "handle Error as e: out e.message\n"
        "out dobro(21), sinal(-1), sinal(0), sinal(5), t"
    )
    assert nos_dois_modos(fonte).splitlines() == ["x", "42 - 0 + 6"]


def test_a_arvore_e_a_mesma_de_um_bloco_de_uma_instrucao():
    curta = parse(tokenize("given yes: out 1\n"), "t.df").body[0]
    longa = parse(tokenize("given yes:\n    out 1\n"), "t.df").body[0]
    assert type(curta.body[0]) is type(longa.body[0]) is ast.OutStatement
    assert len(curta.body) == len(longa.body) == 1


def test_corpo_na_linha_nao_continua_recuado_abaixo():
    with pytest.raises(ParseError) as info:
        parse(tokenize("given yes: out 1\n    out 2\n"), "t.df")
    assert "same line" in str(info.value)


# ── defer de uma linha ──────────────────────────────────────

def test_defer_de_uma_linha_roda_na_saida_em_ordem_inversa():
    fonte = (
        "log := []\n"
        "action f(falhar):\n"
        "    defer log.append(\"a\")\n"
        "    defer log.append(\"b\")\n"
        "    given falhar: trigger \"x\"\n"
        "f(no)\n"
        "monitor: f(yes)\n"
        "handle Error: log.append(\"erro\")\n"
        "out log"
    )
    assert nos_dois_modos(fonte) == "[b, a, b, a, erro]"


# ── laço com rótulo ─────────────────────────────────────────

PROGRAMA_ROTULADO = """
achado := void
cycle i in [1, 2, 3] as fora:
    cycle j in [10, 20, 30]:
        given i * j is 40:
            achado := [i, j]
            halt fora
pares := []
cycle i from 1 to 3 as fora:
    cycle j from 1 to 3:
        given j is 2: skip fora
        pares.append([i, j])
n := 0
persist yes as externo:
    n += 1
    cycle k in [1]:
        given n is 4: halt externo
c := 0
perform as p:
    c += 1
    cycle k in [1]:
        given c is 3: halt p
persist c smaller 100
out achado, pares, n, c
"""


def test_halt_e_skip_com_rotulo_nos_quatro_lacos():
    assert nos_dois_modos(PROGRAMA_ROTULADO) == (
        "[2, 20] [[1, 1], [2, 1], [3, 1]] 4 3")


def test_rotulo_dentro_de_stream_nao_perde_a_preguica():
    fonte = (
        "feitos := []\n"
        "stream action g():\n"
        "    cycle i from 1 to 1000 as a:\n"
        "        cycle j from 1 to 1000:\n"
        "            feitos.append(1)\n"
        "            given j bigger i: skip a\n"
        "            emit [i, j]\n"
        "out g().take(3), len(feitos)"
    )
    assert nos_dois_modos(fonte) == "[[1, 1], [2, 1], [2, 2]] 4"


def test_rotulo_de_fora_atravessa_dois_lacos_sem_nome():
    fonte = (
        "voltas := 0\n"
        "cycle a in [1, 2] as topo:\n"
        "    cycle b in [1, 2]:\n"
        "        cycle c in [1, 2]:\n"
        "            voltas += 1\n"
        "            halt topo\n"
        "out voltas"
    )
    assert nos_dois_modos(fonte) == "1"


@pytest.mark.parametrize("compilar", [True, False])
def test_halt_numa_acao_nao_quebra_o_laco_de_quem_chamou(compilar):
    """Imprimia '1' e 'fim': o 'halt' atravessava a fronteira da ação."""
    erro = erro_de("action f():\n    halt\n"
                   "cycle i in [1, 2, 3]:\n    f()\nout \"fim\"", compilar)
    assert "outside a loop" in erro.message
    assert erro.line == 2           # a linha do 'halt', e não a da chamada


@pytest.mark.parametrize("compilar", [True, False])
def test_rotulo_que_nao_existe_e_erro_na_linha_dele(compilar):
    erro = erro_de("cycle i in [1] as a:\n    halt b", compilar)
    assert "'halt b'" in erro.message
    assert erro.line == 2


def test_halt_solto_no_topo_tem_posicao():
    erro = erro_de("x := 1\nhalt")
    assert erro.line == 2


def test_o_check_acusa_rotulo_desconhecido_com_sugestao():
    ds = diagnosticos("cycle i in [1] as linhas:\n    halt linha")
    assert [d[1] for d in ds] == ["rotulo-desconhecido"]


def test_o_check_avisa_rotulo_repetido_em_laco_aninhado():
    ds = diagnosticos("cycle i in [1] as a:\n    cycle j in [1] as a:\n        halt a")
    assert ("warning", "rotulo-repetido") in [(d[0], d[1]) for d in ds]


def test_o_check_nao_deixa_o_laco_de_fora_valer_dentro_da_acao():
    """'halt' numa ação declarada dentro de um laço passava no check."""
    ds = diagnosticos("cycle i in [1]:\n    action g():\n        halt")
    assert "halt-outside-loop" in [d[1] for d in ds]


def test_o_mir_liga_o_halt_rotulado_a_saida_do_laco_nomeado():
    from dataforge.mir import construir
    corpo = construir(parse(tokenize(
        "cycle i in [1] as fora:\n    cycle j in [1]:\n        halt fora\n"),
        "t.df"))
    principal = corpo[0] if isinstance(corpo, list) else corpo
    blocos = {b.id: b for b in principal.blocos}
    saida_do_halt = [destino for b in principal.blocos
                     for destino, rotulo in b.saidas if rotulo == "halt"]
    assert len(saida_do_halt) == 1
    # a saída do laço de FORA é a que leva ao fim do programa, e não de
    # volta à cabeça do laço de fora
    alvo = blocos[saida_do_halt[0]]
    assert not any(r == "volta" for _d, r in alvo.saidas)


# ── compreensão sobre vault ─────────────────────────────────

def test_compreensao_com_dois_nomes_percorre_os_pares_do_vault():
    fonte = ('v := {"a": 1, "b": 2}\n'
             'out {k: x * 10 cycle k, x in v given x bigger 1}, [k cycle k in v]')
    assert nos_dois_modos(fonte) == "{b: 20} [a, b]"


# ── métodos de coleção ──────────────────────────────────────

def test_os_metodos_por_chave_devolvem_o_item():
    fonte = (
        'vs := [{"l": "A", "v": 3}, {"l": "B", "v": 9}, {"l": "A", "v": 9}]\n'
        'out vs.max_by(lambda x: x["v"])["l"], vs.min_by(lambda x: x["v"])["v"]\n'
        'out vs.count_by(lambda x: x["l"])\n'
        'out vs.distinct_by(lambda x: x["l"]).map(lambda x: x["v"])\n'
        'out vs.index_by(lambda x: x["l"] + str(x["v"]))["B9"]["l"]'
    )
    assert nos_dois_modos(fonte).splitlines() == [
        "B 3", "{A: 2, B: 1}", "[3, 9]", "B"]


def test_scan_take_while_drop_while_flat_map():
    fonte = (
        "out [1, 2, 3].scan(lambda a, b: a + b, 0), [].scan(lambda a, b: a + b)\n"
        "out [1, 2, 9, 1].take_while(lambda x: x smaller 5), "
        "[1, 2, 9, 1].drop_while(lambda x: x smaller 5)\n"
        "out [[1], [2, 3]].flat_map(lambda l: l)"
    )
    assert nos_dois_modos(fonte).splitlines() == [
        "[0, 1, 3, 6] []", "[1, 2] [9, 1]", "[1, 2, 3]"]


def test_index_by_recusa_chave_repetida():
    erro = erro_de('[1, 1].index_by(lambda x: x)')
    assert "group_by" in erro.message
    assert "index_by: index_by" not in erro.message


def test_max_by_de_colecao_vazia_e_erro_de_colecao_vazia():
    erro = erro_de("[].max_by(lambda x: x)")
    assert type(erro).__name__ == "EmptyCollectionError"


def test_os_metodos_novos_estao_na_tabela_que_o_check_le():
    """O analisador lê `_METODOS_DE_CLUSTER`: sem a entrada lá, ele
    acusaria `xs.max_by(...)` como método inexistente."""
    ds = diagnosticos("xs := [1]\nout xs.max_by(lambda x: x), xs.scan(lambda a, b: a)")
    assert not [d for d in ds if d[0] == "error"]


# ── o que se imprime ────────────────────────────────────────

def test_enumerate_devolve_clusters_e_nao_tuplas_do_python():
    assert nos_dois_modos('out enumerate(["a", "b"])') == "[[0, a], [1, b]]"


def test_tupla_crua_nao_imprime_a_repr_do_python():
    """`freeze([1, "a"])` imprimia "(1, 'a')"."""
    assert nos_dois_modos('out freeze([1, "a", [2, "b"]])') == '(1, "a", [2, b])'


# ── mensagens ───────────────────────────────────────────────

@pytest.mark.parametrize("fonte,proibido", [
    ('round("a")', "str"),
    ("[].pop()", "list"),
    ('"x".split(1)', "None"),
    ("[1].pop(5)", "pop index"),
    ('{"a": 1}.pop("z")', "pop: 'z'"),
    ('-"a"', "bad operand"),
    ("{[1]: 2}", "unhashable"),
])
def test_mensagem_nao_fala_o_vocabulario_do_python(fonte, proibido):
    erro = erro_de("out " + fonte)
    assert proibido not in erro.message, erro.message


@pytest.mark.parametrize("fonte", ['"abc"[1.5]', "[1][void]"])
def test_indice_de_tipo_errado_nao_diz_que_a_colecao_nao_aceita_indice(fonte):
    erro = erro_de("out " + fonte)
    assert "cannot be indexed" not in erro.message
    assert "Integer position" in erro.message


def test_o_parser_nao_fala_em_nome_de_token():
    with pytest.raises(ParseError) as info:
        parse(tokenize('cycle i in [1] out i\n'), "t.df")
    texto = str(info.value)
    assert "COLON" not in texto and "IDENTIFIER" not in texto
    assert "':'" in texto


def test_prefixo_de_contexto_nao_impede_a_traducao():
    from dataforge.idioma import traduzir
    assert traduzir("pop: This collection is empty.", para="pt") == (
        "pop: Esta coleção está vazia.")
    assert traduzir("index: This item is not in the collection.", para="pt") == (
        "index: Este item não está na coleção.")


def test_o_corredor_unico_descobre_os_cinco_grupos():
    r = subprocess.run(
        [sys.executable, os.path.join(RAIZ, "tools", "rodar_programas.py"),
         "trilha", "--json"],
        capture_output=True, text=True, encoding="utf-8",
        env=dict(os.environ, PYTHONPATH=RAIZ), timeout=300)
    import json
    dados = json.loads(r.stdout)
    assert r.returncode == 0, r.stdout[-2000:]
    assert {x["grupo"] for x in dados["resultados"]} == {"trilha"}
    assert all(x["ok"] for x in dados["resultados"])
