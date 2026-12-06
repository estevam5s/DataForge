# Coleções

Até aqui, cada variável guardou um valor. Programas de verdade lidam com
muitos: os itens de um pedido, os alunos de uma turma, as configurações
de um sistema. Uma **coleção** guarda vários valores sob um nome só. O
DataForge tem quatro coleções principais, cada uma com um propósito:

| Coleção | Escrita | Guarda | Muda? |
|---|---|---|---|
| `Cluster` | `[1, 2, 3]` | itens em ordem, por posição | sim |
| `Vault` | `{"a": 1}` | pares chave → valor | sim |
| `Set` | `{1, 2, 3}` | itens sem repetição | sim |
| `Tuple` | `(1, "a")` | uma forma fixa, um tipo por posição | não |

Este capítulo apresenta as quatro, as operações de cada uma, e três
ferramentas que trabalham com qualquer coleção: a desestruturação, o
espalhamento e as compreensões.

## Cluster: a lista

Um **cluster** é uma sequência ordenada de valores, escrita entre
colchetes. É a coleção mais usada: sempre que há "vários de alguma coisa"
numa ordem, há um cluster.

```dataforge
notas := [7.5, 9.0, 6.0, 8.5]
nomes := ["Ana", "Bruno", "Carla"]
vazia := []
misturada := [1, "dois", 3.0, yes, void]
out notas
out len(notas), len(vazia)
out typeof(notas)
```

Um cluster pode misturar tipos, mas raramente deve: uma lista de notas
contém notas. O capítulo {{cap:15-tipos}} mostra como anotar o tipo do conteúdo,
`Cluster<Float>`, para que a linguagem garanta isso.

### Posições e fatias

As posições funcionam como nos textos: começam do zero, e as negativas
contam do fim. As fatias também:

```dataforge
letras := ["a", "b", "c", "d", "e"]
out letras[0], letras[2], letras[-1]
out letras[1:4]
out letras[:2], letras[3:]
out letras[::-1]
```

Ler uma posição que não existe é um erro, com uma mensagem que diz quais
posições são válidas:

```dataforge encerra=1
letras := ["a", "b", "c"]
out letras[3]
```

Ao contrário dos textos, os clusters **mudam**. Uma posição pode ser
reescrita:

```dataforge
cores := ["vermelho", "verde", "azul"]
cores[1] := "amarelo"
out cores
```

### Acrescentar e remover

```dataforge
fila := ["Ana", "Bruno"]
fila.append("Carla")       # acrescenta no fim
fila.insert(0, "Diego")    # insere numa posição
out fila
ultimo := fila.pop()       # tira e devolve o último
out ultimo, fila
fila.remove("Ana")         # remove pelo valor
out fila
```

`append` é a operação mais comum. `pop` sem argumento tira o último
item, o que transforma o cluster numa **pilha** (o último a entrar é o
primeiro a sair). `remove` procura pelo **valor**, e é silencioso quando
não encontra: quem remove quer o estado final, e se o item já não está
lá, o estado final está garantido.

### Procurar e contar

```dataforge
compras := ["pão", "leite", "café", "leite"]
out "café" in compras
out compras.index_of("café")
out compras.count("leite")
out compras.contains("arroz")
```

### Ordenar

Há duas formas de ordenar, e a diferença entre elas é importante.
`sorted` (função ou método) devolve uma lista **nova**, ordenada, e deixa
a original como estava. `sort` ordena **no lugar**, modificando a lista:

```dataforge
numeros := [5, 3, 8, 1]
ordenados := sorted(numeros)
out ordenados, numeros
numeros.sort()
out numeros
out sorted(numeros, reverse := yes)
```

O `reverse := yes` é um **argumento nomeado**: em vez de passar valores
só pela posição, diz-se o nome do parâmetro. O capítulo {{cap:09-acoes}} os apresenta.

Para ordenar por um critério, passa-se uma **chave**: uma ação que, para
cada item, devolve o valor pelo qual ordenar.

