# O sistema de tipos

O DataForge é uma linguagem dinâmica: os valores carregam o tipo, e um
programa roda sem nenhuma anotação. Mas à medida que um programa cresce,
dizer o que cada coisa **é** passa a valer muito: as anotações documentam
o código, a linguagem as confere em execução, e o analisador estático
usa-as para provar erros antes de rodar. Este capítulo apresenta o
sistema de tipos inteiro: os tipos embutidos, os tipos de coleção, os
nomes de tipo, as uniões, os refinamentos, os tipos literais, os tipos
opacos e os genéricos.

## Tipagem gradual

O DataForge segue o modelo de **tipagem gradual**: anotar é opcional, e
cada anotação acrescentada aumenta a conferência. O mesmo programa pode
ter partes anotadas e partes livres. Três lugares aceitam anotação:

```dataforge
limite: Integer := 100                          # variável

# parâmetros e retorno
action desconto(preco: Float, taxa: Float) -> Float:
    yield preco * taxa

record Item:                                    # campos
    nome: String
    preco: Float

out desconto(Item("café", 20.0).preco, 0.1)
```

A anotação vale a partir da declaração, em **toda** atribuição seguinte,
inclusive as que vêm de dentro de ações e as compostas (`+=`). E ela é
conferida em execução, não apenas lida: uma anotação nunca mente.

## Os tipos embutidos

| Tipo | Aceita | Sinônimos |
|---|---|---|
| `Integer` | inteiros | `int`, `integer` |
| `Float` | reais (aceita `Integer`) | `float` |
| `Number` | `Integer` ou `Float` | `number` |
| `Decimal` | decimais exatos | |
| `String` | textos | `str`, `text`, `string` |
| `Boolean` | `yes`, `no` | `bool` |
| `Void` | `void` | `none` |
| `Cluster` | listas | `list`, `array` |
| `Vault` | dicionários | `dict`, `map` |
| `Set` | conjuntos | |
| `Tuple` | tuplas | |
| `Action` | ações e lambdas | `function` |
| `Any` | qualquer coisa | `any` |

O nome de um record, enum, blueprint, trait ou contrato também é um
tipo, e a conferência percorre a herança: um `Cachorro` é aceito onde se
espera `Animal`.

## O conteúdo das coleções

`Cluster`, `Vault` e `Set` aceitam o tipo do conteúdo entre sinais de
menor e maior. `Vault` leva dois: o da chave e o do valor.

```dataforge
notas: Cluster<Float> := [7.5, 8.0, 9.5]
estoque: Vault<String, Integer> := {"café": 12, "chá": 4}
tags: Set<String> := {"novo", "promoção"}

notas.append(10.0)
estoque["açúcar"] := 7
out notas, estoque

monitor:
    notas.append("dez")
handle TypeError as e:
    out "recusado:", e.mensagem
```

A conferência acontece na declaração, nos parâmetros e retornos, e em
**cada inserção** (`append`, `insert`, escrita por índice). Uma lista
anotada como `Cluster<Float>` nunca contém um texto.

Uma tupla anota cada posição: `Tuple<Integer, String>` é um par de
inteiro e texto, e o número de tipos é o tamanho.

```dataforge
action dividir(a: Integer, b: Integer) -> Tuple<Integer, Integer>:
    yield (a ~/ b, a % b)

quociente, resto := dividir(17, 5)
out quociente, resto
```

## Nomes de tipo: `type`

`type` dá um nome a um tipo. O nome documenta a **intenção**: um `Id` e
uma `Quantidade` podem ser ambos inteiros, mas significam coisas
diferentes.

```dataforge
type Id := Integer
type Preco := Decimal
type Catalogo := Vault<Id, Preco>

action preco_de(catalogo: Catalogo, id: Id) -> Preco:
    yield catalogo[id] ?? 0.00d

c: Catalogo := {1: 18.90d, 2: 4.50d}
out preco_de(c, 2)
```

Um nome simples assim é um **apelido** (*alias*): `Id` aceita qualquer
inteiro, e um inteiro qualquer é aceito como `Id`. O tipo continua sendo
o de baixo:

```dataforge
type Id := Integer
x: Id := 42
out typeof(x)
```

## Uniões

Uma **união** aceita um valor de qualquer dos tipos listados, separados
por `|`. Ela descreve com precisão valores que podem ter formas
diferentes, como o identificador que às vezes é número e às vezes é
texto, ou um valor opcional:

```dataforge
type Chave := Integer | String

action buscar(chave: Chave):
    yield $"buscando {chave} ({typeof(chave)})"

out buscar(42)
out buscar("ABC-1")

apelido: String | Void := void
out apelido ?? "sem apelido"
apelido := "Aninha"
out apelido
```

A união também pode ser escrita direto na anotação, sem nome, como no
`String | Void` acima. `X | Void` é a forma de dizer "um X, ou nada".

## Tipos literais

Um tipo pode ser um **valor exato**. Uma união de valores literais
descreve um conjunto fechado de opções, como um enum leve:

