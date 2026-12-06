#!/usr/bin/env python3
"""Constrói o livro "DataForge — do primeiro programa ao interpretador".

    python3 livro/construir.py            # roda os blocos, gera HTML e PDF
    python3 livro/construir.py --so-html  # sem o PDF (mais rápido)
    python3 livro/construir.py --limpo    # ignora o cache de execução

O livro não tem uma única saída escrita à mão. Cada bloco ```dataforge
de cada capítulo é gravado num arquivo e executado com o interpretador
DESTE repositório (`python3 -m dataforge run`), e o que ele imprimiu entra
no livro logo abaixo do código. Um bloco que falha derruba a construção:
não há como um exemplo errado chegar ao PDF.

Atributos da cerca de código (depois da linguagem):

    ```dataforge                       roda e mostra a saída
    ```dataforge titulo=main.df        roda com esse nome de arquivo
    ```dataforge arquivo=util.df       só grava (módulo para outro bloco)
    ```dataforge encerra=1             exige esse código de saída e
                                       mostra a saída de erro
    ```dataforge trecho                não roda (fragmento de sintaxe)
    ```dataforge sem-saida             roda, mas não mostra a saída
    ```console executa                 roda cada linha '$ dataforge …'
    ```csv arquivo=vendas.csv          grava qualquer arquivo auxiliar

Os arquivos gravados valem para o resto do CAPÍTULO: cada capítulo roda
numa pasta própria, na ordem em que os blocos aparecem.
"""

import concurrent.futures as cf
import hashlib
import html
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
import tempfile

LIVRO = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(LIVRO)
CAPS = os.path.join(LIVRO, "capitulos")
SAIDA = os.path.join(LIVRO, "saida")
CACHE = os.path.join(LIVRO, ".cache", "execucao.json")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

sys.path.insert(0, RAIZ)
from dataforge import VERSAO  # noqa: E402
from dataforge.tokens import (KEYWORDS, CONTEXTUAIS_BLUEPRINT,  # noqa: E402
                              CONTEXTUAIS_KILN, CONTEXTUAIS_TIPO)


def _selo_do_interpretador() -> str:
    """Muda quando qualquer arquivo de dataforge/ muda: invalida o cache."""
    h = hashlib.sha256(VERSAO.encode())
    for raiz, dirs, arquivos in os.walk(os.path.join(RAIZ, "dataforge")):
        dirs[:] = sorted(d for d in dirs if d != "__pycache__")
        for a in sorted(arquivos):
            if a.endswith((".py", ".mjs")):
                with open(os.path.join(raiz, a), "rb") as f:
                    h.update(f.read())
    return h.hexdigest()


SELO = _selo_do_interpretador()

# --------------------------------------------------------------- estrutura

PARTES = [
    ("Abertura", None, [
        "00a-agradecimentos", "00b-prefacio", "00c-introducao",
        "00d-para-quem", "00e-estrutura", "00f-sobre-o-livro"]),
    ("Parte I", "Fundamentos", [
        "01-linguagens", "02-instalacao", "03-valores-e-variaveis",
        "04-operadores", "05-texto", "06-decisoes", "07-lacos",
        "08-colecoes", "09-acoes", "10-erros"]),
    ("Parte II", "Estruturando programas", [
        "11-records-e-enums", "12-pattern-matching", "13-blueprints",
        "14-oop-avancada", "15-tipos", "16-funcional", "17-generators",
        "18-modulos"]),
    ("Parte III", "Ferramentas do ofício", [
        "19-ferramentas", "20-testes", "21-depuracao-e-desempenho"]),
    ("Parte IV", "A biblioteca e as aplicações", [
        "22-arquivos-e-dados", "23-banco-de-dados", "24-quadro",
        "25-concorrencia", "26-kiln", "27-vitrine", "28-interop",
        "29-seguranca"]),
    ("Parte V", "Dados, matemática e ciência", [
        "30-matematica", "31-calculo-numerico", "32-algebra-linear",
        "33-estatistica", "34-analise-de-dados", "35-engenharia-de-dados",
        "36-aprendizado-de-maquina", "37-series-temporais",
        "38-dados-com-classes"]),
    ("Parte VI", "Por dentro da linguagem", [
        "39-interpretador", "40-projeto-final"]),
    ("Apêndices", None, [
        "a-palavras", "b-gramatica", "c-armadilhas", "d-embutidas",
        "e-biblioteca", "f-cli", "g-sobre-a-linguagem", "h-glossario"]),
    ("Encerramento", None, ["z1-sobre-o-autor", "z2-contato"]),
]

