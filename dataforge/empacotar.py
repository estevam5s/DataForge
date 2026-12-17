# -*- coding: utf-8 -*-
"""dataforge empacotar — um programa num arquivo só.

    dataforge empacotar src/main.df              → main.pyz
    ./main.pyz argumento1 argumento2             (macOS/Linux)
    python main.pyz argumento1                   (qualquer sistema)

O que sai é um *zipapp* (PEP 441), da biblioteca padrão do Python: o
interpretador do DataForge, o programa e os arquivos da pasta dele
(módulos .df vizinhos, forge_modules, dados), num zip que o Python
executa direto. Nenhuma dependência nova — nem para montar, nem para
rodar.

O que ele NÃO é, dito na saída do comando: não é código de máquina, e
precisa de um Python 3.10+ onde for rodar. Para um executável que não
precisa nem do Python, há 'dataforge desktop empacotar --terminal', que
chama o PyInstaller (e por isso exige que ele esteja instalado).

Por que extrair na primeira execução: o interpretador lê arquivos ao
lado do próprio código (os catálogos de idioma, a fonte da ponte Java,
o programa .df e os vizinhos que ele adota), e 'open()' não lê de dentro
de um zip. A pasta de extração é nomeada pelo resumo do conteúdo: rodar
de novo não extrai de novo, e uma versão nova nunca reaproveita a
velha.
"""

import hashlib
import io
import os
import stat
import sys
import zipfile

from .errors import RuntimeError_

#: O que nunca entra no pacote: cache, controle de versão e o que o
#: próprio empacotamento produz.
_IGNORAR_PASTAS = {"__pycache__", ".git", ".venv", "venv", "node_modules",
                   ".pytest_cache", "dist", "build", ".dataforge"}
_IGNORAR_EXT = {".pyc", ".pyo", ".pyz", ".apk", ".dmg", ".exe"}
#: Arquivos que parecem segredo ficam de fora, e o comando diz quais.
_SEGREDOS = (".env", ".pem", ".key", ".keystore", ".p12", "id_rsa")

PRINCIPAL = r'''# -*- coding: utf-8 -*-
"""Gerado por 'dataforge empacotar'. Não edite: monte de novo."""
import multiprocessing
import os
import sys
import zipfile

RESUMO = "{resumo}"
PROGRAMA = "{programa}"


def _pasta():
    base = os.environ.get("DATAFORGE_CACHE") or os.path.join(
        os.path.expanduser("~"), ".dataforge", "cache")
    return os.path.join(base, "pyz", RESUMO)


def _extrair(destino):
    if os.path.isfile(os.path.join(destino, ".pronto")):
        return
    temporaria = destino + ".%d" % os.getpid()
    with zipfile.ZipFile(os.path.dirname(os.path.abspath(__file__))) as z:
        for nome in z.namelist():
            if nome.startswith(("_df/", "_app/")):
                z.extract(nome, temporaria)
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    try:
        os.replace(temporaria, destino)
    except OSError:
        # outro processo extraiu ao mesmo tempo: o dele vale igual
        import shutil
        shutil.rmtree(temporaria, ignore_errors=True)
    open(os.path.join(destino, ".pronto"), "w").close()


def main():
    destino = _pasta()
    _extrair(destino)
    sys.path.insert(0, os.path.join(destino, "_df"))
    # Um processo filho ('parallel processos', 'map_processos') refaz o
    # estado IMPORTANDO o '__main__' pelo caminho do arquivo — e este
    # mora dentro de um zip, que não é arquivo. O filho recebe, no lugar,
    # um lançador de verdade na pasta extraída, que só tem a guarda.
    lancador = os.path.join(destino, "_lancador.py")
    if not os.path.isfile(lancador):
        with open(lancador, "w", encoding="utf-8") as f:
            f.write("# gerado por 'dataforge empacotar': o __main__ dos processos filhos\n")
    principal = sys.modules["__main__"]
    principal.__file__ = lancador
    principal.__spec__ = None
    from dataforge.cli import main as cli
    programa = os.path.join(destino, "_app", PROGRAMA)
    sys.argv = ["dataforge", "run", programa, "--"] + sys.argv[1:]
    cli()


if __name__ == "__main__":
    # Sem ela, 'parallel processos' e 'map_processos' reexecutariam o
    # programa inteiro em cada trabalhador.
    multiprocessing.freeze_support()
    main()
'''