```dataforge
type Estado := "ativo" | "inativo" | "suspenso"

action mudar(atual: Estado, novo: Estado) -> String:
    yield $"{atual} -> {novo}"

out mudar("ativo", "suspenso")
monitor:
    mudar("ativo", "pausado")
handle TypeError as e:
    out "recusado:", e.mensagem
```

Quando usar um tipo literal e quando usar um enum? O tipo literal é
ótimo para valores que **já** são textos no mundo de fora (o status que
vem de uma API, o campo de um JSON): o valor não precisa ser convertido.
O enum é melhor quando os valores ganham comportamento (métodos) ou
quando se quer percorrer todos os membros.

## Refinamentos

Um **refinamento** é um tipo com uma **regra**. Ele se escreve com
`where`, e dentro da regra `valor` é o valor que está sendo conferido:

```dataforge
type Positivo := Integer where valor bigger 0
type Nota := Float where 0 smaller_eq valor smaller_eq 10
type Email := String where "@" in valor and "." in valor

action media(notas: Cluster<Nota>) -> Nota:
    yield sum(notas) / len(notas)

out media([7.5, 9.0, 8.0])
idade: Positivo := 31
monitor:
    idade := -3
handle TypeError as e:
    out "recusado:", e.mensagem
monitor:
    contato: Email := "ana-sem-arroba.com"
handle TypeError as e:
    out "recusado:", e.mensagem
```

A regra vale em **toda fronteira**: na declaração, nos parâmetros, nos
retornos e nos campos. Isso transforma validação, que costuma ficar
espalhada pelo código em dezenas de `given`, numa declaração única: um
parâmetro do tipo `Nota` simplesmente não recebe um 11. A base é
conferida antes da regra, então a mensagem fala de tipo, e não de um
erro estranho dentro da regra.

## Interseções

Uma **interseção** exige que o valor satisfaça **todas** as partes, com
`&`. Ela aparece sobretudo com traits e contratos: um parâmetro que
precisa ser, ao mesmo tempo, serializável e comparável.

```dataforge
trait Nomeado:
    action nome()

trait Numerado:
    action numero()

blueprint Assento with Nomeado, Numerado:
    action nome(): yield "janela"
    action numero(): yield 12

action etiqueta(x: Nomeado & Numerado):
    yield $"{x.nome()} {x.numero()}"

out etiqueta(Assento())
```

## Tipos opacos

Os apelidos aceitam qualquer valor do tipo de baixo, e às vezes isso é um
problema. Um CPF e uma senha são ambos textos; uma ação que recebe um CPF
não deveria aceitar uma senha por engano, e uma função que recebe um
texto qualquer não deveria aceitar um CPF sem que alguém decida isso.

Um **tipo opaco** cria um tipo realmente novo. Ele só nasce pela
construção explícita, que passa pela validação, e um texto comum não é
aceito no lugar dele:

```dataforge
opaque type Cpf := String where len(valor) is 11 and isdigit(valor)

action cadastrar(documento: Cpf):
    yield "cadastrado: " + documento.valor

doc := Cpf("12345678909")
out typeof(doc)
out cadastrar(doc)

monitor:
    cadastrar("12345678909")
handle TypeError as e:
    out "recusado:", e.mensagem
monitor:
    Cpf("123")
handle TypeError as e:
    out "inválido:", e.mensagem
```

Um valor opaco que existe é, por construção, válido: a única forma de
obtê-lo passou pela regra. Quem recebe um `Cpf` não precisa conferir de
novo. `.valor` desembrulha o texto de dentro quando é preciso.

## Genéricos

Uma ação que devolve o primeiro item de uma lista funciona para listas
de qualquer coisa. Anotar o parâmetro como `Cluster<Any>` e o retorno
como `Any` perderia a informação mais útil: o tipo do retorno é **o tipo
dos itens**. Um **parâmetro de tipo** expressa essa relação:

```dataforge
action primeiro<T>(itens: Cluster<T>) -> T:
    yield itens[0]

action par<A, B>(a: A, b: B) -> Tuple<A, B>:
    yield (a, b)

out primeiro([10, 20, 30])
out primeiro(["x", "y"])
out par("idade", 31)
```

Lê-se `primeiro<T>` como "para qualquer tipo T". Sem limite, `T` aceita
qualquer coisa e documenta a relação. Com um **limite**, `T extends X`, o
parâmetro só aceita tipos que sejam X, e dentro da ação `T` pode ser
usado como um X:

```dataforge
action maior<T extends Number>(a: T, b: T) -> T:
    yield a given a bigger b otherwise b

out maior(3, 9)
out maior(2.5, 1.5)
monitor:
    maior("a", "b")
handle TypeError as e:
    out "recusado:", e.mensagem
```

Records, enums, traits, contratos e blueprints também aceitam
parâmetros de tipo. Um blueprint genérico anotado com o tipo concreto
passa a conferir os seus campos:

```dataforge
blueprint Caixa<T>(conteudo: T):
    action trocar(novo: T):
        self.conteudo := novo

c: Caixa<Integer> := Caixa(5)
c.trocar(9)
out c.conteudo
monitor:
    c.trocar("nove")
handle TypeError as e:
    out "recusado:", e.mensagem
```