# Partes sem número e sem página de abertura própria.
SEM_NUMERO = ("Abertura", "Encerramento")

def numeros_dos_capitulos():
    """O número (ou a letra) de cada capítulo, pela ordem de PARTES."""
    numeros, num, letra = {}, 0, 0
    for parte, _, nomes in PARTES:
        for n in nomes:
            if parte in SEM_NUMERO:
                continue
            if parte == "Apêndices":
                numeros[n] = chr(ord("A") + letra)
                letra += 1
            else:
                num += 1
                numeros[n] = str(num)
    return numeros


_REF = re.compile(r"\{\{cap:([\w-]+)\}\}")


def resolver_referencias(texto, origem):
    """'{{cap:24-quadro}}' vira o número do capítulo. Mudar a ordem das
    partes não deixa uma referência velha para trás: um nome que não existe
    para a construção."""
    numeros = numeros_dos_capitulos()

    def troca(m):
        if m.group(1) not in numeros:
            raise SystemExit(f"{origem}: referência a capítulo que não "
                             f"existe: {m.group(0)}")
        return numeros[m.group(1)]
    return _REF.sub(troca, texto)


DESCRICAO_PARTE = {
    "Parte I": "O que é uma linguagem de programação, e as peças com que "
               "todo programa é feito: valores, nomes, decisões, repetição, "
               "coleções, ações e erros.",
    "Parte II": "Como dar forma a um programa que cresce: tipos próprios, "
                "objetos, contratos, funções que recebem funções, sequências "
                "preguiçosas e módulos.",
    "Parte III": "Analisador estático, formatador, testes, cobertura, "
                 "depurador e medição. O que separa um programa que roda de "
                 "um programa em que se confia.",
    "Parte IV": "Arquivos, bancos de dados, tabelas de dados, concorrência, "
                "web, painéis, outras linguagens e segurança.",
    "Parte V": "Matemática, cálculo numérico, álgebra linear, estatística, "
               "análise e engenharia de dados, e aprendizado de máquina: "
               "o trabalho para o qual a linguagem foi pensada.",
    "Parte VI": "Do texto à execução: lexer, parser, árvore, analisador e "
               "interpretador. E um sistema completo, do zero.",
}

# ----------------------------------------------------------- realce de código

PALAVRAS = set(KEYWORDS) | {"this"}
CONTEXTUAIS = (set(CONTEXTUAIS_BLUEPRINT) | set(CONTEXTUAIS_KILN)
               | set(CONTEXTUAIS_TIPO))
CONSTANTES = {"yes", "no", "void"}

_TOKEN = re.compile(r"""
    (?P<bloco>/\*[\s\S]*?\*/)
  | (?P<tripla>\$?(?:\"\"\"[\s\S]*?\"\"\"|'''[\s\S]*?'''))
  | (?P<texto>\$?(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))
  | (?P<hash>\#[^\n]*)
  | (?P<barra>//[^\n]*)
  | (?P<numero>\b(?:0[xX][0-9a-fA-F_]+|0[oO][0-7_]+|0[bB][01_]+|
                  \d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?d?)\b)
  | (?P<nome>[A-Za-z_][A-Za-z0-9_]*)
  | (?P<espaco>[ \t]+)
  | (?P<outro>[\s\S])
""", re.X)


def _barra_e_comentario(fonte: str, pos: int) -> bool:
    """`//` é comentário no começo da linha ou com dois espaços antes."""
    inicio = fonte.rfind("\n", 0, pos) + 1
    antes = fonte[inicio:pos]
    return antes.strip() == "" or antes.endswith("  ")


def realcar(fonte: str, lang: str) -> str:
    if lang not in ("dataforge", "df"):
        return html.escape(fonte)
    partes = []
    for m in _TOKEN.finditer(fonte):
        tipo, txt = m.lastgroup, m.group()
        e = html.escape(txt)
        if tipo in ("bloco", "hash"):
            partes.append(f'<span class="c">{e}</span>')
        elif tipo == "barra":
            if _barra_e_comentario(fonte, m.start()):
                partes.append(f'<span class="c">{e}</span>')
            else:  # divisão inteira seguida de código
                partes.append(html.escape("//"))
                partes.append(realcar(txt[2:], lang))
        elif tipo in ("tripla", "texto"):
            partes.append(f'<span class="s">{e}</span>')
        elif tipo == "numero":
            partes.append(f'<span class="n">{e}</span>')
        elif tipo == "nome":
            depois = fonte[m.end():m.end() + 1]
            if txt in CONSTANTES:
                partes.append(f'<span class="k2">{e}</span>')
            elif txt in PALAVRAS:
                partes.append(f'<span class="k">{e}</span>')
            elif txt in CONTEXTUAIS and depois != "(" and depois != ".":
                partes.append(f'<span class="k">{e}</span>')
            elif txt[0].isupper():
                partes.append(f'<span class="t">{e}</span>')
            elif depois == "(":
                partes.append(f'<span class="f">{e}</span>')
            else:
                partes.append(e)
        else:
            partes.append(e)
    return "".join(partes)


