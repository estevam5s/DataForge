"""Os defeitos da LINGUAGEM que apareceram executando a documentação.

`tools/executar_docs.py` roda cada bloco do site com `dataforge run`. Os
que falhavam por erro do texto foram corrigidos no texto; estes aqui
falhavam por erro da linguagem, e cada um tem a sua trava.

`//` é comentário ou divisão inteira? Os casos que a documentação achou.

Executar cada bloco do site (`tools/executar_docs.py`) achou quatro
leituras erradas, e duas delas eram SILENCIOSAS — o pior defeito que uma
heurística de lexer pode ter:

    out 10     // 07/09/2026      imprimia 5.48e-05 (10 // 7 / 9 / 2026)
    out a // 2, a // 3            imprimia só 7 (', a // 3' virou comentário)

e duas quebravam código ou prosa comum:

    xs[n // 2:fim]                o comentário engolia o ']'
    // 00 00 00 01, // 08:30      erro de sintaxe num comentário

A regra continua conservadora — `//` é comentário, salvo quando o que
vem depois só pode ser operando — e ganhou quatro sinais:

| Sinal | Lê como |
|---|---|
| dentro de ( [ {, e a linha fecha o delimitador | divisão: um comentário engoliria o fechamento |
| dois números lado a lado, data (`07/09`) ou hora (`08:30`) | comentário: nenhuma expressão tem essa forma |
| depois da vírgula, um nome seguido de operador | divisão: a prosa continua com palavra, o código com operador |
| DOIS ou mais espaços antes do `//` | comentário alinhado — fora de um delimitador que a linha fecha |

O último sinal saiu de uma medida, e não de gosto: no repositório inteiro
(arquivos `.df` e os 3.858 blocos do site) havia **44** `//` lidos como
divisão com dois ou mais espaços antes, e os 44 eram comentários com o
valor esperado — `out fib(12)     // 144` imprimia 1, calado. Nenhuma
divisão real é escrita assim.
"""
import os
import subprocess
import sys

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)


def rodar(fonte, tmp_path):
    arq = tmp_path / "c.df"
    arq.write_text(fonte + "\n", encoding="utf-8")
    # cwd na pasta do teste: um programa que grava arquivo (o CSV do
    # treino) não pode sujar a raiz do repositório.
    r = subprocess.run([sys.executable, "-m", "dataforge", "run", str(arq)],
                       capture_output=True, text=True, encoding="utf-8",
                       env=dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1"),
                       timeout=60, cwd=tmp_path)
    assert r.returncode == 0, r.stdout + r.stderr
    return r.stdout.strip()


@pytest.mark.parametrize("fonte,esperado", [
    # comentário que começa com número
    ("out 10     // 07/09/2026", "10"),
    ("out 1     // 00 00 00 01   ordem de rede", "1"),
    ("out 1   // 08:30 abre", "1"),
    ("out 5   // 3/4 do total", "5"),
    ("out 2   // 200, application/json", "2"),
    ("out 3   // 10 — o dobro", "3"),
    # divisão que tem de continuar divisão
    ("out 9 // 2", "4"),
    ("out 7 // 2 + 1", "4"),
    ("out 100 // 3", "33"),
    ("out [10 // 3, 1]", "[3, 1]"),
    ("a := 7\nout a // 2, a // 3", "3 2"),
    ("n := 10\nfim := 9\nxs := [1,2,3,4,5,6,7,8,9]\nout xs[n // 2:fim]", "[6, 7, 8, 9]"),
    ("xs := [1,2,3,4,5,6]\nout xs[6 // 2:5]", "[4, 5]"),
    ("n := 40\ncycle i from 1 to n // 20:\n    out i", "1\n2"),
    ("x := 9\nout x // (1 + 1)", "4"),
    # comentário alinhado: o valor esperado, depois de dois ou mais espaços
    ("action fib(n):\n    yield n given n smaller 2 otherwise fib(n - 1) + fib(n - 2)\nout fib(12)     // 144", "144"),
    ("action maior(a, b):\n    yield a given a bigger b otherwise b\nout maior(3, 7)        // 7", "7"),
    ("enum Moeda:\n    Real\nm := Moeda.Real     // Moeda.Real\nout m.name", "Real"),
    ("xs := [1, 2]\nout len(xs)   // 0 se vazia", "2"),
    # mas dentro de um delimitador que a linha fecha, ainda é divisão
    ("out max(9  // 2, 1)", "4"),
])
def test_comentario_ou_divisao(fonte, esperado, tmp_path):
    assert rodar(fonte, tmp_path) == esperado


# ── 'cycle chave, valor in vault' ────────────────────────────
#
# Achado pelo mesmo executor: a documentação escrevia
# 'cycle nome, quantos in contagem' e o laço morria com "cannot split a
# String across 2 names". Roda nos dois modos — o compilador de
# fechamentos tem o próprio construtor de laço, e divergir dele faria a
# linguagem responder duas coisas.

