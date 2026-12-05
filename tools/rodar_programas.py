#!/usr/bin/env python3
"""Roda TODO programa DataForge do repositório, junto, num relatório só.

Os exercícios, os exemplos, a trilha, os projetos e os pacotes tinham
cada um o seu jeito de rodar — `exercicios/run_all.py`, `trilha/run_all.py`,
um laço de shell para `examples/` e um `dataforge test` à mão em cada
projeto —, e por isso a pergunta "a linguagem inteira roda?" exigia cinco
comandos e somar os números de cabeça. Um grupo esquecido não falhava:
simplesmente não era rodado, e o `check` sobre `projetos/` já deixou
passar um traceback por meses exatamente assim.

Uso:
    python3 tools/rodar_programas.py                 # tudo, em paralelo
    python3 tools/rodar_programas.py exemplos trilha # só esses grupos
    python3 tools/rodar_programas.py -j 4            # quatro de cada vez
    python3 tools/rodar_programas.py --json          # o relatório como dado

Sai com 1 se qualquer programa falhar. Cada programa roda num processo
próprio, com a entrada fechada: um exemplo que esperasse `input()` sem
ter o que ler travaria o relatório inteiro.
"""

import concurrent.futures as _fut
import glob
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)

from dataforge import marca  # noqa: E402

marca.preparar_saida()

VERDE, VERMELHO, CINZA, RESET = "\033[1;32m", "\033[1;31m", "\033[0;90m", "\033[0m"
if os.environ.get("NO_COLOR") or not sys.stdout.isatty():
    VERDE = VERMELHO = CINZA = RESET = ""

#: Quanto um programa pode levar. Os mais lentos do repositório (os de
#: paralelismo e os que sobem um servidor de teste) ficam abaixo de 60 s.
PRAZO = 240


def _motivo_de(saida):
    """A linha que explica a falha — a MESMA regra de `exercicios/run_all.py`.

    Importada, e não copiada: duas leituras de "qual linha é o motivo"
    divergiriam no primeiro formato novo de erro.
    """
    caminho = os.path.join(RAIZ, "exercicios", "run_all.py")
    spec = importlib.util.spec_from_file_location("_run_all_exercicios", caminho)
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    return modulo._motivo(saida)


def _programa(grupo, arquivo, cwd, *argumentos):
    return {"grupo": grupo, "nome": os.path.relpath(arquivo, RAIZ),
            "cwd": cwd, "comando": ["run", *argumentos]}


def _teste(grupo, pasta):
    return {"grupo": grupo, "nome": os.path.relpath(pasta, RAIZ),
            "cwd": pasta, "comando": ["test", "--no-color"]}


def descobrir():
    """Os trabalhos, por grupo, na ordem do relatório."""
    trabalhos = []

    # Exercícios: só os que começam com número. 'geometria.df' e
    # 'textos.df' são módulos auxiliares, feitos para um 'adopt'.
    for arquivo in sorted(glob.glob(os.path.join(RAIZ, "exercicios", "*", "[0-9]*.df"))):
        pasta = os.path.dirname(arquivo)
        trabalhos.append(_programa("exercicios", arquivo, pasta,
                                   os.path.basename(arquivo), "--no-color"))

    for arquivo in sorted(glob.glob(os.path.join(RAIZ, "examples", "*.df"))):
        trabalhos.append(_programa("exemplos", arquivo, RAIZ,
                                   os.path.relpath(arquivo, RAIZ), "--no-color"))

    for arquivo in sorted(glob.glob(os.path.join(RAIZ, "trilha", "[0-9]*.df"))):
        trabalhos.append(_programa("trilha", arquivo, RAIZ,
                                   os.path.relpath(arquivo, RAIZ), "--no-color"))

    for grupo, raiz in (("projetos", "projetos"), ("pacotes", "packages")):
        for manifesto in sorted(glob.glob(os.path.join(RAIZ, raiz, "*", "forge.toml"))):
            trabalhos.append(_teste(grupo, os.path.dirname(manifesto)))
    return trabalhos


#: O registro de pacotes que o site publica — é dele que um pacote com
#: dependência se instala aqui, sem rede.
REGISTRO_LOCAL = os.path.join(RAIZ, "site", "public", "registry")