# ---------------------------------------------------------------- execução

_CERCA = re.compile(r"^```([\w-]*)[ \t]*([^\n]*)\n(.*?)^```[ \t]*$",
                    re.M | re.S)
_ANSI = re.compile(r"\x1b\[[0-9;]*m")
LARGURA_MAX = 76


def _atributos(texto: str) -> dict:
    attrs = {}
    for peca in shlex.split(texto):
        if "=" in peca:
            k, v = peca.split("=", 1)
            attrs[k] = v
        else:
            attrs[peca] = True
    return attrs


SITE = "https://dataforge-lang-phi.vercel.app"


def _ambiente(pasta: str) -> dict:
    env = {k: v for k, v in os.environ.items()
           if k in ("PATH", "LANG", "LC_ALL", "TMPDIR", "USER", "SHELL")}
    casa_real = os.path.expanduser("~")
    env.update({
        "PYTHONPATH": RAIZ,
        "NO_COLOR": "1",
        "HOME": os.path.join(pasta, ".casa"),
        "DATAFORGE_SEM_TROCA": "1",
        "DATAFORGE_CACHE": os.path.join(casa_real, ".dataforge",
                                        "cache-livro"),
        "RUSTUP_HOME": os.path.join(casa_real, ".rustup"),
        "CARGO_HOME": os.path.join(casa_real, ".cargo"),
        "GOPATH": os.path.join(casa_real, "go"),
        "GOCACHE": os.path.join(casa_real, "Library", "Caches", "go-build"),
        "PYTHONIOENCODING": "utf-8",
        "COLUMNS": "72",
        # o domínio que responde: os links "doc:" das mensagens de erro
        # aparecem impressos no livro
        "DF_DOCS_URL": SITE + "/docs",
    })
    os.makedirs(env["HOME"], exist_ok=True)
    return env


def _rodar(cmd, pasta, entrada=""):
    r = subprocess.run(cmd, cwd=pasta, env=_ambiente(pasta), input=entrada,
                       capture_output=True, text=True, encoding="utf-8",
                       errors="replace", timeout=180)
    saida = _ANSI.sub("", r.stdout + r.stderr)
    saida = saida.replace(pasta + os.sep, "").replace(pasta, ".")
    return r.returncode, saida.strip("\n")


class FalhaDeBloco(Exception):
    pass


IMAGENS = os.path.join(SAIDA, "imagens")


def _fotografar(html_path, nome, altura, largura):
    """Fotografa a página que o programa gravou (Chrome sem janela)."""
    if not os.path.isfile(html_path):
        raise FalhaDeBloco(f"{nome}: o programa não gravou {html_path}")
    os.makedirs(IMAGENS, exist_ok=True)
    destino = os.path.join(IMAGENS, nome + ".png")
    perfil = tempfile.mkdtemp(prefix="livro-foto-")
    try:
        subprocess.run([CHROME, "--headless=new", "--disable-gpu",
                        "--hide-scrollbars", "--no-first-run",
                        f"--user-data-dir={perfil}",
                        "--force-device-scale-factor=2",
                        f"--window-size={largura},{altura}",
                        f"--screenshot={destino}", "file://" + html_path],
                       check=True, capture_output=True, timeout=120)
    finally:
        shutil.rmtree(perfil, ignore_errors=True)
    return destino


def _resumo_da_pasta(pasta: str) -> str:
    h = hashlib.sha256()
    for raiz, dirs, arquivos in os.walk(pasta):
        dirs[:] = sorted(d for d in dirs if not d.startswith("."))
        for a in sorted(arquivos):
            c = os.path.join(raiz, a)
            h.update(os.path.relpath(c, pasta).encode())
            with open(c, "rb") as f:
                h.update(f.read())
    return h.hexdigest()


