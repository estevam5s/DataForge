# Valores, tipos e variáveis

Um programa manipula **valores**: números, textos, respostas de sim ou
não, listas. Para manipular um valor, quase sempre é preciso dar um nome a
ele, e um nome ligado a um valor é uma **variável**. Este capítulo
apresenta os valores básicos do DataForge, o tipo de cada um, como dar e
mudar nomes, e como converter um tipo em outro.

## Valores e tipos

Todo valor tem um **tipo**, e o tipo decide o que se pode fazer com ele.
Somar dois números faz sentido; somar dois "sim" não. A função embutida
`typeof` diz o tipo de qualquer valor:

```dataforge
out typeof(42)
out typeof(3.14)
out typeof(19.99d)
out typeof("Ana")
out typeof(yes)
out typeof(void)
```

Esses são os seis tipos **escalares** do DataForge, os que guardam um
único valor:

| Tipo | O que guarda | Exemplos |
|---|---|---|
| `Integer` | números inteiros, de qualquer tamanho | `42`, `-7`, `1_000_000` |
| `Float` | números com casas decimais, aproximados | `3.14`, `0.5`, `1.5e3` |
| `Decimal` | números decimais exatos | `19.99d`, `0.1d` |
| `String` | texto | `"Ana"`, `'olá'` |
| `Boolean` | verdadeiro ou falso | `yes`, `no` |
| `Void` | a ausência de valor | `void` |

Os capítulos seguintes acrescentam os tipos **compostos**, que guardam
vários valores (`Cluster`, `Vault`, `Set`, `Tuple`), e os tipos que você
mesmo cria (`record`, `enum`, `blueprint`).

### Inteiros

Um `Integer` é um número sem parte fracionária. Ao contrário de C ou
Java, onde um inteiro tem tamanho fixo e "transborda" quando passa do
limite, no DataForge um inteiro cresce o quanto precisar:

```dataforge
out 2 ** 64
out 2 ** 200
```

Para facilitar a leitura de números grandes, o sublinhado pode separar
dígitos: `1_000_000` é um milhão. Inteiros também podem ser escritos em
hexadecimal, octal e binário, o que é útil ao lidar com cores, permissões
de arquivo e bits:

```dataforge
out 1_000_000
out 0xFF        # hexadecimal: 255
out 0o755       # octal: 493
out 0b1010      # binário: 10
```

### Números com vírgula: Float e Decimal

Um `Float` é um número em **ponto flutuante**, a representação que o
processador usa para frações. Ele é rápido e cobre uma faixa enorme de
valores, mas é **aproximado**, porque guarda o número em base dois, e a
maioria das frações decimais não tem representação exata em base dois.
O exemplo clássico:

```dataforge
out 0.1 + 0.2
out 0.1 + 0.2 is 0.3
```

Isso não é um defeito do DataForge: acontece em Python, JavaScript, Java,
C, em toda linguagem que usa o padrão IEEE 754. Para física, estatística
e gráficos, a aproximação é irrelevante. Para **dinheiro**, ela é
inaceitável: um centavo que some numa soma de mil parcelas é um centavo
que alguém vai procurar.

Para isso existe o `Decimal`. O sufixo `d` faz o número nascer decimal,
construído a partir do texto que você escreveu, sem passar por
aproximação nenhuma:

```dataforge
out 0.1d + 0.2d
out 0.1d + 0.2d is 0.3d
out 19.90d * 3
```

O DataForge recusa misturar `Decimal` com `Float` numa conta, de
propósito. Se a mistura fosse permitida, a aproximação do `Float`
contaminaria o resultado em silêncio, e a garantia de exatidão seria
perdida sem ninguém perceber:

```dataforge encerra=1
preco := 19.90d
desconto := 0.1
out preco * desconto
```

A correção é escrever o desconto também como decimal (`0.1d`). O
capítulo {{cap:04-operadores}} volta a esse assunto, e o módulo `Arcane.Decimal` oferece
arredondamento comercial e outras operações.

> **Regra prática.** Use `Integer` para contagens, `Float` para medidas
> e cálculos científicos, e `Decimal` para dinheiro e qualquer valor que
> uma pessoa vá conferir com uma calculadora.

### Texto

Um `String` é uma sequência de caracteres entre aspas, duplas ou
simples. As duas formas são equivalentes; a escolha serve para não
precisar escapar as aspas do outro tipo:

```dataforge
out "Ela disse: 'bom dia'"
out 'O livro se chama "DataForge"'
out "Caracteres especiais: tabulação\taqui e\numa quebra de linha"
```

O capítulo {{cap:05-texto}} é inteiro sobre texto: interpolação, formatação, métodos e
textos de várias linhas.

### Booleanos

Um `Boolean` tem só dois valores: `yes` (verdadeiro) e `no` (falso). Eles
são o resultado de toda comparação e o que uma decisão consulta:

```dataforge
maior_de_idade := 20 bigger_eq 18
out maior_de_idade
out typeof(maior_de_idade)
out 3 is 4
```

### void: a ausência de valor

`void` é o valor que significa "não há valor aqui". Uma ação que não
devolve nada devolve `void`; um campo opcional que não foi preenchido vale
`void`. Ele corresponde ao `None` do Python e ao `null` de Java e
JavaScript.

Quase toda operação com `void` é um erro, e isso é bom: a ausência de um
valor deve ser tratada, e não confundida com zero ou texto vazio. O
operador `??` oferece um valor substituto quando o da esquerda é `void`:

```dataforge
apelido := void
out apelido ?? "sem apelido"
out typeof(apelido)
```

## Variáveis

Uma **variável** é um nome ligado a um valor. Em DataForge, o operador
`:=` cria o nome e o liga ao valor:

```dataforge
nome := "Ana"
idade := 31
altura := 1.68
out nome, idade, altura
```

Lê-se `nome := "Ana"` como "nome passa a valer Ana". O operador é `:=`, e
não `=`, por uma razão de clareza: em matemática, `=` afirma uma
igualdade, e `x = x + 1` é uma contradição. Em programação, a linha
significa "x passa a valer o que valia mais um", e o `:=` diz isso sem
ambiguidade. A comparação de igualdade, por sua vez, se escreve `is` (ou
`==`).

Usar `:=` de novo com um nome que já existe **atualiza** o valor:

```dataforge
saldo := 100
out saldo
saldo := saldo - 30
out saldo
saldo := saldo + 15
out saldo
```

A linha `saldo := saldo - 30` é lida da direita para a esquerda: primeiro
calcula-se `saldo - 30` com o valor atual (100), e o resultado (70) passa
a ser o novo valor de `saldo`. Para as operações mais comuns há formas
curtas:

```dataforge
pontos := 10
pontos += 5      # o mesmo que pontos := pontos + 5
pontos -= 2
pontos *= 3
out pontos
```

### Regras para nomes

Um nome começa com uma letra ou sublinhado, seguido de letras, dígitos ou
sublinhados. Maiúsculas e minúsculas são diferentes: `total`, `Total` e
`TOTAL` são três nomes. Letras acentuadas são aceitas, mas a convenção do
DataForge, seguida neste livro, é escrever nomes sem acento, em
minúsculas, com sublinhado separando as palavras: `preco_unitario`,
`data_de_entrega`.

Os nomes reservados pela linguagem não podem ser usados como variável. A
lista completa está no apêndice A; as que mais pegam quem escreve em
português são `no`, `in`, `is`, `to`, `from`, `as`, `step`, `point` e
`default`:

```dataforge encerra=1
// erro: "no" é palavra reservada
no := 3
```

### Os tipos de uma variável podem mudar

Como o DataForge é dinamicamente tipado, uma variável sem anotação pode
receber valores de tipos diferentes ao longo do programa:

```dataforge
coisa := 42
out typeof(coisa)
coisa := "agora sou texto"
out typeof(coisa)
```

Isso é permitido, mas raramente é uma boa ideia: quem lê o código espera
que um nome signifique sempre o mesmo tipo de coisa. Quando você quer que
a linguagem garanta isso, use uma anotação.

## Anotações de tipo

Uma **anotação** declara o tipo que uma variável deve ter, escrevendo-o
depois do nome, com dois-pontos:

```dataforge
idade: Integer := 31
nome: String := "Ana"
preco: Decimal := 12.50d
ativo: Boolean := yes
out idade, nome, preco, ativo
```

A anotação não é um comentário: o DataForge confere o tipo na declaração
e em **toda atribuição seguinte**. Um valor do tipo errado é recusado,
com uma mensagem que diz o que se esperava e o que chegou:

```dataforge encerra=1
idade: Integer := 31
idade := "trinta e um"
```