def _arquivos_do_programa(pasta):
    """Os arquivos da pasta do programa, e os que ficaram de fora."""
    dentro, fora = [], []
    for raiz, pastas, arquivos in os.walk(pasta):
        pastas[:] = sorted(p for p in pastas if p not in _IGNORAR_PASTAS
                           and not p.startswith("."))
        for nome in sorted(arquivos):
            caminho = os.path.join(raiz, nome)
            relativo = os.path.relpath(caminho, pasta)
            if os.path.splitext(nome)[1] in _IGNORAR_EXT or nome.startswith("."):
                if nome.startswith(".env") or nome in (".npmrc", ".pypirc"):
                    fora.append(relativo)
                continue
            if nome.endswith(_SEGREDOS) or "segredo" in nome.lower():
                fora.append(relativo)
                continue
            dentro.append((caminho, relativo))
    return dentro, fora


def _arquivos_da_linguagem():
    raiz = os.path.dirname(os.path.abspath(__file__))
    for pasta, pastas, arquivos in os.walk(raiz):
        pastas[:] = sorted(p for p in pastas if p != "__pycache__")
        for nome in sorted(arquivos):
            if nome.endswith((".pyc", ".pyo")):
                continue
            caminho = os.path.join(pasta, nome)
            yield caminho, os.path.join("dataforge", os.path.relpath(caminho, raiz))


def empacotar(programa, saida=None, pasta=None):
    """Monta o .pyz e devolve {caminho, bytes, arquivos, de_fora}."""
    if getattr(sys, "frozen", False):
        # O .pyz leva o pacote 'dataforge' em fonte; no executavel
        # congelado ele mora dentro do binario, e o zip sairia so com
        # as duas pontes — um .pyz que nao abre. Recusar e dizer o que
        # fazer e melhor que entregar isso.
        raise RuntimeError_(
            "'dataforge empacotar' precisa da linguagem instalada pelo "
            "Python, e este é o executável congelado",
            dica="instale com 'pip install dataforge-lang' (ou o "
                 "instalador do site) e rode o comando por ele",
            doc="cli")
    programa = os.path.abspath(str(programa))
    if not os.path.isfile(programa) or not programa.endswith(".df"):
        raise RuntimeError_(f"'{programa}' não é um arquivo .df",
                            dica="passe o arquivo de entrada: dataforge empacotar src/main.df",
                            doc="cli")
    pasta = os.path.abspath(pasta or os.path.dirname(programa))
    # A raiz do projeto, se houver forge.toml acima: é onde '@/' resolve.
    procura = os.path.dirname(programa)
    while True:
        if os.path.isfile(os.path.join(procura, "forge.toml")):
            pasta = procura
            break
        acima = os.path.dirname(procura)
        if acima == procura:
            break
        procura = acima
    nome = os.path.splitext(os.path.basename(programa))[0]
    saida = os.path.abspath(str(saida or f"{nome}.pyz"))

    dentro, fora = _arquivos_do_programa(pasta)
    entrada = os.path.relpath(programa, pasta)

    # O resumo cobre a linguagem E o programa: qualquer mudança gera uma
    # pasta de extração nova.
    resumo = hashlib.sha256()
    itens = []
    for caminho, relativo in _arquivos_da_linguagem():
        dados = open(caminho, "rb").read()
        itens.append(("_df/" + relativo.replace(os.sep, "/"), dados))
    for caminho, relativo in dentro:
        if os.path.abspath(caminho) == saida:
            continue
        dados = open(caminho, "rb").read()
        itens.append(("_app/" + relativo.replace(os.sep, "/"), dados))
    for nome_zip, dados in itens:
        resumo.update(nome_zip.encode())
        resumo.update(hashlib.sha256(dados).digest())
    principal = (PRINCIPAL.replace("{resumo}", resumo.hexdigest()[:24])
                 .replace("{programa}", entrada.replace(os.sep, "/")))

    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as z:
        info = zipfile.ZipInfo("__main__.py", date_time=(1980, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(info, principal)
        for nome_zip, dados in itens:
            # data fixa: o mesmo programa monta o mesmo arquivo
            info = zipfile.ZipInfo(nome_zip, date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, dados)
    os.makedirs(os.path.dirname(saida) or ".", exist_ok=True)
    with open(saida, "wb") as f:
        f.write(b"#!/usr/bin/env python3\n")
        f.write(buffer.getvalue())
    modo = os.stat(saida).st_mode
    os.chmod(saida, modo | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)
    return {"caminho": saida, "bytes": os.path.getsize(saida),
            "arquivos": len([i for i in itens if i[0].startswith("_app/")]),
            "de_fora": fora}