## Consultar tipos em execução

O módulo `Arcane.Tipos` responde perguntas sobre tipos sem levantar
erros, o que é útil para validar dados que chegam de fora:

```dataforge
adopt Arcane.Tipos as T

type Positivo := Integer where valor bigger 0

out T.satisfaz(5, "Positivo")
out T.satisfaz(-5, "Positivo")
out T.satisfaz("x", "Integer | String")
```

## O analisador e os tipos

Tudo o que foi dito até aqui é conferido em **execução**. O analisador
estático (`dataforge check`) aproveita as mesmas anotações para acusar,
antes de rodar, os erros que um **literal** prova:

```dataforge arquivo=tipos_check.df
type Nota := Float where 0 smaller_eq valor smaller_eq 10
type Estado := "ativo" | "inativo"

action registrar(n: Nota, e: Estado):
    yield $"{n} {e}"

out registrar(11.0, "ativo")
out registrar(8.0, "pausado")
total: Integer := "cem"
```

```console executa encerra=1
$ dataforge check tipos_check.df
```

Quando o valor vem de uma chamada, de um arquivo ou da rede, o
analisador não tem como saber se a regra vale, e se cala; a conferência
em execução continua garantindo. O analisador só acusa o que consegue
provar, e por isso, quando ele fala, vale a pena ouvir.

## Quanto anotar

Anotar tudo é cansativo e torna o código pesado; não anotar nada
desperdiça a ajuda da linguagem. Um equilíbrio que funciona bem:

- **Anote as fronteiras**: parâmetros e retornos de ações públicas,
  campos de records e blueprints. É ali que as partes de um programa se
  encontram, e é ali que os erros de integração aparecem.
- **Não anote variáveis locais óbvias**: `total := 0` já diz o que é.
- **Use refinamentos e opacos para os dados de domínio** (CPF, e-mail,
  quantidade positiva, nota de 0 a 10): eles trocam dezenas de
  validações espalhadas por uma declaração.
- **Use genéricos** quando uma ação trabalha com coleções de qualquer
  coisa.

## Na prática: tipos que protegem um cálculo

Os tipos refinados deste capítulo transformam regras de negócio em
conferências automáticas. Num cálculo de desconto, três coisas não podem
acontecer: um percentual fora de 0 a 100, uma quantidade negativa e um
preço zero. Declarados como tipos, eles são conferidos em toda fronteira,
sem um `given` em cada ação:

```dataforge
type Percentual := Float where valor bigger_eq 0 and valor smaller_eq 100
type Quantidade := Integer where valor bigger 0
type Preco := Float where valor bigger 0.0

action com_desconto(preco: Preco, qtd: Quantidade,
                     desconto: Percentual) -> Float:
    yield round(preco * qtd * (1 - desconto / 100), 2)

out com_desconto(50.0, 3, 10.0)
out com_desconto(19.9, 1, 0.0)

monitor:
    com_desconto(50.0, 3, 150.0)
handle Error as e:
    out "recusado:", e.mensagem
monitor:
    com_desconto(50.0, 0, 10.0)
handle Error as e:
    out "recusado:", e.mensagem
```

A regra mora no tipo, e o tipo tem um nome que diz o que ele é. Quem lê
a assinatura `com_desconto(preco: Preco, qtd: Quantidade, desconto:
Percentual)` entende as restrições sem ler o corpo, e quem chama com um
valor inválido recebe o erro **na linha da chamada**, e não três ações
depois, quando o número estranho finalmente vira um problema.

## Resumo

- Anotações são opcionais e conferidas em execução, em toda atribuição.
- `Cluster<T>`, `Vault<K, V>`, `Set<T>` e `Tuple<A, B>` descrevem o
  conteúdo, conferido inclusive na inserção.
- `type` nomeia; `|` une; `&` intersecta; literais formam conjuntos
  fechados; `where` refina com uma regra.
- `opaque type` cria um tipo nominal que só nasce pela validação.
- `<T>` e `<T extends X>` declaram genéricos.
- O analisador estático acusa o que um literal prova.

## Para revisar

1. O que um tipo refinado acrescenta a um `Float`?
2. Por que é melhor o erro aparecer na linha da chamada?
3. Quando vale a pena criar um tipo com nome em vez de usar o tipo embutido?

## Exercícios

1. Declare `type Porcentagem := Float where 0 smaller_eq valor
   smaller_eq 100` e escreva `aplicar(preco, p: Porcentagem)`.
2. Crie um tipo opaco `Cep` (oito dígitos) e uma ação que só aceite
   `Cep`.
3. Escreva `ultimo<T>(itens: Cluster<T>) -> T` e `inverter<A, B>(par:
   Tuple<A, B>) -> Tuple<B, A>`.
4. Declare `type Metodo := "GET" | "POST" | "PUT" | "DELETE"` e use-o
   num parâmetro. Confira o que o `check` diz de um literal inválido.
5. Reescreva um record do capítulo {{cap:11-records-e-enums}} com refinamentos nos campos (por
   exemplo, preço positivo e nome não vazio).
