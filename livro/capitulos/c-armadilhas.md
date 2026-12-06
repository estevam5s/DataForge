# Armadilhas

Toda linguagem tem pontos em que o comportamento surpreende quem vem de
outra, ou quem escreve com pressa. Este apêndice reúne os do DataForge,
cada um com um exemplo executado que mostra o comportamento real e a
forma certa. Vale relê-lo de tempos em tempos: são os erros que custam
mais tempo justamente porque o código parece certo.

## `yield` devolve; `emit` produz

`yield` **encerra** a ação. Para produzir uma sequência item a item, use
`stream action` com `emit` (capítulo {{cap:17-generators}}).

```dataforge
action primeiros():
    yield 1
    yield 2

stream action sequencia():
    emit 1
    emit 2

out primeiros()
out sequencia().to_cluster()
```

## `//` é comentário, e às vezes divisão

`//` abre um comentário, **exceto** quando o contexto indica divisão
inteira. O lexer decide por estas regras, nesta ordem:

| # | Situação | Lê como |
|---|---|---|
| 1 | o token anterior não termina uma expressão (início de linha, `:=`, `,`) | comentário |
| 2 | dentro de `(`, `[` ou `{` que a própria linha fecha | divisão |
| 3 | dois ou mais espaços antes do `//` | comentário |
| 4 | depois vem uma data ou hora (`07/09/2026`, `08:30`) | comentário |
| 5 | depois vem um número e, em seguida, outro número | comentário |
| 6 | depois vem um número seguido de letra, aspas ou vírgula e palavra | comentário |
| 7 | depois da vírgula vem um nome, um espaço e um operador | divisão |
| 8 | depois vem número, `(`, `-` número, ou chamada/índice/membro | divisão |
| 9 | qualquer outra coisa | comentário |

```dataforge
a := 17
out a // 5                # divisão: 3
out a  // cinco espaços antes, então comentário
out [a // 4, a // 3]      # dentro dos colchetes: divisão
```

A recomendação é não depender disso: use **`~/`** para divisão inteira,
que nunca é ambíguo.

## Um comentário que é só um número

Quando o que vem depois do `//` é só um número, as regras acima o leem
como divisão, e não como comentário. Se a intenção era anotar "3
parcelas", o número virou divisor, sem nenhum erro:

```dataforge
total := 90
out total // 3
out total // 3 parcelas
```

Na segunda linha, o número seguido de uma palavra é reconhecido como
comentário (regra 6). Comece o comentário com uma palavra, deixe dois
espaços antes do `//`, ou use `#`.

## Só espaços na indentação

Um caractere de tabulação é erro. Configure o editor para inserir
espaços, quatro por nível.

## Uma linha sem recuo depois dos dois-pontos é erro

O corpo de um bloco ou fica na mesma linha (`given x: out 1`) ou vem nas
linhas de baixo, recuado. Uma linha sem recuo não é aceita como corpo:

```dataforge encerra=1
given 1 bigger 0:
out "sem recuo"
```

## Palavras reservadas que parecem nomes

`no`, `in`, `is`, `to`, `from`, `as`, `step`, `point`, `default`,
`frame`, `stream`, `emit`, `forge`, `record`, `enum` e `when` são
reservadas, e as que mais pegam são as curtas em português:

```dataforge encerra=1
// erro: "no" é palavra reservada, e não pode ser parâmetro
action avaliar(no):
    yield no
```

## `cycle from … to` inclui o fim

`cycle i from 1 to 3` passa por 1, 2 **e** 3. O `range(1, 3)`, que segue
o Python, exclui o fim.

```dataforge
out [i cycle i in range(1, 3)]
cycle i from 1 to 3:
    out i
```

## `:=` numa ação escreve o nome de fora

Se o nome já existe no topo do arquivo, `:=` dentro de uma ação o
**atualiza**, em vez de criar um local. Use `shadow` para um local
(capítulo {{cap:09-acoes}}):

```dataforge
total := 100

action calcular():
    total := 0
    yield total

calcular()
out total
```

## O corpo de um laço tem escopo próprio

Um nome criado no corpo de um `cycle`, `persist` ou `perform` não existe
fora dele, nem na condição do `persist` de um `perform`. Crie o nome
antes do laço:

```dataforge
achado := void
cycle x in [3, 8, 12]:
    given x bigger 5:
        achado := x
        halt
out achado
```

## `??` tem a precedência mais baixa

`x ?? 0 bigger 5` é `x ?? (0 bigger 5)`. Numa condição, use parênteses:

```dataforge
x := 10
out x ?? 0 bigger 5
out (x ?? 0) bigger 5
```

## `void` não vira texto com `+`

`"Olá, " + nome` com `nome` valendo `void` é um erro, de propósito.
Escolha um padrão (`nome ?? ""`) ou interpole (`$"Olá, {nome}"`).

## `/` sempre devolve `Float`

