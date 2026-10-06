#!/usr/bin/env python3
"""Os trechos da página inicial — EXECUTADOS, com a saída capturada.

    python3 site/scripts/gerar_trechos_landing.py           # regrava
    python3 site/scripts/gerar_trechos_landing.py --check   # só confere

A home dizia "o código e a saída foram capturados da execução, não
escritos à mão", e não havia nada que garantisse isso: os trechos eram
um JSON escrito à mão, dois deles nem rodavam (usavam `SEGREDO`,
`produtos`, `extrair` sem defini-los), e as saídas de terminal das
ferramentas estavam em inglês, de uma versão em que o runtime ainda não
falava português.

Agora cada programa e cada ferramenta roda aqui, e o JSON guarda o que
saiu. Um trecho que falha impede a geração — a home não pode mostrar
código que quebra. E o modo `--check` reprova quando o arquivo gravado
diverge do que a execução produz hoje.
"""

import json
import os
import subprocess
import sys
import tempfile

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DESTINO = os.path.join(RAIZ, "site", "lib", "trechos-landing.json")

TRECHOS = [
    {
        "titulo": "Fundamentos",
        "desc": "steady, ação com tipos, cycle e given.",
        "codigo": '''steady TAXA := 0.1

action total(itens: Cluster) -> Float:
    soma := 0.0
    cycle item in itens:
        soma += item
    yield soma * (1 + TAXA)

carrinho := [29.9, 15.5, 62.0]
out $"total com taxa: {round(total(carrinho), 2)}"

given total(carrinho) bigger 100:
    out "frete gratis"
otherwise:
    out "frete cobrado"''',
    },
    {
        "titulo": "Records",
        "desc": "Imutáveis, com igualdade estrutural e cópia por with.",
        "codigo": '''record Pedido:
    cliente: String
    total: Float
    action com_desconto(taxa):
        yield self.total * (1 - taxa)

p := Pedido("Ana", 250.0)
promocional := p with {"total": 200.0}

out p.cliente, p.total
out promocional.total
out round(p.com_desconto(0.2), 2)
out p is Pedido("Ana", 250.0)''',
    },
    {
        "titulo": "Pattern matching",
        "desc": "match estrutural sobre tipo, sequência, vault e enum.",
        "codigo": '''enum Status:
    Ativo
    Suspenso := "off"

action descrever(v):
    match v:
        point Integer as n when n bigger 100:
            yield $"inteiro grande: {n}"
        point [primeiro, ...resto]:
            yield $"lista de {len(resto) + 1}"
        point {"tipo": t}:
            yield $"vault do tipo {t}"
        point Status.Ativo:
            yield "ligado"
        default:
            yield "outro"

out descrever(500)
out descrever([1, 2, 3])
out descrever({"tipo": "json"})
out descrever(Status.Ativo)''',
    },
    {
        "titulo": "Pipelines",
        "desc": "sift, morph e distill encadeados; generator preguiçoso.",
        "codigo": '''vendas := [120, 45, 300, 80, 500, 15, 250]

total := vendas
    >> sift v: v bigger_eq 100
    >> morph v: v * 1.1
    >> distill acc, v: acc + v 0

out $"vendas grandes, com 10%: {round(total, 2)}"

stream action fib():
    a := 0
    b := 1
    persist yes:
        emit a
        a, b := b, a + b

out fib().take(8)''',
    },
    {
        "titulo": "Servidor web",
        "desc": "Kiln: rotas, paginação e o teste da rota sem abrir socket.",
        "codigo": '''adopt Kiln

produtos := [{"nome": "café", "preco": 18.0}, {"nome": "chá", "preco": 9.5},
             {"nome": "pão", "preco": 0.8}]

server api on 8080:
    after Kiln.cabecalhos_seguros()

    route GET "/produtos":
        respond Kiln.paginar(Kiln.ordenar(produtos, req, ["preco"]), req)

    route POST "/produtos":
        respond 201 {"criado": body["nome"]}

r := Kiln.test(api, "GET", "/produtos?ordem=preco&por_pagina=2")
out r["status"], len(r["body"]["itens"])
out Kiln.test(api, "POST", "/produtos", {"nome": "mel"})["body"]''',
    },
    {
        "titulo": "Pipeline de dados",
        "desc": "Etapas com dependência, limpeza e retry.",
        "codigo": '''adopt Arcane.Pipeline as P
adopt Arcane.Qualidade as Q

action extrair(ctx):
    yield [{"id": 1, "valor": 10.0}, {"id": 1, "valor": 10.0}, {"id": 2, "valor": 7.5}]

action limpar(ctx):
    yield Q.sem_duplicadas(ctx["extrair"], ["id"])

action carregar(ctx):
    yield len(ctx["limpar"])

fluxo := P.fluxo("vendas")
P.etapa(fluxo, "extrair", extrair)
P.etapa(fluxo, "limpar", limpar, ["extrair"])
P.etapa(fluxo, "carregar", carregar, ["limpar"], 3, 0)

r := P.rodar(fluxo)
out $"{r["resumo"]["ok"]}/{r["resumo"]["total"]} etapas"''',
    },
]