def executar_capitulo(nome: str, texto: str, cache: dict, avisos: list):
    """Roda os blocos de um capítulo, em ordem, numa pasta só dele."""
    pasta = tempfile.mkdtemp(prefix=f"livro-{nome}-")
    resultados = []
    try:
        for i, m in enumerate(_CERCA.finditer(texto)):
            lang, attrs, codigo = (m.group(1) or "texto",
                                   _atributos(m.group(2)), m.group(3))
            codigo = codigo.rstrip("\n")
            linha_md = texto.count("\n", 0, m.start()) + 1
            onde = f"{nome}.md:{linha_md}"
            for n, l in enumerate(codigo.split("\n"), 1):
                if len(l) > LARGURA_MAX:
                    avisos.append(f"{onde}: linha {n} do bloco tem "
                                  f"{len(l)} colunas")
            res = {"saida": None, "codigo_saida": 0}
            if "arquivo" in attrs:
                destino = os.path.join(pasta, attrs["arquivo"])
                os.makedirs(os.path.dirname(destino), exist_ok=True)
                with open(destino, "w", encoding="utf-8") as f:
                    f.write(codigo + "\n")
            elif lang == "dataforge" and "trecho" not in attrs:
                arq = attrs.get("titulo", "programa.df")
                destino = os.path.join(pasta, arq)
                os.makedirs(os.path.dirname(destino), exist_ok=True)
                with open(destino, "w", encoding="utf-8") as f:
                    f.write(codigo + "\n")
                chave = hashlib.sha256(
                    (SELO + json.dumps(attrs, sort_keys=True)
                     + _resumo_da_pasta(pasta)).encode()).hexdigest()
                if chave in cache and "captura" not in attrs:
                    rc, out = cache[chave]
                else:
                    rc, out = _rodar([sys.executable, "-m", "dataforge",
                                      "run", arq], pasta,
                                     attrs.get("entrada", "").replace(
                                         "\\n", "\n"))
                    cache[chave] = (rc, out)
                esperado = int(attrs.get("encerra", 0))
                if rc != esperado:
                    raise FalhaDeBloco(
                        f"{onde}: o bloco saiu com {rc} (esperado "
                        f"{esperado})\n--- código ---\n{codigo}\n"
                        f"--- saída ---\n{out}")
                res = {"saida": out, "codigo_saida": rc}
                if "captura" in attrs:
                    res["imagem"] = _fotografar(
                        os.path.join(pasta, attrs["captura"]),
                        f"{nome}-{i}", int(attrs.get("altura", 760)),
                        int(attrs.get("largura", 1100)))
                if "titulo" not in attrs:
                    # o programa solto nao fica na pasta: senao entraria
                    # na cobertura e no 'check' dos blocos de console
                    os.remove(destino)
            elif lang == "console" and "executa" in attrs:
                blocos = []
                for linha in codigo.split("\n"):
                    if not linha.startswith("$ "):
                        continue
                    cmd = linha[2:].strip()
                    partes = shlex.split(cmd)
                    if partes[0] != "dataforge":
                        raise FalhaDeBloco(f"{onde}: só 'dataforge' roda "
                                           f"num console executa: {cmd}")
                    chave = hashlib.sha256(
                        (SELO + cmd + _resumo_da_pasta(pasta)).encode()
                    ).hexdigest()
                    if chave in cache:
                        rc, out = cache[chave]
                    else:
                        rc, out = _rodar([sys.executable, "-m", "dataforge"]
                                         + partes[1:], pasta)
                        cache[chave] = (rc, out)
                    esperado = int(attrs.get("encerra", 0))
                    if rc != esperado and "qualquer-codigo" not in attrs:
                        raise FalhaDeBloco(f"{onde}: '{cmd}' saiu com {rc}"
                                           f"\n{out}")
                    blocos.append((linha, out))
                res = {"console": blocos}
            resultados.append(res)
    finally:
        shutil.rmtree(pasta, ignore_errors=True)
    return resultados


# ---------------------------------------------------------------- HTML

def _pandoc(md: str) -> str:
    r = subprocess.run(["pandoc", "-f", "markdown+smart-implicit_figures",
                        "-t", "html5", "--wrap=none"],
                       input=md, capture_output=True, text=True, check=True)
    return r.stdout