`8 / 2` é `4.0`. Para inteiro, `~/`.

## Divisão inteira e resto arredondam para baixo

`-7 ~/ 2` é `-4`, e `-7 % 2` é `1`, como na matemática e no Python, e
diferente de C e JavaScript.

```dataforge
out -7 ~/ 2, -7 % 2, int(-7 / 2)
```

## `round` arredonda o empate para o par

```dataforge
out round(0.5), round(1.5), round(2.5)
```

Para o arredondamento comercial, use `Arcane.Decimal`.

## `Float` não é exato

`0.1 + 0.2` não é `0.3`. Para dinheiro, `Decimal` (sufixo `d`) ou
centavos inteiros; para comparar `Float`, uma tolerância.

```dataforge
out 0.1 + 0.2 is 0.3
out abs((0.1 + 0.2) - 0.3) smaller 0.000001
out 0.1d + 0.2d is 0.3d
```

## Coleções são passadas por referência

`b := a` não copia uma lista: as duas variáveis apontam para a mesma.

```dataforge
a := [1, 2]
b := a
b.append(3)
out a
c := a.copy()
c.append(4)
out a, c
```

## `sort` muda a lista; `sorted` devolve outra

```dataforge
xs := [3, 1, 2]
ys := sorted(xs)
out xs, ys
xs.sort()
out xs
```

## `remove` e `pop` mudam de sentido conforme a coleção

Num cluster, o argumento é o **valor**; num vault, a **chave**. `remove`
é silencioso quando não acha; `pop` devolve o valor e por isso exige que
ele exista.

## Padrão de sequência não casa com vault

`point [a, b]` só casa com listas; `point {"k": v}` só com vaults,
records e objetos.

## A ordem dos `point` importa

Do mais específico ao mais geral: uma captura (`point n`) no topo torna
tudo abaixo inalcançável, e o analisador avisa.

## No `onde`, a coluna vence a variável

Dentro de um verbo de tabela, `onde loja is loja` compara a coluna com
ela mesma. Dê à variável um nome que não seja de coluna (capítulo {{cap:24-quadro}}).

## O valor inicial do `distill` vem depois do corpo

`>> distill a, v: a + v 0` começa do zero. Em `>> distill a, v: a + v 0
/ 2`, o que é dividido é o zero. Opere sobre o resultado com
parênteses em volta do pipeline.

## Um ternário dentro de `sift`, `morph` ou `distill` precisa de parênteses

```dataforge
xs := [3, 9, 4]
out xs >> morph x: ("grande" given x bigger 5 otherwise "pequeno")
```

## Um pipeline dentro de `lambda` precisa de parênteses

O corpo de uma lambda liga mais forte que `>>`:

```dataforge
dobrar_todos := lambda xs: (xs >> morph x: x * 2)
out dobrar_todos([1, 2, 3])
```

## Records são imutáveis

`p.x := 1` num record é um erro. Use `p with {"x": 1}`.

## `self` é obrigatório dentro de métodos

Sem `self.`, o nome é procurado fora do objeto.

## `trigger` não é `RuntimeError`

O erro de `trigger` é `TriggerError`; `handle RuntimeError` não o
captura. Para qualquer erro, `handle Error`.

```dataforge
monitor:
    trigger "falhou"
handle RuntimeError:
    out "não chega aqui"
handle Error as e:
    out "capturado como", e.type
```

## `monitor` sem `handle` não engole o erro

Ele só garante o `ensure`; o erro continua subindo.

## `halt` numa ação não interrompe o laço de quem chamou

Um salto vale só dentro da ação em que foi escrito. Para a ação pedir
que o laço pare, ela devolve um valor, e o laço decide.

## A recursão tem limite; a cauda não

Mil quadros de recursão comum é o teto. `yield f(…)` como retorno
inteiro é uma chamada de cauda, sem limite (capítulo {{cap:09-acoes}}).

## `receive()` sem prazo não espera

Num canal vazio, `receive()` devolve `void` na hora. Para esperar,
`receive(milissegundos)`.

## Threads escrevendo na mesma variável perdem atualizações

A linguagem não sincroniza sozinha. Use `contador`, `mutex` ou canais
(capítulo {{cap:25-concorrencia}}), inclusive em rotas web, que rodam cada pedido numa
thread.

## Query, corpo e cabeçalhos podem não vir

Numa rota, `query["x"]` sem `??` dá erro 500 quando o parâmetro falta.
O `params` é a exceção: se a rota casou, ele existe.

## `int` de um texto inválido é erro, e não zero

```dataforge
entrada := "doze"
out int(entrada) given isdigit(entrada) otherwise 0
```

## `typeof` devolve texto

`typeof(1) is Integer` compara um texto com um tipo. A forma é
`typeof(1) is "Integer"`, ou um padrão de tipo num `match`.

```dataforge
out typeof(1) is "Integer"
```
