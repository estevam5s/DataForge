# -*- coding: utf-8 -*-
"""Matemática, análise e engenharia de dados — as páginas saem do LIVRO.

A fonte é 'livro/capitulos/3[2-8]-*.md': os sete capítulos da Parte V do
livro ("Dados, matemática e ciência") viram sete páginas da documentação,
mais a página de abertura da seção de matemática. Uma cópia só: corrigir
um exemplo no livro corrige a página na próxima geração, e os dois são
executados (o livro por 'livro/construir.py', o site por
'tools/executar_docs.py').

O que a conversão faz com o Markdown do livro:

- '{{cap:NOME}}' vira um link para a página que trata do assunto;
- um bloco 'arquivo=x.df' vira um bloco com o título 'x.df' (o executor
  o grava ao lado dos outros, e quem o adota o encontra);
- um bloco 'encerra=N' ganha o título 'encerra com N';
- os arquivos de DADOS ('csv', 'json' com 'arquivo=') vão para o bloco
  "contexto desta página", que os grava antes de cada exemplo — e
  continuam visíveis para quem lê.
"""

import os
import re

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(
    os.path.abspath(__file__)))))
CAPITULOS = os.path.join(RAIZ, "livro", "capitulos")

#: capítulo do livro -> rota desta documentação
ROTAS = {
    "32-matematica": "/docs/matematica/numeros",
    "33-calculo-numerico": "/docs/matematica/calculo-numerico",
    "34-algebra-linear": "/docs/matematica/algebra-linear",
    "35-estatistica": "/docs/matematica/estatistica",
    "36-analise-de-dados": "/docs/dados/estudo-de-caso",
    "37-engenharia-de-dados": "/docs/dados/pipeline-completo",
    "38-aprendizado-de-maquina": "/docs/dados/aprendizado-de-maquina",
    # os que já têm página própria no site
    "04-operadores": "/docs/operadores",
    "16-funcional": "/docs/pipelines",
    "22-arquivos-e-dados": "/docs/arquivos",
    "23-banco-de-dados": "/docs/sqlite",
    "24-quadro": "/docs/dados/quadro",
    "28-interop": "/docs/tecnicas/interoperabilidade",
}

#: o título curto de cada destino, para o texto do link
NOMES = {
    "04-operadores": "Operadores",
    "16-funcional": "Pipelines",
    "22-arquivos-e-dados": "Arquivos",
    "23-banco-de-dados": "SQLite",
    "24-quadro": "Quadro",
    "28-interop": "Interoperabilidade",
}

_CERCA = re.compile(r"^```(\w+)?(.*)$")

#: O livro fala em capítulos; a página fala em página. Aplicado depois que
#: as linhas de um parágrafo são juntadas, porque a frase quebra a linha.
_NO_SITE = [
    ("Os capítulos anteriores apresentaram as ferramentas uma por vez. Este junta",
     "As outras páginas da documentação apresentam as ferramentas uma por vez. Esta junta"),
    ("O capítulo anterior fez uma análise",
     "O [estudo de caso](/docs/dados/estudo-de-caso) fez uma análise"),
    ("Este capítulo abre a Parte V mostrando", "Esta página mostra"),
    ("fenômeno do capítulo anterior",
     "fenômeno da página [Números no computador](/docs/matematica/numeros)"),
    ("É também o capítulo em que", "É também a página em que"),
    ("O capítulo cobre", "A página cobre"),
    ("Os dados do capítulo", "Os dados da página"),
    ("o do capítulo", "o desta página"),
    ("Este capítulo", "Esta página"),
    ("este capítulo", "esta página"),
    ("deste capítulo", "desta página"),
    ("Este\ncapítulo", "Esta página"),
]


def _para_o_site(texto):
    for de, para in _NO_SITE:
        texto = texto.replace(de, para)
    return texto


def _titulo_do(cap):
    with open(os.path.join(CAPITULOS, cap + ".md"), encoding="utf-8") as f:
        return f.readline()[2:].strip()


def _referencias(texto):
    def troca(m):
        cap = m.group(2)
        rota = ROTAS.get(cap)
        nome = NOMES.get(cap) or (_titulo_do(cap) if os.path.exists(
            os.path.join(CAPITULOS, cap + ".md")) else cap)
        if rota:
            return f"a página [{nome}]({rota})"
        return f"o capítulo \"{nome}\" do livro"
    texto = re.sub(r"(o\s|no\s|do\s|ao\s)?capítulos?\s+\{\{cap:([\w-]+)\}\}", troca, texto)
    return re.sub(r"\{\{cap:([\w-]+)\}\}",
                  lambda m: f"[{NOMES.get(m.group(1), _titulo_do(m.group(1)))}]"
                            f"({ROTAS.get(m.group(1), '/docs')})", texto)