```dataforge
palavras := ["banana", "kiwi", "maçã", "abacaxi"]
out sorted(palavras, lambda p: len(p))
produtos := [["café", 18.9], ["pão", 0.75], ["queijo", 42.0]]
out sorted(produtos, lambda p: p[1])
```

### Resumir

Os clusters de números sabem resumir a si mesmos:

```dataforge
vendas := [320, 410, 280, 515, 390]
out vendas.sum(), vendas.mean()
out vendas.min(), vendas.max()
out sum(vendas), max(vendas)
```

E há dezenas de operações úteis, todas como métodos:

```dataforge
dados := [4, 8, 15, 16, 23, 42]
out dados.first(), dados.last()
out dados.take(3), dados.drop(3)
out dados.chunk(4)
out [1, 2, 2, 3, 3, 3].unique()
out ["a", "b", "a", "c", "a"].frequencies()
out [[1, 2], [3], [4, 5]].flatten()
```

| Método | Faz |
|---|---|
| `append(x)`, `insert(i, x)`, `extend(lista)` | acrescentam |
| `pop()`, `pop(i)`, `remove(x)`, `clear()` | removem |
| `index_of(x)`, `count(x)`, `contains(x)` | procuram |
| `sort()`, `reverse()` | reordenam no lugar |
| `sorted()`, `reversed()` | devolvem uma cópia reordenada |
| `sum()`, `mean()`, `min()`, `max()` | resumem |
| `first()`, `last()`, `take(n)`, `drop(n)` | pegam partes |
| `unique()`, `frequencies()`, `chunk(n)`, `flatten()` | transformam |
| `map(f)`, `filter(f)`, `reduce(f)`, `group_by(f)` | aplicam ações (capítulo {{cap:16-funcional}}) |
| `copy()` | uma cópia rasa |

### Referências: a armadilha mais importante

Uma variável não **contém** um cluster: ela **aponta** para ele. Quando
se escreve `b := a`, as duas variáveis passam a apontar para o mesmo
cluster, e uma mudança feita por uma é vista pela outra:

```dataforge
original := [1, 2, 3]
outro_nome := original
outro_nome.append(4)
out original
```

Isso vale para toda coleção mutável (cluster, vault e set), e também na
passagem para ações: uma ação que recebe um cluster e o modifica está
modificando o cluster de quem chamou. Quando se quer uma cópia
independente, pede-se uma:

```dataforge
original := [1, 2, 3]
copia := original.copy()
copia.append(4)
out original, copia
```

`copy` faz uma cópia **rasa**: o cluster novo é independente, mas se os
itens forem eles mesmos coleções, os itens são compartilhados. Para
copiar em profundidade, existe `deep_copy`:

```dataforge
grade := [[1, 2], [3, 4]]
rasa := grade.copy()
funda := deep_copy(grade)
grade[0].append(99)
out rasa
out funda
```

Textos e números não têm esse problema, porque são imutáveis: não há
como mudar o valor que outra variável enxerga.

## Vault: o dicionário

Um **vault** guarda pares **chave → valor**. Em vez de achar um valor pela
posição, acha-se pelo nome. É a coleção certa para representar uma coisa
com atributos (um cliente com nome, e-mail e cidade), para contar
ocorrências, e para indexar dados por um identificador.

```dataforge
cliente := {"nome": "Ana", "email": "ana@exemplo.com", "cidade": "Recife"}
out cliente["nome"]
out cliente["cidade"]
cliente["cidade"] := "Olinda"
cliente["telefone"] := "81 99999-0000"
out cliente
out len(cliente)
```

Escrever numa chave que não existe a cria; escrever numa que existe a
substitui. Ler uma chave que não existe é um erro, a não ser que haja um
padrão:

```dataforge
config := {"tema": "escuro"}
out config["idioma"] ?? "pt-BR"
out config.get("idioma", "pt-BR")
out config.has("tema"), "idioma" in config
```

As chaves de um vault precisam ser **imutáveis**: textos, números,
booleanos, tuplas ou records. Um cluster não pode ser chave, porque se
ele mudasse depois de guardado, o vault não o encontraria mais.

### Percorrer um vault

