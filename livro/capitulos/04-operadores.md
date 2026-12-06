# Operadores e expressões

Uma **expressão** é qualquer trecho de código que produz um valor: `42`,
`preco * quantidade`, `idade bigger_eq 18`, `nome ?? "anônimo"`. Os
**operadores** são os símbolos e palavras que combinam valores em
expressões. Este capítulo apresenta todos eles, a ordem em que são
avaliados, e as poucas regras em que o DataForge se comporta de modo
diferente do que muita gente espera.

## Aritmética

Os operadores aritméticos funcionam como na matemática da escola, com
dois acréscimos: a divisão inteira e o resto.

| Operador | Operação | Exemplo | Resultado |
|---|---|---|---|
| `+` | soma | `7 + 2` | `9` |
| `-` | subtração | `7 - 2` | `5` |
| `*` | multiplicação | `7 * 2` | `14` |
| `/` | divisão | `7 / 2` | `3.5` |
| `~/` | divisão inteira | `7 ~/ 2` | `3` |
| `%` | resto da divisão | `7 % 2` | `1` |
| `**` | potência | `7 ** 2` | `49` |

```dataforge
a := 17
b := 5
out a + b, a - b, a * b
out a / b
out a ~/ b, a % b
out a ** 2, 2 ** 0.5
```

Três detalhes merecem atenção.

**A divisão `/` sempre devolve `Float`**, mesmo quando a conta é exata:
`8 / 2` vale `4.0`, e não `4`. Isso evita que o tipo do resultado dependa
dos valores, o que tornaria o programa imprevisível.

**A divisão inteira `~/` descarta a parte fracionária**, e com dois
inteiros devolve um inteiro. Junto com o resto `%`, ela responde
perguntas como "quantas caixas de 12 cabem em 100 ovos, e quantos
sobram":

```dataforge
ovos := 100
por_caixa := 12
out ovos ~/ por_caixa, "caixas cheias"
out ovos % por_caixa, "ovos sobrando"
```

**O resto é útil muito além da divisão.** `n % 2 is 0` testa se um número
é par; `n % 10` é o último dígito; `i % len(lista)` dá voltas numa lista.

### Por que `~/` e não `//`

Em Python, a divisão inteira é `//`. Em DataForge, `//` também abre um
comentário, e a linguagem precisa adivinhar qual dos dois você quis dizer.
Ela adivinha bem na maioria dos casos (as nove regras estão no apêndice
C), mas uma adivinhação é uma adivinhação. O operador `~/` existe para
não haver dúvida: ele só divide. Use sempre `~/` para divisão inteira.

```dataforge
x := 20
out x ~/ 3          # sempre divisão
out x  // isto é um comentário, porque há dois espaços antes
```

### Divisão e resto com números negativos

Aqui o DataForge segue a matemática, e não o costume de C e JavaScript. A
divisão inteira arredonda **para baixo** (para menos infinito), e não
para o zero; e o resto tem o sinal do **divisor**:

```dataforge
out -7 ~/ 2      # -3,5 arredondado para baixo
out -7 % 2       # o resto acompanha o sinal do divisor
out 7 % -2
out int(-7 / 2)  # para truncar em direção ao zero
```

A regra que amarra as duas é sempre verdadeira: `a` é igual a
`(a ~/ b) * b + (a % b)`. A vantagem prática é que `x % n`, com `n`
positivo, nunca é negativo, o que torna seguro calcular posições
circulares com índices negativos.

### Potência e precedência

A potência associa **à direita**: `2 ** 3 ** 2` é `2 ** (3 ** 2)`, ou
seja, `2 ** 9`. E ela liga mais forte que o sinal de menos: `-2 ** 2` é
`-(2 ** 2)`. As duas regras são as da notação matemática.

```dataforge
out 2 ** 3 ** 2
out -2 ** 2
out (-2) ** 2
```

### Atribuição composta

Para atualizar uma variável com uma operação sobre ela mesma, há as formas
compostas `+=`, `-=`, `*=`, `/=` e `%=`:

```dataforge
total := 100
total += 50
total -= 30
total *= 2
total /= 4
out total
```