def _bloco_html(lang, attrs, codigo, res):
    legenda = attrs.get("titulo") or attrs.get("arquivo") or ""
    if lang == "console":
        corpo = []
        for linha, out in res.get("console", []):
            corpo.append(f'<span class="prompt">{html.escape(linha)}</span>')
            if out:
                corpo.append(html.escape(out))
        if not res.get("console"):
            corpo = [html.escape(codigo)]
        return (f'<figure class="codigo console"><pre><code>'
                f'{chr(10).join(corpo)}</code></pre></figure>')
    rot = f'<figcaption>{html.escape(legenda)}</figcaption>' if legenda else ""
    linhas = codigo.count("\n") + 1
    classe = "codigo curto" if linhas <= 22 else "codigo"
    partes = [f'<figure class="{classe} lang-{lang}">{rot}<pre><code>'
              f'{realcar(codigo, lang)}</code></pre>']
    saida = res.get("saida")
    if saida and "sem-saida" not in attrs:
        linhas_s = saida.split("\n")
        if len(linhas_s) > 60:
            linhas_s = linhas_s[:56] + ["…"] + linhas_s[-3:]
        rotulo = "Saída"
        if res.get("codigo_saida"):
            rotulo = f"Saída · termina com código {res['codigo_saida']}"
        partes.append(f'<div class="saida"><div class="rotulo">{rotulo}'
                      f'</div><pre>{html.escape(chr(10).join(linhas_s))}'
                      f'</pre></div>')
    if res.get("imagem"):
        partes.append(f'<div class="captura"><img src="file://{res["imagem"]}"'
                      f' alt="a página desenhada pelo programa acima"></div>')
    partes.append("</figure>")
    return "".join(partes)


def capitulo_html(nome, texto, resultados, numero, prefixo):
    """Markdown do capítulo → (título, html, seções)."""
    blocos = {}

    def troca(m):
        k = f"BLOCODECODIGO{len(blocos):04d}"
        res = resultados[len(blocos)]
        blocos[k] = _bloco_html(m.group(1) or "texto",
                                _atributos(m.group(2)),
                                m.group(3).rstrip("\n"), res)
        return f"\n{k}\n"

    corpo = _CERCA.sub(troca, texto)
    titulo_m = re.match(r"#\s+(.+)\n", corpo)
    if not titulo_m:
        raise SystemExit(f"{nome}.md: a primeira linha precisa ser '# Título'")
    titulo = titulo_m.group(1).strip()
    corpo = corpo[titulo_m.end():]
    h = _pandoc(corpo)
    for k, v in blocos.items():
        h = h.replace(f"<p>{k}</p>", v)
    if "BLOCODECODIGO" in h:
        raise SystemExit(f"{nome}: um bloco de código ficou sem substituir")

    secoes = []
    cont = {"h2": 0, "h3": 0}

    def numera(m):
        nivel, ident, conteudo = m.group(1), m.group(2), m.group(3)
        novo_id = f"{nome}-{ident}"
        if nivel == "h2":
            cont["h2"] += 1
            cont["h3"] = 0
            num = f"{prefixo}.{cont['h2']}" if prefixo else ""
            secoes.append((novo_id, num, re.sub("<[^>]+>", "", conteudo)))
        else:
            cont["h3"] += 1
            num = ""
        marca = f'<span class="num">{num}</span> ' if num else ""
        return f'<{nivel} id="{novo_id}">{marca}{conteudo}</{nivel}>'

    h = re.sub(r'<(h[23]) id="([^"]*)">(.*?)</h[23]>', numera, h)
    return titulo, h, secoes