`keys`, `values` e `items` dão as chaves, os valores e os pares, e o
`cycle` com dois nomes percorre os pares diretamente:

```dataforge
precos := {"café": 18.9, "pão": 0.75, "queijo": 42.0}
out precos.keys()
out precos.values()
cycle produto, preco in precos:
    out $"{produto:<8} R$ {preco:6.2f}"
```

Os vaults **lembram a ordem de inserção**: as chaves saem na ordem em que
foram criadas. Isso é garantido, e é o que torna a saída de um programa
previsível.

### Remover

```dataforge
estoque := {"café": 12, "chá": 0, "açúcar": 5}
estoque.remove("chá")
out estoque
quantidade := estoque.pop("café")
out quantidade, estoque
out omit(estoque, "açúcar"), estoque
```

`remove` apaga no lugar e é silencioso se a chave não existir. `pop`
apaga e **devolve** o valor, e por isso exige que a chave exista: devolver
`void` calado esconderia a diferença entre "a chave valia void" e "a chave
não estava lá". `omit` devolve uma **cópia** sem a chave e não mexe no
original.

### Contar com um vault

Um dos usos mais comuns: contar quantas vezes cada coisa aparece.

```dataforge
texto := "o rato roeu a roupa do rei de roma o rato"
contagem := {}
cycle palavra in texto.words():
    contagem[palavra] := (contagem[palavra] ?? 0) + 1
out contagem
```

O `?? 0` é o que permite a primeira ocorrência de cada palavra: a chave
ainda não existe, e o padrão zero entra no lugar. (O método
`frequencies` faz exatamente isso, numa chamada.)

### Juntar vaults

```dataforge
padrao := {"tema": "claro", "idioma": "pt-BR", "fonte": 14}
usuario := {"tema": "escuro", "fonte": 16}
efetivo := {...padrao, ...usuario}
out efetivo
out padrao.merge(usuario)
```

O espalhamento `...` copia os pares de um vault para dentro de outro, e
o último vence quando a chave se repete. É o padrão de "configuração com
valores padrão sobrescritos pelo usuário".

### Vaults aninhados

Vaults e clusters se aninham livremente, e é assim que dados estruturados
(como os que chegam em JSON) são representados:

```dataforge
pedido := {
    "numero": 1042,
    "cliente": {"nome": "Ana", "cidade": "Recife"},
    "itens": [
        {"produto": "café", "qtd": 2, "preco": 18.9},
        {"produto": "pão", "qtd": 10, "preco": 0.75},
    ],
}
out pedido["cliente"]["nome"]
total := 0
cycle item in pedido["itens"]:
    total += item["qtd"] * item["preco"]
out "total do pedido:", total
```

Repare na vírgula depois do último item: ela é permitida, e facilita
acrescentar itens sem mexer na linha anterior. Dentro de colchetes e
chaves, as quebras de linha e a indentação são livres.

## Set: o conjunto

Um **set** é uma coleção sem repetição e sem ordem de posição. Ele
responde muito rápido à pergunta "isto está aqui?", e faz as operações de
conjuntos da matemática:

```dataforge
tags := {"python", "web", "dados"}
tags.add("web")
tags.add("api")
out tags, len(tags)
out "dados" in tags
```

O segundo `add("web")` não fez nada, porque `web` já estava lá. Um set
se escreve com chaves, como um vault, mas sem os dois-pontos. O set
**vazio** é `set()`, porque `{}` é o vault vazio.

```dataforge
time_a := {"Ana", "Bruno", "Carla"}
time_b := {"Carla", "Diego"}
out time_a.union(time_b)
out time_a.intersection(time_b)
out time_a.difference(time_b)
out set([3, 1, 3, 2, 1])
```

A última linha mostra o uso mais comum: tirar as repetições de uma lista.
O set é impresso ordenado, para que a saída não dependa de detalhes
internos.

## Tuple: a forma fixa

Uma **tupla** é uma sequência de tamanho fixo e imutável, escrita entre
parênteses. Ela representa um **registro curto** cujas posições têm
significado: uma coordenada `(x, y)`, um par `(quociente, resto)`, uma
cor `(r, g, b)`.

