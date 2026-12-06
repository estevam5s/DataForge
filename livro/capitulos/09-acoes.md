# Ações

À medida que um programa cresce, os mesmos trechos aparecem em vários
lugares, e um único bloco faz coisas demais para caber na cabeça. A
saída é dar **nome** a um trabalho: escrevê-lo uma vez, e chamá-lo pelo
nome sempre que for preciso. Em DataForge, um trabalho com nome é uma
**ação** (o que outras linguagens chamam de função, procedimento ou
método). Este capítulo mostra como declarar ações, passar valores para
elas, receber resultados, e as ideias que tornam as ações tão poderosas:
escopo, closures, ações que recebem ações, decoradores e recursão.

## Declarar e chamar

Uma ação é declarada com `action`, um nome, a lista de **parâmetros**
entre parênteses, e um bloco. `yield` devolve um resultado:

```dataforge
action area_retangulo(largura, altura):
    yield largura * altura

out area_retangulo(3, 4)
out area_retangulo(10, 2.5)
```

Os parâmetros `largura` e `altura` são nomes que, a cada chamada, valem
os **argumentos** passados. Na primeira chamada, `largura` vale 3 e
`altura` vale 4; na segunda, 10 e 2,5. A declaração não executa nada: ela
só registra a ação. O corpo roda quando a ação é chamada.

Três benefícios aparecem já num exemplo tão pequeno. O cálculo tem um
**nome** que diz o que ele faz. Ele está escrito **uma vez**, então uma
correção vale para todos os lugares. E ele pode ser **testado** sozinho.

### `yield` devolve e encerra

`yield` faz duas coisas: entrega o valor a quem chamou e **encerra** a
ação. Nada depois de um `yield` executado roda. Isso permite várias
saídas, uma para cada caso:

```dataforge
action sinal(n):
    given n bigger 0: yield "positivo"
    given n smaller 0: yield "negativo"
    yield "zero"

out sinal(5), sinal(-2), sinal(0)
```

Uma ação sem `yield`, ou que termina sem alcançar um, devolve `void`. Ela
existe pelo que **faz** (imprimir, gravar, modificar algo), e não pelo que
devolve:

```dataforge
action anunciar(mensagem):
    out "*** " + mensagem + " ***"

resultado := anunciar("promoção")
out resultado
```

> **`yield` não é o `yield` do Python.** Em Python, `yield` produz um
> item de um gerador e continua. Em DataForge, `yield` é o `return`: ele
> devolve e acaba. Para produzir uma sequência item a item, a palavra é
> `emit`, dentro de um `stream action` (capítulo {{cap:17-generators}}).

## Parâmetros

### Valores padrão

Um parâmetro pode ter um valor **padrão**, usado quando o argumento não é
passado. Os parâmetros com padrão vêm depois dos sem padrão:

```dataforge
action saudar(nome, saudacao := "Olá", final := "!"):
    yield $"{saudacao}, {nome}{final}"

out saudar("Ana")
out saudar("Bruno", "Bom dia")
out saudar("Carla", "Oi", ".")
```

Um parâmetro sem padrão depois de um com padrão é recusado na leitura do
arquivo, porque o padrão nunca poderia ser usado.

### Argumentos nomeados

Na chamada, um argumento pode ser passado pelo **nome** do parâmetro, com
`:=`. Isso permite pular parâmetros com padrão, e deixa a chamada
legível quando há muitos argumentos ou argumentos booleanos:

```dataforge
action saudar(nome, saudacao := "Olá", final := "!"):
    yield $"{saudacao}, {nome}{final}"

out saudar("Diego", final := "...")
out saudar(saudacao := "Boa noite", nome := "Elisa")
```

Compare `exportar(dados, yes, no)` com
`exportar(dados, comprimir := yes, sobrescrever := no)`: a segunda diz o
que os booleanos significam.

### A aridade é conferida

A **aridade** de uma ação é o número de parâmetros que ela aceita.
Chamar com argumentos a menos, a mais, ou com um nome que não existe é
um erro, apontado com a assinatura da ação:

```dataforge encerra=1
action volume(largura, altura, profundidade):
    yield largura * altura * profundidade

out volume(2, 3)
```

O analisador estático aponta esse erro antes de rodar, inclusive quando
a ação está em outro arquivo.

### Muitos valores: passe uma coleção

Uma ação recebe uma quantidade fixa de parâmetros. Para trabalhar com uma
quantidade variável de valores, passa-se uma coleção, e para chamar com
os itens de uma lista como argumentos separados, usa-se o espalhamento:

```dataforge
action media(valores):
    yield sum(valores) / len(valores)

out media([7, 8, 9, 10])

action ponto(x, y, z):
    yield $"({x}, {y}, {z})"

coordenadas := [1, 2, 3]
out ponto(...coordenadas)
```

### Tipos nos parâmetros e no retorno

Os parâmetros e o retorno podem ser anotados, como as variáveis. A
linguagem confere cada argumento na chamada e o valor devolvido na saída:

```dataforge encerra=1
action imc(peso: Float, altura: Float) -> Float:
    yield peso / (altura * altura)

out round(imc(70, 1.75), 1)
out imc("setenta", 1.75)
```

O 70 inteiro foi aceito como `Float`, pela regra de conveniência do
capítulo {{cap:03-valores-e-variaveis}}. O texto, não. Anotar os parâmetros de uma ação é a forma mais
barata de documentação que existe: ela diz o que a ação espera, e a
linguagem garante que é verdade.

## Escopo

Os parâmetros e os nomes criados dentro de uma ação são **locais**: só
existem durante a execução dela, e cada chamada tem os seus.

```dataforge encerra=1
action calcular():
    temporario := 42
    yield temporario * 2

out calcular()
out temporario
```

Uma ação **lê** os nomes do arquivo em que foi escrita. E aqui está a
regra do DataForge que mais exige atenção: dentro de uma ação, `:=` num
nome que já existe fora **atualiza o de fora**.

```dataforge
cliques := 0

action clicar():
    cliques := cliques + 1

clicar()
clicar()
out cliques
```

Isso torna fácil escrever um contador. E torna fácil um erro: uma ação
que usa um nome "local" que por acaso já existe no topo do arquivo
sobrescreve a variável de fora sem perceber.

```dataforge
total := 1000

action somar_itens(itens):
    total := 0
    cycle i in itens:
        total += i
    yield total

out somar_itens([1, 2, 3])
out total
```

O `total` do topo, que valia 1000, foi zerado e reescrito. Para dizer
"quero um nome novo, só meu, mesmo que exista outro igual lá fora",
use `shadow`:

```dataforge
total := 1000

action somar_itens(itens):
    shadow total := 0
    cycle i in itens:
        total += i
    yield total

out somar_itens([1, 2, 3])
out total
```

O analisador estático avisa sobre o caso perigoso
(`atribuicao-escreve-global`): uma ação que atribui a um nome do topo do
arquivo **sem tê-lo lido antes**. Quem lê antes (`cliques := cliques +
1`) está claramente atualizando de propósito, e não recebe o aviso. A
recomendação geral é simples: prefira ações que recebem tudo pelos
parâmetros e devolvem tudo pelo `yield`. Elas são mais fáceis de
entender, testar e reutilizar.

Essa regra vale dentro de um arquivo. Um módulo importado (capítulo {{cap:18-modulos}})
não enxerga as variáveis de quem o importou, e não pode sobrescrevê-las.

## Ações são valores

Uma ação é um valor como outro qualquer: pode ser guardada numa
variável, passada como argumento, devolvida por outra ação, guardada
numa lista. Uma ação tem um nome e uma aridade, que se podem consultar:

```dataforge
action dobro(x):
    yield x * 2

f := dobro
out f(21)
out f.name, f.aridade
out typeof(f)
operacoes := [dobro, abs, len]
out operacoes[1](-7)
```

### Lambdas

Uma **lambda** é uma ação curta sem nome, escrita como expressão. Ela é
útil quando uma ação de uma linha só existe para ser passada a outra:

```dataforge
quadrado := lambda x: x * x
soma := lambda a, b: a + b
constante := lambda: 42
out quadrado(5), soma(2, 3), constante()
out sorted(["banana", "kiwi", "uva"], lambda p: len(p))
```

O corpo de uma lambda é **uma expressão**, e não um bloco. Também pode
ser escrita com `=>`: `lambda a, b => a + b`. Para anotar tipos numa
lambda, os parâmetros vão entre parênteses: `lambda (n: Integer): n + 1`.

### Ações de ordem superior

Uma ação que recebe ou devolve outra ação se chama **de ordem
superior**. É uma das ideias mais produtivas da programação: separa o
"como percorrer" do "o que fazer com cada item".

```dataforge
action aplicar_a_todos(lista, operacao):
    resultado := []
    cycle item in lista:
        resultado.append(operacao(item))
    yield resultado

out aplicar_a_todos([1, 2, 3], lambda x: x * 10)
out aplicar_a_todos(["a", "b"], lambda s: s.upper())
```

`aplicar_a_todos` não sabe o que vai ser feito com os itens; quem chama
decide. Essa ação já existe pronta, com o nome de `map`, ao lado de
`filter` (manter os que passam num teste) e `reduce` (combinar todos num
valor). Elas são a base do estilo funcional do capítulo {{cap:16-funcional}}:

```dataforge
numeros := [1, 2, 3, 4, 5, 6]
out numeros.map(lambda n: n * n)
out numeros.filter(lambda n: n % 2 is 0)
out numeros.reduce(lambda a, b: a + b)
```

## Closures: ações que lembram

Uma ação criada dentro de outra **lembra** os nomes do lugar em que
nasceu, mesmo depois de a ação de fora ter terminado. Essa ação mais a
memória do seu ambiente se chama **closure**.

```dataforge
action multiplicador(fator):
    yield lambda x: x * fator

dobro := multiplicador(2)
triplo := multiplicador(3)
out dobro(10), triplo(10)
```

Quando `multiplicador(2)` termina, o parâmetro `fator` deveria
desaparecer. Mas a lambda devolvida o usa, e por isso ele sobrevive,
preso a ela. `dobro` e `triplo` são duas closures, cada uma com o seu
`fator`.

Closures podem guardar **estado** que muda entre chamadas:

```dataforge
action criar_contador():
    n := 0
    action proximo():
        n := n + 1
        yield n
    yield proximo

a := criar_contador()
b := criar_contador()
out a(), a(), a()
out b()
```

Cada contador tem o seu `n`, invisível de fora: ninguém pode zerá-lo por
engano. É uma forma simples de encapsular estado, e o capítulo {{cap:13-blueprints}}
mostra a forma estruturada de fazer o mesmo, com objetos.

## Decoradores

Um **decorador** é uma ação que recebe uma ação e devolve outra, que a
"embrulha" com um comportamento extra: registrar as chamadas, medir o
tempo, guardar resultados, conferir permissões. A palavra `mark` aplica
um decorador a uma ação na declaração:

```dataforge
action registrado(acao):
    action envolta(x):
        out "-> chamando", acao.name, "com", x
        resultado := acao(x)
        out "<- devolveu", resultado
        yield resultado
    yield envolta

mark @registrado
action dobro(x):
    yield x * 2

out dobro(21)
```

`mark @registrado` sobre `action dobro` é o mesmo que escrever, depois da
declaração, `dobro := registrado(dobro)`. Quem chama `dobro` continua
chamando `dobro`, sem saber do embrulho.

Um decorador pode receber argumentos. Nesse caso ele é uma ação que
devolve o decorador:

```dataforge
action repetir(vezes):
    action decorador(acao):
        action envolta(x):
            resultados := []
            cycle i from 1 to vezes:
                resultados.append(acao(x))
            yield resultados
        yield envolta
    yield decorador

mark @repetir(3)
action eco(texto):
    yield texto.upper()

out eco("oi")
```

Um decorador que devolve `void` não substitui a ação: ele só a anota.
Isso permite usar `mark` para **registrar** uma ação (como uma rota web,
um teste ou um comando) sem embrulhá-la. Os frameworks do capítulo {{cap:26-kiln}}
usam esse recurso.

## Recursão

Uma ação pode chamar a si mesma. Isso se chama **recursão**, e é a forma
natural de resolver problemas que contêm versões menores de si mesmos. O
fatorial de n é n vezes o fatorial de n − 1; o fatorial de 1 é 1:

```dataforge
action fatorial(n):
    given n smaller_eq 1:
        yield 1
    yield n * fatorial(n - 1)

out fatorial(5)
out fatorial(25)
```

Toda recursão precisa de duas partes: um **caso base**, que responde sem
chamar a si mesmo (`n smaller_eq 1`), e um **passo**, que reduz o
problema em direção ao caso base (`n - 1`). Sem o caso base, ou com um
passo que não se aproxima dele, a recursão nunca termina.

Cada chamada ocupa um **quadro** na pilha de execução, e o DataForge
limita a pilha a mil quadros, com uma mensagem clara:

```dataforge encerra=1
action infinita(n):
    yield infinita(n + 1)

out infinita(0)
```

### Recursão em cauda: sem limite

Quando a chamada recursiva é **a última coisa** que a ação faz, a resposta
dela é diretamente a resposta da ação, e o quadro atual não precisa mais
existir. Isso se chama **chamada de cauda**, e o DataForge a reconhece e
reaproveita o quadro, eliminando o limite:

```dataforge
action somar_ate(n, acumulado := 0):
    given n is 0:
        yield acumulado
    yield somar_ate(n - 1, acumulado + n)

out somar_ate(100000)
```

Cem mil níveis de recursão, sem estourar. O truque é o **acumulador**: em
vez de `yield n + somar_ate(n - 1)` (que ainda precisa somar depois que
a chamada volta, e por isso não é cauda), o resultado parcial viaja como
argumento.