def montar_html(capitulos, paginas=None):
    """capitulos: lista de dicts com parte, numero, rotulo, titulo, html."""
    paginas = paginas or {}

    def pag(chave):
        return paginas.get(chave, "000")

    toc = ['<nav class="sumario"><h1>Sumário</h1><ol>']
    corpo = []
    parte_atual = None
    for c in capitulos:
        if c["parte"] != parte_atual:
            parte_atual = c["parte"]
            sub = c["parte_titulo"]
            if c["parte"] not in SEM_NUMERO:
                pid = "parte-" + re.sub(r"\W+", "-", c["parte"].lower())
                toc.append(f'<li class="toc-parte"><a href="#{pid}">'
                           f'{c["parte"]}{(" · " + sub) if sub else ""}</a>'
                           f'<span class="pag">{pag(pid)}</span></li>')
                desc = DESCRICAO_PARTE.get(c["parte"], "")
                corpo.append(
                    f'<section class="parte" id="{pid}">'
                    f'<div class="parte-rotulo">{c["parte"]}</div>'
                    f'<h1>{sub or c["parte"]}</h1>'
                    + (f'<p>{desc}</p>' if desc else "") + "</section>")
        cid = c["id"]
        rotulo = c["rotulo"]
        toc.append(f'<li class="toc-cap"><a href="#{cid}">'
                   f'<span class="tnum">{c["numero"] or ""}</span>'
                   f'{c["titulo"]}</a><span class="pag">{pag(cid)}</span></li>')
        for sid, num, stit in c["secoes"]:
            if num:
                toc.append(f'<li class="toc-sec"><a href="#{sid}">'
                           f'<span class="tnum">{num}</span>{stit}</a>'
                           f'<span class="pag">{pag(sid)}</span></li>')
        corpo.append(
            f'<section class="capitulo" id="{cid}">'
            f'<header class="abertura"><div class="cap-rotulo">{rotulo}</div>'
            f'<h1>{c["titulo"]}</h1></header>{c["html"]}</section>')
    toc.append("</ol></nav>")

    with open(os.path.join(LIVRO, "estilo.css"), encoding="utf-8") as f:
        css = f.read()
    with open(os.path.join(LIVRO, "capa.html"), encoding="utf-8") as f:
        capa = f.read()
    with open(os.path.join(RAIZ, "site", "public", "marca.svg"),
              encoding="utf-8") as f:
        marca = f.read()
    capa = _preencher(capa.replace("{{MARCA}}", marca))
    rosto = (f'<section class="rosto"><div class="rosto-marca">{marca}</div>'
             '<h1>DataForge</h1><p class="rosto-sub">A linguagem de '
             'programação, do primeiro programa ao interpretador</p>'
             '<p class="rosto-autor">Estevam Souza</p>'
             f'<p class="rosto-ed">Primeira edição · DataForge {VERSAO} · '
             '2026</p></section>'
             '<section class="creditos"><p><strong>DataForge — a linguagem '
             'de programação, do primeiro programa ao interpretador</strong>'
             '</p><p>Primeira edição, dezembro de 2026.</p>'
             f'<p>Escrito sobre o DataForge {VERSAO}. Todos os programas '
             'deste livro foram executados pelo interpretador durante a '
             'composição: a saída impressa abaixo de cada exemplo é a que '
             'ele produziu, e não uma transcrição.</p>'
             '<p>Código-fonte da linguagem e deste livro: '
             'github.com/estevam5s/DataForge · Licença MIT.</p>'
             '<p>Documentação: dataforge-lang-phi.vercel.app</p></section>')
    return ("<!DOCTYPE html><html lang=\"pt-BR\"><head><meta charset=\"utf-8\">"
            "<title>DataForge — a linguagem de programação</title>"
            f"<style>{css}</style></head><body>{capa}{rosto}"
            f"{''.join(toc)}{''.join(corpo)}"
            f"{contracapa()}</body></html>")


def contracapa():
    with open(os.path.join(LIVRO, "contracapa.html"), encoding="utf-8") as f:
        return _preencher(f.read())


#: Os números da capa e da contracapa. Saem da construção (quantos
#: capítulos, quantos programas rodaram), e não de um texto escrito à mão
#: que envelheceria no primeiro capítulo novo.
NUMEROS = {}


def _preencher(texto):
    texto = texto.replace("{{VERSAO}}", VERSAO)
    for chave, valor in NUMEROS.items():
        texto = texto.replace("{{" + chave + "}}", str(valor))
    restantes = re.findall(r"\{\{[A-Z_]+\}\}", texto)
    if restantes:
        raise SystemExit(f"capa: marcador sem valor: {restantes}")
    return texto


# ---------------------------------------------------------------- PDF

def imprimir(html_path, pdf_path):
    perfil = tempfile.mkdtemp(prefix="livro-chrome-")
    try:
        subprocess.run([CHROME, "--headless=new", "--disable-gpu",
                        "--no-pdf-header-footer", "--no-first-run",
                        f"--user-data-dir={perfil}",
                        "--virtual-time-budget=20000",
                        f"--print-to-pdf={pdf_path}",
                        "file://" + html_path],
                       check=True, capture_output=True, timeout=600)
    finally:
        shutil.rmtree(perfil, ignore_errors=True)


def paginas_do_pdf(pdf_path):
    r = subprocess.run(["pdftotext", "-layout", pdf_path, "-"],
                       capture_output=True, text=True, check=True)
    return r.stdout.split("\f")


def _norm(s):
    return re.sub(r"\s+", " ", html.unescape(s)).strip().upper()