## Comparações

Uma comparação produz `yes` ou `no`. O DataForge oferece duas grafias
para cada comparação: uma em palavras, que lê como frase, e a simbólica,
familiar de outras linguagens. As duas são equivalentes, e este livro usa
mais a de palavras.

| Palavra | Símbolo | Significa |
|---|---|---|
| `is` | `==` | igual |
| `isnt` ou `is not` | `!=` | diferente |
| `bigger` | `>` | maior |
| `smaller` | `<` | menor |
| `bigger_eq` | `>=` | maior ou igual |
| `smaller_eq` | `<=` | menor ou igual |

```dataforge
idade := 17
out idade is 18, idade isnt 18
out idade bigger 15, idade smaller 15
out idade bigger_eq 17, idade smaller_eq 16
out idade >= 18, idade != 18
```

A igualdade compara **valores**, e não identidade. Duas listas com os
mesmos itens são iguais, mesmo sendo listas diferentes; e números de tipos
diferentes com o mesmo valor também:

```dataforge
out [1, 2, 3] is [1, 2, 3]
out 2 is 2.0
out "abc" is "ABC"
```

Textos se comparam caractere a caractere, pela ordem dos códigos dos
caracteres, o que coloca maiúsculas antes de minúsculas e não sabe nada
de acentos. Para ordenar nomes de pessoas de forma correta em português,
use as funções do módulo de texto, apresentadas no capítulo {{cap:05-texto}}.

### Comparações encadeadas

Como na matemática, comparações podem ser encadeadas. `0 smaller_eq nota
smaller_eq 10` significa "nota está entre 0 e 10", e o termo do meio é
avaliado uma única vez:

```dataforge
nota := 7.5
out 0 <= nota <= 10
out 1 smaller 5 smaller 3
```

A segunda linha mostra o cuidado necessário: ela significa `1 smaller 5`
**e** `5 smaller 3`, e a segunda parte é falsa.

## Lógica

Os operadores lógicos combinam valores de verdade:

| Operador | Resultado |
|---|---|
| `a and b` | verdadeiro se os dois forem verdadeiros |
| `a or b` | verdadeiro se pelo menos um for verdadeiro |
| `not a` | o contrário de `a` |

```dataforge
tem_ingresso := yes
maior_de_idade := no
out tem_ingresso and maior_de_idade
out tem_ingresso or maior_de_idade
out not maior_de_idade
out tem_ingresso and not maior_de_idade
```

### Curto-circuito

`and` e `or` param assim que a resposta está decidida. Em `a and b`, se
`a` é falso, o resultado é falso qualquer que seja `b`, e `b` nem é
avaliado. Em `a or b`, se `a` é verdadeiro, `b` não é avaliado. Isso se
chama **avaliação em curto-circuito**, e é mais que uma economia: permite
escrever uma condição cuja segunda parte só é segura quando a primeira
vale.

```dataforge
action caro():
    out "  (caro foi chamado)"
    yield yes

out no and caro()
out yes or caro()
out yes and caro()
```

Só a última linha chamou a ação. Um uso típico protege uma divisão:

```dataforge
total := 50
quantidade := 0
out quantidade isnt 0 and total / quantidade bigger 10
```

Se a ordem fosse a inversa, a divisão por zero aconteceria antes de a
condição ser consultada.

## Pertinência: `in` e `not in`

`x in colecao` pergunta se `x` está na coleção. Funciona com listas (o
item está lá?), vaults (a chave existe?) e textos (o trecho aparece?):

```dataforge
out 3 in [1, 2, 3]
out "cor" in {"cor": "azul", "tamanho": "M"}
out "ana" in "banana"
out "x" not in "banana"
```

`not in` e `is not` são operadores de dois tokens, lidos juntos. Isso
importa: `5 is not 3` significa "5 é diferente de 3" (verdadeiro), e não
`5 is (not 3)`, que compararia 5 com `no`.

## Coalescência e acesso seguro

Dois operadores tratam a ausência de valor, `void`, sem precisar de uma
decisão explícita.