A recursão brilha em estruturas aninhadas, como árvores. Somar todos os
números de uma lista que contém listas, em qualquer profundidade:

```dataforge
action soma_profunda(item):
    given typeof(item) is "Cluster":
        total := 0
        cycle sub in item:
            total += soma_profunda(sub)
        yield total
    yield item

out soma_profunda([1, [2, 3], [4, [5, [6]]]])
```

## Memoização

Uma ação **pura** (que depende só dos argumentos e não tem efeitos
colaterais) sempre dá o mesmo resultado para os mesmos argumentos. Isso
permite guardar os resultados já calculados e devolvê-los na próxima vez,
em vez de recalcular. A técnica se chama **memoização**, e transforma
algoritmos exponenciais em lineares. O exemplo clássico é Fibonacci:

```dataforge
contagem := 0

action fib(n):
    contagem := contagem + 1
    given n smaller 2: yield n
    yield fib(n - 1) + fib(n - 2)

out fib(20), "com", contagem, "chamadas"

memo := {}
action fib_memo(n):
    given n smaller 2: yield n
    given n in memo: yield memo[n]
    memo[n] := fib_memo(n - 1) + fib_memo(n - 2)
    yield memo[n]

out fib_memo(90)
```

A versão ingênua faz mais de vinte mil chamadas para calcular `fib(20)`;
a memoizada calcula `fib(90)` com noventa. A função embutida `memoize`
faz o embrulho para qualquer ação de um argumento.

## Na prática: uma pequena biblioteca de métricas

Ações bem escolhidas transformam um programa repetitivo num vocabulário.
As três abaixo nascem de cálculos que aparecem em todo relatório, e cada
uma mostra um recurso do capítulo: parâmetro com padrão, ação que devolve
ação (uma closure) e memoização.

```dataforge
action variacao(atual: Number, anterior: Number, casas := 1) -> String:
    given anterior is 0:
        yield "n/d"
    pct := (atual - anterior) / anterior * 100
    sinal := "+" given pct bigger_eq 0 otherwise ""
    yield $"{sinal}{round(pct, casas)}%"

action formatador(prefixo: String, casas: Integer):
    yield lambda valor: $"{prefixo} {round(valor, casas)}"

reais := formatador("R$", 2)
litros := formatador("L", 1)

out variacao(120, 100), variacao(90, 100), variacao(5, 0)
out reais(1234.567), litros(12.345)

mark @memoize
action dias_uteis_no_mes(dias: Integer) -> Integer:
    yield dias - (dias ~/ 7) * 2

out dias_uteis_no_mes(30), dias_uteis_no_mes(31)
```

`formatador` devolve uma ação nova a cada chamada, e cada uma **lembra**
o prefixo e as casas com que foi criada: `reais` e `litros` são duas
closures independentes. É o padrão de "configurar uma vez, usar muitas":
em vez de passar `"R$"` e `2` em toda chamada, cria-se a função já
configurada.

## Resumo

- `action nome(params):` declara; `yield` devolve e encerra; sem `yield`,
  a ação devolve `void`.
- Parâmetros aceitam padrão (`p := valor`), argumentos podem ser
  nomeados (`f(p := valor)`), e a aridade é conferida.
- Anotações em parâmetros e retorno são conferidas a cada chamada.
- `:=` dentro de uma ação atualiza um nome de fora que já existe; `shadow`
  cria um local.
- Ações são valores; lambdas são ações de uma expressão; closures lembram
  o ambiente em que nasceram.
- `mark @decorador` embrulha uma ação.
- A recursão precisa de caso base; a chamada de cauda não tem limite de
  profundidade.

## Para revisar

1. O que é uma closure, e o que `formatador` lembra?
2. Quando a memoização ajuda, e quando ela não pode ser usada?
3. Por que um parâmetro com valor padrão deve vir depois dos obrigatórios?

## Exercícios

1. Escreva `maior(a, b, c)` que devolva o maior dos três sem usar `max`.
2. Escreva `contar(lista, condicao)` que receba uma lista e uma ação, e
   devolva quantos itens satisfazem a condição.
3. Escreva uma ação `potencia(base, expoente)` recursiva, e depois uma
   versão com recursão em cauda.
4. Escreva um decorador `@cronometrado` que imprima quanto tempo uma ação
   levou. (A função `time()` devolve o instante atual em segundos.)
5. Escreva `criar_conta(saldo_inicial)` que devolva um vault com duas
   closures, `depositar` e `consultar`, compartilhando o mesmo saldo.
6. Explique por que `yield n + f(n - 1)` não é uma chamada de cauda, e
   `yield f(n - 1, acc + n)` é.
