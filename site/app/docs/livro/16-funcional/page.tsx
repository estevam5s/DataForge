// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Pipelines e programação funcional",
  description: "A programação funcional trata o programa como composição de transformações:",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 16 · Parte II · Estruturando programas* — do livro [DataForge: a linguagem de programação](/docs/livro), página 245 do PDF."},
  {"p": "A programação funcional trata o programa como **composição de transformações**: dados entram, passam por uma série de funções, e saem transformados, sem que nada seja modificado no caminho. O estilo evita uma classe inteira de defeitos (estado alterado por quem não devia) e produz código que se lê como uma descrição do que acontece com os dados. Este capítulo apresenta os pipelines do DataForge, as três operações fundamentais (filtrar, transformar e reduzir), as ferramentas para compor funções, e os verbos de tabela para trabalhar com dados tabulares."},
  {"h2": "Três operações fundamentais"},
  {"p": "Quase todo processamento de uma coleção é uma combinação de três operações:"},
  {"list": ["**Filtrar**: manter só os itens que passam num teste.", "**Transformar**: trocar cada item por outro, calculado a partir dele.", "**Reduzir**: combinar todos os itens num valor só."]},
  {"p": "Com laços, cada uma exige uma lista nova, um `cycle` e um `append` ou um acumulador. O DataForge tem uma sintaxe própria para as três, o **pipeline**, escrito com `>>`:"},
  {"table": {"head": ["Operação", "Palavra", "Forma"], "rows": [["filtrar", "`sift`", "`>> sift x: condição`"], ["transformar", "`morph`", "`>> morph x: expressão`"], ["reduzir", "`distill`", "`>> distill acumulado, x: expressão inicial`"]]}},
  { code: `vendas := [120, 45, 300, 80, 510, 15]
out vendas >> sift v: v bigger 100
out vendas >> morph v: v * 2
out vendas >> distill total, v: total + v 0`, lang: 'df' },
  {"p": "O `>>` lê-se \"e então\": a lista de vendas, e então filtre as maiores que"},
  {"list": ["Cada operação recebe a coleção que veio da anterior e devolve uma"]},
  {"p": "nova; a original nunca é modificada."},
  {"h3": "Encadeando"},
  {"p": "O poder do pipeline está no encadeamento. Uma linha começando com `>>` continua o pipeline da linha anterior, o que permite escrever cada etapa na sua linha:"},
  { code: `pedidos := [
    {"cliente": "Ana", "valor": 120.0, "pago": yes},
    {"cliente": "Bruno", "valor": 45.0, "pago": no},
    {"cliente": "Carla", "valor": 300.0, "pago": yes},
    {"cliente": "Diego", "valor": 80.0, "pago": yes},
]

receita := pedidos
    >> sift p: p["pago"]
    >> morph p: p["valor"]
    >> distill soma, v: soma + v 0
out "receita:", receita

nomes := pedidos
    >> sift p: p["valor"] bigger_eq 100
    >> morph p: p["cliente"].upper()
out nomes`, lang: 'df' },
  {"p": "Lido em voz alta: \"os pedidos, e então os pagos, e então o valor de cada um, e então a soma\". O código diz o que acontece com os dados, na ordem em que acontece, sem variáveis intermediárias nem índices."},
  {"h3": "O distill com cuidado"},
  {"p": "O `distill` recebe dois nomes: o **acumulado** até agora e o item atual. A expressão calcula o novo acumulado. O **valor inicial** vem depois da expressão; sem ele, o primeiro item é o valor inicial:"},
  { code: `numeros := [3, 7, 2, 9]
out numeros >> distill a, n: a + n 0
out numeros >> distill a, n: a + n
out numeros >> distill maior, n: (n given n bigger maior otherwise maior)
out ["a", "b", "c"] >> distill txt, s: txt + s.upper() ""`, lang: 'df' },
  {"p": "O terceiro exemplo põe o ternário entre parênteses. É obrigatório: o corpo de um `sift`, `morph` ou `distill` não absorve um ternário solto, porque o `given` é também a palavra que abre uma decisão, e o parser exige que a intenção fique explícita."},
  {"p": "Cuidado com contas depois do valor inicial: em `>> distill a, v: a + v 0 / 2`, o que é dividido por dois é o **zero**, e não a soma. Para operar sobre o resultado, use parênteses em volta do pipeline: `(xs >> distill a, v: a + v 0) / 2`."},
  {"h3": "Ações com nome no pipeline"},
  {"p": "Quando a lógica de uma etapa é longa ou reutilizada, ela vira uma ação com nome, e o pipeline a referencia sem os dois-pontos:"},
  { code: `action ativo(cliente):
    yield cliente["compras"] bigger 0 and not cliente["bloqueado"]

action rotulo(cliente):
    yield $"{cliente["nome"]} ({cliente["compras"]} compras)"

clientes := [
    {"nome": "Ana", "compras": 5, "bloqueado": no},
    {"nome": "Bruno", "compras": 0, "bloqueado": no},
    {"nome": "Carla", "compras": 2, "bloqueado": yes},
    {"nome": "Diego", "compras": 9, "bloqueado": no},
]

cycle linha in (clientes >> sift ativo >> morph rotulo):
    out linha`, lang: 'df' },
  {"p": "Os parênteses em volta do pipeline são necessários aqui: sem eles, o `rotulo:` no fim da linha seria lido como o começo de uma etapa em linha (`morph rotulo: expressão`), e não como o fim do `cycle`."},
  {"h3": "O pipeline sobre outras coleções"},
  {"p": "A fonte de um pipeline pode ser qualquer coleção: um texto (os caracteres), um vault (as chaves), um conjunto, um intervalo:"},
  { code: `out "dataforge" >> sift c: c not in "aeiou"
out range(1, 11) >> sift n: n % 3 is 0 >> morph n: n * n
estoque := {"café": 12, "chá": 0, "mate": 4}
out estoque >> sift produto: estoque[produto] bigger 0`, lang: 'df' },
  {"h2": "Funções que recebem funções"},
  {"p": "Os pipelines são sintaxe para funções de ordem superior, que também existem como funções comuns e como métodos das listas:"},
  { code: `xs := [1, 2, 3, 4, 5]
out map(lambda x: x * x, xs)
out filter(lambda x: x % 2 is 1, xs)
out reduce(lambda a, b: a * b, xs)
out xs.map(lambda x: x + 1).filter(lambda x: x bigger 3)`, lang: 'df' },
  {"p": "E há várias outras, para os padrões que aparecem o tempo todo:"},
  { code: `xs := [4, 8, 15, 16, 23, 42]
out every(lambda x: x bigger 0, xs)
out some(lambda x: x bigger 40, xs)
out find_first(lambda x: x % 2 is 1, xs)
out scan(lambda a, b: a + b, [1, 2, 3, 4])
out flat_map(lambda x: [x, x * 10], [1, 2, 3])
out zip_with(lambda a, b: a * b, [1, 2, 3], [10, 20, 30])
out xs.group_by(lambda x: "par" given x % 2 is 0 otherwise "ímpar")`, lang: 'df' },
  {"table": {"head": ["Função", "Responde"], "rows": [["`every(f, xs)`", "todos passam no teste?"], ["`some(f, xs)`", "algum passa?"], ["`find_first(f, xs)`", "o primeiro que passa, ou `void`"], ["`scan(f, xs)`", "todos os acumulados parciais"], ["`flat_map(f, xs)`", "transforma cada item numa lista e achata"], ["`zip_with(f, a, b)`", "combina duas listas posição a posição"], ["`group_by(f)`", "um vault da chave para os itens"], ["`partition(f)`", "os que passam e os que não passam"]]}},
  {"h2": "Compondo funções"},
  {"p": "Se funções transformam valores, funções que **combinam funções** criam transformações novas a partir de outras:"},
  { code: `mais_um := lambda x: x + 1
dobro := lambda x: x * 2

out compose(mais_um, dobro)(5)
out pipe_fn(mais_um, dobro)(5)`, lang: 'df' },
  {"p": "`compose(f, g)` aplica `g` e depois `f` (a ordem da matemática, f∘g); `pipe_fn(f, g)` aplica `f` e depois `g` (a ordem de leitura). Os dois devolvem uma função nova, que pode ser guardada e reutilizada."},
  {"p": "**Aplicação parcial** fixa alguns argumentos de uma função, produzindo outra com menos parâmetros. **Currying** transforma uma função de vários argumentos numa cadeia de funções de um argumento:"},
  { code: `action preco_com_imposto(taxa, valor):
    yield valor * (1 + taxa)

com_icms := partial(preco_com_imposto, 0.18)
out com_icms(100), com_icms(50)

soma3 := curry(lambda a, b, c: a + b + c)
out soma3(1)(2)(3)`, lang: 'df' },
  {"h2": "Funções puras e imutabilidade"},
  {"p": "O estilo funcional rende mais quando as funções são **puras**: o resultado depende só dos argumentos, e chamá-las não muda nada fora delas. Uma função pura é fácil de testar (basta comparar entrada e saída), fácil de entender (não há estado escondido), segura para rodar em paralelo, e pode ser memoizada."},
  { code: `// impura: depende e modifica algo de fora
total_global := 0
action registrar_impura(valor):
    total_global := total_global + valor
    yield total_global

// pura: tudo entra pelos parâmetros e sai pelo resultado
action somar_pura(total, valor):
    yield total + valor

out registrar_impura(10), registrar_impura(10)
out somar_pura(0, 10), somar_pura(0, 10)`, lang: 'df' },
  {"p": "A impura devolveu valores diferentes para a mesma chamada. A pura nunca fará isso. Na prática, um programa precisa de efeitos (imprimir, gravar, enviar); a recomendação é **empurrar os efeitos para as bordas** e manter o miolo, onde mora a lógica de negócio, puro."},
  {"p": "Records ([capítulo 11, “Records e enums”](/docs/livro/11-records-e-enums)) e `freeze` (que congela uma lista) completam o estilo: valores que não mudam podem ser passados a qualquer função sem medo."},
  {"h2": "Verbos de tabela"},
  {"p": "Dados tabulares, linhas com colunas como os de uma planilha, de um CSV ou de um banco de dados, aparecem em quase todo sistema. O DataForge estende o pipeline com seis **verbos de tabela**, que operam sobre uma lista de vaults (ou sobre um `Quadro`, a tabela de dados do capítulo 24):"},
  {"table": {"head": ["Verbo", "Faz"], "rows": [["`onde condição`", "mantém as linhas em que a condição vale"], ["`pegar col, col`", "mantém só essas colunas"], ["`sem col, col`", "remove essas colunas"], ["`ordenar col [desc]`", "ordena pela coluna"], ["`agrupar col`", "agrupa as linhas pelo valor da coluna"], ["`resumir {\"col\": \"função\"}`", "resume cada grupo"]]}},
  { code: `vendas := [
    {"loja": "Centro", "produto": "café", "valor": 120.0},
    {"loja": "Centro", "produto": "chá", "valor": 45.0},
    {"loja": "Praia", "produto": "café", "valor": 300.0},
    {"loja": "Praia", "produto": "suco", "valor": 80.0},
    {"loja": "Centro", "produto": "café", "valor": 210.0},
]

por_loja := vendas
    >> onde valor bigger 50
    >> agrupar loja
    >> resumir {"valor": "soma"}
    >> ordenar valor desc
out por_loja`, lang: 'df' },
  {"p": "Dentro de um `onde`, um nome solto é o nome de uma **coluna**: `valor bigger 50` compara a coluna `valor` de cada linha. Os verbos são palavras contextuais: só valem logo depois de um `>>`, e continuam livres para serem usados como nomes de variáveis em qualquer outro lugar. O [capítulo 24, “Tabelas de dados: o Quadro”](/docs/livro/24-quadro) os explora em profundidade, com médias, contagens e junções."},
  {"h2": "Quando não usar"},
  {"p": "Pipelines e funções de ordem superior brilham quando o processamento é uma sequência de transformações. Um laço comum continua sendo melhor quando:"},
  {"list": ["o corpo tem vários passos com efeitos (gravar, imprimir, decidir);", "é preciso sair no meio (`halt`) assim que algo é encontrado;", "várias variáveis de estado evoluem juntas, a cada item."]},
  {"p": "Os dois estilos convivem no mesmo programa, e escolher bem entre eles é parte do ofício."},
  {"h2": "Na prática: um relatório inteiro num pipeline"},
  {"p": "O estilo funcional brilha quando o problema é uma sequência de transformações de dados. O relatório abaixo parte de uma lista de vendas e chega aos três produtos mais vendidos de uma categoria, numa única expressão, lida de cima para baixo como uma receita:"},
  { code: `vendas := [
    {"produto": "café 250g", "categoria": "café", "qtd": 12, "preco": 42.0},
    {"produto": "chá verde", "categoria": "chá", "qtd": 30, "preco": 19.9},
    {"produto": "café 500g", "categoria": "café", "qtd": 8, "preco": 29.9},
    {"produto": "cápsulas", "categoria": "café", "qtd": 40, "preco": 24.5},
    {"produto": "café 250g", "categoria": "café", "qtd": 5, "preco": 42.0},
    {"produto": "moído fino", "categoria": "café", "qtd": 2, "preco": 35.0},
]

action somar_por_produto(acc: Vault, v: Vault) -> Vault:
    acc[v["produto"]] := (acc[v["produto"]] ?? 0.0) + v["receita"]
    yield acc

top := vendas
    >> sift v: v["categoria"] is "café"
    >> morph v: v with {"receita": v["qtd"] * v["preco"]}
    >> distill acc, v: somar_por_produto(acc, v) {}

ranking := sorted(items(top), lambda par: -par[1])
cycle par in ranking[:3]:
    out $"{par[0]:<12} R$ {par[1]:>8.2f}"`, lang: 'df' },
  {"p": "Cada etapa faz uma coisa: `sift` filtra a categoria, `morph` acrescenta a receita a cada linha (sem alterar a original, graças ao `with`), `distill` agrupa por produto. Nenhuma variável intermediária muda de valor, e por isso o pipeline pode ser lido, testado e alterado etapa por etapa."},
  {"h2": "Resumo"},
  {"list": ["`>> sift x: cond` filtra, `>> morph x: expr` transforma, `>> distill acc, x: expr inicial` reduz; cada etapa devolve uma coleção nova.", "Linhas começando com `>>` continuam o pipeline; ações com nome podem ser usadas como etapa.", "`map`, `filter`, `reduce`, `every`, `some`, `scan`, `flat_map` e outras são as mesmas ideias como funções.", "`compose`, `pipe_fn`, `partial` e `curry` constroem funções a partir de funções.", "Funções puras são fáceis de testar e de paralelizar.", "`onde`, `pegar`, `sem`, `ordenar`, `agrupar` e `resumir` trabalham com tabelas."]},
  {"h2": "Para revisar"},
  {"list": ["O que cada uma das três operações (`sift`, `morph`, `distill`) faz?", "Por que o valor inicial do `distill` vem depois do corpo, e que armadilha isso cria?", "Qual a vantagem de nenhuma variável mudar de valor num pipeline?"]},
  {"h2": "Exercícios"},
  {"list": ["Dada uma lista de palavras, use um pipeline para obter as que têm mais de quatro letras, em maiúsculas.", "Calcule a média das notas acima de 5 de uma lista, num pipeline só.", "Com `group_by`, agrupe uma lista de nomes pela primeira letra.", "Escreva `aplicar_todas(funcoes, valor)` que aplique uma lista de funções em sequência, usando `reduce`.", "Usando os verbos de tabela, calcule o total de vendas por produto da tabela deste capítulo, em ordem decrescente."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 12 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 15", "desc": "O sistema de tipos", "href": "/docs/livro/15-tipos"}, {"title": "Capítulo 17 →", "desc": "Sequências preguiçosas", "href": "/docs/livro/17-generators"}]},
];

const headings = [{ id: 'tres-operacoes-fundamentais', text: "Três operações fundamentais", level: 2 as const }, { id: 'encadeando', text: "Encadeando", level: 3 as const }, { id: 'o-distill-com-cuidado', text: "O distill com cuidado", level: 3 as const }, { id: 'acoes-com-nome-no-pipeline', text: "Ações com nome no pipeline", level: 3 as const }, { id: 'o-pipeline-sobre-outras-colecoes', text: "O pipeline sobre outras coleções", level: 3 as const }, { id: 'funcoes-que-recebem-funcoes', text: "Funções que recebem funções", level: 2 as const }, { id: 'compondo-funcoes', text: "Compondo funções", level: 2 as const }, { id: 'funcoes-puras-e-imutabilidade', text: "Funções puras e imutabilidade", level: 2 as const }, { id: 'verbos-de-tabela', text: "Verbos de tabela", level: 2 as const }, { id: 'quando-nao-usar', text: "Quando não usar", level: 2 as const }, { id: 'na-pratica-um-relatorio-inteiro-num-pipeline', text: "Na prática: um relatório inteiro num pipeline", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Pipelines e programação funcional"}
      description={"A programação funcional trata o programa como composição de transformações:"}
      href={"/docs/livro/16-funcional"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
