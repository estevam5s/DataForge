# -*- coding: utf-8 -*-
"""Vitrine: os componentes de aplicação de dados."""

PAGINAS = [
{
"href": "/docs/vitrine/dados-avancados",
"title": "Aplicação de dados",
"description": "Filtros gerados das colunas, perfil, tabela dinâmica, kanban, calendário, árvore, linha do tempo e diferença — prontos, interativos e testáveis sem navegador.",
"blocos": [
 {"p": "Oito componentes para o que um painel de verdade pede depois do básico. Os interativos usam o mesmo gancho das pílulas: um clique manda um valor e a página roda de novo — então o estado sobrevive, e a [Sonda](/docs/vitrine/testes) os exercita sem navegador."},
 {"code": """adopt Arcane.Vitrine as V

vendas := [
    {"regiao": "Sul", "mes": "jan", "valor": 120, "vendedor": "Ana"},
    {"regiao": "Sul", "mes": "fev", "valor": 80, "vendedor": "Bia"},
    {"regiao": "Norte", "mes": "jan", "valor": 200, "vendedor": "Caio"},
    {"regiao": "Norte", "mes": "fev", "valor": 150, "vendedor": "Ana"},
]
""", "lang": "df", "title": "contexto desta página"},

 {"h2": "filtros — um filtro por coluna, escolhido pelo dado"},
 {"p": "Número vira faixa (do menor ao maior que existem), coluna com até 12 valores distintos vira pílulas, e o resto vira busca por trecho. Devolve as linhas que passam em todos — e escreve embaixo quantas são."},
 {"code": """linhas := V.filtros(vendas)
V.tabela(linhas)
""", "lang": "df"},

 {"h2": "perfil — o retrato de cada coluna"},
 {"p": "Tipo, ausentes, distintos e, para número, mínimo, máximo, média, mediana, desvio e a distribuição em barrinhas. Uma coluna com 20% ou mais de ausentes aparece em aviso. Ele também **devolve** os números, para o programa decidir com eles."},
 {"code": """colunas := V.perfil(vendas)
V.texto($"a coluna valor tem média {colunas[2]["media"]}")
""", "lang": "df"},

 {"h2": "pivo — tabela dinâmica"},
 {"code": """V.pivo(vendas, "regiao", "mes", "valor", "soma")
V.pivo(vendas, "vendedor", "regiao", void, "contagem")
""", "lang": "df"},
 {"p": "A agregação é `\"soma\"`, `\"media\"`, `\"contagem\"`, `\"minimo\"` ou `\"maximo\"`; sem coluna de valor, conta as linhas. A linha e a coluna de **total** vêm ligadas (`totais := no` tira)."},

 {"h2": "kanban — cartões que andam"},
 {"code": """cartoes := V.kanban(["a fazer", "fazendo", "feito"], [
    {"id": 1, "titulo": "Lexer", "coluna": "feito"},
    {"id": 2, "titulo": "Parser", "coluna": "fazendo", "detalhe": "falta o match"},
    {"id": 3, "titulo": "Docs", "coluna": "a fazer", "cor": "#d97706"},
])
feitos := [c cycle c in cartoes given c["coluna"] is "feito"]
V.metrica("concluídos", len(feitos))
""", "lang": "df"},
 {"p": "Onde cada cartão está fica na sessão: a página roda de novo a cada ◀ ▶ e o quadro continua como ficou. O retorno já traz as colunas novas — é o que se grava no banco."},

 {"h2": "calendario, arvore, linha_do_tempo e diferenca"},
 {"code": """dia := V.calendario([{"data": "2026-12-25", "titulo": "Natal"}], "2026-12")
given dia is not void:
    V.texto($"escolhido: {dia}")

caminho := V.arvore({"projeto": {"nome": "df", "versao": "1.1"}, "tags": ["a", "b"]})

V.linha_do_tempo([
    {"quando": "09:00", "titulo": "build", "tom": "sucesso"},
    {"quando": "09:04", "titulo": "testes", "detalhe": "2 falharam", "tom": "erro"},
])

mudou := V.diferenca("total := 0\\nout total", "total := 1\\nout total")
V.texto($"{mudou["acrescentadas"]} linha(s) nova(s)")
""", "lang": "df"},

 {"h2": "Testar"},
 {"p": "Os componentes sem rótulo único (o quadro, o mês, a árvore) se testam pela **chave** do nó: `s.escolher_valor(chave, valor)` manda o que o clique mandaria."},
 {"code": """adopt Arcane.Vitrine as V

action pagina():
    V.kanban(["a fazer", "feito"], [{"id": 1, "titulo": "Lexer", "coluna": "a fazer"}])

s := V.testar(pagina)
chave := s.primeiro("kanban").props["chave"]
s.escolher_valor(chave, "1|feito")
cartao := s.primeiro("kanban").props["cartoes"][0]
assert cartao["coluna"] is "feito"
out "o cartão andou"
""", "lang": "df", "title": "testar.df"},
 {"p": "Todo texto que vem do dado é escapado — um título `<script>` aparece como texto. Ver a [referência](/docs/vitrine/referencia) com os 221 símbolos."},
]
},
]