def localizar(capitulos, paginas_txt):
    """Página de cada parte, capítulo e seção, procurando no texto."""
    achadas = {}
    # o sumário termina na primeira página com 'Prefácio' como abertura
    pos = 0
    for c in capitulos:
        if c["parte"] not in SEM_NUMERO and c is capitulos[
                [x["parte"] for x in capitulos].index(c["parte"])]:
            pid = "parte-" + re.sub(r"\W+", "-", c["parte"].lower())
            # A página da parte tem o título (h1) numa linha só; o rótulo
            # "PARTE I" sai espaçado letra a letra no texto do PDF.
            titulo_parte = _norm(c["parte_titulo"] or c["parte"])
            desc = _norm(DESCRICAO_PARTE.get(c["parte"], ""))[:25]
            for i in range(pos, len(paginas_txt)):
                linhas = [_norm(l) for l in paginas_txt[i].split("\n")]
                texto_pag = " ".join(linhas)
                compacto = re.sub(r"\s+", "", texto_pag)
                if re.sub(r"\s+", "", titulo_parte) in compacto and (
                        not desc or re.sub(r"\s+", "", desc) in compacto) \
                        and not texto_pag.endswith("000"):
                    achadas[pid] = i + 1
                    pos = i
                    break
        alvo = _norm(c["rotulo"])
        tit = _norm(c["titulo"])[:28]
        for i in range(pos, len(paginas_txt)):
            linhas = [_norm(l) for l in paginas_txt[i].split("\n")]
            texto_pag = " ".join(linhas)
            if alvo in linhas and tit[:15] in texto_pag:
                achadas[c["id"]] = i + 1
                pos = i
                break
        for sid, num, stit in c["secoes"]:
            if not num:
                continue
            inicio = re.sub(r"\s+", "", _norm(f"{num} {stit}"))
            alvo_sec = inicio[:len(num) + 12]
            for i in range(pos, len(paginas_txt)):
                ok = False
                for l in paginas_txt[i].split("\n"):
                    ln = re.sub(r"\s+", "", _norm(l))
                    if ln.startswith(alvo_sec) and not ln.endswith("000"):
                        ok = True
                        break
                if ok:
                    achadas[sid] = i + 1
                    pos = i
                    break
    return achadas


# ---------------------------------------------------------------- principal

def gravar_resumo(capitulos, total_blocos, paginas=None, paginas_pdf=None):
    """O que a construção sabe, para o site ler: 'saida/resumo.json'.

    A página do livro no site mostra quantos programas rodaram e em que
    página cada capítulo começa. Escrito à mão, esse número envelheceria
    no primeiro exemplo novo — como o '38 modulos' do .deb já envelheceu.
    Só a construção COMPLETA grava: uma parcial contaria só os capítulos
    pedidos.
    """
    import datetime
    from dataforge import VERSAO as __version__  # a versão da linguagem
    anterior = {}
    destino = os.path.join(SAIDA, "resumo.json")
    if paginas is None and os.path.isfile(destino):
        with open(destino, encoding="utf-8") as f:
            anterior = json.load(f)
    resumo = {
        "versao_da_linguagem": __version__,
        "construido_em": datetime.date.today().isoformat(),
        "capitulos": NUMEROS.get("CAPITULOS"),
        "apendices": NUMEROS.get("APENDICES"),
        "programas_executados": total_blocos,
        "paginas": paginas_pdf or anterior.get("paginas"),
        "partes": [],
    }
    paginas = paginas or {c["nome"]: c["pagina"] for p in anterior.get("partes", [])
                          for c in p["capitulos"] if c.get("pagina")}
    for c in capitulos:
        if not resumo["partes"] or resumo["partes"][-1]["parte"] != c["parte"]:
            resumo["partes"].append({"parte": c["parte"],
                                     "titulo": c["parte_titulo"] or "",
                                     "descricao": DESCRICAO_PARTE.get(c["parte"], ""),
                                     "capitulos": []})
        resumo["partes"][-1]["capitulos"].append({
            "nome": c["nome"], "numero": c["numero"], "rotulo": c["rotulo"],
            "titulo": c["titulo"], "executados": c["executados"],
            "pagina": int(paginas[c["id"]]) if c["id"] in paginas else
                      paginas.get(c["nome"])})
    with open(destino, "w", encoding="utf-8") as f:
        json.dump(resumo, f, ensure_ascii=False, indent=1)