`a ?? b` vale `a`, a menos que `a` seja `void`; nesse caso vale `b`. Ele
dá um valor padrão para o que pode não existir:

```dataforge
config := {"tema": "escuro"}
tema := config["tema"] ?? "claro"
idioma := config["idioma"] ?? "pt-BR"
out tema, idioma
```

Repare que ler uma chave que não existe num vault é um erro, mas do lado
esquerdo de um `??` não: o `??` é exatamente a forma recomendada de dizer
"leia esta chave, e se ela não existir use este padrão".

Só `void` aciona o substituto. Zero, texto vazio e `no` são valores
legítimos, e passam:

```dataforge
out 0 ?? 99
out "" ?? "vazio?"
out no ?? yes
out void ?? "agora sim"
```

`objeto?.membro` lê um membro se o objeto existir, e devolve `void` se o
objeto for `void`, em vez de dar erro. É o operador para percorrer dados
que podem estar incompletos:

```dataforge
cliente := {"nome": "Ana", "endereco": void}
out cliente["endereco"]?.cidade
out cliente["endereco"]?.cidade ?? "sem endereço"
```

### A precedência do `??`

O `??` tem a precedência **mais baixa** de todos os operadores
(exceto o ternário e o pipeline). Isso significa que, numa condição, ele
engole tudo o que vem à direita:

```dataforge
valor := 10
out valor ?? 0 bigger 5      # lido como: valor ?? (0 bigger 5)
out (valor ?? 0) bigger 5    # o que provavelmente se queria
```

A primeira linha imprimiu 10, e não um booleano: como `valor` não é
`void`, o `??` devolveu o próprio valor, e a comparação, que estava do
lado direito, nem foi feita. Numa condição de `given`, 10 conta como
verdadeiro, e o programa seguiria pelo caminho errado sem nenhum erro.
O analisador estático avisa quando encontra esse padrão
(`coalescencia-engole-comparacao`). A regra é simples: com `??` dentro de
uma condição, use parênteses.

## Operadores com texto e listas

`+` concatena textos e listas, e `*` repete:

```dataforge
out "data" + "forge"
out "=" * 20
out [1, 2] + [3, 4]
out [0] * 5
```

Quando um dos lados de `+` é texto, o outro é convertido para texto. É o
que faz `"Total: " + 42` funcionar:

```dataforge
out "Itens: " + 3
out "Ativo: " + yes
out "Lista: " + [1, 2]
```

Há uma exceção deliberada: `void` não vira texto. Uma mensagem como
`"Olá, " + nome`, com `nome` valendo `void`, imprimiria "Olá, void" numa
nota fiscal ou num e-mail, sem que ninguém percebesse. O DataForge recusa:

```dataforge encerra=1
nome := void
out "Olá, " + nome
```

As duas saídas deixam a intenção explícita: `"Olá, " + (nome ?? "")`
escolhe um padrão, e a interpolação `$"Olá, {nome}"`, que o próximo
capítulo apresenta, mostra o que houver ali, inclusive `void`.

## Arredondamento

A função `round` arredonda um `Float`, opcionalmente com um número de
casas:

```dataforge
out round(3.14159, 2)
out round(2.5), round(3.5)
out floor(2.7), ceil(2.1)
```

A segunda linha surpreende: `round(2.5)` é `2.0`. O DataForge usa o
**arredondamento bancário**, que leva o empate (o ".5" exato) para o
número **par** mais próximo. Ele evita o viés de sempre arredondar para
cima, que numa soma de muitos valores acumula um erro sistemático. Para
o arredondamento "comercial", em que 2,5 vira 3, use `Decimal`:

```dataforge
adopt Arcane.Decimal as Dec
out Dec.arredondar(2.5d, 0)
out Dec.arredondar(2.675d, 2)
```

O `adopt` traz um módulo da biblioteca padrão para o programa, com um
apelido; o capítulo {{cap:18-modulos}} trata dos módulos.

## Precedência: a ordem das operações

Quando uma expressão tem vários operadores, a **precedência** decide quem
é calculado primeiro, como na matemática: multiplicação antes de soma. A
tabela completa, da precedência mais alta para a mais baixa:

