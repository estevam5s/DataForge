# Pipelines e programação funcional

A programação funcional trata o programa como **composição de
transformações**: dados entram, passam por uma série de funções, e
saem transformados, sem que nada seja modificado no caminho. O estilo
evita uma classe inteira de defeitos (estado alterado por quem não
devia) e produz código que se lê como uma descrição do que acontece com
os dados. Este capítulo apresenta os pipelines do DataForge, as três
operações fundamentais (filtrar, transformar e reduzir), as ferramentas
para compor funções, e os verbos de tabela para trabalhar com dados
tabulares.

## Três operações fundamentais

Quase todo processamento de uma coleção é uma combinação de três
operações:

- **Filtrar**: manter só os itens que passam num teste.
- **Transformar**: trocar cada item por outro, calculado a partir dele.
- **Reduzir**: combinar todos os itens num valor só.

Com laços, cada uma exige uma lista nova, um `cycle` e um `append` ou um
acumulador. O DataForge tem uma sintaxe própria para as três, o
**pipeline**, escrito com `>>`:

| Operação | Palavra | Forma |
|---|---|---|
| filtrar | `sift` | `>> sift x: condição` |
| transformar | `morph` | `>> morph x: expressão` |
| reduzir | `distill` | `>> distill acumulado, x: expressão inicial` |

```dataforge
vendas := [120, 45, 300, 80, 510, 15]
out vendas >> sift v: v bigger 100
out vendas >> morph v: v * 2
out vendas >> distill total, v: total + v 0
```

O `>>` lê-se "e então": a lista de vendas, e então filtre as maiores que
100. Cada operação recebe a coleção que veio da anterior e devolve uma
nova; a original nunca é modificada.

### Encadeando

O poder do pipeline está no encadeamento. Uma linha começando com `>>`
continua o pipeline da linha anterior, o que permite escrever cada etapa
na sua linha:

```dataforge
pedidos := [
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
out nomes
```

Lido em voz alta: "os pedidos, e então os pagos, e então o valor de cada
um, e então a soma". O código diz o que acontece com os dados, na ordem
em que acontece, sem variáveis intermediárias nem índices.

### O `distill` com cuidado

O `distill` recebe dois nomes: o **acumulado** até agora e o item atual.
A expressão calcula o novo acumulado. O **valor inicial** vem depois da
expressão; sem ele, o primeiro item é o valor inicial:

```dataforge
numeros := [3, 7, 2, 9]
out numeros >> distill a, n: a + n 0
out numeros >> distill a, n: a + n
out numeros >> distill maior, n: (n given n bigger maior otherwise maior)
out ["a", "b", "c"] >> distill txt, s: txt + s.upper() ""
```

O terceiro exemplo põe o ternário entre parênteses. É obrigatório: o
corpo de um `sift`, `morph` ou `distill` não absorve um ternário solto,
porque o `given` é também a palavra que abre uma decisão, e o parser
exige que a intenção fique explícita.

Cuidado com contas depois do valor inicial: em `>> distill a, v: a + v 0
/ 2`, o que é dividido por dois é o **zero**, e não a soma. Para operar
sobre o resultado, use parênteses em volta do pipeline:
`(xs >> distill a, v: a + v 0) / 2`.

### Ações com nome no pipeline

Quando a lógica de uma etapa é longa ou reutilizada, ela vira uma ação
com nome, e o pipeline a referencia sem os dois-pontos:

```dataforge
action ativo(cliente):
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
    out linha
```

Os parênteses em volta do pipeline são necessários aqui: sem eles, o
`rotulo:` no fim da linha seria lido como o começo de uma etapa em linha
(`morph rotulo: expressão`), e não como o fim do `cycle`.

### O pipeline sobre outras coleções

A fonte de um pipeline pode ser qualquer coleção: um texto (os
caracteres), um vault (as chaves), um conjunto, um intervalo:

```dataforge
out "dataforge" >> sift c: c not in "aeiou"
out range(1, 11) >> sift n: n % 3 is 0 >> morph n: n * n
estoque := {"café": 12, "chá": 0, "mate": 4}
out estoque >> sift produto: estoque[produto] bigger 0
```

## Funções que recebem funções

Os pipelines são sintaxe para funções de ordem superior, que também
existem como funções comuns e como métodos das listas:

```dataforge
xs := [1, 2, 3, 4, 5]
out map(lambda x: x * x, xs)
out filter(lambda x: x % 2 is 1, xs)
out reduce(lambda a, b: a * b, xs)
out xs.map(lambda x: x + 1).filter(lambda x: x bigger 3)
```

E há várias outras, para os padrões que aparecem o tempo todo:

```dataforge
xs := [4, 8, 15, 16, 23, 42]
out every(lambda x: x bigger 0, xs)
out some(lambda x: x bigger 40, xs)
out find_first(lambda x: x % 2 is 1, xs)
out scan(lambda a, b: a + b, [1, 2, 3, 4])
out flat_map(lambda x: [x, x * 10], [1, 2, 3])
out zip_with(lambda a, b: a * b, [1, 2, 3], [10, 20, 30])
out xs.group_by(lambda x: "par" given x % 2 is 0 otherwise "ímpar")
```

| Função | Responde |
|---|---|
| `every(f, xs)` | todos passam no teste? |
| `some(f, xs)` | algum passa? |
| `find_first(f, xs)` | o primeiro que passa, ou `void` |
| `scan(f, xs)` | todos os acumulados parciais |
| `flat_map(f, xs)` | transforma cada item numa lista e achata |
| `zip_with(f, a, b)` | combina duas listas posição a posição |
| `group_by(f)` | um vault da chave para os itens |
| `partition(f)` | os que passam e os que não passam |

## Compondo funções

Se funções transformam valores, funções que **combinam funções** criam
transformações novas a partir de outras:

```dataforge
mais_um := lambda x: x + 1
dobro := lambda x: x * 2

out compose(mais_um, dobro)(5)
out pipe_fn(mais_um, dobro)(5)
```

`compose(f, g)` aplica `g` e depois `f` (a ordem da matemática, f∘g);
`pipe_fn(f, g)` aplica `f` e depois `g` (a ordem de leitura). Os dois
devolvem uma função nova, que pode ser guardada e reutilizada.

**Aplicação parcial** fixa alguns argumentos de uma função, produzindo
outra com menos parâmetros. **Currying** transforma uma função de vários
argumentos numa cadeia de funções de um argumento:

```dataforge
action preco_com_imposto(taxa, valor):
    yield valor * (1 + taxa)

com_icms := partial(preco_com_imposto, 0.18)
out com_icms(100), com_icms(50)

soma3 := curry(lambda a, b, c: a + b + c)
out soma3(1)(2)(3)
```

## Funções puras e imutabilidade

O estilo funcional rende mais quando as funções são **puras**: o
resultado depende só dos argumentos, e chamá-las não muda nada fora
delas. Uma função pura é fácil de testar (basta comparar entrada e
saída), fácil de entender (não há estado escondido), segura para rodar
em paralelo, e pode ser memoizada.

```dataforge
// impura: depende e modifica algo de fora
total_global := 0
action registrar_impura(valor):
    total_global := total_global + valor
    yield total_global

// pura: tudo entra pelos parâmetros e sai pelo resultado
action somar_pura(total, valor):
    yield total + valor

out registrar_impura(10), registrar_impura(10)
out somar_pura(0, 10), somar_pura(0, 10)
```

A impura devolveu valores diferentes para a mesma chamada. A pura nunca
fará isso. Na prática, um programa precisa de efeitos (imprimir, gravar,
enviar); a recomendação é **empurrar os efeitos para as bordas** e manter
o miolo, onde mora a lógica de negócio, puro.

Records (capítulo {{cap:11-records-e-enums}}) e `freeze` (que congela uma lista) completam o
estilo: valores que não mudam podem ser passados a qualquer função sem
medo.

