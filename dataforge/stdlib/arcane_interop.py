# -*- coding: utf-8 -*-
"""Arcane.JS e Arcane.Interop — o que acompanha o `adopt` de outra linguagem.

O `adopt` faz o trabalho principal (`adopt ./calc.ts as C`,
`adopt ./soma.rs as S`, `adopt JS.lodash as _`). Estes dois módulos dão
o resto: perguntar o que a máquina tem, compilar sem importar, trazer um
objeto do Node como dado e construir com `new`.
"""

import os
import shutil
import sys

from .. import ponte_java, ponte_js, ponte_nativa
from ..errors import RuntimeError_


def linguagens():
    """O que esta máquina consegue usar pela ponte — e com qual ferramenta.

    Responder sem levantar é o que deixa um programa escolher o caminho
    (usar o Rust se houver, senão o DataForge puro) em vez de morrer.
    """
    nativos = ponte_nativa.compiladores()
    return {
        "python": sys.executable,
        "javascript": shutil.which("node"),
        "typescript": shutil.which("node"),
        "rust": nativos["rust"],
        "go": nativos["go"],
        "c": nativos["c"],
        "cpp": nativos["cpp"],
        "java": (ponte_java.jdk() or (None,))[0],
    }


def compilar(caminho):
    """Compila um .rs/.go/.c/.cpp para biblioteca dinâmica e devolve o caminho."""
    alvo = os.path.abspath(str(caminho))
    if not os.path.isfile(alvo):
        raise RuntimeError_(f"arquivo não encontrado: {caminho}", doc="tecnicas/interoperabilidade")
    return ponte_nativa.compilar(alvo)


def assinaturas(caminho):
    """As funções que a ponte acha na fonte, e as que ela deixou de fora (com o motivo)."""
    alvo = os.path.abspath(str(caminho))
    achadas, ignoradas = ponte_nativa.assinaturas(alvo)
    return {
        "funcoes": {n: {"argumentos": a, "retorno": r} for n, (a, r) in achadas.items()},
        "ignoradas": ignoradas,
    }


def carregar(caminho):
    """O mesmo que o `adopt` faz com o arquivo, como chamada."""
    alvo = os.path.abspath(str(caminho))
    if ponte_js.e_arquivo_js(alvo):
        return ponte_js.importar(alvo, os.path.dirname(alvo))
    if ponte_nativa.e_arquivo_nativo(alvo):
        return ponte_nativa.importar(alvo)
    if ponte_java.e_arquivo_java(alvo):
        return ponte_java.importar(alvo)
    raise RuntimeError_(
        f"'{caminho}' não é de uma linguagem que a ponte conhece",
        dica="extensões: .js .mjs .cjs .ts .mts .rs .go .c .cpp .cc .java",
        doc="tecnicas/interoperabilidade")


class ArcaneInterop:
    """O dicionário que `adopt Arcane.Interop` entrega."""

    def __new__(cls):
        return {
            "__name__": "Arcane.Interop",
            "linguagens": linguagens,
            "compilar": compilar,
            "assinaturas": assinaturas,
            "carregar": carregar,
            "extensoes": lambda: {
                "javascript": list(ponte_js.EXTENSOES),
                "nativo": sorted(ponte_nativa.EXTENSOES),
                "java": list(ponte_java.EXTENSOES),
            },
        }


class ArcaneJS:
    """O dicionário que `adopt Arcane.JS` entrega."""

    def __new__(cls):
        return {
            "__name__": "Arcane.JS",
            "valor": ponte_js.valor,
            "novo": ponte_js.novo,
            "soltar": ponte_js.soltar,
            "versao": ponte_js.versao,
            "disponivel": ponte_js.node_disponivel,
            "carregar": carregar,
        }