| Nível | Operadores |
|---|---|
| 1 | chamada `f()`, índice `x[i]`, membro `x.y` |
| 2 | `**` (à direita) |
| 3 | `-x`, `+x` (unários) |
| 4 | `*` `/` `%` `~/` |
| 5 | `+` `-` |
| 6 | comparações, `in`, `not in` |
| 7 | `not` |
| 8 | `and` |
| 9 | `or` |
| 10 | `??` |
| 11 | ternário `a given c otherwise b` |
| 12 | pipeline `>>` |

```dataforge
out 2 + 3 * 4
out (2 + 3) * 4
out not 3 bigger 5 and 2 bigger 1
```

Na terceira linha, `not` se aplica a `3 bigger 5` (porque a comparação
tem precedência mais alta), e o resultado é combinado com `2 bigger 1`.
Na dúvida, **use parênteses**: eles custam dois caracteres e economizam a
pessoa que vai ler o código de precisar consultar esta tabela.

## Na prática: indicadores de um negócio

Os operadores deste capítulo bastam para calcular os indicadores que um
gestor olha toda semana. Os dados são de uma loja em dois meses:

```dataforge
receita_atual := 48250.00
receita_anterior := 42100.00
custo := 31400.00
pedidos := 612
clientes := 405
devolucoes := 18

margem := (receita_atual - custo) / receita_atual
crescimento := (receita_atual - receita_anterior) / receita_anterior
ticket := receita_atual / pedidos
recompra := pedidos / clientes
taxa_devolucao := devolucoes / pedidos

out $"margem bruta:      {margem:.1%}"
out $"crescimento:       {crescimento:+.1%}"
out $"ticket médio:      R$ {ticket:.2f}"
out $"pedidos/cliente:   {recompra:.2f}"
out $"devoluções:        {taxa_devolucao:.2%}"

// a meta de pedidos, em caixas de 24 unidades
caixas_cheias := pedidos ~/ 24
sobra := pedidos % 24
out $"{caixas_cheias} caixas cheias e {sobra} pedidos avulsos"
ruim := taxa_devolucao bigger 0.05 or margem smaller 0.25
out "alerta" given ruim otherwise "tudo dentro do esperado"
```

Três detalhes que aparecem em todo cálculo de indicador: a divisão com `/`
sempre dá `Float`, mesmo entre inteiros, o que é o que se quer para uma
taxa; o formato `:.1%` multiplica por cem e põe o sinal de porcentagem,
sem mudar o valor; e `:+` mostra o sinal também quando o número é
positivo, o que torna "cresceu" e "caiu" visíveis num relance.

## Resumo

- `/` sempre devolve `Float`; `~/` é a divisão inteira, e é preferível
  a `//`.
- Com negativos, `~/` arredonda para baixo e `%` tem o sinal do divisor.
- Comparações têm forma de palavra (`is`, `bigger`) e de símbolo
  (`==`, `>`), e podem ser encadeadas.
- `and` e `or` fazem curto-circuito.
- `??` dá um padrão para `void`; `?.` lê um membro sem falhar se o objeto
  for `void`.
- `round` arredonda o empate para o par; para dinheiro, `Decimal`.

## Para revisar

1. Por que `/` devolve `Float` mesmo entre inteiros?
2. Qual a diferença entre `~/` e `//` no DataForge?
3. O que o formato `:+.1%` faz com o número 0.153?

## Exercícios

1. Dado um total de segundos (por exemplo, 7384), calcule horas, minutos e
   segundos usando `~/` e `%`.
2. Escreva uma expressão que diga se um ano é bissexto: divisível por 4,
   exceto os divisíveis por 100, a não ser que também sejam por 400.
   Teste com 1900, 2000 e 2024.
3. Explique por que `-7 % 3` vale 2. Confira a regra
   `a is (a ~/ b) * b + (a % b)` para `a := -7` e `b := 3`.
4. Use curto-circuito para escrever uma condição que só acessa
   `lista[0]` quando a lista não está vazia.
5. Qual é o valor de `void ?? 0 + 5`? E de `(void ?? 0) + 5`? Explique
   pela tabela de precedência.