def _precisa_instalar(pasta):
    """Um projeto com '[dependencies]' e sem 'forge_modules/'.

    A suíte do pytest PULA esse caso ("precisa de 'dataforge install'
    primeiro"), e um pacote pulado não é um pacote que funciona.
    """
    if os.path.isdir(os.path.join(pasta, "forge_modules")):
        return False
    try:
        texto = open(os.path.join(pasta, "forge.toml"), encoding="utf-8").read()
    except OSError:
        return False
    if "[dependencies]" not in texto:
        return False
    secao = texto.split("[dependencies]", 1)[1].split("\n[", 1)[0]
    return any(l.strip() and not l.strip().startswith("#")
               for l in secao.splitlines())


def _executar(comando, cwd, env):
    proc = subprocess.run(
        [sys.executable, "-m", "dataforge", *comando],
        cwd=cwd, env=env, stdin=subprocess.DEVNULL,
        capture_output=True, text=True, encoding="utf-8",
        errors="replace", timeout=PRAZO)
    return proc.returncode == 0, proc.stdout + proc.stderr


def rodar(trabalho):
    env = dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1",
               DATAFORGE_REGISTRY=REGISTRO_LOCAL)
    inicio = time.perf_counter()
    temporaria = None
    cwd = trabalho["cwd"]
    try:
        if trabalho["comando"][0] == "test" and _precisa_instalar(cwd):
            # Numa CÓPIA: instalar na pasta do repositório deixaria um
            # 'forge_modules/' e um 'forge.lock' novos para trás.
            temporaria = tempfile.mkdtemp(prefix="df-programas-")
            copia = os.path.join(temporaria, os.path.basename(cwd))
            shutil.copytree(cwd, copia, ignore=shutil.ignore_patterns(
                "dist", "forge_modules", "__pycache__"))
            ok, saida = _executar(["install"], copia, env)
            cwd = copia
            if ok:
                ok, saida = _executar(trabalho["comando"], cwd, env)
        else:
            ok, saida = _executar(trabalho["comando"], cwd, env)
    except subprocess.TimeoutExpired:
        ok, saida = False, f"passou de {PRAZO} s sem terminar"
    finally:
        if temporaria:
            shutil.rmtree(temporaria, ignore_errors=True)
    return dict(trabalho, ok=ok, segundos=time.perf_counter() - inicio,
                motivo="" if ok else _motivo_de(saida))


def main(argv):
    paralelo = os.cpu_count() or 2
    como_json = "--json" in argv
    filtros, i = [], 0
    while i < len(argv):
        if argv[i] in ("-j", "--jobs") and i + 1 < len(argv):
            paralelo = max(1, int(argv[i + 1]))
            i += 2
            continue
        if not argv[i].startswith("-"):
            filtros.append(argv[i])
        i += 1

    trabalhos = [t for t in descobrir()
                 if not filtros or t["grupo"] in filtros]
    if not trabalhos:
        print(f"nenhum programa nos grupos {filtros} — os grupos são: "
              "exercicios, exemplos, trilha, projetos, pacotes")
        return 2

    inicio = time.perf_counter()
    with _fut.ThreadPoolExecutor(max_workers=paralelo) as pool:
        resultados = list(pool.map(rodar, trabalhos))
    total_s = time.perf_counter() - inicio

    if como_json:
        print(json.dumps({"segundos": round(total_s, 1),
                          "resultados": [{k: r[k] for k in
                                          ("grupo", "nome", "ok", "segundos", "motivo")}
                                         for r in resultados]},
                         ensure_ascii=False, indent=2))
        return 0 if all(r["ok"] for r in resultados) else 1

    grupos = {}
    for r in resultados:
        grupos.setdefault(r["grupo"], []).append(r)
    for grupo, rs in grupos.items():
        ok = sum(r["ok"] for r in rs)
        cor = VERDE if ok == len(rs) else VERMELHO
        mais_lento = max(rs, key=lambda r: r["segundos"])
        print(f"  {grupo:<12} {cor}{ok:4d}/{len(rs):<4d}{RESET} "
              f"{CINZA}mais lento: {os.path.basename(mais_lento['nome'])} "
              f"({mais_lento['segundos']:.1f} s){RESET}")

    falhas = [r for r in resultados if not r["ok"]]
    if falhas:
        print()
        for r in falhas:
            print(f"  {VERMELHO}FALHA{RESET} {r['nome']}: {r['motivo']}")

    ok = len(resultados) - len(falhas)
    cor = VERDE if not falhas else VERMELHO
    print(f"\n  {cor}{ok}/{len(resultados)} programas passaram{RESET} "
          f"{CINZA}em {total_s:.0f} s, {paralelo} de cada vez{RESET}")
    return 0 if not falhas else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