def main(argv):
    os.makedirs(SAIDA, exist_ok=True)
    os.makedirs(os.path.dirname(CACHE), exist_ok=True)
    cache = {}
    if os.path.isfile(CACHE) and "--limpo" not in argv:
        with open(CACHE, encoding="utf-8") as f:
            cache = {k: tuple(v) for k, v in json.load(f).items()}

    ordem = []
    for parte, sub, nomes in PARTES:
        for n in nomes:
            caminho = os.path.join(CAPS, n + ".md")
            if os.path.isfile(caminho):
                ordem.append((parte, sub, n, caminho))
            elif "--parcial" not in argv:
                raise SystemExit(f"falta o capítulo {n}.md")

    textos = {}
    for _, _, n, c in ordem:
        with open(c, encoding="utf-8") as f:
            textos[n] = resolver_referencias(f.read(), n)

    avisos, falhas, resultados = [], [], {}
    so = [a.split("=", 1)[1] for a in argv if a.startswith("--so=")]
    with cf.ThreadPoolExecutor(max_workers=6) as ex:
        futuros = {ex.submit(executar_capitulo, n, textos[n], cache, avisos): n
                   for n in textos if not so or n in so}
        for fut in cf.as_completed(futuros):
            n = futuros[fut]
            try:
                resultados[n] = fut.result()
            except FalhaDeBloco as e:
                falhas.append(str(e))
    with open(CACHE, "w", encoding="utf-8") as f:
        json.dump(cache, f)
    for a in avisos:
        print("aviso:", a)
    if falhas:
        for e in falhas:
            print("FALHA:", e, "\n")
        print(f"{len(falhas)} capítulo(s) com bloco falhando")
        return 1
    if so:
        if "--mostrar" in argv:
            for n in so:
                blocos = list(_CERCA.finditer(textos[n]))
                for m, r in zip(blocos, resultados[n]):
                    if r.get("saida") is None and not r.get("console"):
                        continue
                    print("=" * 60)
                    print(m.group(3).rstrip()[:400])
                    print("-" * 20)
                    if r.get("console"):
                        for l, o in r["console"]:
                            print(l)
                            print(o)
                    else:
                        print(r["saida"])
        print("ok:", ", ".join(so))
        return 0

    capitulos = []
    num_cap = 0
    letra = 0
    total_blocos = 0
    for parte, sub, n, _ in ordem:
        if parte in SEM_NUMERO:
            numero, rotulo, prefixo = "", parte, ""
        elif parte == "Apêndices":
            numero = chr(ord("A") + letra)
            letra += 1
            rotulo, prefixo = f"Apêndice {numero}", numero
        else:
            num_cap += 1
            numero, rotulo, prefixo = str(num_cap), f"Capítulo {num_cap}", \
                str(num_cap)
        titulo, h, secoes = capitulo_html(n, textos[n], resultados[n],
                                          numero, prefixo)
        executados = sum(1 for r in resultados[n] if r.get("saida")
                         is not None or r.get("console"))
        total_blocos += executados
        capitulos.append({"parte": parte, "parte_titulo": sub, "numero": numero,
                          "rotulo": rotulo, "titulo": titulo, "html": h,
                          "secoes": secoes, "id": "cap-" + n, "nome": n,
                          "executados": executados})

    NUMEROS.update({
        "CAPITULOS": sum(1 for c in capitulos if c["numero"].isdigit()),
        "APENDICES": sum(1 for c in capitulos if c["parte"] == "Apêndices"),
        "PROGRAMAS": total_blocos,
    })
    html_path = os.path.join(SAIDA, "livro.html")
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(montar_html(capitulos))
    print(f"{len(capitulos)} capítulos, {total_blocos} blocos executados")
    gravar_resumo(capitulos, total_blocos)
    if "--so-html" in argv:
        return 0

    pdf = os.path.join(SAIDA, "dataforge-o-livro.pdf")
    imprimir(html_path, pdf)
    paginas = localizar(capitulos, paginas_do_pdf(pdf))
    faltam = [c["id"] for c in capitulos if c["id"] not in paginas]
    if faltam:
        print("AVISO: capítulos sem página localizada:", faltam)
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(montar_html(capitulos, {k: str(v) for k, v in
                                        paginas.items()}))
    imprimir(html_path, pdf)
    txt = paginas_do_pdf(pdf)
    total = len([p for p in txt if p.strip() or True]) - 1
    info = subprocess.run(["pdfinfo", pdf], capture_output=True, text=True)
    pags = re.search(r"Pages:\s+(\d+)", info.stdout)
    print(f"PDF: {pdf} · {pags.group(1) if pags else total} páginas · "
          f"{len(paginas)} entradas do sumário localizadas")
    gravar_resumo(capitulos, total_blocos, paginas,
                  int(pags.group(1)) if pags else None)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