## Verbos de tabela

Dados tabulares, linhas com colunas como os de uma planilha, de um CSV
ou de um banco de dados, aparecem em quase todo sistema. O DataForge
estende o pipeline com seis **verbos de tabela**, que operam sobre uma
lista de vaults (ou sobre um `Quadro`, a tabela de dados do capítulo
24):

| Verbo | Faz |
|---|---|
| `onde condição` | mantém as linhas em que a condição vale |
| `pegar col, col` | mantém só essas colunas |
| `sem col, col` | remove essas colunas |
| `ordenar col [desc]` | ordena pela coluna |
| `agrupar col` | agrupa as linhas pelo valor da coluna |
| `resumir {"col": "função"}` | resume cada grupo |

```dataforge
vendas := [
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
out por_loja
```

Dentro de um `onde`, um nome solto é o nome de uma **coluna**: `valor
bigger 50` compara a coluna `valor` de cada linha. Os verbos são
palavras contextuais: só valem logo depois de um `>>`, e continuam livres
para serem usados como nomes de variáveis em qualquer outro lugar. O
capítulo {{cap:24-quadro}} os explora em profundidade, com médias, contagens e junções.

## Quando não usar

Pipelines e funções de ordem superior brilham quando o processamento é
uma sequência de transformações. Um laço comum continua sendo melhor
quando:

- o corpo tem vários passos com efeitos (gravar, imprimir, decidir);
- é preciso sair no meio (`halt`) assim que algo é encontrado;
- várias variáveis de estado evoluem juntas, a cada item.

Os dois estilos convivem no mesmo programa, e escolher bem entre eles é
parte do ofício.

## Na prática: um relatório inteiro num pipeline

O estilo funcional brilha quando o problema é uma sequência de
transformações de dados. O relatório abaixo parte de uma lista de vendas
e chega aos três produtos mais vendidos de uma categoria, numa única
expressão, lida de cima para baixo como uma receita:

```dataforge
vendas := [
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
    out $"{par[0]:<12} R$ {par[1]:>8.2f}"
```

Cada etapa faz uma coisa: `sift` filtra a categoria, `morph` acrescenta
a receita a cada linha (sem alterar a original, graças ao `with`),
`distill` agrupa por produto. Nenhuma variável intermediária muda de
valor, e por isso o pipeline pode ser lido, testado e alterado etapa por
etapa.

## Resumo

- `>> sift x: cond` filtra, `>> morph x: expr` transforma, `>> distill
  acc, x: expr inicial` reduz; cada etapa devolve uma coleção nova.
- Linhas começando com `>>` continuam o pipeline; ações com nome podem
  ser usadas como etapa.
- `map`, `filter`, `reduce`, `every`, `some`, `scan`, `flat_map` e
  outras são as mesmas ideias como funções.
- `compose`, `pipe_fn`, `partial` e `curry` constroem funções a partir
  de funções.
- Funções puras são fáceis de testar e de paralelizar.
- `onde`, `pegar`, `sem`, `ordenar`, `agrupar` e `resumir` trabalham com
  tabelas.

## Para revisar

1. O que cada uma das três operações (`sift`, `morph`, `distill`) faz?
2. Por que o valor inicial do `distill` vem depois do corpo, e que armadilha isso cria?
3. Qual a vantagem de nenhuma variável mudar de valor num pipeline?

## Exercícios

1. Dada uma lista de palavras, use um pipeline para obter as que têm mais
   de quatro letras, em maiúsculas.
2. Calcule a média das notas acima de 5 de uma lista, num pipeline só.
3. Com `group_by`, agrupe uma lista de nomes pela primeira letra.
4. Escreva `aplicar_todas(funcoes, valor)` que aplique uma lista de
   funções em sequência, usando `reduce`.
5. Usando os verbos de tabela, calcule o total de vendas por produto da
   tabela deste capítulo, em ordem decrescente.