def _tabela(linhas):
    celulas = [[c.strip() for c in l.strip().strip("|").split("|")] for l in linhas]
    corpo = [c for c in celulas[1:] if not all(re.fullmatch(r":?-+:?", x) for x in c)]
    return {"table": {"head": celulas[0], "rows": corpo}}


def converter(cap):
    """Um capítulo do livro, como página: (título, descrição, blocos, dados)."""
    with open(os.path.join(CAPITULOS, cap + ".md"), encoding="utf-8") as f:
        texto = _referencias(f.read())
    linhas = texto.split("\n")
    titulo = linhas[0][2:].strip()
    blocos, dados = [], []
    i = 1
    paragrafo = []

    def fecha_paragrafo():
        if paragrafo:
            blocos.append({"p": _para_o_site(" ".join(l.strip() for l in paragrafo))})
            paragrafo.clear()

    while i < len(linhas):
        l = linhas[i]
        m = _CERCA.match(l)
        if m:
            fecha_paragrafo()
            lingua, attrs = (m.group(1) or "text"), m.group(2) or ""
            j = i + 1
            while not linhas[j].startswith("```"):
                j += 1
            codigo = "\n".join(linhas[i + 1:j])
            arquivo = re.search(r"(?:arquivo|titulo)=(\S+)", attrs)
            encerra = re.search(r"encerra=(\d+)", attrs)
            if lingua == "dataforge":
                bloco = {"code": codigo, "lang": "df"}
                if arquivo:
                    bloco["title"] = arquivo.group(1)
                elif encerra:
                    bloco["title"] = f"encerra com {encerra.group(1)}"
                blocos.append(bloco)
            elif arquivo and lingua in ("csv", "json"):
                dados.append((arquivo.group(1), codigo))
                blocos.append({"code": codigo, "lang": "json" if lingua == "json"
                               else "text", "title": arquivo.group(1)})
            elif lingua == "console":
                blocos.append({"code": codigo, "lang": "bash"})
            else:
                blocos.append({"code": codigo, "lang": lingua if lingua in (
                    "python", "javascript", "typescript", "rust", "go", "c",
                    "cpp", "json", "sql") else "text"})
            i = j + 1
            continue
        if l.startswith("## ") or l.startswith("### "):
            fecha_paragrafo()
            nivel = "h2" if l.startswith("## ") else "h3"
            blocos.append({nivel: _para_o_site(l.split(" ", 1)[1].strip())})
        elif l.startswith("|"):
            fecha_paragrafo()
            j = i
            while j < len(linhas) and linhas[j].startswith("|"):
                j += 1
            blocos.append(_tabela(linhas[i:j]))
            i = j
            continue
        elif re.match(r"^(- |\d+\. )", l):
            fecha_paragrafo()
            itens = []
            j = i
            while j < len(linhas) and (re.match(r"^(- |\d+\. )", linhas[j])
                                       or (linhas[j].startswith("  ") and itens)):
                if re.match(r"^(- |\d+\. )", linhas[j]):
                    itens.append(re.sub(r"^(- |\d+\. )", "", linhas[j]).strip())
                else:
                    itens[-1] += " " + linhas[j].strip()
                j += 1
            blocos.append({"list": [_para_o_site(x) for x in itens]})
            i = j
            continue
        elif l.startswith("    ") and not paragrafo:
            j = i
            while j < len(linhas) and (linhas[j].startswith("    ") or not linhas[j].strip()):
                j += 1
            blocos.append({"code": "\n".join(x[4:] for x in linhas[i:j]).rstrip(),
                           "lang": "text"})
            i = j
            continue
        elif not l.strip():
            fecha_paragrafo()
        else:
            paragrafo.append(l)
        i += 1
    fecha_paragrafo()

    primeiro = next(b["p"] for b in blocos if "p" in b)
    descricao = re.split(r"(?<=[.:])\s", primeiro)[0]
    descricao = re.sub(r"[*`]", "", descricao)
    if len(descricao) > 180:
        descricao = descricao[:177].rsplit(" ", 1)[0] + "…"
    return titulo, descricao, blocos, dados


def _contexto(dados):
    """Grava os arquivos de dados da página antes de cada exemplo."""
    linhas = ["adopt Arcane.IO as ArquivosDaPagina"]
    for nome, conteudo in dados:
        linhas.append(f'ArquivosDaPagina.write("{nome}", """{conteudo}\n""")')
    return "\n".join(linhas)