#: As ferramentas: um arquivo de entrada e o comando, executados aqui.
FERRAMENTAS = [
    {
        "nome": "check",
        "titulo": "Erros com sugestão, antes de rodar",
        "texto": "Nomes, campos, aridade e tipos — atravessando arquivos. Quando não consegue provar que algo está errado, fica calado.",
        "arquivos": {"pedido.df": '''record Pedido:
    cliente: String
    total: Float

action desconto(p: Pedido, taxa: Float) -> Float:
    yield p.total * taxa

p := Pedido("Ana", 250.0)
out desconto(p)
out p.totall
'''},
        "comando": ["check", "pedido.df"],
    },
    {
        "nome": "run",
        "titulo": "O erro diz onde, e o que fazer",
        "texto": "Arquivo, linha, coluna, a linha do código desenhada, a pilha de chamadas e uma dica — em português.",
        "arquivos": {"relatorio.df": '''action media(itens):
    soma := 0
    cycle n in itens:
        soma += n
    yield soma / len(itens)

action resumo(vendas):
    yield media(vendas)

out resumo([])
'''},
        "comando": ["run", "relatorio.df"],
    },
    {
        "nome": "test",
        "titulo": "Testes que dizem qual falhou",
        "texto": "Descobre as ações test_, roda cada uma isolada e, com --cobertura, diz quais linhas nenhum teste tocou.",
        "arquivos": {"soma_test.df": '''action somar(a, b):
    yield a + b

action test_soma_simples():
    assert somar(2, 3) is 5

action test_soma_negativa():
    assert somar(-2, -3) is -5

action test_falha_de_proposito():
    assert somar(2, 2) is 5, "2 + 2 deveria ser 5?"
'''},
        "comando": ["test", "soma_test.df"],
    },
    {
        "nome": "lint",
        "titulo": "Higiene, como aviso",
        "texto": "Nome fora do padrão, variável escrita e nunca lida, ramo redundante. Avisos, não erros: a decisão continua sua.",
        "arquivos": {"sujo.df": '''action Calcular(x):
    naoUsada := 1
    yield x * 2

out Calcular(4)
'''},
        "comando": ["lint", "sujo.df"],
    },
    {
        "nome": "big-o",
        "titulo": "A complexidade de cada ação",
        "texto": "Lê a árvore e diz a classe de tempo e espaço. Confere algoritmos conhecidos — busca binária, merge sort, fibonacci memoizado.",
        "arquivos": {"algoritmos.df": '''action buscar(xs, alvo):
    baixo := 0
    alto := len(xs) - 1
    persist baixo smaller_eq alto:
        meio := (baixo + alto) ~/ 2
        given xs[meio] is alvo:
            yield meio
        orif xs[meio] smaller alvo:
            baixo := meio + 1
        otherwise:
            alto := meio - 1
    yield -1

action cruzar(a, b):
    pares := []
    cycle x in a:
        cycle y in b:
            pares.append([x, y])
    yield pares

action fib(n):
    given n smaller 2:
        yield n
    yield fib(n - 1) + fib(n - 2)
'''},
        "comando": ["big-o", "algoritmos.df"],
    },
]


def _rodar(args, pasta):
    ambiente = dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1", DF_IDIOMA="pt",
                    DATAFORGE_SEM_TROCA="1", COLUMNS="100")
    r = subprocess.run([sys.executable, "-m", "dataforge", *args], cwd=pasta,
                       capture_output=True, text=True, encoding="utf-8",
                       env=ambiente, timeout=120)
    saida = (r.stdout + r.stderr).replace(pasta + os.sep, "").replace(pasta, ".")
    return r.returncode, saida.rstrip("\n")


def gerar():
    trechos = []
    for t in TRECHOS:
        with tempfile.TemporaryDirectory() as pasta:
            with open(os.path.join(pasta, "trecho.df"), "w", encoding="utf-8") as f:
                f.write(t["codigo"] + "\n")
            codigo, saida = _rodar(["run", "trecho.df"], pasta)
        if codigo != 0:
            raise SystemExit(f"o trecho '{t['titulo']}' da home não roda:\n{saida}")
        trechos.append({**t, "saida": saida})

    ferramentas = []
    for f in FERRAMENTAS:
        with tempfile.TemporaryDirectory() as pasta:
            for nome, conteudo in f["arquivos"].items():
                with open(os.path.join(pasta, nome), "w", encoding="utf-8") as arq:
                    arq.write(conteudo)
            codigo, saida = _rodar(f["comando"], pasta)
        ferramentas.append({
            "nome": f["nome"], "titulo": f["titulo"], "texto": f["texto"],
            "comando": "dataforge " + " ".join(f["comando"]),
            "arquivo": next(iter(f["arquivos"])),
            "entrada": next(iter(f["arquivos"].values())).rstrip("\n"),
            "saida": saida, "codigo_de_saida": codigo,
        })
    return {"trechos": trechos, "ferramentas": ferramentas}


if __name__ == "__main__":
    dados = gerar()
    texto = json.dumps(dados, ensure_ascii=False, indent=1) + "\n"
    if "--check" in sys.argv:
        import re
        atual = open(DESTINO, encoding="utf-8").read() if os.path.isfile(DESTINO) else ""
        # A duração de um teste muda a cada execução, e não é o que se
        # confere: sem isto o --check reprovaria sozinho.
        def sem_tempo(t):
            return re.sub(r"\d+(?:\.\d+)?s\b", "<tempo>", t)
        if sem_tempo(atual) != sem_tempo(texto):
            raise SystemExit("trechos-landing.json está fora de dia — rode o gerador")
        print("trechos-landing.json em dia")
    else:
        with open(DESTINO, "w", encoding="utf-8") as f:
            f.write(texto)
        print(f"  {len(dados['trechos'])} trechos e {len(dados['ferramentas'])} ferramentas executados")