```dataforge
ponto := (3, 4)
cor := (255, 128, 0)
out ponto, ponto[0], len(cor)
x, y := ponto
out x + y
```

Uma tupla de um item precisa da vírgula, `(5,)`, porque `(5)` é só o
número 5 entre parênteses. A tupla vazia é `()`.

Por ser imutável, uma tupla pode ser chave de vault, o que um cluster
não pode:

```dataforge
distancias := {}
distancias[("Recife", "Olinda")] := 7
distancias[("Recife", "Caruaru")] := 135
out distancias[("Recife", "Caruaru")]
```

A diferença entre as três sequências do DataForge:

| | Muda? | Uso |
|---|---|---|
| `Cluster` `[1, 2]` | sim | vários itens do mesmo tipo, quantidade livre |
| `Frozen` `freeze([1, 2])` | não | um cluster congelado |
| `Tuple` `(1, "a")` | não | uma forma fixa, cada posição com seu tipo |

## Desestruturação

**Desestruturar** é desmontar uma coleção em vários nomes de uma vez. A
forma mais simples já apareceu: `x, y := ponto`. Ela funciona com
qualquer sequência, e um nome com `...` recolhe o que sobrar:

```dataforge
primeiro, segundo, ...resto := [10, 20, 30, 40, 50]
out primeiro, segundo, resto
cabeca, ...meio, cauda := [1, 2, 3, 4, 5]
out cabeca, meio, cauda
```

Com chaves, desestrutura-se um vault (ou um record, ou um objeto) pelo
**nome** dos campos:

```dataforge
cliente := {"nome": "Ana", "cidade": "Recife", "idade": 31}
{nome, cidade} := cliente
out nome, "mora em", cidade
```

A quantidade precisa bater: desmontar uma lista de três itens em dois
nomes, sem `...`, é um erro, porque um dos itens seria perdido em
silêncio.

## Espalhamento

O `...` também funciona do outro lado: dentro de um literal, ele
**espalha** os itens de uma coleção. Já o vimos com vaults; com clusters
ele concatena e insere:

```dataforge
inicio := [1, 2]
fim := [8, 9]
out [...inicio, 5, ...fim]
out [0, ...inicio, ...inicio]
```

Numa chamada, ele espalha uma lista como argumentos separados:

```dataforge
action volume(largura, altura, profundidade):
    yield largura * altura * profundidade

medidas := [2, 3, 4]
out volume(...medidas)
```

## Compreensões

Construir uma lista a partir de outra, transformando e filtrando, é tão
comum que tem uma sintaxe própria, a **compreensão**. Ela é escrita entre
colchetes: primeiro a expressão de cada item, depois de onde os itens
vêm, e opcionalmente uma condição:

```dataforge
numeros := [1, 2, 3, 4, 5, 6, 7, 8]
out [n * n cycle n in numeros]
out [n cycle n in numeros given n % 2 is 0]
out [n * 10 cycle n in numeros given n bigger 5]
```

Lê-se `[n * n cycle n in numeros]` como "o quadrado de n, para cada n em
números". É a mesma lista que o laço com `append` produziria, em uma
linha e sem a lista vazia inicial. Com dois `cycle`, a compreensão
combina todas as possibilidades, e o da direita gira mais rápido:

```dataforge
cores := ["azul", "preto"]
tamanhos := ["P", "M"]
out [$"{c}-{t}" cycle c in cores cycle t in tamanhos]
```

Uma compreensão com chaves e dois-pontos constrói um **vault**:

```dataforge
palavras := ["sol", "chuva", "neblina"]
out {p: len(p) cycle p in palavras}
precos := {"café": 18.9, "pão": 0.75}
out {produto: preco * 1.1 cycle produto, preco in precos}
```

A variável de uma compreensão não vaza: depois dela, `n` e `p` não
existem. Use compreensões para transformações curtas; quando o corpo
precisa de várias instruções, um laço comum é mais claro.

Agora você pode conferir o exercício 4 do capítulo {{cap:01-linguagens}}: a soma dos quadrados
dos pares é `sum([n * n cycle n in numeros given n % 2 is 0])`.

