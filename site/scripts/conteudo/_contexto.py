# -*- coding: utf-8 -*-
"""O bloco "contexto desta página".

Uma página de referência mostra UMA chamada por bloco, sobre dados e
objetos montados uma vez — o esquema do Lavra, o app do bot, o quadro
`vendas`. Repetir a montagem em cada bloco enterraria a chamada que ele
explica; omiti-la deixava os blocos sem como rodar.

O contexto é um bloco VISÍVEL, com o título "contexto desta página", logo
depois do parágrafo de abertura. `tools/executar_docs.py` o reconhece pelo
título e o antepõe aos demais blocos da página — é o que faz todo exemplo
rodar com `dataforge run`, como quem lê a página de cima para baixo.
"""

TITULO = "contexto desta página"


def com_contexto(paginas, quais, codigo, frase):
    """Insere o contexto nas páginas cujo href passa em `quais(href)`.

    `codigo` pode ser um texto (o mesmo em todas) ou uma ação que recebe
    o href e devolve o texto da página.
    """
    for pagina in paginas:
        if not quais(pagina["href"]):
            continue
        texto = codigo(pagina["href"]) if callable(codigo) else codigo
        primeiro = next((i for i, b in enumerate(pagina["blocos"]) if "p" in b), -1)
        pagina["blocos"][primeiro + 1:primeiro + 1] = [
            {"p": frase},
            {"code": texto.strip("\n"), "lang": "df", "title": TITULO},
        ]
    return paginas
