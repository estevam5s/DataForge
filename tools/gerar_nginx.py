"""Gera deploy/nginx/dataforge.conf a partir de site/hospedagem.json.

O site é estático (site/out) e mora na VPS, atrás de um nginx. O que o
servidor precisa fazer ALÉM de servir arquivos — o Content-Type dos
scripts que a página manda canalizar, o CORS do registro, o '/baixar' —
mora num manifesto neutro, e este gerador o traduz.

Uma segunda cópia escrita à mão divergiria: foi assim que o
'diagnostico.ps1' saiu como octet-stream e o 'irm | iex' recebeu bytes.

    python3 tools/gerar_nginx.py           # escreve
    python3 tools/gerar_nginx.py --check   # só confere (CI)
"""

from __future__ import annotations

import json
import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFESTO = os.path.join(RAIZ, "site", "hospedagem.json")
SAIDA = os.path.join(RAIZ, "deploy", "nginx", "dataforge.conf")
DOMINIO = "dataforge.estevamsouza.com.br"


def _local(fonte: str) -> str:
    """'/dist/(.*)' vira um location por regex; '/x.sh', um exato."""
    if "(" in fonte or "*" in fonte:
        return f"location ~ ^{fonte}$"
    return f"location = {fonte}"


def _cabecalhos(lista: list[dict]) -> list[str]:
    linhas = []
    tipo = None
    for c in lista:
        if c["key"].lower() == "content-type":
            tipo = c["value"]
            continue
        linhas.append(f'    add_header {c["key"]} "{c["value"]}" always;')
    if tipo:
        # 'types {}' vazio + default_type: o nginx não tem outra forma de
        # trocar o Content-Type de um arquivo estático sem duplicá-lo.
        linhas.insert(0, "    types { }")
        linhas.insert(1, f'    default_type "{tipo}";')
    return linhas


def gerar() -> str:
    dados = json.load(open(MANIFESTO, encoding="utf-8"))
    out = [
        "# GERADO por tools/gerar_nginx.py a partir de site/hospedagem.json.",
        "# Não edite à mão: mude o manifesto e rode o gerador.",
        "#",
        "# Inclua dentro do 'server { }' do site, com 'root' apontando para",
        "# a cópia de site/out na VPS.",
        "#",
        "# ATENÇÃO: um 'add_header' dentro de 'location' ANULA os do 'server'.",
        "# Se o server declara HSTS/CSP, declare-os num arquivo à parte e",
        "# inclua-o também em cada location abaixo, senão eles somem calados.",
        "",
    ]
    for r in dados.get("rewrites", []):
        fonte = r["source"]
        destino = r["destination"]
        m = re.fullmatch(r"(/[\w/-]+/):(\w+)", fonte)
        if not m:
            raise SystemExit(f"rewrite que este gerador não sabe traduzir: {fonte}")
        prefixo, nome = m.groups()
        # Um segmento só: '/baixar/a/b' não monta caminho para fora do release.
        out.append(f"location ~ ^{prefixo}(?<{nome}>[A-Za-z0-9._-]+)$ {{")
        out.append(f"    return 302 {destino.replace(':' + nome, '$' + nome)};")
        out.append("}")
        out.append("")
    for h in dados.get("headers", []):
        if any(h["source"].startswith(r["source"].split(":")[0])
               for r in dados.get("rewrites", [])):
            continue        # o redirecionamento já responde antes
        out.append(f"{_local(h['source'])} {{")
        out.extend(_cabecalhos(h["headers"]))
        out.append("    try_files $uri =404;")
        out.append("}")
        out.append("")
    return "\n".join(out).rstrip() + "\n"


def main() -> int:
    texto = gerar()
    if "--check" in sys.argv:
        atual = open(SAIDA, encoding="utf-8").read() if os.path.isfile(SAIDA) else ""
        if atual != texto:
            print("deploy/nginx/dataforge.conf fora de dia — rode: "
                  "python3 tools/gerar_nginx.py")
            return 1
        print("ok")
        return 0
    os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
    with open(SAIDA, "w", encoding="utf-8", newline="\n") as f:
        f.write(texto)
    print(f"escrito {os.path.relpath(SAIDA, RAIZ)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