## Funções embutidas para coleções

Muitas operações também existem como funções globais, que aceitam
qualquer coleção:

```dataforge
out len([1, 2, 3]), len("abc"), len({"a": 1})
out sum([1, 2, 3]), min([4, 2, 8]), max("banana")
out sorted({"b": 1, "a": 2})
out cluster(range(3)), "abc".chars()
out zip(["a", "b"], [1, 2])
out vault([["x", 1], ["y", 2]])
out reversed([1, 2, 3])
```

`cluster` e `vault` convertem: `cluster` de um intervalo ou de um
conjunto é a lista com os mesmos itens, e `vault` de uma lista de pares
é o dicionário correspondente. Um texto não é tratado como coleção por
`cluster`: `cluster("abc")` é a lista com um item só, o texto inteiro.
Para a lista de caracteres, use `"abc".chars()`.

## Na prática: contar, agrupar e cruzar

Três operações sobre coleções aparecem em quase toda análise: **contar**
quantas vezes cada valor ocorre, **agrupar** registros por uma chave, e
**cruzar** dois conjuntos para achar o que têm em comum.

```dataforge
pedidos := [
    {"cliente": "ana", "produto": "café"},
    {"cliente": "bia", "produto": "chá"},
    {"cliente": "ana", "produto": "bolo"},
    {"cliente": "caio", "produto": "café"},
    {"cliente": "bia", "produto": "café"},
    {"cliente": "ana", "produto": "café"},
]

// contar
out frequencies([p["produto"] cycle p in pedidos])

// agrupar: cliente -> lista de produtos
por_cliente := {}
cycle p in pedidos:
    lista := por_cliente[p["cliente"]] ?? []
    lista.append(p["produto"])
    por_cliente[p["cliente"]] := lista
out por_cliente

// cruzar: quem comprou café E bolo
cafe := set([p["cliente"] cycle p in pedidos given p["produto"] is "café"])
bolo := set([p["cliente"] cycle p in pedidos given p["produto"] is "bolo"])
out [c cycle c in cafe given c in bolo]
```

O **Vault** é a estrutura natural para contar e agrupar, porque a chave é
o próprio valor que se conta; o **Set** é a natural para cruzar, porque
perguntar `in` num conjunto não depende do tamanho dele. Para listas
grandes, essa diferença é a diferença entre um programa que termina em um
segundo e um que não termina.

## Resumo

- `Cluster` `[…]` é a lista ordenada e mutável; posições começam em 0.
- `Vault` `{"k": v}` associa chaves a valores e lembra a ordem de inserção.
- `Set` `{1, 2}` não tem repetição; `set()` é o vazio.
- `Tuple` `(1, "a")` é uma forma fixa e imutável.
- Variáveis apontam para coleções: `b := a` não copia; use `copy` ou
  `deep_copy`.
- `a, ...resto := xs` desestrutura; `[...a, ...b]` espalha.
- `[expr cycle x in fonte given cond]` constrói listas; `{k: v cycle …}`
  constrói vaults.

## Para revisar

1. Por que o `Set` é a estrutura certa para perguntar `in` muitas vezes?
2. Quando usar um `Cluster` de vaults e quando usar um `Vault` de listas?
3. O que a compreensão `[x cycle x in xs given x bigger 0]` faz?

## Exercícios

1. Dada uma lista de temperaturas, imprima a média, a máxima, a mínima e
   quantas ficaram acima da média.
2. Conte as vogais de uma frase usando um vault.
3. Dados dois clusters de nomes, imprima os nomes que aparecem nos dois,
   sem repetição, em ordem alfabética.
4. Represente um carrinho de compras como um cluster de vaults (produto,
   preço, quantidade) e calcule o total com uma compreensão.
5. Inverta um vault: as chaves viram valores e os valores viram chaves.
   O que acontece quando dois valores se repetem?
6. Explique por que este código imprime `[[1, 9], [1, 9]]`:
   `linha := [1, 0]` seguido de `grade := [linha, linha]` e
   `grade[0][1] := 9`. Como corrigir?