Duas regras de conveniência: um `Integer` é aceito onde se espera um
`Float` (todo inteiro é um número real), e o tipo `Number` aceita
qualquer um dos dois. O tipo `Any` desliga a conferência.

```dataforge
media: Float := 8        # um Integer é aceito como Float
out media, typeof(media)
quantia: Number := 2.5
quantia := 3
out quantia
```

Repare que o 8 continua sendo um `Integer`: a anotação confere o valor,
mas não o transforma. Quem quer um `Float` de fato escreve `8.0`, ou
converte com `float(8)`.

As anotações também valem para parâmetros e retornos de ações, onde são
ainda mais úteis, e o capítulo {{cap:15-tipos}} apresenta tipos mais ricos: uniões,
refinamentos, tipos opacos. O mesmo nome aceita sinônimos: `Integer`
pode ser escrito `int`, `String` pode ser `str` ou `text`, `Boolean`
pode ser `bool`. Este livro usa sempre a forma canônica.

## Constantes

Um valor que nunca deve mudar é declarado com `steady`. A convenção é
escrever constantes em maiúsculas:

```dataforge encerra=1
steady TAXA_DE_ENTREGA := 7.90d
steady DIAS_DA_SEMANA := 7
out TAXA_DE_ENTREGA
DIAS_DA_SEMANA := 8
```

Uma constante deixa claro, para quem lê, que aquele valor é uma regra do
programa e não um estado que muda. E deixa claro para a linguagem, que
recusa a reatribuição.

A biblioteca embutida tem algumas constantes prontas, disponíveis sem
importar nada:

```dataforge
out PI
out E
out TAU
out INF
```

## Atribuição múltipla e troca

Vários nomes podem receber valores numa linha só, separados por vírgula.
O lado direito é avaliado inteiro antes de qualquer nome mudar, o que
torna possível trocar dois valores sem uma variável auxiliar:

```dataforge
x, y := 10, 20
out x, y
x, y := y, x
out x, y
```

Em muitas linguagens, trocar dois valores exige três linhas e uma
variável temporária. Aqui é uma linha, e ela é segura porque `y, x` é
calculado por inteiro (vale `20, 10`) antes de `x` e `y` serem
reescritos. O capítulo {{cap:08-colecoes}} estende essa ideia para desmontar listas
inteiras.

## Verdadeiro e falso fora dos booleanos

Uma decisão precisa de uma resposta sim ou não, mas o DataForge aceita
qualquer valor como condição. Seis valores contam como **falsos**: `no`,
`void`, `0` (e `0.0`), o texto vazio `""`, a lista vazia `[]` e o vault
vazio `{}`. Todo o resto conta como verdadeiro. A função `bool` mostra
como um valor seria interpretado:

```dataforge
out bool(0), bool(0.0), bool(""), bool([]), bool({}), bool(void)
out bool(1), bool(-1), bool("no"), bool([0]), bool(" ")
```

Repare nos três últimos: o texto `"no"` é verdadeiro (é um texto com duas
letras, não o booleano `no`), uma lista com um zero dentro é verdadeira
(ela não está vazia), e um texto com um espaço também. Essa regra é a
mesma do Python, e permite escrever `given itens:` para "se há itens".

## Conversões

Converter um valor de um tipo para outro é uma das operações mais comuns
de todo programa, porque o mundo de fora quase sempre entrega **texto**:
o que o usuário digita, o que está num arquivo, o que chega pela rede. As
funções de conversão têm o nome do tipo de destino:

```dataforge
out int("42") + 1
out float("3.5") * 2
out str(100) + " reais"
out int(3.99), int(-3.99)
out bool("qualquer coisa")
```

Note que `int` aplicado a um `Float` **trunca** em direção ao zero: 3.99
vira 3, e -3.99 vira -3. Para arredondar, use `round`.

Uma conversão impossível é um erro, e não um valor inventado. Em algumas
linguagens, converter `"abc"` para número dá zero, e um zero inventado é
o tipo de defeito que só aparece no relatório do fim do mês:

```dataforge encerra=1
idade := int("trinta")
```

A dica sugere duas saídas. A primeira é conferir antes, com `isdigit`:

```dataforge
entrada := "trinta"
idade := int(entrada) given isdigit(entrada) otherwise 0
out idade
```

A segunda é capturar o erro com `monitor`, que o capítulo {{cap:10-erros}} apresenta. A
forma `cast valor as Tipo` faz o mesmo que as funções, e é útil quando o
tipo de destino é escrito como nome:

```dataforge
out cast "12" as Integer
out cast 7 as String
out typeof(cast 7 as String)
```

## Escopo: onde um nome existe

Um nome criado no topo do programa existe dali para baixo, em qualquer
lugar do arquivo. Um nome criado dentro de uma ação existe só dentro
dela. Essa região em que um nome é visível se chama **escopo**, e o
capítulo {{cap:09-acoes}} a estuda em detalhe junto com as ações. Por ora, duas regras
que vão aparecer nos próximos capítulos:

- O bloco de uma decisão (`given`) **não** cria escopo próprio: um nome
  criado dentro dele continua existindo depois.
- O corpo de um laço (`cycle`) **cria** escopo próprio a cada volta.

```dataforge
nota := 8.5
given nota bigger_eq 7:
    situacao := "aprovado"
otherwise:
    situacao := "reprovado"
out situacao     # o nome criado nos ramos existe aqui
```

Essa é a forma natural de decidir um valor por dois caminhos, e o
capítulo {{cap:06-decisoes}} a explora.

## Na prática: descobrir o tipo de cada coluna

Quem trabalha com dados recebe tudo como texto: um CSV, um formulário, a
resposta de uma API. O primeiro trabalho é descobrir que tipo cada valor
realmente é. A ação abaixo tenta as conversões da mais restrita para a
mais geral e devolve o nome do tipo que serviu, usando o que este
capítulo apresentou: valores, `typeof`, conversões e `void`.

```dataforge
action tipo_provavel(texto: String) -> String:
    limpo := texto.strip()
    given limpo is "":
        yield "Void"
    given limpo.lower() in ["sim", "não", "nao", "true", "false"]:
        yield "Boolean"
    monitor:
        int(limpo)
        yield "Integer"
    handle Error:
        skip_int := yes
    monitor:
        float(limpo.replace(",", "."))
        yield "Float"
    handle Error:
        skip_float := yes
    yield "String"

amostras := ["42", " 3,75 ", "sim", "", "Recife", "1e3", "007"]
cycle a in amostras:
    out $"{a:>8} -> {tipo_provavel(a)}"
```

Dois casos merecem atenção. `"007"` vira `Integer`, e o zero à esquerda
se perde: se a coluna for um código (CEP, matrícula), ela precisa
continuar texto, e só quem conhece o dado sabe disso. E `"1e3"` vira
`Float`, porque é a notação científica de mil. Inferir tipos é sempre um
palpite; o Quadro do capítulo {{cap:24-quadro}} faz o mesmo palpite por
coluna inteira, e permite corrigi-lo.

## Resumo

- Os tipos escalares são `Integer`, `Float`, `Decimal`, `String`,
  `Boolean` e `Void`; `typeof` diz o tipo de qualquer valor.
- Inteiros não têm limite; `Float` é aproximado; `Decimal` (sufixo `d`) é
  exato e não se mistura com `Float`.
- `:=` cria ou atualiza um nome; `steady` cria uma constante.
- Uma anotação (`idade: Integer := 31`) é conferida em toda atribuição.
- `no`, `void`, `0`, `""`, `[]` e `{}` são falsos numa condição.
- Converter é chamar o tipo de destino (`int`, `float`, `str`, `bool`);
  uma conversão impossível é um erro.

## Para revisar

1. Por que um CEP deve continuar texto, mesmo sendo feito só de dígitos?
2. Qual a diferença entre `void` e o texto vazio?
3. O que uma anotação de tipo muda na execução de um programa?

## Exercícios

1. Declare variáveis para o nome, o preço unitário (em `Decimal`) e a
   quantidade de um produto, e imprima o total.
2. Calcule `0.1 + 0.1 + 0.1` com `Float` e com `Decimal`. Compare com
   `0.3` nos dois casos.
3. Declare `temperatura: Float := 21.5` e tente atribuir um texto. Leia a
   mensagem. Agora atribua o inteiro `22`. Por que este é aceito?
4. Troque os valores de três variáveis em rodízio (`a` recebe o de `b`,
   `b` o de `c`, `c` o de `a`) numa linha só.
5. Para cada valor, diga se ele é verdadeiro ou falso numa condição, e
   confira com `bool`: `"0"`, `0`, `[[]]`, `"false"`, `0.0001`.
