# -*- coding: utf-8 -*-
"""O agente DataForge do OpenClaw: o servidor MCP e o executor isolado.

O servidor é testado sobre um acervo pequeno montado aqui (o de verdade
sai do site construído, que o CI não tem); o executor roda DataForge DE
VERDADE, porque a promessa do agente é "não afirmar sem rodar".
"""

import gzip
import json
import os
import sys
import threading
import urllib.request
from http.server import ThreadingHTTPServer

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RAIZ, "agente"))


@pytest.fixture()
def servidor(tmp_path, monkeypatch):
    acervo = {
        "versao": "9.9.9", "site": "https://exemplo",
        "paginas": [
            {"rota": "/docs/kiln", "titulo": "Kiln — framework web", "url": "https://exemplo/docs/kiln",
             "texto": "# Kiln\n\nRotas com route GET e respond json."},
            {"rota": "/docs/colecoes", "titulo": "Coleções", "url": "https://exemplo/docs/colecoes",
             "texto": "Cluster é a lista, Vault é o dicionário." * 2000},
        ],
        "navegacao": [{"secao": "Aplicações", "paginas": [{"titulo": "Kiln", "rota": "/docs/kiln"}]}],
        "api": {
            "modulos": {"total_modulos": 1, "total_simbolos": 1, "modulos": [
                {"nome": "Arcane.Math", "apelidos": ["Math"], "total": 1,
                 "simbolos": [{"nome": "sqrt", "assinatura": "(x)", "resumo": "raiz quadrada"}]}]},
            "erros": {"total": 1, "codigos": [{"codigo": "DF0101", "titulo": "Indentação"}]},
            "comandos": {"grupos": [{"grupo": "Rodar", "comandos": [
                {"nome": "run", "resumo": "roda", "apelidos": []}]}]},
            "sintaxe": {"reservadas": [{"palavra": "cycle", "descricao": "laço"}], "contextuais": [],
                        "operadores": [], "regras": []},
            "embutidas": {"funcoes": ["len"]},
        },
        "exercicios": [{"arquivo": "exercicios/01/001.df", "titulo": "Exercício 1 — laço",
                        "codigo": "cycle i from 1 to 3:\n    out i\n", "explicacao": "laço inclusivo"}],
        "documentos": {},
        "palavras": {"cycle": {"faz": "laço", "exemplo": "cycle i from 1 to 2:\n    out i"}},
    }
    caminho = tmp_path / "acervo.json.gz"
    with gzip.open(caminho, "wt", encoding="utf-8") as f:
        json.dump(acervo, f)
    import servidor as S
    monkeypatch.setattr(S, "ACERVO", str(caminho))
    monkeypatch.setattr(S, "A", None)
    return S


def _texto(resposta):
    return json.loads(resposta["result"]["content"][0]["text"])


def test_o_protocolo_lista_e_chama_as_ferramentas(servidor):
    inicio = servidor.tratar({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}})
    assert inicio["result"]["serverInfo"]["name"] == "dataforge"
    nomes = {t["name"] for t in servidor.tratar(
        {"jsonrpc": "2.0", "id": 2, "method": "tools/list"})["result"]["tools"]}
    assert {"buscar_docs", "ler_pagina", "modulo", "executar", "verificar", "formatar"} <= nomes
    assert servidor.tratar({"jsonrpc": "2.0", "method": "notifications/initialized"}) is None


def test_busca_leitura_e_biblioteca(servidor):
    r = servidor.tratar({"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {
        "name": "buscar_docs", "arguments": {"query": "rotas web"}}})   # apelido do argumento
    assert _texto(r)["resultados"][0]["rota"] == "/docs/kiln"
    longa = servidor.ler_pagina("https://exemplo/docs/colecoes")
    assert longa["partes"] > 1 and "continua" in longa
    assert servidor.modulo("Math")["como_adotar"] == "adopt Arcane.Math as Math"
    assert servidor.buscar_simbolo("raiz")[0]["nome"] == "sqrt"
    assert servidor.palavra("cycle")["exemplo_que_roda"].startswith("cycle")
    assert servidor.explicar_erro("df0101")["titulo"] == "Indentação"
    assert servidor.comando("dataforge run")["nome"] == "run"
    assert servidor.exemplos("laço")[0]["arquivo"].endswith("001.df")


def test_argumento_que_falta_explica_o_que_aceita(servidor):
    r = servidor.tratar({"jsonrpc": "2.0", "id": 4, "method": "tools/call",
                         "params": {"name": "modulo", "arguments": {}}})
    assert r["result"]["isError"] and "nome" in r["result"]["content"][0]["text"]


@pytest.fixture()
def executor(monkeypatch):
    # o executor roda num contêiner Linux: limites por 'resource' e grupo de
    # processos por 'setsid', que o Windows não tem
    pytest.importorskip("resource")
    monkeypatch.setenv("EXEC_TOKEN", "t")
    import importlib
    import executor as E
    E = importlib.reload(E)
    monkeypatch.setattr(E, "APP", RAIZ)
    monkeypatch.setattr(E, "_LANCADOR", E._LANCADOR.replace(repr("/app"), repr(RAIZ)))
    return E


def test_o_executor_roda_confere_e_formata(executor):
    r = executor.executar("run", 'nome := input()\nout $"oi {nome}"\nassert 1 + 1 is 2\n', "ana\n")
    assert r["codigo_de_saida"] == 0 and r["saida"] == "oi ana\n", r
    falha = executor.executar("run", "out 1 / 0\n")
    assert falha["codigo_de_saida"] != 0 and "zero" in (falha["saida"] + falha["erros"]).lower()
    conferido = executor.executar("check", "out naoExiste\n")
    assert conferido["codigo_de_saida"] != 0 and "naoExiste" in conferido["saida"]
    assert executor.executar("fmt", "x:=1\nout   x\n")["formatado"] == "x := 1\nout x\n"
    modulo = executor.executar("run", "adopt ./util as U\nout U.dobro(4)\n",
                               arquivos={"util.df": "action dobro(n):\n    yield n * 2\nrelay dobro\n"})
    assert modulo["saida"] == "8\n", modulo


def test_o_executor_corta_o_laco_infinito_e_recusa_caminho(executor):
    r = executor.executar("run", "persist yes:\n    x := 1\n", prazo=2)
    assert r["codigo_de_saida"] == 124 and "prazo" in r["erros"]
    with pytest.raises(ValueError):
        executor.executar("run", "out 1\n", arquivos={"../fora.df": "x"})
    with pytest.raises(ValueError):
        executor.executar("rm", "out 1\n")


def test_o_executor_pede_token(executor):
    servidor = ThreadingHTTPServer(("127.0.0.1", 0), executor.Manipulador)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    try:
        url = f"http://127.0.0.1:{servidor.server_address[1]}/executar"
        sem = urllib.request.Request(url, data=b'{"codigo": "out 1"}', method="POST")
        with pytest.raises(urllib.error.HTTPError) as erro:
            urllib.request.urlopen(sem, timeout=10)
        assert erro.value.code == 401
        com = urllib.request.Request(url, data=b'{"codigo": "out 1"}', method="POST",
                                     headers={"Authorization": "Bearer t"})
        assert json.loads(urllib.request.urlopen(com, timeout=30).read())["saida"] == "1\n"
    finally:
        servidor.shutdown()