@pytest.mark.parametrize("compilar", [True, False])
def test_cycle_com_dois_nomes_percorre_os_pares_do_vault(compilar):
    from dataforge.lexer import tokenize
    from dataforge.parser import parse
    from dataforge.interpreter import Interpreter
    import io
    import contextlib

    # Dentro de uma AÇÃO: só o corpo de ação passa pelo compilador.
    fonte = ('action listar(contagem):\n'
             '    cycle nome, qtd in contagem:\n'
             '        out nome, qtd\n'
             '    cycle k in contagem:\n'
             '        out k\n'
             'listar({"ab": 3, "c": 1})\n')
    interp = Interpreter()
    interp.compilar_corpos = compilar
    saida = io.StringIO()
    with contextlib.redirect_stdout(saida):
        interp.run(parse(tokenize(fonte)))
    assert saida.getvalue().split("\n")[:4] == ["ab 3", "c 1", "ab", "c"]


# ── 'parallel' publica os nomes que cada tarefa criou ────────
#
# A documentação de ETL escrevia
#
#     parallel:
#         vendas := baixar("vendas")
#         clientes := baixar("clientes")
#     use(vendas)
#
# e 'vendas' morria com a tarefa. Como o 'parallel' ESPERA todas antes
# de seguir, publicar um nome que uma única tarefa criou não tem
# corrida. Um nome criado por duas tarefas continua local a cada uma —
# é o exemplo do próprio docstring, com um 'dados' em cada 'thread:'.

def test_parallel_publica_o_nome_que_uma_tarefa_criou(tmp_path):
    fonte = ('action baixar(f):\n'
             '    yield f.upper()\n'
             'parallel:\n'
             '    a := baixar("x")\n'
             '    b := baixar("y")\n'
             'out a, b\n')
    assert rodar(fonte, tmp_path) == "X Y"


def test_parallel_nao_escolhe_entre_duas_tarefas_com_o_mesmo_nome(tmp_path):
    fonte = ('total := []\n'
             'parallel:\n'
             '    thread:\n'
             '        dados := 1\n'
             '        total.append(dados)\n'
             '    thread:\n'
             '        dados := 2\n'
             '        total.append(dados)\n'
             'out sorted(total)\n'
             'monitor:\n'
             '    out dados\n'
             'handle Error:\n'
             '    out "dados continua local a cada tarefa"\n')
    assert rodar(fonte, tmp_path) == "[1, 2]\ndados continua local a cada tarefa"


# ── read_csv → frame → train ─────────────────────────────────
#
# O CSV dá texto. O `describe` do frame já lia '50' como número, e o
# Cortex recusava a mesma coluna: o fluxo da página de ML não fechava.

def test_o_treino_aceita_numero_que_veio_como_texto_do_csv(tmp_path):
    fonte = ('adopt Arcane.IO as IO\n'
             'IO.write_csv("casas.csv", [{"area": 50 + i, "vendeu": "sim" given i % 2 is 0 otherwise "nao"} cycle i in range(0, 20)])\n'
             'r := IO.read_csv("casas.csv", cabecalho := yes)\n'
             'out typeof(r[0]["area"])\n'
             'modelo := train "floresta" using {"linhas": frame r, "alvo": "vendeu", "colunas": ["area"], "arvores": 5}\n'
             'out "treinou"\n')
    assert rodar(fonte, tmp_path) == "String\ntreinou"


def test_texto_que_nao_e_numero_continua_recusado(tmp_path):
    import subprocess
    arq = tmp_path / "c.df"
    arq.write_text('adopt Arcane.Cortex as ML\n'
                   'ML.floresta([{"cidade": "sp", "y": "a"}, {"cidade": "rj", "y": "b"}], "y", ["cidade"], 2)\n',
                   encoding="utf-8")
    r = subprocess.run([sys.executable, "-m", "dataforge", "run", str(arq)],
                       capture_output=True, text=True, encoding="utf-8",
                       env=dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1"), timeout=60,
                       cwd=tmp_path)
    assert r.returncode == 1
    assert "categorico" in r.stdout + r.stderr


# ── O executor da documentação ───────────────────────────────

def test_os_blocos_de_primeiros_passos_rodam():
    """Uma rota inteira, pelo mesmo executor do portão.

    A conferência completa (2.200 blocos) mora em `verificar_tudo.sh` e
    num passo próprio da CI: aqui fica só a prova de que o executor
    funciona — e de que a porta de entrada da documentação roda.
    """
    import subprocess
    r = subprocess.run([sys.executable, os.path.join(RAIZ, "tools", "executar_docs.py"),
                        "--rota", "/docs/primeiros-passos"],
                       capture_output=True, text=True, encoding="utf-8",
                       env=dict(os.environ, PYTHONPATH=RAIZ), timeout=600)
    assert r.returncode == 0, r.stdout[-3000:] + r.stderr[-2000:]
    assert "falhou" not in r.stdout.split("\n✗")[0]
