# -*- coding: utf-8 -*-
"""O livro no site: '/docs/livro' e uma página por capítulo.

Tudo sai de dois lugares, e nenhum número é escrito aqui:

- 'livro/capitulos/*.md' — o texto e os exemplos, convertidos pelo mesmo
  'converter' que já faz as páginas da Parte V ('livro_dados.py');
- 'livro/saida/resumo.json' — o que a construção do livro sabe: a ordem,
  o número de cada capítulo, a página em que ele começa no PDF e quantos
  programas rodaram em cada um.

Os sete capítulos da Parte V já são páginas da documentação; aqui eles
aparecem no sumário apontando para elas, e não são repetidos — duas
páginas com o mesmo texto divergiriam na primeira correção.
"""

import json
import os
import re

from .livro_dados import CAPITULOS, RAIZ, ROTAS as ROTAS_DA_PARTE_V, converter

RESUMO = os.path.join(RAIZ, "livro", "saida", "resumo.json")
BASE = "/docs/livro"

with open(RESUMO, encoding="utf-8") as _f:
    LIVRO = json.load(_f)

#: os capítulos que já têm página fora da seção do livro
JA_PUBLICADOS = {n: r for n, r in ROTAS_DA_PARTE_V.items()
                 if n.startswith(("30-", "31-", "32-", "33-", "34-", "35-", "36-"))}

CAPITULOS_EM_ORDEM = [c for p in LIVRO["partes"] for c in p["capitulos"]]
POR_NOME = {c["nome"]: c for c in CAPITULOS_EM_ORDEM}


def rota(nome):
    return JA_PUBLICADOS.get(nome) or f"{BASE}/{nome}"


def _rotulo(c):
    """'Capítulo 9', 'Apêndice B', ou só o título nas páginas sem número."""
    return c["rotulo"] if c["numero"] else ""


def _referencias(texto):
    """'capítulo {{cap:09-acoes}}' vira um link para a página do capítulo."""
    def com_palavra(m):
        c = POR_NOME.get(m.group(2))
        if not c:
            return m.group(0)
        return f"{m.group(1) or ''}[{_rotulo(c).lower() or c['titulo']}, “{c['titulo']}”]({rota(c['nome'])})"
    texto = re.sub(r"(o\s|no\s|do\s|ao\s)?capítulos?\s+\{\{cap:([\w-]+)\}\}",
                   com_palavra, texto)
    return re.sub(r"\{\{cap:([\w-]+)\}\}",
                  lambda m: f"[{POR_NOME[m.group(1)]['numero'] or POR_NOME[m.group(1)]['titulo']}]"
                            f"({rota(m.group(1))})" if m.group(1) in POR_NOME else m.group(0),
                  texto)


def _vizinhos(nome):
    i = next(k for k, c in enumerate(CAPITULOS_EM_ORDEM) if c["nome"] == nome)
    antes = CAPITULOS_EM_ORDEM[i - 1] if i > 0 else None
    depois = CAPITULOS_EM_ORDEM[i + 1] if i + 1 < len(CAPITULOS_EM_ORDEM) else None
    return antes, depois


def _contexto(dados):
    linhas = ["adopt Arcane.IO as ArquivosDaPagina"]
    for nome, conteudo in dados:
        linhas.append(f'ArquivosDaPagina.write("{nome}", """{conteudo}\n""")')
    return "\n".join(linhas)


def _pagina(c, parte):
    titulo, descricao, blocos, dados = converter(c["nome"], _referencias, no_site=False)
    if dados:
        primeiro = next((i for i, b in enumerate(blocos) if "p" in b), 0)
        nomes = ", ".join(f"`{n}`" for n, _ in dados)
        blocos[primeiro + 1:primeiro + 1] = [
            {"p": f"Os exemplos deste capítulo leem os arquivos {nomes}, "
                  "mostrados mais abaixo. O bloco a seguir os grava, e cada "
                  "exemplo roda depois dele."},
            {"code": _contexto(dados), "lang": "df",
             "title": "contexto desta página"}]
    onde = " · ".join(x for x in (
        _rotulo(c), parte["parte"] if parte["parte"] not in ("Abertura", "Encerramento", "Apêndices") else "",
        parte["titulo"]) if x)
    cabeca = [{"p": f"*{onde}* — do livro [DataForge: a linguagem de programação]({BASE})"
                    + (f", página {c['pagina']} do PDF." if c.get("pagina") else ".")}]
    antes, depois = _vizinhos(c["nome"])
    navegar = []
    if antes:
        navegar.append({"title": f"← {_rotulo(antes) or 'Anterior'}", "desc": antes["titulo"],
                        "href": rota(antes["nome"])})
    if depois:
        navegar.append({"title": f"{_rotulo(depois) or 'Próximo'} →", "desc": depois["titulo"],
                        "href": rota(depois["nome"])})
    rodape = []
    if c["executados"]:
        rodape.append({"callout": {
            "tipo": "dica", "titulo": "Os exemplos rodam",
            "texto": f"Os {c['executados']} programas deste capítulo foram executados "
                     "pela construção do livro, e a saída impressa no PDF é a real. "
                     "Aqui no site, cada bloco foi executado de novo — é o que diz o "
                     "selo **testado** — e o botão **Executar** roda no seu navegador."}})
    if navegar:
        rodape.append({"cards": navegar})
    return {"href": rota(c["nome"]), "title": titulo,
            "description": DESCRICOES.get(c["nome"]) or descricao,
            "blocos": cabeca + blocos + rodape}


