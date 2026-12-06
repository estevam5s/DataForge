#!/usr/bin/env python3
"""O resultado de rodar cada bloco da documentação, para o site mostrar.

    python3 site/scripts/gerar_execucao_docs.py              # roda tudo e grava
    python3 site/scripts/gerar_execucao_docs.py --de rel.json # usa um relatório pronto
    python3 site/scripts/gerar_execucao_docs.py --check       # confere sem gravar

`tools/executar_docs.py` já roda cada bloco `.df` de cada página com
`dataforge run`. Este script guarda o que ele viu — o estado, a saída e o
programa inteiro que passou (com o contexto da página, quando precisou) —
em `site/public/execucao/<rota>.json`, um arquivo por rota.

O `CodeBlock` lê o arquivo da página em que está e mostra, em cada bloco:

- o selo **testado** (rodou no build) ou o motivo de não ter rodado;
- a **saída verificada**, a que o interpretador de verdade imprimiu;
- o botão **Executar**, que roda o mesmo programa no navegador (Pyodide).

A chave de cada bloco é o FNV-1a de 32 bits do código (unidades UTF-16,
sem o espaço do fim), a mesma conta de `site/lib/execucao.ts`. Um bloco
editado sem regenerar simplesmente perde o selo — nunca mostra a saída de
outro código.
"""

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAIZ = os.path.dirname(SITE)
DESTINO = os.path.join(SITE, "public", "execucao")
LIMITE_SAIDA = 4000


def chave(codigo: str) -> str:
    """FNV-1a 32 sobre as unidades UTF-16 — igual a `chaveDoBloco` no site."""
    texto = codigo.rstrip()
    unidades = texto.encode("utf-16-le")
    h = 0x811C9DC5
    for i in range(0, len(unidades), 2):
        h ^= unidades[i] | (unidades[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def arquivo_da_rota(rota: str) -> str:
    nome = rota.strip("/").replace("/", "__") or "docs"
    return os.path.join(DESTINO, f"{nome}.json")


_RUIDO = re.compile(r"^\s*(aviso|warning)\[", re.I)
_ADOTA_LOCAL = re.compile(r"^\s*adopt\b.*?(\./|\.\./|@/|\"|\badopt\s*\()", re.M)


def montar(relatorio: dict) -> dict:
    por_rota: dict[str, dict] = {}
    for r in relatorio["relatorio"]:
        ok = r["estado"].startswith("ok")
        entrada = {"e": r["estado"], "s": r["saida"][-LIMITE_SAIDA:]}
        if r.get("programa") and r["programa"].rstrip() != r["codigo"].rstrip():
            entrada["p"] = r["programa"]
        # Roda no navegador quando passou e não ADOTA arquivo ao lado — no
        # navegador o programa é um texto solto, e não há "ao lado".
        programa = r.get("programa") or r["codigo"]
        entrada["v"] = bool(ok and not _ADOTA_LOCAL.search(programa))
        por_rota.setdefault(r["rota"], {})[chave(r["codigo"])] = entrada
    for motivo, lista in relatorio.get("pulados", {}).items():
        for b in lista:
            if "codigo" not in b:
                continue
            por_rota.setdefault(b["rota"], {}).setdefault(
                chave(b["codigo"]), {"e": "pulado", "m": motivo})
    return por_rota


def main(argv):
    de = argv[argv.index("--de") + 1] if "--de" in argv else None
    # O verificar_tudo.sh ja rodou o executor e deixa o relatorio aqui.
    if not de and os.path.isfile(os.environ.get("DATAFORGE_RELATORIO_DOCS", "")):
        de = os.environ["DATAFORGE_RELATORIO_DOCS"]
    if not de:
        temporario = tempfile.mkdtemp(prefix="df-exec-")
        de = os.path.join(temporario, "relatorio.json")
        r = subprocess.run([sys.executable, os.path.join(RAIZ, "tools", "executar_docs.py"),
                            "--json", de], cwd=RAIZ)
        if not os.path.isfile(de):
            print("o executor não gerou o relatório")
            return 1
        if r.returncode:
            print("AVISO: há blocos falhando — eles aparecem no site sem o selo 'testado'")
    with open(de, encoding="utf-8") as f:
        por_rota = montar(json.load(f))

    if "--check" in argv:
        faltam = [rota for rota in por_rota if not os.path.isfile(arquivo_da_rota(rota))]
        print(f"{len(por_rota)} rotas; {len(faltam)} sem arquivo")
        return 1 if faltam else 0

    if os.path.isdir(DESTINO):
        shutil.rmtree(DESTINO)
    os.makedirs(DESTINO)
    total = testados = 0
    for rota, blocos in sorted(por_rota.items()):
        with open(arquivo_da_rota(rota), "w", encoding="utf-8") as f:
            json.dump(blocos, f, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
        total += len(blocos)
        testados += sum(1 for b in blocos.values() if b["e"].startswith("ok"))
    print(f"{len(por_rota)} rotas, {total} blocos, {testados} testados → "
          f"{os.path.relpath(DESTINO, RAIZ)}/")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
