"""O selo 'testado' e o botão Executar da documentação.

Três coisas precisam bater, e nenhuma dá erro quando diverge — o bloco
simplesmente perde o selo, ou o botão roda e morre:

1. a chave de um bloco (FNV-1a) é a MESMA no Python e no site;
2. o interpretador roda onde não há thread (Pyodide);
3. todo arquivo de execução aponta para uma rota que existe.
"""

import glob
import json
import os
import re
import shutil
import subprocess
import sys

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RAIZ, "site", "scripts"))
sys.path.insert(0, RAIZ)


@pytest.mark.parametrize("codigo", ["", "out 1", 'nome := "Ana"\nout $"ola, {nome}"\n\n',
                                    "ç ã → 😀 ́"])
def test_a_chave_e_a_mesma_no_python_e_no_site(codigo):
    if not shutil.which("node"):
        pytest.skip("sem node")
    import gerar_execucao_docs as g
    fonte = open(os.path.join(RAIZ, "site", "lib", "execucao.ts"), encoding="utf-8").read()
    corpo = re.search(r"export function chaveDoBloco\(codigo: string\): string \{(.*?)\n\}", fonte, re.S).group(1)
    js = ("function chaveDoBloco(codigo) {" + corpo + "\n}\n"
          f"process.stdout.write(chaveDoBloco({json.dumps(codigo)}));")
    r = subprocess.run(["node", "-e", js], capture_output=True, text=True, encoding="utf-8",
                       errors="replace")
    assert r.returncode == 0, r.stderr
    assert r.stdout == g.chave(codigo)


def test_o_interpretador_roda_sem_thread(monkeypatch):
    """No Pyodide 'Thread.start' levanta — e todo programa morria na partida."""
    import threading
    from dataforge.lexer import tokenize
    from dataforge.parser import parse
    from dataforge.interpreter import Interpreter

    def sem_thread(self):
        raise RuntimeError("can't start new thread")
    monkeypatch.setattr(threading.Thread, "start", sem_thread)
    interp = Interpreter()
    interp.run(parse(tokenize("x := [n * 2 cycle n in [1, 2, 3]]\nassert x is [2, 4, 6]\n")))


def test_o_runtime_do_navegador_carrega_o_ssl():
    fonte = open(os.path.join(RAIZ, "site", "lib", "runtime.ts"), encoding="utf-8").read()
    assert "'ssl'" in fonte, "quatro módulos importam ssl no topo; sem ele o Pyodide não sobe"


def test_os_arquivos_de_execucao_apontam_para_rotas_que_existem():
    pasta = os.path.join(RAIZ, "site", "public", "execucao")
    if not os.path.isdir(pasta):
        pytest.skip("gere com site/scripts/gerar_execucao_docs.py")
    app = os.path.join(RAIZ, "site", "app")
    orfaos = []
    for arquivo in glob.glob(os.path.join(pasta, "*.json")):
        rota = os.path.basename(arquivo)[:-5].replace("__", "/")
        if not os.path.isfile(os.path.join(app, rota, "page.tsx")):
            orfaos.append(rota)
    assert not orfaos, f"execução de rota que não existe: {orfaos[:5]}"