#: Uma linha por página, para a busca e o Open Graph — a primeira frase do
#: capítulo nem sempre serve (a do prefácio começa por "Este livro").
DESCRICOES = {
    "00a-agradecimentos": "Os agradecimentos do livro DataForge: a linguagem de programação.",
    "00b-prefacio": "Por que este livro existe, e o que ele promete a quem o lê.",
    "00c-introducao": "O que é o DataForge, e o caminho que o livro percorre do primeiro programa ao interpretador.",
    "00d-para-quem": "Para quem o livro foi escrito, e o que se espera de quem começa.",
    "00e-estrutura": "As seis partes do livro, os apêndices, e as dependências entre os capítulos.",
    "00f-sobre-o-livro": "Como o livro foi composto: cada exemplo executado, e a saída impressa é a real.",
    "z1-sobre-o-autor": "Quem escreveu o livro e a linguagem.",
    "z2-contato": "Como entrar em contato, relatar um erro do livro ou contribuir.",
}


def _sumario():
    blocos = []
    for parte in LIVRO["partes"]:
        cabeca = parte["parte"] + (f" — {parte['titulo']}" if parte["titulo"] else "")
        blocos.append({"h2": cabeca})
        if parte.get("descricao"):
            blocos.append({"p": parte["descricao"]})
        linhas = []
        for c in parte["capitulos"]:
            linhas.append([
                c["numero"] or "—",
                f"[{c['titulo']}]({rota(c['nome'])})",
                str(c["pagina"]) if c.get("pagina") else "—",
                str(c["executados"]) if c["executados"] else "—"])
        blocos.append({"table": {"head": ["", "Capítulo", "Página do PDF", "Programas executados"],
                                 "rows": linhas}})
    return blocos


def _indice():
    L = LIVRO
    data = L["construido_em"].split("-")
    quando = f"{data[2]}/{data[1]}/{data[0]}"
    blocos = [
        {"p": f"*DataForge: a linguagem de programação, do primeiro programa ao "
              f"interpretador* — {L['capitulos']} capítulos em seis partes, "
              f"{L['apendices']} apêndices e **{L['paginas']} páginas**. Do que "
              "é uma linguagem de programação até um interpretador construído "
              "do zero, passando por dados, web, concorrência, matemática e "
              "aprendizado de máquina."},
        {"cards": [
            {"title": "Baixar o PDF", "desc": f"{L['paginas']} páginas, 17 × 24 cm, com sumário e links.",
             "href": "/livro/dataforge-o-livro.pdf"},
            {"title": "Ler no navegador", "desc": "o livro inteiro numa página, com as imagens.",
             "href": "/livro/ler/"},
            {"title": "Ler capítulo por capítulo", "desc": "cada capítulo é uma página daqui, com os exemplos executáveis.",
             "href": rota(CAPITULOS_EM_ORDEM[0]["nome"])},
        ]},

        {"h2": "Os códigos do livro funcionam?"},
        {"p": f"Sim — e isso é conferido, não prometido. Nenhuma saída de programa "
              f"foi escrita à mão: **os {L['programas_executados']} programas do livro "
              f"foram executados** pela construção, com o interpretador da versão "
              f"{L['versao_da_linguagem']}, e o que aparece impresso abaixo de cada "
              "código é a saída real daquela execução."},
        {"table": {"head": ["Quando", "O que acontece"], "rows": [
            ["ao **construir o livro** (`python3 livro/construir.py`)",
             "cada bloco de código DataForge é gravado num arquivo e executado; um bloco que "
             "falha — ou que termina com um código diferente do declarado — **para a construção**, "
             "e o PDF não é gerado"],
            ["a cada **mudança na linguagem**",
             "o livro é reconstruído: um programa que mudasse de saída apareceria no texto, "
             "e um que quebrasse impediria o PDF de sair"],
            ["ao **gerar este site**",
             "cada capítulo vira uma página, e cada bloco é executado de novo pelo "
             "`tools/executar_docs.py` — o selo **testado** em cima do código diz isso"],
            ["quando **você clica em Executar**",
             "o código roda no seu navegador, com o próprio interpretador compilado para "
             "WebAssembly (Pyodide)"]]}},
        {"p": f"Esta edição foi construída em {quando}. Os capítulos que dependem de "
              "ferramentas de fora — os compiladores de Rust, Go, C e C++, o Node e o JDK "
              "no capítulo de interoperabilidade — rodaram com as ferramentas da máquina "
              "em que o livro foi composto; na sua, cada ponte diz qual ferramenta falta."},

        {"h2": "Para quem é"},
        {"p": "Para quem nunca programou — a Parte I começa explicando o que um "
              "computador faz com um programa — e para quem já programa em outra "
              "linguagem e quer conhecer esta: cada capítulo traz um resumo, perguntas "
              "para revisar e exercícios. A página [Para quem é este livro]"
              f"({rota('00d-para-quem')}) e a [Estrutura do livro]({rota('00e-estrutura')}) "
              "explicam como lê-lo."},
        {"h2": "O sumário"},
    ] + _sumario() + [
        {"callout": {"tipo": "nota", "titulo": "Uma cópia só",
                     "texto": "O PDF, a versão para o navegador e as páginas daqui saem do "
                              "mesmo Markdown, em `livro/capitulos/`. Corrigir um exemplo no "
                              "livro corrige as três na próxima construção."}},
    ]
    return {"href": BASE, "title": "O livro",
            "description": f"DataForge: a linguagem de programação — {L['capitulos']} capítulos, "
                           f"{L['paginas']} páginas e {L['programas_executados']} programas "
                           "executados. Baixe o PDF ou leia aqui.",
            "blocos": blocos}


PAGINAS = [_indice()] + [
    _pagina(c, parte) for parte in LIVRO["partes"] for c in parte["capitulos"]
    if c["nome"] not in JA_PUBLICADOS]
