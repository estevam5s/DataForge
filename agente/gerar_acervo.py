# -*- coding: utf-8 -*-
"""O acervo do agente DataForge: tudo o que a linguagem documenta, num arquivo.

Sai de fontes GERADAS ou conferidas, nunca de uma cópia à mão:

| Parte | De onde |
|---|---|
| as páginas de /docs (texto, título, rota) | o HTML do site construído (`site/out/docs`) |
| a navegação (seções e páginas, na ordem do site) | `site/lib/nav.ts` |
| módulos, símbolos, erros, comandos, sintaxe | `site/public/api/*.json` (de `scripts/gerar_api.py`) |
| os exercícios (código que roda e a explicação) | `exercicios/` |
| a referência, o tutorial, o roadmap | `doc/*.md` |

Uso: `python3 agente/gerar_acervo.py` depois de `npm run build` no site.
Grava `agente/saida/acervo.json.gz`.
"""

import glob
import gzip
import json
import os
import re
import sys
from html.parser import HTMLParser

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, "agente", "saida", "acervo.json.gz")
SITE = "https://dataforge.estevamsouza.com.br"

_BLOCOS = {"p", "div", "li", "tr", "h1", "h2", "h3", "h4", "h5", "pre", "table",
           "section", "blockquote", "ul", "ol", "figure", "figcaption", "dd", "dt"}
_PULAR = {"script", "style", "svg", "button", "nav", "noscript"}


class _Texto(HTMLParser):
    """O texto do <article> de uma página, com títulos e código marcados."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.partes = []
        self.dentro = 0           # profundidade dentro do <article>
        self.pular = 0
        self.em_pre = 0
        self.titulo = ""
        self._h1 = False

    def handle_starttag(self, tag, attrs):
        if tag == "article":
            self.dentro += 1
        if not self.dentro:
            return
        if tag in _PULAR:
            self.pular += 1
            return
        if self.pular:
            return
        if tag == "pre":
            self.em_pre += 1
            self.partes.append("\n```\n")
        elif tag in ("h1", "h2", "h3", "h4"):
            self.partes.append("\n\n" + "#" * int(tag[1]) + " ")
            self._h1 = tag == "h1"
        elif tag == "li":
            self.partes.append("\n- ")
        elif tag in ("td", "th"):
            self.partes.append(" | ")
        elif tag == "br":
            self.partes.append("\n")
        elif tag in _BLOCOS:
            self.partes.append("\n")

    def handle_endtag(self, tag):
        if not self.dentro:
            return
        if tag == "article":
            self.dentro -= 1
            return
        if tag in _PULAR:
            self.pular = max(0, self.pular - 1)
            return
        if self.pular:
            return
        if tag == "pre":
            self.em_pre = max(0, self.em_pre - 1)
            self.partes.append("\n```\n")
        elif tag in ("h1", "h2", "h3", "h4"):
            self.partes.append("\n")
            self._h1 = False
        elif tag in _BLOCOS:
            self.partes.append("\n")

    def handle_data(self, data):
        if not self.dentro or self.pular:
            return
        if self._h1:
            self.titulo += data
        self.partes.append(data if self.em_pre else re.sub(r"\s+", " ", data))

    def texto(self):
        bruto = "".join(self.partes)
        bruto = re.sub(r"[ \t]+\n", "\n", bruto)
        linhas = []
        for linha in bruto.split("\n"):
            if linha.strip() in ("Reportar um problema",) or \
                    re.match(r"^Nesta página · \d+ títulos?$", linha.strip()):
                continue
            if linha.startswith("#"):
                linha = linha.rstrip("#").rstrip()      # a âncora do título
            linhas.append(linha)
        return re.sub(r"\n{3,}", "\n\n", "\n".join(linhas)).strip()


def paginas():
    base = os.path.join(RAIZ, "site", "out")
    arquivos = sorted(glob.glob(os.path.join(base, "docs", "**", "index.html"),
                                recursive=True))
    if not arquivos:
        sys.exit("site/out/docs não existe: construa o site antes (cd site && npm run build)")
    saida = []
    for caminho in arquivos:
        rota = "/" + os.path.relpath(os.path.dirname(caminho), base).replace(os.sep, "/")
        p = _Texto()
        p.feed(open(caminho, encoding="utf-8").read())
        texto = p.texto()
        if len(texto) < 40:
            continue
        saida.append({"rota": rota, "titulo": p.titulo.strip() or rota,
                      "url": SITE + rota, "texto": texto})
    return saida


def navegacao():
    secoes, atual = [], None
    for linha in open(os.path.join(RAIZ, "site", "lib", "nav.ts"), encoding="utf-8"):
        item = re.search(r"title:\s*'((?:[^'\\]|\\.)*)',\s*href:\s*'([^']+)'", linha)
        if item:
            if atual is not None:
                atual["paginas"].append({"titulo": item.group(1).replace("\\'", "'"),
                                         "rota": item.group(2)})
            continue
        secao = re.match(r"^\s{4}title:\s*'((?:[^'\\]|\\.)*)',\s*$", linha)
        if secao:
            atual = {"secao": secao.group(1).replace("\\'", "'"), "paginas": []}
            secoes.append(atual)
    return [s for s in secoes if s["paginas"]]


def api():
    dados = {}
    for nome in ("modulos", "erros", "comandos", "sintaxe", "embutidas"):
        caminho = os.path.join(RAIZ, "site", "public", "api", f"{nome}.json")
        dados[nome] = json.load(open(caminho, encoding="utf-8"))
    return dados


def exercicios():
    saida = []
    for df in sorted(glob.glob(os.path.join(RAIZ, "exercicios", "*", "*.df"))):
        md = df[:-3] + ".md"
        codigo = open(df, encoding="utf-8").read()
        primeira = codigo.splitlines()[0] if codigo else ""
        saida.append({
            "arquivo": os.path.relpath(df, RAIZ).replace(os.sep, "/"),
            "titulo": primeira.lstrip("/ ").strip(),
            "codigo": codigo,
            "explicacao": open(md, encoding="utf-8").read() if os.path.exists(md) else "",
        })
    return saida


def documentos():
    saida = {}
    for nome in ("REFERENCIA", "TUTORIAL", "ANALISE_E_ROADMAP", "INSTALACAO", "KILN"):
        caminho = os.path.join(RAIZ, "doc", f"{nome}.md")
        if os.path.exists(caminho):
            saida[nome] = open(caminho, encoding="utf-8").read()
    return saida


def palavras():
    """Cada palavra da linguagem com o que faz e um exemplo QUE RODA."""
    from dataforge.exemplos_palavras import PALAVRAS
    return {p: {"faz": faz, "exemplo": ex} for p, (faz, ex) in PALAVRAS.items()}


def main():
    sys.path.insert(0, RAIZ)
    import dataforge
    acervo = {
        "versao": dataforge.VERSAO,
        "site": SITE,
        "paginas": paginas(),
        "navegacao": navegacao(),
        "api": api(),
        "exercicios": exercicios(),
        "documentos": documentos(),
        "palavras": palavras(),
    }
    os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
    with gzip.open(SAIDA, "wt", encoding="utf-8") as f:
        json.dump(acervo, f, ensure_ascii=False)
    print(f"{len(acervo['paginas'])} páginas, {len(acervo['navegacao'])} seções, "
          f"{len(acervo['exercicios'])} exercícios, "
          f"{len(acervo['api']['modulos'].get('modulos', acervo['api']['modulos']))} módulos "
          f"→ {os.path.relpath(SAIDA, RAIZ)} ({os.path.getsize(SAIDA) // 1024} KB)")


if __name__ == "__main__":
    main()