DESCRICOES = {
    "32-matematica": "Integer, Float, Decimal, frações e complexos: onde o computador e a matemática do caderno discordam, e o que fazer.",
    "33-calculo-numerico": "Raízes, derivadas, integrais, Monte Carlo e equações diferenciais em DataForge puro — e quanto cada método erra.",
    "34-algebra-linear": "Vetores, matrizes, eliminação de Gauss, mínimos quadrados, cadeias de Markov e matrizes mal condicionadas.",
    "35-estatistica": "Centro, dispersão, correlação, probabilidade por simulação, intervalos de confiança, bootstrap e testes A/B.",
    "36-analise-de-dados": "Do arquivo com defeitos ao relatório: limpeza registrada, exploração, curva ABC, RFM e recomendações.",
    "37-engenharia-de-dados": "Um pipeline que não erra em silêncio: contrato, qualidade, idempotência, carga incremental, lago e orquestração.",
    "38-aprendizado-de-maquina": "Classificação, regressão e agrupamento com o Cortex: baseline, escala, matriz de confusão, sobreajuste e validação.",
}


def _pagina(cap):
    titulo, descricao, blocos, dados = converter(cap)
    descricao = DESCRICOES[cap]
    if dados:
        primeiro = next(i for i, b in enumerate(blocos) if "p" in b)
        nomes = ", ".join(f"`{n}`" for n, _ in dados)
        blocos[primeiro + 1:primeiro + 1] = [
            {"p": f"Os exemplos desta página leem os arquivos {nomes}, "
                  "mostrados mais abaixo. O bloco a seguir os grava, e cada "
                  "exemplo roda depois dele."},
            {"code": _contexto(dados), "lang": "df",
             "title": "contexto desta página"},
        ]
    blocos.append({"callout": {
        "tipo": "dica", "titulo": "Esta página é um capítulo do livro",
        "texto": "O texto e os exemplos vêm do livro *DataForge: a linguagem "
                 "de programação*, Parte V. Lá, cada programa foi executado "
                 "durante a composição, e a saída impressa é a real."}})
    return {"href": ROTAS[cap], "title": titulo, "description": descricao,
            "blocos": blocos}


ABERTURA = {
    "href": "/docs/matematica",
    "title": "Matemática e ciência",
    "description": "Números no computador, cálculo numérico, álgebra linear e estatística — com o que cada conta erra e por quê.",
    "blocos": [
        {"p": "Toda análise de dados é, no fim, uma conta. Esta seção mostra como o DataForge representa números e faz contas, e principalmente **onde o computador e a matemática do caderno discordam**: o `Float` que não guarda 0,1, a média que mente, a matriz que amplifica erros. Cada página traz os métodos escritos em DataForge puro, ao lado das funções prontas da biblioteca."},
        {"cards": [
            {"title": "Números no computador", "desc": "Integer, Float, Decimal, frações, complexos, arredondamento e juros.", "href": "/docs/matematica/numeros"},
            {"title": "Cálculo numérico", "desc": "raízes, derivadas, integrais, Monte Carlo, equações diferenciais e séries.", "href": "/docs/matematica/calculo-numerico"},
            {"title": "Álgebra linear", "desc": "vetores, matrizes, eliminação de Gauss, mínimos quadrados e Markov.", "href": "/docs/matematica/algebra-linear"},
            {"title": "Estatística e probabilidade", "desc": "dispersão, correlação, simulação, intervalos e testes de hipótese.", "href": "/docs/matematica/estatistica"},
        ]},
        {"h2": "E depois da matemática"},
        {"p": "As técnicas desta seção são usadas, na prática, nas páginas de dados:"},
        {"cards": [
            {"title": "Um estudo de caso de análise", "desc": "da planilha com defeitos ao relatório com recomendações.", "href": "/docs/dados/estudo-de-caso"},
            {"title": "Um pipeline completo", "desc": "contrato, qualidade, idempotência, carga incremental, lago e orquestração.", "href": "/docs/dados/pipeline-completo"},
            {"title": "Aprendizado de máquina", "desc": "classificação, regressão, agrupamento e validação, com o Cortex.", "href": "/docs/dados/aprendizado-de-maquina"},
        ]},
        {"h2": "As funções prontas"},
        {"table": {"head": ["Módulo", "Para"], "rows": [
            ["`Arcane.Math`", "potência, raiz, logaritmo, trigonometria, frações, complexos, matrizes, MDC, primos"],
            ["`Arcane.Decimal`", "dinheiro exato: arredondar com modo, repartir sem perder centavo"],
            ["`Arcane.Analytics`", "estatística descritiva, correlação, regressão, bootstrap, histogramas em texto"],
            ["`Arcane.Cortex`", "aprendizado de máquina: regressão, árvores, florestas, k-médias, validação cruzada"],
            ["`Arcane.Quadro`", "a tabela de dados, com agrupar, resumir, janelas e junções"],
        ]}},
    ],
}

PAGINAS = [ABERTURA] + [_pagina(c) for c in (
    "32-matematica", "33-calculo-numerico", "34-algebra-linear",
    "35-estatistica", "36-analise-de-dados", "37-engenharia-de-dados",
    "38-aprendizado-de-maquina")]
