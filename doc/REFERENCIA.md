# Referência da linguagem DataForge

Documento normativo: gramática, palavras-chave, operadores, tipos e semântica.
Para aprender a linguagem, comece pelo [`TUTORIAL.md`](TUTORIAL.md).

Versão descrita: **DataForge 3.1**

---

## 1. Estrutura léxica

### 1.1 Codificação e linhas

Arquivos `.df` são UTF-8. O fim de linha encerra uma instrução; não existe `;`.

### 1.2 Comentários

```dataforge
// linha
# linha
/* bloco
   de várias linhas */
```

`//` é comentário **exceto** quando seguido de dígito, `(`, ou de uma
chamada/índice/membro: ali ele é divisão inteira. `x // 2` divide;
`x // nota` é comentário. **Dois ou mais espaços antes do `//` fazem dele
um comentário alinhado**: `out fib(12)     // 144` imprime 144. As regras
completas estão no [§2.5](#25-a-ambiguidade-de-). Para dividir sem
ambiguidade, `~/`.

#### Silenciar uma regra do analisador

```dataforge
// df: permitir point-inalcancavel
```

Silencia aquela regra na linha em que está e na de baixo — que é onde o
comentário cabe num `match` longo. A regra tem de ser **nomeada** (o
`code` do diagnóstico); várias cabem numa linha, separadas por vírgula.

Um `permitir` sem nome de regra silenciaria o erro seguinte, que
ninguém pediu para esconder, e por isso não existe.

### 1.3 Indentação

- Blocos abrem com `:` e são delimitados por indentação.
- **Tabs são erro** (`SyncError`). Use espaços — 4 por nível, por convenção.
- Dentro de `(`, `[`, `{` a indentação é ignorada.
- Uma linha começando com `.` continua o encadeamento de métodos anterior.
- Uma linha começando com `>>` continua o pipeline anterior.
- Um corpo de **uma** instrução pode ficar na mesma linha do `:` —
  `action dobro(x): yield x * 2`, `given n is 0: yield "zero"`. A árvore é
  a mesma de um bloco com uma instrução. Continuar com linhas recuadas
  abaixo é erro: a primeira instrução estaria dentro ou fora?

### 1.4 Identificadores

Começam com letra ou `_`, seguidos de letras, dígitos ou `_`. Sensíveis à caixa.

### 1.5 Literais

| Forma | Exemplos |
|-------|----------|
| Inteiro decimal | `42`, `1_000_000` |
| Inteiro hexadecimal | `0xFF`, `0Xff` |
| Inteiro octal | `0o755` |
| Inteiro binário | `0b1010` |
| Decimal | `3.14`, `0.5` |
| Texto | `"a"`, `'a'` |
| Texto multilinha | `"""..."""`, `'''...'''` |
| Texto interpolado | `$"Ola {nome}"` |
| Booleano | `yes`, `no` |
| Nulo | `void` |
| Lista | `[1, 2, 3]` |
| Dicionário | `{"k": v}` |

Escapes em texto: `\n`, `\t`, `\r`, `\\`, `\'`, `\"`, `\0`.

### 1.6 Palavras reservadas (81)

```
action     adopt      and        as         assert     async      await      bigger
bigger_eq  blueprint  cast       channel    cycle      default    defer      delete
distill    emit       ensure     enum       extends    forge      frame      from
given      guard      halt       handle     in         inspect    is         isnt
lambda     mark       match      monitor    morph      no         not        observe
or         orif       otherwise  out        parallel   perform    persist    point
predict    propagate  pulse      record     recover    relay      retry      root
self       shadow     sift       skip       smaller    smaller_eq spawn      static
steady     step       stream     thread     to         train      trait      trigger
typeof     using      validate   void       wait       when       with       yes
yield
```

`cluster`, `vault` e `range` **não** são reservadas: são funções embutidas e
podem ser usadas como nome.

**Novas no 4.0:** `record`, `enum`, `when`.

### 1.7 Palavras contextuais

`abstract`, `final`, `get`, `operator`, `private`, `protected`, `set` têm significado **apenas dentro do corpo de um blueprint**.
Em qualquer outro lugar seguem sendo identificadores comuns:

```dataforge
final := 10                    // uma variável chamada 'final'
action get(chave):             // uma ação chamada 'get'
    yield chave

blueprint Conta:
    private saldo: Float := 0.0    // aqui 'private' é modificador
    get extrato():                 // e 'get' abre uma propriedade
        yield self.saldo
```

As palavras de OOP que vieram depois seguem a mesma regra, cada uma no seu
lugar — e sempre só quando o que vem em seguida confirma:

| Palavra | Onde vale | Confirmada por |
|---|---|---|
| `internal` `readonly` `override` `overload` `exclusive` `lazy` | corpo de blueprint | um membro depois (`readonly id := 0`, `lazy get total()`) |
| `invariant` | corpo de blueprint | uma expressão depois |
| `abstract` `final` `sealed` `meta` | antes de `blueprint` | a palavra `blueprint` no fim da sequência |
| `contract` `augment` | topo do arquivo | um nome e `:` (`contract Repo:`) |
| `overload` | antes de `action`, no topo | a palavra `action` |
| `expects` `promises` | corpo de uma ação | uma expressão depois |
| `before(…)` e `outcome` | dentro de `promises` | — |

```dataforge
readonly := 3                  // uma variável chamada 'readonly'
contract := "assinado"         // e outra chamada 'contract'
expects := [1, 2]

blueprint Pedido:
    readonly id := 0           // aqui 'readonly' é modificador
    invariant self.id bigger_eq 0
```

Foi uma decisão deliberada: `get`, `set` e `final` são nomes bons demais
para tirar de quem escreve. O parser só os trata como palavra-chave quando
o que vem em seguida confirma a intenção — `get nome(` é propriedade,
`get := 1` é variável.

`after`, `assets`, `ignite`, `middleware`, `mount`, `redirect`, `render`,
`respond`, `route`, `server` e `views` seguem a mesma regra, mas dentro de um bloco
**`server`** — são as palavras do [Kiln](KILN.md), o framework web. Fora
dali continuam livres:

```dataforge
render := 42                   // uma variável chamada 'render'
action route(x):               // uma ação chamada 'route'
    yield x + 1

server api on 8080:            // aqui 'server' abre a aplicação
    route GET "/":             // e 'route' declara uma rota
        respond html "<h1>oi</h1>"
```

`server` só abre um bloco quando o que vem em seguida confirma: um nome
seguido de `:`, de `on` ou de `at`. `server := "10.0.0.1"` continua sendo
uma atribuição comum.

---

## 2. Operadores

### 2.1 Tabela completa

| Operador | Categoria | Significado |
|----------|-----------|-------------|
| `:=` | atribuição | atribui/declara |
| `+=` `-=` `*=` `/=` `%=` | atribuição | composta |
| `+` `-` `*` `/` `%` | aritmética | soma, subtração, produto, divisão, resto |
| `+` com `String` | texto | concatena e converte o outro lado — **menos `void`** (ver 2.3) |
| `**` | aritmética | potência (associa à direita) |
| `~/` | aritmética | divisão inteira (**preferido**) |
| `??` | coalescência | valor alternativo quando o esquerdo é `void` |
| `?.` | acesso seguro | membro/método, ou `void` se o objeto for `void` |
| `...` | spread / rest | expande ou coleta em coleções e chamadas |
| `in` / `not in` | pertinência | o elemento está na coleção? |
| `//` | aritmética | divisão inteira (ambíguo — ver 2.3) |
| `is` / `==` | comparação | igual |
| `isnt` / `is not` / `!=` | comparação | diferente |
| `bigger` / `>` | comparação | maior |
| `smaller` / `<` | comparação | menor |
| `bigger_eq` / `>=` | comparação | maior ou igual |
| `smaller_eq` / `<=` | comparação | menor ou igual |
| `and` `or` `not` | lógica | conjunção, disjunção, negação |
| `>>` | pipeline | encadeia `sift` / `morph` / `distill`, e os seis verbos de quadro (`onde`, `pegar`, `sem`, `ordenar`, `agrupar`, `resumir`) |
| `.` | acesso | membro |
| `[]` | acesso | índice ou fatia |
| `()` | chamada | invocação |
| `->` | tipo | tipo de retorno de uma ação |
| `=>` | lambda | corpo de lambda (alternativa a `:`) |
| `@` | metadado | nome do decorador após `mark` |

### 2.2 Precedência

Da mais alta para a mais baixa:

| Nível | Operadores | Associatividade |
|-------|-----------|-----------------|
| 1 | `()` `[]` `.` | esquerda |
| 2 | `**` | direita |
| 3 | `-` `+` `not` (unários) | direita |
| 4 | `*` `/` `%` `~/` `//` | esquerda |
| 5 | `+` `-` | esquerda |
| 6 | comparações | encadeável |
| 7 | `not` | direita |
| 8 | `and` | esquerda |
| 9 | `or` | esquerda |
| 10 | `??` | esquerda |
| 11 | `given … otherwise` (ternário) | direita |
| 12 | `>>` | esquerda |

Consequências:

```dataforge
out 2 ** 3 ** 2    # 512, e não 64
out -2 ** 2        # -4, e não 4
out 2 + 3 * 4      # 14
```

> Repare que os comentários acima usam `#`. Com `//`, a linha
> `2 ** 3 ** 2  // 512, não 64` seria lida como divisão inteira — exatamente a
> ambiguidade descrita a seguir.

### 2.3 O que `+` faz com texto

Quando **um dos lados é `String`**, o outro é convertido e o resultado é
texto. É o que faz `"Versão: " + 2` dar `"Versão: 2"` sem pedir `str()`.

| Outro lado | `"n: " + x` | Por quê |
|---|---|---|
| `Integer` `Float` | `"n: 42"` | o valor existe, e o texto dele é o que se quis dizer |
| `Boolean` | `"n: yes"` | idem |
| `Cluster` `Vault` | `"n: [1, 2]"` | a forma desenhada, a mesma do `out` |
| `record` `enum` | o `toString`, se houver | o tipo decide como se lê |
| **`Void`** | **erro** | ver abaixo |

**`void` não vira texto.** `"Olá, " + nome`, com `nome` valendo `void`,
devolvia `"Olá, void"` — a palavra `void` impressa onde devia ir o nome,
numa nota fiscal ou num e-mail, e sem nada denunciando. É o `"undefined"`
do JavaScript, e era a única armadilha de corrupção silenciosa que nem o
`check` nem o `lint` mencionavam. Um campo que não veio não é texto: é
uma pergunta sem resposta, e a linguagem recusa respondê-la por você.

As duas saídas, e a diferença entre elas é intenção:

```dataforge
nome := v["nome"] ?? void

out "Olá, " + nome              // erro: Cannot add Void to text
out "Olá, " + (nome ?? "")      // "Olá, " — o padrão é escolha sua
out $"Olá, {nome}"              // "Olá, void" — pedido explícito
```

A **interpolação continua desenhando `void`**, e isso não é incoerência:
`$"{x}"` é um pedido para mostrar o que houver ali, útil em log e em
depuração. `+` entre texto e um valor ausente é quase sempre um descuido.
O `check` acusa quando consegue provar que o lado é `Void`; quando não
consegue — um parâmetro sem tipo, por exemplo — cala, e o erro aparece na
execução.

### 2.4 Divisão, resto e arredondamento com negativos

As três operam como em Python, e as três surpreendem quem espera o
comportamento de C ou de JavaScript. Nenhuma estava documentada, e as três
dão resultado **errado em silêncio** para quem supôs o contrário.

| Conta | DataForge | O que muita gente espera |
|---|---|---|
| `-7 ~/ 2` | **-4** | -3 |
| `7 ~/ -2` | **-4** | -3 |
| `-7 % 2` | **1** | -1 |
| `7 % -2` | **-1** | 1 |
| `round(2.5)` | **2.0** | 3.0 |
| `round(3.5)` | **4.0** | 4.0 |

**`~/` arredonda para baixo, não para o zero.** `-7 ~/ 2` é -4 porque -3,5
arredondado para baixo é -4. Para truncar em direção ao zero, divida e
converta: `int(-7 / 2)` dá -3.

**O resto tem o sinal do DIVISOR.** `-7 % 2` é 1, não -1. A vantagem é que
`x % n` com `n` positivo nunca é negativo, o que faz `lista[i % len(lista)]`
funcionar com `i` negativo sem nenhuma guarda. A desvantagem é que o resto
de um negativo não é o que o papel sugere.

Os dois combinam: `a` é sempre `(a ~/ b) * b + (a % b)`.

**`round` arredonda o empate para o PAR.** `round(2.5)` é 2,0 e
`round(3.5)` é 4,0 — não é um bug, é o arredondamento bancário, que evita o
viés de sempre subir. Ela devolve **`Float`** mesmo sem casas decimais.

Para dinheiro, nenhuma das três serve: use `Arcane.Decimal`, que arredonda
meio-para-cima, não passa por flutuante nenhum, e **recusa** ser misturado
com `Float` numa conta — para a garantia não se perder em silêncio.

```dataforge
adopt Arcane.Decimal as Dec

out -7 ~/ 2                  # -4
out -7 % 2                   # 1
out round(2.5)               # 2.0
out Dec.texto(Dec.arredondar(Dec.de("2.5"), 0))   # "3"
```

### 2.5 A ambiguidade de `//`

`//` abre comentário **e** é divisão inteira. O lexer decide nesta ordem,
e a primeira regra que vale encerra a decisão:

| # | Situação | Lê como |
|---|---|---|
| 1 | o token anterior **não** termina uma expressão (`:=`, `,`, início de linha) | comentário |
| 2 | dentro de `(`, `[` ou `{` que a **própria linha** fecha | divisão — um comentário engoliria o fechamento: `xs[n // 2:fim]` |
| 3 | **dois ou mais espaços** antes do `//` | comentário alinhado: `out fib(12)     // 144` |
| 4 | depois vem um número e, colado nele, `/` + dígito (`07/09/2026`, `3/4`) ou `:` + dígito (`08:30`, fora de colchetes) | comentário |
| 5 | depois vem um número e, em seguida, **outro número** (`00 00 00 01`) | comentário |
| 6 | depois vem um número seguido de letra, travessão, aspas, ou de vírgula + palavra | comentário — `// 404, nao achei` |
| 7 | depois da vírgula vem um **nome, um espaço e um operador** | divisão — `out a // 2, a // 3` |
| 8 | depois vem um número, `(`, `-` + número, ou uma chamada/índice/membro que termina a expressão | divisão |
| 9 | qualquer outra coisa (`// nota`, `// TODO`) | comentário |

```dataforge
a := 7
x := 7 // 2                      // divisão → 3
y := a // 2, a // 3              // divisão nas duas: [3, 2]
z := 3  // marcar como caminho   // comentário — dois espaços antes
out 10     // 07/09/2026         // comentário — imprime 10
```

A regra 3 saiu de uma medida, e não de gosto: no repositório inteiro (os
arquivos `.df` e os blocos do site) havia 44 `//` com dois ou mais espaços
antes, e os 44 eram comentários com o valor esperado — lidos como
divisão, imprimiam outra coisa sem erro nenhum. Quando um `//` lido como
divisão não fecha a conta, a mensagem de erro diz que ele pode ter sido
um comentário.

**Recomendação: use `~/`.** É inequívoco e não depende de heurística.

### 2.6 Comparações encadeadas

```dataforge
nota := 7.5
out 0 <= nota <= 10        // equivale a (0 <= nota) and (nota <= 10)
out 1 smaller 5 smaller 10
```

O termo do meio é avaliado uma única vez.

### 2.7 Formato na interpolação

Depois de `:` vem o formato, com a mini-linguagem do `format`:

```dataforge
out $"{3.14159:.2f}"      // 3.14
out $"[{"ab":<10}]"       // [ab        ]
out $"{1234567:,}"        // 1,234,567
```

O `:` que abre o corpo de um `lambda` ou de um `morph` **não** é
formato: ele é distinguido por não ter espaço depois e por o que vem
em seguida parecer formato.

### 2.8 `is not` e `not in`

`is not` e `not in` são **um operador cada**, escritos com dois tokens:

```dataforge
out 5 is not 3         // yes — o mesmo que  5 isnt 3
out 3 not in [1, 2]    // yes
```

Ler `is not` como `is` aplicado a `(not x)` daria `5 is no`, que é `no`
para qualquer número — compila, roda e responde errado sem avisar. Por
isso o par é reconhecido junto, como em Python.

Para negar de fato uma expressão depois de `is`, ponha parênteses:

```dataforge
out 5 is (not 3)       // no — 'not 3' é 'no', e 5 não é 'no'
```

---

## 3. Tipos

### 3.1 Tipos internos

| Nome DataForge | Representação | Literal |
|----------------|---------------|---------|
| `Integer` | inteiro de precisão arbitrária | `42` |
| `Float` | ponto flutuante 64 bits | `3.14` |
| `Decimal` | decimal **exato**, em base dez | `19.99d` |
| `String` | texto imutável | `"a"` |
| `Boolean` | `yes` / `no` | `yes` |
| `Void` | ausência de valor | `void` |
| `Cluster` | lista mutável ordenada | `[1, 2]` |
| `Vault` | dicionário chave→valor | `{"k": 1}` |
| `Action` | ação (função) | `action f(): ...` |
| `Blueprint` | classe | `blueprint P: ...` |
| *nome do blueprint* | instância | `spawn P()` |

`typeof(x)` devolve esses nomes como texto.

O sufixo **`d`** faz o literal nascer `Decimal`, construído a partir do
**texto** — nunca passando por um `float`. É a diferença entre
`Decimal("0.1")` e `Decimal(0.1)`: o segundo já carrega o erro do float.

```dataforge
assert 0.1 + 0.2 is not 0.3          // Float: o classico
assert 0.1d + 0.2d is 0.3d           // Decimal: exato
```

O `d` só conta quando **termina** o número: `19.99dias` é um número
seguido de um nome, e um nome chamado `d` continua valendo. Misturar
`Decimal` com `Float` numa conta é **recusado** de propósito — é por isso
que `Decimal` não é um `Number`: um `Number` que o aceitasse faria a
falha aparecer dentro da ação, longe de quem passou o valor.

### 3.2 Anotações de tipo

Opcionais e **verificadas em tempo de execução**:

```dataforge
idade: Integer := 30                       // variável
action f(n: Integer, s: String) -> Float:  // parâmetros e retorno
    yield n * 1.0
```

Nomes aceitos, com sinônimos:

| Canônico | Sinônimos aceitos |
|----------|-------------------|
| `Integer` | `integer`, `int` |
| `Float` | `float` |
| `Number` | `number` (aceita `Integer` ou `Float`) |
| `String` | `string`, `str`, `text` |
| `Boolean` | `boolean`, `bool` |
| `Cluster` | `cluster`, `list`, `array` |
| `Vault` | `vault`, `dict`, `map` |
| `Void` | `void`, `none` |
| `Action` | `action`, `function` |
| `Any` | `any` (desliga a checagem) |

Um nome não listado é tratado como nome de blueprint, e a checagem percorre a
cadeia de herança.

Regra de conveniência: **um `Integer` é aceito onde se espera `Float`**.

#### A anotação vale depois da declaração

O tipo fica com o nome. Toda atribuição seguinte é conferida contra ele,
inclusive `+=` (pelo tipo do **resultado**: `s += 1` num `String` é
concatenação e continua `String`) e a escrita que vem de dentro de uma ação:

```dataforge
contador: Integer := 0
contador := contador + 1
recusou := no
monitor:
    contador := "um"
handle TypeError:
    recusou := yes
assert recusou and contador is 1
```

Vale igual para um **parâmetro tipado** dentro do corpo da ação e para um
**campo tipado** de blueprint, no cabeçalho (`blueprint B(n: Integer)`) ou no
corpo (`n: Integer := 0`), inclusive o herdado. Num campo, `void` passa: é o
campo "sem valor", e `self.conexao := void` ao fechar é o uso comum. O padrão
de um campo do corpo também é conferido na declaração.

Uma anotação nova troca o tipo de propósito: `contador: String := "um"`. O
`check` acusa antes de rodar (`tipo-na-reatribuicao` e `tipo-do-campo`).

#### O tipo do conteúdo: `Cluster<T>`, `Vault<K, V>`, `Set<T>`

```dataforge
notas: Cluster<Float> := [7.5, 8]
estoque: Vault<String, Cluster<Integer>> := {"sul": [4, 2]}

action media(xs: Cluster<Float>) -> Float:
    yield sum(xs) / len(xs)

notas.append(9.0)
estoque["norte"] := [1]
assert round(media(notas), 2) is 8.17
```

O conteúdo é conferido **na fronteira** (declaração, parâmetro, retorno, campo
— o erro diz qual item, ou qual chave), **na inserção** e **pelo `check`**
(`tipo-do-conteudo`, quando um literal prova o erro). Só `Cluster`, `Vault` e
`Set` aceitam `<…>`; `Vault` leva dois tipos. `Any` dentro desliga a conferência
daquela posição.

A guarda de inserção (`append`, `insert`, `extend`, `xs[i] :=`, `+=`,
`v[k] :=`, `set`, `update`, `add`) vale para a coleção que **nasce** na
declaração: um literal, uma compreensão, `cluster(…)`/`vault(…)`,
`Collections.set(…)` ou o padrão de um campo. Uma coleção que já existia é
conferida na entrada e **continua sendo o mesmo objeto** — sem cópia, porque a
cópia mudaria em silêncio quem já a segurava. `typeof` continua respondendo
`Cluster`, `Vault` e `Set`.

#### Tipo de outro módulo

Um tipo importado é nomeado como qualquer coisa importada — com o apelido do
módulo na frente — e vale nas **quatro** posições:

```dataforge
adopt ./modelo as M

action criar(id: Integer) -> M.Pedido:      // retorno
    yield M.Pedido(id, "x")

action ler(p: M.Pedido) -> Integer:         // parâmetro
    yield p.id

record Envelope:
    pedido: M.Pedido                        // campo

p: M.Pedido := criar(7)                     // variável
```

A verificação compara o **último segmento**: um record não carrega o apelido de
quem o importou, e o mesmo `Pedido` é `M.Pedido` aqui, `P.Pedido` no vizinho e
`Pedido` em casa.

### 3.3 Tuplas

`(1, "a")` é uma **forma**: tamanho fixo, um tipo por casa, imutável.
`(1)` continua sendo agrupamento; a tupla de um item é `(1,)`, e a vazia
é `()`.

```dataforge
t := (1, "a")
par: Tuple<Integer, String> := (1, "a")

action dividir(a: Integer, b: Integer) -> Tuple<Integer, Integer>:
    yield (a ~/ b, a % b)

inteiro, resto := dividir(17, 5)
```

| | Muda? | Conteúdo |
|---|---|---|
| `Cluster` | sim | itens do mesmo tipo, quantidade livre |
| `Frozen` | não | um `Cluster` congelado (`freeze([1, 2])`) |
| `Tuple` | não | um tipo por casa, quantidade fixa |

Em `Tuple<A, B, …>` a quantidade de argumentos **é** o tamanho. A
conferência nomeia a casa (`place 0`), e o tamanho errado é relatado como
forma errada. Escrever num índice é recusado (`TypeError`), a igualdade é
estrutural e a tupla é hasheável — serve como chave de vault e item de
`Set`. No JSON ela vira array, e volta como `Cluster`.

### 3.4 Tipos nomeados

`type` dá nome a um tipo; `opaque type` cria um tipo **nominal**, que só
nasce pela validação. `type`, `opaque` e `where` são **contextuais**:
`type := 3` e uma coluna chamada `where` continuam valendo.

```dataforge
type Id := Integer                                   // alias
type Par<T> := Cluster<T>                            // alias genérico
type Json := String | Integer | Boolean | Void       // união
type Auditavel := Serial & Ordenavel                 // interseção
type Positivo := Integer where valor bigger 0        // refinamento
opaque type Cpf := String where len(valor) is 11     // opaco
```

| Forma | O valor | `typeof` responde | Conferido |
|---|---|---|---|
| alias | o mesmo de baixo | o tipo de baixo | como o de baixo |
| união | qualquer um dos membros | o tipo do valor | um dos membros serve |
| interseção | o que é tudo aquilo | o tipo do valor | todas as partes |
| refinamento | o mesmo de baixo | o tipo de baixo | base, e depois a regra |
| opaco | um valor próprio (`.valor` desembrulha) | o nome do tipo | nominal: só `Nome(…)` cria |

A regra de um refinamento vale em **toda fronteira** — declaração,
parâmetro, retorno e campo —, e a base é conferida antes dela. A união
e a interseção também podem ser escritas direto na anotação
(`x: Integer | String`), sem nome; `|` e `&` não se misturam na mesma
anotação.

O `check` prova o que um literal permite provar, com código próprio:
`tipo-refinado`, `tipo-uniao`, `tipo-intersecao`, `tipo-opaco`,
`tipo-circular`. Um valor vindo de chamada, arquivo ou rede não é
acusado.

Um tipo atravessa o `adopt`: `relay Positivo, Cpf` o exporta, e o outro
arquivo escreve `T.Positivo`.

### 3.5 Conversão

Formas disponíveis (`valor` e `x` são espaços reservados):

```
cast valor as Integer        // Integer, Float, String, Boolean, Cluster
str(x)  int(x)  float(x)  bool(x)  cluster(x)  vault(x)
```

---

## 4. Declarações

### 4.1 Variável

```ebnf
identificador [":" tipo] ":=" expressão
```

`:=` cria no escopo atual se o nome não existir em nenhum escopo visível;
caso contrário, atualiza onde ele foi encontrado.

### 4.2 Constante

```ebnf
steady NOME := valor
```

Reatribuir ou apagar dispara `RuntimeError_`.

### 4.3 Shadow

```ebnf
shadow nome := valor
```

Cria uma variável **estritamente local**, mesmo que o nome exista fora.

Sem `shadow`, `:=` dentro de uma ação **escreve o nome de fora** quando ele
existe. É o que faz `cliques := cliques + 1` atualizar a global — e o que faz
um acumulador escrito como local (`total := 0`) sobrescrever a global de
mesmo nome. O `check` avisa esse segundo caso (`atribuicao-escreve-global`):
uma ação que atribui a um nome do topo do arquivo **sem tê-lo lido antes**.
Quem lê antes (`x := x + 1`, `x += 1`) está atualizando de propósito, e não é
avisado. Um módulo adotado não enxerga as globais de quem o adotou, então a
colisão só acontece dentro de um arquivo.

### 4.4 Estático

```ebnf
static nome := valor
```

Dentro de um `blueprint`, cria um membro compartilhado por todas as instâncias.

---

## 5. Controle de fluxo

### 5.1 Condicional

```
given <condição> ":" bloco
{ orif <condição> ":" bloco }
[ otherwise ":" bloco ]
```

### 5.2 Seleção múltipla

```
match <expressão> ":"
    { point <valor> ":" bloco }
    [ default ":" bloco ]
```

Compara por igualdade; não há fall-through.

### 5.3 Laços

```
cycle <var> from <início> to <fim> [ step <passo> ] [ as <rótulo> ] ":" bloco
cycle <var> in <coleção> [ as <rótulo> ] ":" bloco
persist <condição> [ as <rótulo> ] ":" bloco
perform [ as <rótulo> ] ":" bloco persist <condição>
```

O `to` de `cycle from` é **inclusivo**. O `step` padrão é `1` e pode ser negativo.

Com **dois nomes** sobre um `Vault`, o laço percorre os pares chave/valor;
com um nome, as chaves:

```dataforge
contagem := {"records": 3, "enums": 2}
cycle nome, quantos in contagem:
    out nome, quantos          // records 3, depois enums 2
cycle nome in contagem:
    out nome                   // só as chaves
```

### 5.4 Interrupção

| Palavra | Efeito |
|---------|--------|
| `halt` | sai do laço |
| `skip` | vai para a próxima iteração |
| `halt <rótulo>` | sai do laço nomeado com `as <rótulo>`, atravessando os de dentro |
| `skip <rótulo>` | vai para a próxima iteração do laço nomeado |

`halt` e `skip` atravessam blocos `monitor` sem serem capturados: são controle de
fluxo, não erros.

```dataforge
cycle linha in [[3, 8], [9, 4]] as linhas:
    cycle v in linha:
        given v bigger 8: halt linhas
```

Um salto **não atravessa a ação** em que foi escrito: um `halt` numa ação
chamada de dentro de um laço é erro, e não quebra o laço de quem chamou. O
`check` cobra as duas coisas antes de rodar — `halt-outside-loop` e
`rotulo-desconhecido` (com "você quis dizer?") — e avisa
(`rotulo-repetido`) quando dois laços aninhados usam o mesmo rótulo.

---

## 6. Ações

### 6.1 Declaração

```
[ mark "@" decorador [ "(" args ")" ] ]
[ async ] action nome "(" [ params ] ")" [ "->" tipo ] ":" bloco
```

Um parâmetro é `nome [":" tipo] [":=" padrão]`, e a lista obedece a duas
regras, as duas conferidas na leitura do arquivo:

| Recusado | Porque |
|---|---|
| o mesmo nome duas vezes (`action f(a, a)`) | o primeiro não tem como ser lido, e `f(1, 2)` devolveria o segundo |
| um parâmetro sem padrão depois de um com padrão (`action f(a := 1, b)`) | o padrão nunca poderia ser usado: `f(2)` deixa `b` sem valor e `f(2, 3)` passa por cima dele |

Valem também para `lambda`.

### 6.2 Retorno

`yield <expressão>` devolve o valor e encerra a ação. Sem `yield`, devolve `void`.

`yield` atravessa `monitor` sem ser capturado.

### 6.3 Aridade

Verificada na chamada. Argumentos faltando, sobrando ou com nome desconhecido
disparam `TypeError_` com a mensagem apontando o problema.

### 6.4 Lambdas

```
lambda [ params ] ( ":" | "=>" ) <expressão>
lambda "(" params-tipados ")" ( ":" | "=>" ) <expressão>
```

Anotações de tipo em lambda exigem parênteses (sem eles, `:` inicia o corpo).

```dataforge
lambda x: x * 2
lambda a, b => a + b
lambda: 42
lambda (n: Integer): n + 1
```

### 6.5 Decoradores

```ebnf
mark @envolver
action alvo(x):
    yield x
```

O decorador recebe a ação e devolve a substituta. Com argumentos
(`mark @cache(60)`), o decorador é chamado primeiro com os argumentos e o
resultado recebe a ação.

Vários `mark` empilham; o mais próximo da ação é aplicado primeiro.

Um decorador que devolve `void` **não** substitui a ação: é o que permite usar
`mark` como anotação — registrar uma rota, um teste, uma permissão — sem
embrulhar nada.

Uma ação expõe dois membros, e só esses dois:

| Membro | O quê |
|--------|-------|
| `.name` | o nome com que foi declarada |
| `.aridade` | quantos parâmetros ela declara |

### 6.6 defer

```ebnf
defer:
    bloco
defer instrucao
```

A forma de uma linha — `defer arquivo.fechar()` — é a de Go e Zig: o
fechamento fica logo abaixo de quem abriu o recurso.

Agenda o bloco para rodar na saída da ação, em ordem LIFO — inclusive quando a
ação sai por erro, que é o ponto de um `defer`.

**Onde ele é escrito não muda quando roda.** Um `defer` dentro de um `cycle`,
de um `persist` ou de um `given` roda na saída da **ação**, e não no fim do
bloco. No topo do programa, roda no fim do programa; dentro de um `thread:` ou
de uma tarefa de `parallel`, ao fim daquele trabalho — é onde o recurso deixa
de ser usado.

O bloco roda no escopo em que foi escrito, e isso decide o que ele vê: o `i` de
um `cycle` é uma variável **por volta**, e cada `defer` vê o seu; o `n` de um
`persist` é uma variável só, que o corpo muda, e todos veem o valor final.

Um erro **dentro** de um `defer` não é descartado. Todos os `defer` rodam mesmo
que um falhe, e depois:

| A ação saiu… | O que viaja |
|---|---|
| normalmente | o erro do `defer` — o primeiro, com os demais em `.outros` |
| por um erro | o erro **original**, com os do `defer` anexados em `.outros` |

A segunda linha é a que exige cuidado: levantar o erro do fechamento no lugar do
original apagaria a causa, e quem lê veria "não consegui fechar o arquivo" sem
nunca ver por que a gravação falhou. É o modelo do `try-with-resources` do Java.

Até esta versão o erro era descartado nos dois casos. Isso fazia um arquivo não
fechado, ou uma transação não desfeita, terminar o programa com código 0.

### 6.7 Limite de recursão, e as duas saídas

O interpretador aborta em **1000 quadros** com `StackOverflowError_`,
nomeando a ação. Recursões de até ~900 níveis funcionam sem nada
especial.

Mas esse teto é atingido por recursão **legítima** com frequência: uma
travessia de árvore de cinco mil nós não tem nada de infinita. Há duas
saídas, e a mensagem do erro traz as duas.

#### 1. Chamada de cauda — sem teto

Quando `yield f(…)` é o retorno **inteiro** — não há nada depois dele —
o quadro existe só para repassar o resultado. A linguagem reconhece isso
e reusa **um** quadro:

```dataforge
action somar(n, acc):
    given n is 0:
        yield acc
    yield somar(n - 1, acc + n)

out somar(200000, 0)        // duzentos mil níveis, sem estourar
```

O acumulador é o que torna a cauda possível: `yield 1 + f(n - 1)` **não**
é cauda, porque a soma acontece depois da chamada.

Quatro casos são recusados pela análise, antes de rodar: se há `defer`
na ação, se o `yield` está dentro de `monitor`, se a recursão é indireta
(`f`→`g`→`f`), e se **todo** `yield` da ação é cauda — a última porque
uma ação que nunca devolve viraria um laço mudo, pior que o erro.

#### 2. Um `cycle` com pilha explícita

Vale para qualquer travessia, e não pede que a chamada seja cauda:

```dataforge
action total(raiz):
    pilha := [raiz]
    soma := 0
    persist len(pilha) bigger 0:
        atual := pop(pilha)
        soma := soma + atual.valor
        cycle f in atual.filhos:
            pilha.append(f)
    yield soma
```

A pilha vira um `Cluster` no monte, e o teto passa a ser a memória.

---

## 7. Blueprints

### 7.1 Declaração

```
[ abstract | final | sealed | meta ]… blueprint Nome [ "<" T [extends X] ">" ]
    [ "(" param [":" Tipo] [":=" padrão] {"," …} ")" ]
    [ extends Pai [ "<" Tipo {"," Tipo} ">" ] {"," Pai} ] [ with Trait|Contrato {"," …} ] [ using Metaclasse ] ":"
    corpo
```

Os parâmetros do cabeçalho aceitam **tipo e padrão**, como os de uma ação,
e o tipo é conferido no `spawn`:

```dataforge
blueprint Caixa<T>(valor: T, rotulo := "caixa"):
    action obter() -> T:
        yield self.valor

c := spawn Caixa(5)
assert c.obter() is 5
assert c.rotulo is "caixa"
```

| Antes de `blueprint` | Efeito |
|---|---|
| `abstract` | não se instancia; a filha completa os `abstract action` |
| `final` | ninguém herda dele (`FinalBlueprintError`) |
| `sealed` | só herda quem está no **mesmo arquivo** (`SealedBlueprintError`) |
| `meta` | é uma metaclasse — ver §7.13 |

`abstract final` é recusado na leitura (um pede filhas, o outro as proíbe), e
`final sealed` também (o segundo não acrescenta nada).

### 7.2 Construção

Duas formas, que podem coexistir:

**Parâmetros no cabeçalho** — viram campos automaticamente:

```dataforge
blueprint Ponto(x, y):
    action mostrar():
        yield self.x
```

**Método `setup`** — para campos derivados:

```dataforge
blueprint Lista:
    action setup():
        self.itens := []
```

Se ambos existirem, os parâmetros são atribuídos primeiro e depois `setup` roda.
`initiate` é aceito como sinônimo de `setup`.

Instanciar: `spawn Nome(args)` ou `forge Nome(args)`. Chamar o blueprint
diretamente (`Nome(args)`) também instancia.

**O `spawn` leva o nome e os argumentos, e para ali.** O que vem depois é
aplicado sobre a instância, então `spawn B().f()` constrói e depois chama —
como se lê. Até a 1.0.0 ele consumia a cadeia inteira, e a mesma linha
significava `spawn (B().f())`.

```dataforge
blueprint Caixa(n):
    action dobro():
        yield self.n * 2

out spawn Caixa(4).dobro()      // 8
out spawn Caixa(4).n            // 4
```

### 7.2.1 Um nome por membro

Dois métodos com o mesmo nome no mesmo blueprint, ou um método com o nome de
um campo do cabeçalho, são recusados pela análise. Nos dois casos o segundo
vence em silêncio, e o outro não tem como ser chamado — no caso do campo, é o
campo que vence, e o método existe no arquivo sem nunca rodar.

Sobrescrever na filha é outra coisa, e continua sendo o ponto da herança.

### 7.2.2 Blueprints aninhados

Um `blueprint`, `record`, `enum` ou `contract` declarado no corpo de outro
vira membro **estático** dele:

```dataforge
blueprint Loja:
    blueprint Item(nome):
        action rotulo():
            yield "item " + self.nome

assert (spawn Loja.Item("caneta")).rotulo() is "item caneta"
```

### 7.3 self e root

- `self` (ou `this`) é a instância atual.
- `root` resolve métodos do primeiro blueprint pai.

### 7.4 Traits

```ebnf
trait Nome [<T>] [extends Outro, …]:
    type Associado := Tipo
    steady CONSTANTE := valor
    action assinatura()
```

Métodos do trait só são copiados para o blueprint se ele **não** definir o
próprio. Um método **sem corpo** é exigência: um blueprint concreto que não o
implementa é recusado na declaração (`TraitContractError`) e pelo `check`.

`trait B extends A` soma as exigências e as implementações padrão de `A`. A
mensagem de quem não implementa nomeia **quem declarou** a exigência, e não
quem a repassou.

Um trait pode declarar **tipo associado** (`type Item := Any`) e
**constante associada** (`steady LIMITE := 3`). Quem implementa preenche o
tipo (`type Item := Integer`) e o recebe como membro (`Fila.Item`); a
anotação `-> Item` é conferida como qualquer outra.

Um parâmetro de tipo (`trait Comparavel<T>`) documenta a relação; ele não é
cobrado sem `extends`.

A diferença para `contract` (§7.9): o trait pode trazer implementação padrão;
o contrato só declara, confere a aridade de quem implementa e pode estender
outros contratos.

### 7.5 Métodos especiais

Os nomes curtos, herdados das primeiras versões:

| Método | Chamado por |
|--------|-------------|
| `setup` / `initiate` | `spawn` |
| `toString` | `out`, `str()` |
| `add` `sub` `mul` `div` `mod` `pow` `floordiv` | `+` `-` `*` `/` `%` `**` `~/` |

E os **95 métodos mágicos** no estilo Python, em 16 grupos.
Quando o blueprint declara os dois para a mesma operação, o `operator` vence.
A lista completa está em [Métodos mágicos](https://dataforge.estevamsouza.com.br/docs/oop/magicos);
os mais usados:

| Método | Chamado por |
|--------|-------------|
| `__init__` | roda no spawn; sinonimo de 'setup' |
| `__new__` | cria a instancia antes de '__init__' |
| `__del__` | roda quando o objeto e descartado |
| `__copy__` | copia rasa |
| `__deepcopy__` | copia profunda |
| `__clone__` | copia, no vocabulario do DataForge |
| `__str__` | o texto que 'out' imprime |
| `__repr__` | o texto para quem depura |
| `__format__` | formatacao com especificador |
| `__bytes__` | a representacao em bytes |
| `__doc__` | a documentacao do objeto |
| `__eq__` | a == b  (e 'a is b') |
| `__ne__` | a != b  (e 'a isnt b') |
| `__lt__` | a < b   (e 'a smaller b') |
| `__le__` | a <= b |
| `__gt__` | a > b   (e 'a bigger b') |
| `__ge__` | a >= b |
| `__cmp__` | -1, 0 ou 1; cobre os seis de uma vez |
| `__add__` | a + b |
| `__sub__` | a - b |
| `__mul__` | a * b |
| `__truediv__` | a / b |
| `__floordiv__` | a ~/ b |
| `__mod__` | a % b |
| `__pow__` | a ** b |
| `__divmod__` | quociente e resto de uma vez |
| `__matmul__` | a @ b — multiplicacao de matriz |
| `__len__` | len(obj) |
| `__getitem__` | obj[chave] |
| `__setitem__` | obj[chave] := valor |
| `__delitem__` | delete obj[chave] |
| `__contains__` | item in obj |
| `__iter__` | 'cycle x in obj' |
| `__next__` | o proximo item do percurso |
| `__reversed__` | percurso de tras para frente |
| `__missing__` | chave ausente, antes de dar erro |
| `__length_hint__` | tamanho aproximado, para alocar antes |
| `__bool__` | o que 'given obj:' decide |
| `__int__` | int(obj) |
| `__float__` | float(obj) |
| `__complex__` | complex(obj) |
| `__index__` | o objeto como indice de colecao |
| `__hash__` | a chave de vault que este objeto vira |
| `__call__` | obj(argumentos) |
| `__enter__` | 'with obj as x:' — o que 'x' recebe |
| `__exit__` | o fim do bloco, mesmo com erro |

Os de **conversão** e **ordem** valem também nas funções embutidas e na
biblioteca, porque a instância responde aos protocolos do host: `int(obj)`,
`round(obj)`, `abs(obj)`, `hash(obj)`, `sorted([objs])`, `min`/`max` e uma
instância como **chave de vault** usam `__int__`, `__round__`, `__abs__`,
`__hash__`, `__lt__` e `__eq__`. `__getattr__` responde por membro que não
existe; `__getattribute__` e `__setattr__` interceptam toda leitura e escrita
(dentro deles, `self.x` é o acesso cru); `__get__`/`__set__`/`__delete__`/
`__set_name__` fazem de um campo um **descritor**; `__new__` pode devolver um
objeto pronto; `__init_subclass__` roda quando alguém herda; `__del__` (ou
`teardown`) roda quando o objeto é descartado; `__copy__`, `__deepcopy__` e
`__clone__` respondem a `Objetos.clonar`/`clonar_fundo` e a `deep_copy`;
`__exit__` aceita nenhum argumento ou três (tipo, erro, pilha).

Ver também `slots` (§7.6) e a MRO por linearização C3 (§7.7).

### 7.6 `slots`

`slots` declara **todos** os campos que a instância pode ter; qualquer outro é
recusado na escrita e na leitura.

```dataforge
blueprint Ponto:
    slots x, y
```

Os valores passam a ser guardados numa lista, e não num vault: **64% menos
memória por objeto**, medido. Herdar e acrescentar slots soma os campos — mas
se **qualquer** ancestral não declara `slots`, a restrição cai por terra, porque
ele aceita campo livre.

`slots` é contextual, não reservada: `slots := 3` fora de um blueprint continua
sendo uma variável.

### 7.7 Resolução de nomes e MRO

A busca em uma instância segue: campos → métodos do blueprint → estáticos →
ancestrais **na ordem da MRO**.

A MRO (*method resolution order*) é calculada por **linearização C3**, a mesma
do Python, e garante três coisas: a classe vem antes das mães; a ordem em que
as mães foram escritas é respeitada; e uma mãe só aparece depois de todas as
filhas dela. Quando não existe ordem que satisfaça as três, a hierarquia é
ambígua e o C3 **recusa**, em vez de escolher em silêncio.

`root` segue a MRO — vai ao **próximo** na lista a partir de onde a chamada
está, e não ao "primeiro pai". É o que faz uma cadeia de `root` percorrer cada
blueprint exatamente uma vez, mesmo em diamante.

### 7.8 Modificadores de membro

```
membro   = { @Decorador } { modificador } ( action | get | set | campo | blueprint )
modificador = private | protected | internal | static | abstract | final
            | override | overload | exclusive | readonly | lazy
```

| Modificador | Vale em | Efeito |
|---|---|---|
| `private` | ação, campo, propriedade | só o blueprint que declarou |
| `protected` | ação, campo, propriedade | o blueprint e os herdeiros |
| `internal` | ação, campo, propriedade | o **arquivo** que declarou (`InternalAccessError`) |
| `static` | ação, campo | do blueprint, não da instância |
| `static steady` | campo | constante de classe: escrever é `ConstantReassignmentError` |
| `abstract` | ação | sem corpo; obriga a filha |
| `final` | ação | a filha não sobrescreve (`FinalOverrideError`) |
| `override` | ação, propriedade | tem de substituir um membro herdado, de trait ou de contrato (`OverrideTargetError`) |
| `overload` | ação | uma variante — §7.10 |
| `exclusive` | ação | uma thread por vez **neste objeto**; a trava é reentrante |
| `readonly` | campo | só a construção escreve (`ReadOnlyFieldError`) |
| `lazy` | `get` | calculado na primeira leitura e guardado por objeto |

A visibilidade vale para leitura, escrita **e chamada**: `obj.privado()` de
fora é recusado como `obj.privado` sempre foi. Um `private x := 1` sem tipo
é campo, como `x := 1`.

"Construção" para `readonly` é o padrão do campo, o cabeçalho, o `setup` e o
corpo solto do blueprint — e tudo o que eles chamam enquanto o objeto nasce.
`p with {"id": 2}` cria **outro** objeto, e por isso pode mudar um `readonly`.

```dataforge
blueprint Pedido(numero):
    readonly criado := 2026
    static steady LIMITE := 10
    private itens := []
    internal action bruto():
        yield self.itens

    exclusive action acrescentar(item):
        self.itens.append(item)
        yield len(self.itens)

    lazy get resumo():
        yield $"pedido {self.numero}"

p := spawn Pedido(1)
assert p.acrescentar("a") is 1
assert p.resumo is "pedido 1"
assert Pedido.LIMITE is 10
```

### 7.9 Contratos e design por contrato

`contract` declara **só assinaturas**; um corpo é recusado na leitura — a
implementação padrão é o papel do `trait`. Um contrato estende outros, é
adotado com `with`, e vale como tipo de parâmetro (inclusive o que ele herda).

```dataforge
contract Leitura<T>:
    action buscar(id: Integer) -> T

contract Repositorio<T> extends Leitura:
    action salvar(item: T)
    get total() -> Integer

blueprint Memoria with Repositorio:
    itens := {}
    action buscar(id: Integer):
        yield self.itens[id] ?? void
    action salvar(item):
        self.itens[item] := item
    get total():
        yield len(self.itens)

action contar(r: Leitura) -> Integer:
    yield 1

assert contar(spawn Memoria()) is 1
```

Na declaração, um blueprint concreto precisa: ter cada método (ou
`TraitContractError`), aceitar **todos** os argumentos que o contrato passa —
parâmetros a mais precisam de padrão — (ou `SignatureMismatchError`), e ter
cada propriedade exigida como `get` ou como campo.

As três cláusulas de contrato:

| Cláusula | Onde | Falha como | Quem errou |
|---|---|---|---|
| `expects cond [, msg]` | corpo de ação, onde estiver | `PreconditionError` | quem chamou |
| `promises cond [, msg]` | topo do corpo de ação | `PostconditionError` | a ação |
| `invariant cond [, msg]` | corpo de blueprint | `InvariantError` | a operação que acabou de rodar |

`promises` roda na **saída**, com `outcome` ligado ao valor devolvido e
`before(expr)` valendo o que `expr` valia na **entrada**. A invariante é
conferida depois da construção e depois de cada método **público** chamado de
fora do objeto — dentro de um método o objeto pode passar por estados
intermediários. Todas as invariantes da linhagem valem.

```dataforge
blueprint Conta:
    saldo := 0
    invariant self.saldo bigger_eq 0, "saldo negativo"

    action depositar(v):
        expects v bigger 0, "depósito precisa ser positivo"
        promises self.saldo is before(self.saldo) + v
        self.saldo += v
        yield self.saldo

c := spawn Conta()
assert c.depositar(10) is 10
```

### 7.10 Sobrecarga

Todas as variantes são marcadas `overload`, no blueprint ou no topo do
arquivo. A chamada filtra pela aridade e pelos nomes, confere os tipos
declarados, e vence a variante que declara **mais** tipos. Um empate é
`AmbiguousOverloadError`; nenhuma serve, `OverloadResolutionError` com as
assinaturas na nota. Duas variantes com a mesma assinatura são recusadas na
declaração. Uma filha pode acrescentar variantes, ou substituir a de mesma
assinatura.

```dataforge
overload action area(r: Float):
    yield 3.0 * r * r
overload action area(largura: Float, altura: Float):
    yield largura * altura

assert area(2.0) is 12.0
assert area(2.0, 3.0) is 6.0
```

### 7.11 `augment`

Acrescenta ações, propriedades, operadores e estáticos a um blueprint que já
existe — inclusive aos objetos já criados. Não substitui membro (`AugmentError`),
não toca `final`, não atravessa o arquivo de um `sealed`, e não acrescenta
campo de instância (os objetos que já existem não o teriam). Escrito no
**mesmo arquivo**, o corpo enxerga os `private`; de outro arquivo, não.

```dataforge
blueprint Ponto(x, y):
    action soma():
        yield self.x + self.y

augment Ponto:
    action dobro():
        yield self.soma() * 2

assert (spawn Ponto(1, 2)).dobro() is 6
```

### 7.12 Decoradores em membros

`@Nome(args)` vale sobre ação, propriedade **e campo**. No campo ele é
anotação — grava, não embrulha — e é lido por `Reflexo.anotacoes(Bp, "campo")`,
por `Arcane.Injecao` (`@Injetar`) e por quem mais precisar.

### 7.13 Metaclasses

`meta blueprint` declara uma metaclasse, e `using` a aplica. Ela é herdada, e
duas metaclasses só convivem na mesma linhagem se uma descende da outra
(`MetaclassError`). Os ganchos são métodos com nome fixo — um `on_…`
desconhecido é recusado, com sugestão:

| Gancho | Quando | Devolver algo |
|---|---|---|
| `on_forge(molde)` | o blueprint acabou de ser montado | substitui o blueprint |
| `on_extend(mae, filha)` | um governado ganhou filha | — |
| `on_spawn(molde, args)` | antes de construir | entrega esse objeto no lugar |
| `on_ready(obj)` | o objeto nasceu, invariantes conferidas | — |
| `on_read(obj, nome, valor)` | toda leitura de membro | troca o valor lido |
| `on_missing(obj, nome)` | leitura de membro inexistente | é o valor lido |
| `on_write(obj, nome, valor)` | toda escrita de campo | troca o valor gravado |
| `on_call(obj, nome, args)` | chamada de método vinda de fora | — |
| `on_serialize(obj, vault)` | `Objetos.para_vault` | substitui o vault |
| `on_deserialize(molde, vault)` | `Objetos.de_vault` | substitui o vault |

A metaclasse tem **uma** instância, compartilhada por tudo que ela governa —
é o `self` dos ganchos, e é onde ela guarda estado. `Reflexo.meta(Bp)` devolve
a metaclasse, e `Reflexo.meta_instancia(Bp)` o objeto. Um gancho não dispara
outro gancho.

```dataforge
adopt Arcane.Reflexo as R

meta blueprint Registro:
    nomes := []
    action on_forge(molde):
        self.nomes.append(R.nome(molde))

blueprint Modelo using Registro:
    id := 0
blueprint Usuario extends Modelo:
    nome := ""

assert R.meta_instancia(Usuario).nomes is ["Modelo", "Usuario"]
```

### 7.14 Ciclo de vida

`spawn` (ou chamar o blueprint) é um caminho só: `on_spawn` → `__new__` →
padrões dos campos → cabeçalho → `setup`/`initiate`/`__init__` → corpo solto →
invariantes → `on_ready`. `teardown` (ou `__del__`) roda quando o último nome
solta o objeto; um erro ali é impresso como aviso e nunca propaga. Só os
blueprints que declaram finalizador pagam por ele.

### 7.15 Reflexão, objetos, injeção, padrões e memória

A biblioteca completa o que a sintaxe declara:
`Arcane.Reflexo` (introspecção e invocação que **respeitam** a visibilidade,
tipos criados em execução, diagrama em Mermaid), `Arcane.Objetos` (cópia,
congelamento, igualdade estrutural, serialização que só reconstrói tipos
autorizados), `Arcane.Injecao` (contêiner com único/transitório/por escopo),
`Arcane.Padroes` e `Arcane.Memoria`. Ver
[OOP avançado](https://dataforge.estevamsouza.com.br/docs/oop/reflexao).

---

## 8. Erros

### 8.1 Blocos

```
monitor ":" bloco
{ handle [ Tipo [ as nome ] | nome ] ":" bloco }
[ ensure ":" bloco ]
```

- **Sem `handle`**, o erro **não é capturado** — só o `ensure` roda antes de o
  erro subir.
- Com `handle Tipo as e`, só erros daquele tipo são capturados; os demais sobem.
- `Error`, `Exception` e `Any` capturam qualquer erro.
- **Vários `handle` são permitidos**, um por tipo. Vence o **primeiro que
  casar** — a ordem importa, como nos `point` de um `match`:

```dataforge
monitor:
    valor := vault[chave] / divisor
handle KeyError:
    valor := 0
handle DivisionByZeroError as e:
    out e.message
    valor := 0
handle Error as e:
    propagate
```

  Um `handle` que captura tudo torna inalcançável todo `handle` abaixo dele;
  `dataforge check` avisa.

### 8.2 Objeto de erro

O nome ligado pelo `handle` expõe:

| Campo | Conteúdo |
|-------|----------|
| `.type` | nome do tipo, ex. `"RuntimeError"` |
| `.message` | a mensagem original, estável — a que um programa compara |
| `.mensagem` | a mesma mensagem no idioma em vigor (`DF_IDIOMA`) — a que se mostra a uma pessoa |
| `.line`, `.column` | posição de origem |
| `.pilha` (ou `.stack`) | os quadros de chamada, como dado |
| `.nota`, `.dica`, `.codigo`, `.doc` | o que a mensagem trazia além do texto |
| `.causa` | o erro que estava sendo tratado quando este foi levantado, ou `void` |
| `.outros` | os outros erros que viajam com este (um `parallel` com duas falhas, um `defer` que quebra) |
| `.campos`, `.caminho`, `.corpo`, `.tabela`, `.coluna`… | os extras do erro específico |

Ele se comporta como texto ao ser concatenado ou comparado com uma `String`.

#### A causa: por que o erro de fora não apaga o de dentro

Embrulhar um erro é a norma — o `handle` pega o erro técnico e o
`trigger` levanta o erro do domínio:

```dataforge
action carregar(caminho):
    monitor:
        v := {"nome": "Ana"}
        yield v["idade"]
    handle Error as e:
        trigger $"nao deu para carregar {caminho}"
```

A mensagem de fora diz **o quê** falhou. Sem a causa, o **porquê** —
a chave ausente, o arquivo que não existe, a conexão recusada —
desaparecia, e quem depura via só a camada de cima.

Um `trigger` escrito **dentro de um `handle`** guarda o erro tratado em
`.causa`, e o relatório desenha a cadeia inteira:

```
erro[DF0701]: nao deu para carregar clientes.json
  ┌─ app.df:6:9
  …
  causado por:
  erro[DF0602]: A chave "idade" não está neste vault.
    ┌─ app.df:4:15
    = nota: o vault tem 1 chave(s): "nome"
    = dica: use  valor ?? padrao  para um padrão
```

É o `raise … from e` do Python e o `Caused by` do Java. Um `trigger`
**fora** de um `handle` não inventa causa: `.causa` é `void`, e o teste
de presença funciona.

#### A pilha, como dado

`.pilha` é um `Cluster` de vaults, **do mais externo para o mais
interno** — a ordem em que se lê "quem chamou quem", e a mesma em que o
stack trace desenha.

```dataforge
monitor:
    relatorio([])
handle Error as e:
    cycle q in e.pilha:
        out $"{q["name"]}  {q["file"]}:{q["line"]}"
```

Cada quadro traz `name`, `line`, `column` e `file`. Numa ação chamada de
cinco lugares, *"deu erro em `media()`"* não ajuda: o que importa é qual
das cinco chamadas — e o `file` é o que faz isso servir num projeto de
200 arquivos.

**Duas linhas diferentes, e as duas estão certas**: `e.line` é onde o
erro **nasceu**; `quadro["line"]` é onde a **chamada** foi feita. Para
consertar você quer a primeira; para entender por que aquela ação
recebeu aquele argumento, a segunda.

### 8.3 Hierarquia de erros

| Tipo | Quando ocorre |
|------|---------------|
| `SyncError` | indentação inconsistente ou tab |
| `LexError` | caractere inválido, texto não terminado |
| `ParseError` | sintaxe inválida |
| `RuntimeError_` | divisão por zero, `assert` falso, operação inválida |
| `TypeError_` | tipo incompatível, aridade errada |
| `NameError_` | nome não definido |
| `IndexError_` | índice ou chave fora de alcance |
| `ImportError_` | módulo não encontrado |
| `TriggerError` | lançado por `trigger`, `guard`, `validate` |
| `StackOverflowError_` | recursão além de 1000 quadros |

### 8.4 Lançar e propagar

| Forma | Efeito |
|-------|--------|
| `trigger <expr>` | lança `TriggerError` com a mensagem |
| `guard <cond>, <msg>` | lança se a condição for falsa |
| `guard <cond> otherwise: bloco` | roda o bloco e **sai da ação** |
| `validate <expr>, <msg>` | lança se o valor for falso |
| `validate <expr> otherwise: bloco` | roda o bloco e sai da ação |
| `propagate <expr>` | relança |
| `assert <cond>, <msg>` | lança `RuntimeError_` se falso |

### 8.5 retry

```
retry <n> ":" bloco [ ( handle | recover ) [nome] ":" bloco ]
```

Tenta o bloco até `n` vezes. Se todas falharem, o handler roda com o último erro.

---

## 9. Pipelines

```
<expressão> { ">>" <operação> }
```

| Operação | Forma inline | Forma por referência |
|----------|--------------|----------------------|
| `sift` | `sift p: condição` | `sift nome_da_ação` |
| `morph` | `morph p: expressão` | `morph nome_da_ação` |
| `distill` | `distill acc, v: expr [inicial]` | `distill nome inicial` |

```dataforge
dados := [50, 120, 300, 90]
out dados
    >> sift v: v bigger 100
    >> morph v: v * 1.1
    >> distill acc, v: acc + v 0
```

Sem valor inicial, `distill` usa o primeiro elemento como acumulador.

#### Os seis verbos de quadro

Sobre um [`Quadro`](https://dataforge.estevamsouza.com.br/docs/dados/quadro) —
ou sobre um cluster de vaults, que é o que `IO.read_csv(c, yes)` e
`Database.query` devolvem — o mesmo `>>` aceita mais seis operações:

| Operação | Forma | Devolve |
|----------|-------|---------|
| `onde` | `onde <expressão>` | quadro |
| `pegar` | `pegar col [, col…]` | quadro |
| `sem` | `sem col [, col…]` | quadro |
| `ordenar` | `ordenar col [desc]` | quadro |
| `agrupar` | `agrupar col [, col…]` | **agrupamento** |
| `resumir` | `resumir <vault>` | quadro |

```dataforge
adopt Arcane.Quadro as Q
vendas := Q.de_vaults([{"produto": "cafe", "valor": 120.0},
                       {"produto": "cha", "valor": 60.0}])

resumo := vendas
    >> onde valor bigger 50
    >> agrupar produto
    >> resumir {"valor": "soma"}
    >> ordenar valor desc
```

Três regras governam os seis:

1. **As palavras são contextuais**, como as onze do Kiln: valem só logo
   depois de um `>>`, e continuam livres como nome em todo o resto. Uma
   coluna se escreve nua (`agrupar cidade`) ou entre aspas
   (`agrupar "Valor Total"`), porque nem todo cabeçalho de CSV é um
   identificador válido.

2. **Dentro de um `onde`, um nome nu é uma COLUNA**, e ela vence um nome
   de fora com o mesmo nome. O escopo externo continua alcançável para
   tudo o que não for coluna — `onde valor bigger limite` funciona.

3. **Comparar com `void` não faz a linha passar**, em vez de levantar. É
   a lógica de três valores do SQL: o desconhecido não é nem maior nem
   menor. Só essa falha é engolida — uma coluna que não existe, uma ação
   que quebra ou uma divisão por zero continuam subindo.

`agrupar` é o único que não devolve quadro: um agrupamento não tem forma
retangular até alguém dizer "média de quê". Depois dele vem `resumir`, e
qualquer outro verbo ali diz isso.

#### Dentro de `lambda`, com parênteses

O corpo do lambda liga **mais forte** que `>>`:

```dataforge
f := lambda => (xs >> morph x: x * 2)      // certo
```

Sem os parênteses, `lambda => xs >> morph …` canaliza o **lambda**, e
não `xs` — o erro diz isso e mostra a linha corrigida.

#### A fonte precisa ser uma coleção

`Cluster`, `Vault` (as chaves), `String` (os caracteres), `range`, e
qualquer objeto iterável — inclusive um que venha da ponte para o
Python. `void` é recusado com a saída: `(x ?? []) >> morph …`.

---

## 10. Módulos

```
adopt <Nome>[.<Sub>] [ as <alias> ]
relay <nome> {"," <nome>}
```

Resolução, nesta ordem:
1. módulo já carregado (cache);
2. biblioteca padrão (`Arcane.*` e os nomes curtos);
3. arquivo `<caminho>.df` ou `<caminho>/main.df` relativo ao diretório atual.

Não encontrando, dispara `ImportError_` listando os módulos disponíveis.

`relay` documenta o que o módulo exporta. Na implementação atual, todas as
variáveis de nível superior do arquivo ficam acessíveis pelo alias.

### 10.1 O que o analisador confere através do `adopt`

O `check` lê o outro arquivo — com lexer e parser, **sem executá-lo** — e
cobra três coisas antes de rodar:

```dataforge
adopt ./pedido as P

p := P.criar(1, "Ana")

out p.clientte        // erro: Record 'P.Pedido' has no field 'clientte'
q := P.criar(1)       // erro: 'P.criar' takes 2 argument(s), got 1
P.apagar(1)           // erro: module 'P' has no 'apagar'
P.criar(1, 2)         // erro: Parameter 'cliente' expects String, got Integer
```

O primeiro e o último dependem das declarações de tipo: uma ação que
declara `-> Tipo` leva o tipo **através** da fronteira, e uma que declara
`param: Tipo` tem cada argumento conferido — com a linha onde ela foi
declarada, no outro arquivo. Sem as declarações, o analisador cala: ele
só acusa o que consegue provar.

Ele também cala, inteiro, quando a **superfície** do outro arquivo não é
confiável: se ele não compila, se há ciclo de import, se a profundidade
(4 níveis) acaba, ou se o `relay` nomeia algo que só existe em execução.
Um falso alarme é pior que um silêncio.

---

## 11. Concorrência

| Construção | Semântica |
|------------|-----------|
| `async action f():` | chamá-la **começa** o trabalho numa thread e devolve uma tarefa |
| `await <expr>` | espera a tarefa terminar e entrega o valor |
| `await [t1, t2, …]` | espera **todas**; elas já corriam desde a chamada |
| `thread: bloco` | roda o bloco em uma thread daemon |
| `parallel: bloco` | roda cada **tarefa** numa thread e **espera todas**; um erro volta na linha do bloco |
| `thread:` dentro de `parallel` | agrupa instruções numa tarefa só, que roda em ordem |
| nome criado **numa** tarefa do `parallel` | vale depois do bloco: `parallel:` com `vendas := baixar("vendas")` deixa `vendas` pronto para a linha seguinte. Um nome criado por **duas** tarefas continua local a cada uma |
| `parallel processos: bloco` | cada linha (`nome := acao(args)`, `acao(args)` ou `M.acao(args)`) roda num **processo** — usa os núcleos; os argumentos são avaliados antes, em ordem; `processos` é contextual |
| `channel nome` | cria uma fila FIFO com trava |
| `nome.send(v)` / `nome.receive()` | escreve / lê — devolve `void` **na hora** se vazio |
| `nome.receive(ms)` | espera até `ms` milissegundos pelo próximo item; expirado, `void` |
| `nome.receive(void)` | espera o que for preciso |
| `len(nome)` / `nome.pending()` | quantos itens há agora — uma foto, não uma promessa |
| `wait <ms>` | dorme pelo número de milissegundos |
| `stream <expr>` | cria um stream a partir de uma coleção |
| `observe v in fonte: bloco` | itera a fonte; aceita `halt` e `skip` |
| `pulse <evento>[, <dado>]` | emite um evento |

> **Limitação:** não há sincronização automática de variáveis
> compartilhadas entre threads. Medido: quatro threads somando 20 mil
> vezes na mesma variável entregaram **40.425 de 80.000**.
>
> `x := x + 1` são três passos — ler, somar, escrever — e o
> interpretador pode trocar de thread entre eles. O `check` **avisa**
> (`escrita-concorrente`) quando um `thread` ou `parallel` escreve num
> nome que vem de fora.
>
> As três saídas, em `Arcane.Concurrent`:

| Para | Use |
|------|-----|
| somar | `contador()` — atômico |
| um bloco inteiro | `mutex()` |
| passar o valor adiante | `canal()`, ou o `channel` da linguagem |

```dataforge
adopt Arcane.Concurrent as Conc

c := Conc.contador()

action bater():
    cycle i from 1 to 2000:
        c.somar(1)

parallel:
    bater()
    bater()

assert c.valor() is 4000      // fecha, sempre
```

---

## 11.5 Recursos do DataForge 4.0

### 11.5.1 Interpolação de strings

```ebnf
$"texto {expressao} texto"
$"""multilinha com {valor}"""
```

Prefixo `$` liga a interpolação; `{{` e `}}` escapam chaves literais. Qualquer
expressão cabe dentro das chaves, e a conversão usa as mesmas regras de `out`.

### 11.5.2 Expressão condicional (ternário)

```
<valor> "given" <condição> "otherwise" <alternativa>
```

```ebnf
rotulo := "par" given n % 2 is 0 otherwise "impar"
```

Associa à direita, então encadeia:

```ebnf
x := "a" given c1 otherwise "b" given c2 otherwise "c"
```

Não se aplica em contexto de padrão — lá as guardas usam `when`.

### 11.5.3 Coalescência e acesso seguro

```ebnf
a ?? b            # b apenas se a for void
obj?.membro       # void se obj for void
obj?.metodo()     # idem
```

Só `void` dispara a alternativa. `no`, `0` e `""` são valores, e passam.

### 11.5.4 Pertinência

```ebnf
x in colecao
x not in colecao
```

Funciona em `Cluster` (elemento), `Vault` (chave), `String` (subtexto), `Record`
(nome de campo) e `Stream` (consome).

#### Apagar uma chave

`remove` e `pop` valem para os dois, e o segundo argumento muda de sentido:
num `Cluster` é o **valor**, num `Vault` é a **chave**.

```dataforge
v := {"a": 1, "b": 2}
remove(v, "a")            // apaga NO LUGAR; devolve o vault
assert v is {"b": 2}
remove(v, "nao-existe")   // silencioso: quem remove quer o estado final
assert pop(v, "b") is 2   // pop DEVOLVE o valor, e por isso exige a chave
assert v is {}
```

`pop` de uma chave ausente levanta `KeyError`. A assimetria é de propósito:
devolver `void` calado esconderia a diferença entre "a chave valia `void`" e
"a chave não estava lá". `remove` não devolve valor, e aí já não importa.

Os métodos `v.remove("a")` e `v.pop("b")` são as mesmas operações, com o
mesmo sentido. O método `v.delete("a")` faz o mesmo que `remove(v, "a")`. `omit(v, "a")`
devolve uma **cópia** sem a chave, e não mexe no original.

### 11.5.5 Spread e rest

| Posição | Significa | Exemplo |
|---------|-----------|---------|
| esquerda do `:=` | coleta | `a, ...resto := lista` |
| dentro de `[…]` | expande | `[...a, ...b]` |
| dentro de `{…}` | expande (último vence) | `{...padrao, ...usuario}` |
| numa chamada | expande argumentos | `f(...args)` |

Só um `...rest` por desestruturação.

### 11.5.6 Desestruturação

```
<nome> {"," <nome>} ":=" <expressão>          // por posição
"{" <nome> {"," <nome>} "}" ":=" <expressão>  // por nome
```

```ebnf
a, b := [1, 2]
a, ...resto := lista
a, b := b, a                       # troca
{nome, idade} := registro          # record, vault ou instância
```

Quantidade incompatível dispara `RuntimeError_`; chave ausente, `NameError_`.

### 11.5.7 Compreensões

```
"[" <expr> {"cycle" <nome> "in" <fonte> ["given" <cond>]} "]"
"{" <chave> ":" <valor> {"cycle" …} "}"
```

```ebnf
[n * 2 cycle n in nums given n bigger 0]
{k: v cycle k in chaves}
[a + b cycle a in xs cycle b in ys]     # o da direita gira mais rápido
```

A variável do `cycle` não vaza para fora da compreensão.

### 11.5.8 Records

```
"record" Nome ":"
    <campo> ":" <Tipo> [":=" <padrão>]
    ["action" …]
```

Características:

- **imutável** — atribuir a um campo é erro
- **igualdade estrutural** — mesmos valores, mesmo record
- construção posicional ou nomeada, com tipos verificados
- `registro with {"campo": valor}` produz uma cópia alterada
- `toString` é usado por `out` e `str()`
- `typeof` devolve o nome do record

### 11.5.9 Enums

```
"enum" Nome ":"
    <MEMBRO> [":=" <valor>]
    ["action" …]
```

Cada membro expõe `.name`, `.value` (padrão: o nome) e `.index`.

O enum expõe `names()`, `values()`, `members()`, `count()`, `has(n)`,
`from_name(n)` e `from_value(v)` — as duas últimas devolvem `void` se não achar.

### 11.5.10 Pattern matching

```
"point" <padrão> ["when" <guarda>] ":" bloco
```

| Padrão | Casa com | Exemplo |
|--------|----------|---------|
| literal | igualdade | `point 0` |
| captura (minúscula) | qualquer coisa, liga o nome | `point n` |
| tipo (Maiúscula) | o tipo | `point Integer` |
| curinga | qualquer coisa | `point _` |
| valor nomeado | igualdade | `point Status.Ativo` |
| sequência | lista, por comprimento | `point [a, b]`, `point [x, ...r]` |
| mapa | vault/record, **parcial** | `point {"k": v}` |
| record posicional | tipo + campos na ordem | `point Ponto(x, y)` |
| record nomeado | tipo + campos por nome | `point Ponto(y := 0)` |
| record de outro módulo | o mesmo, pelo apelido | `point M.Ponto(x, y)` |
| alternativa | qualquer uma | `point 1 or 2` |
| apelido | liga o valor inteiro | `point [a, b] as tudo` |

Regras:

- testados **de cima para baixo**; o primeiro que casa vence
- `when` falso faz o `match` **continuar** para o próximo `point`
- padrão de sequência não casa com `Vault`, e vice-versa
- padrão de mapa é parcial: chaves extras não impedem o casamento

### 11.5.11 Generators

```
"stream" "action" nome "(" params ")" ":" bloco
"emit" <expressão>
```

Um `stream action` devolve um `Stream` **preguiçoso**: nada executa até alguém
pedir um item. Por isso um `persist yes:` com `emit` dentro é legítimo.

| Método | Devolve |
|--------|---------|
| `to_cluster()` | tudo, como lista |
| `take(n)` | os `n` primeiros, como lista |
| `next()` | o próximo, ou `void` |
| `count()` | quantos itens |
| `first()` | o primeiro, ou `void` |
| `map(f)` / `filter(f)` | **outro stream**, preguiçoso |
| `skip(n)` | outro stream, sem os `n` primeiros |
| `enumerate([inicio])` | outro stream, de `[i, item]` |
| `reduce(f[, inicial])` | os itens dobrados num valor só |
| `reset()` | reinicia o `next()` |

`map`, `filter`, `skip` e `enumerate` não produzem item nenhum: devolvem um
stream, encadeiam entre si, e valem num stream infinito. Quem materializa é
`take(n)` ou `to_cluster()` — e `take(n)` para no item `n`, sem produzir o
seguinte.

`yield` dentro de um `stream action` encerra a produção. Fora de um
`stream action`, `emit` é um alias histórico de `out`.

### 11.5.12 Módulos

```
"adopt" <Caminho> ["as" <alias>]
"adopt" <Caminho> "." "{" <nome> ["as" <apelido>] {"," …} "}"
"adopt" "{" <nome> ["as" <apelido>] {"," …} "}" "from" <Caminho>
"adopt" "*" "from" <Caminho>
"adopt" "(" <expressão> ")"                       (expressão)
"relay" <nome> ["as" <exportado>] {"," …}
"relay" "from" <Caminho>
"relay" "{" <nome> ["as" <exportado>] {"," …} "}" "from" <Caminho>
```

`<Caminho>` é um nome (`Arcane.Math`, `lib.util`), um relativo (`./util`,
`../lib/x`), um a partir da **raiz do projeto** (`@/lib/util` — a pasta do
`forge.toml`), uma ponte (`Python.numpy`, `JS.lodash`) ou um arquivo de outra
linguagem (`./soma.rs`, `./fib.go`, `./mat.c`, `./vet.cpp`, `./calc.mjs`,
`./tipos.ts` — ver `/docs/tecnicas/interoperabilidade`).

Resolução, nesta ordem: ponte → cache → biblioteca padrão → arquivo **relativo ao
arquivo que importa** → a raiz do projeto → o diretório atual → `forge_modules/`.
O cache é pelo **caminho real** do arquivo: `./config` pedido de duas pastas são
dois módulos. `adopt(expr)` usa a mesma resolução, em execução, e devolve o mesmo
objeto que o `adopt` estático.

`relay` controla o que sai: sem nenhum, o módulo exporta tudo do nível superior;
com pelo menos um, só os nomes listados. Importes circulares são detectados e
disparam `ImportError_`.

---

## 12. Gramática (EBNF)

```ebnf
programa       = { instrução } ;

instrução      = decl_var | decl_destr | decl_steady | decl_shadow | decl_static
               | decl_ação | decl_blueprint | decl_trait | decl_contract
               | decl_augment | decl_record | decl_enum | decl_tipo
               | expects | promises
               | adopt | relay
               | condicional | seleção_match | laço
               | bloco_erro | concorrência
               | out | emit | yield | halt | skip | trigger | assert
               | delete | wait | inspect | expressão ;

decl_var       = identificador [ ":" tipo ] ":=" expressão
               | alvo ( "+=" | "-=" | "*=" | "/=" | "%=" ) expressão ;
decl_destr     = alvos_pos ":=" expressão { "," expressão }
               | "{" alvos_nom "}" ":=" expressão ;
alvos_pos      = alvo_destr { "," alvo_destr } ;
alvos_nom      = alvo_destr { "," alvo_destr } ;
alvo_destr     = [ "..." ] identificador ;

decl_record    = "record" identificador [ genéricos ] ":" NEWLINE INDENT
                 { campo_record | decl_ação } DEDENT ;
campo_record   = identificador ":" tipo [ ":=" expressão ] NEWLINE ;
decl_enum      = "enum" identificador [ genéricos ] ":" NEWLINE INDENT
                 { membro_enum | decl_ação } DEDENT ;
membro_enum    = identificador [ ":=" expressão ] NEWLINE ;
decl_steady    = "steady" identificador ":=" expressão ;
decl_shadow    = "shadow" identificador ":=" expressão ;
decl_static    = "static" [ "steady" ] identificador [ ":" tipo ] ":=" expressão ;

decl_ação      = { "mark" "@" identificador [ "(" args ")" ] }
                 [ "overload" ] [ "async" | "stream" ] "action" identificador
                 [ genéricos ] "(" [ params ] ")" [ "->" tipo ] ":" bloco ;
decl_tipo      = [ "opaque" ] "type" Identificador [ genéricos ] ":=" tipo_comp
                 [ "where" expressão ] NEWLINE ;
tipo_comp      = tipo { "|" tipo } | tipo { "&" tipo } ;
tupla          = "(" [ expressão { "," expressão } [ "," ] ] ")" ;
genéricos      = "<" genérico { "," genérico } ">" ;
genérico       = Identificador [ "extends" tipo ] | NÚMERO ;
params         = param { "," param } ;
param          = identificador [ ":" tipo ] [ ":=" expressão ] ;

decl_blueprint = { "abstract" | "final" | "sealed" | "meta" }
                 "blueprint" identificador [ genéricos ] [ "(" [ params ] ")" ]
                 [ "extends" nomes ] [ "with" nomes ] [ "using" nome ]
                 ":" NEWLINE INDENT { membro } DEDENT ;
membro         = { decorador } { modificador }
                 ( decl_ação | propriedade | campo | decl_blueprint | decl_static )
               | "operator" operador "(" identificador ")" ":" bloco
               | "slots" nomes
               | "invariant" expressão [ "," expressão ]
               | instrução ;
modificador    = "private" | "protected" | "internal" | "static" | "abstract"
               | "final" | "override" | "overload" | "exclusive"
               | "readonly" | "lazy" ;
propriedade    = ( "get" | "set" ) identificador "(" [ identificador ] ")"
                 [ "->" tipo ] ":" bloco ;
campo          = identificador ( ":" tipo [ ":=" expressão ] | ":=" expressão ) ;
decl_trait     = "trait" identificador [ genéricos ] [ "extends" nomes ]
                 ":" bloco ;
decl_contract  = "contract" identificador [ genéricos ] [ "extends" nomes ] ":"
                 NEWLINE INDENT { assinatura } DEDENT ;
assinatura     = [ "async" | "stream" ] "action" identificador [ genéricos ]
                 "(" [ params ] ")" [ "->" tipo ] NEWLINE
               | "get" identificador "(" ")" [ "->" tipo ] NEWLINE ;
decl_augment   = "augment" nome ":" NEWLINE INDENT { membro } DEDENT ;
expects        = "expects" expressão [ "," expressão ] ;
promises       = "promises" expressão [ "," expressão ] ;   (* no topo da ação *)
before         = "before" "(" expressão ")" ;                (* dentro de promises *)

adopt          = "adopt" caminho [ "as" identificador ]
               | "adopt" caminho "." seleção
               | "adopt" seleção "from" caminho
               | "adopt" "*" "from" caminho ;
adopt_dinamico = "adopt" "(" expressão ")" ;               (* expressão *)
seleção        = "{" sel_item { "," sel_item } "}" ;
sel_item       = identificador [ "as" identificador ] ;
relay          = "relay" nomes
               | "relay" "from" caminho
               | "relay" seleção "from" caminho ;
emit           = "emit" expressão { "," expressão } ;

condicional    = "given" expressão ":" bloco
                 { "orif" expressão ":" bloco }
                 [ "otherwise" ":" bloco ] ;
seleção_match  = "match" expressão ":" NEWLINE INDENT
                 { "point" padrão [ "when" expressão ] ":" bloco }
                 [ "default" ":" bloco ] DEDENT ;

padrão         = padrão_alt [ "as" identificador ] ;
padrão_alt     = padrão_base { "or" padrão_base } ;
padrão_base    = literal
               | "_"
               | identificador                          (* minúscula: captura *)
               | Identificador                          (* Maiúscula: tipo *)
               | Identificador "(" [ sub_padrões ] ")"  (* record por posição/nome *)
               | Identificador "." nome "(" [ sub_padrões ] ")"  (* record de outro módulo *)
               | Identificador { "." nome }             (* valor nomeado *)
               | "[" [ padrão_seq ] "]"
               | "{" [ padrão_mapa ] "}" ;
sub_padrões    = ( padrão | identificador ":=" padrão )
                 { "," ( padrão | identificador ":=" padrão ) } ;
padrão_seq     = ( padrão | "..." [ identificador ] )
                 { "," ( padrão | "..." [ identificador ] ) } ;
padrão_mapa    = ( primário ":" padrão | "..." [ identificador ] )
                 { "," ( primário ":" padrão | "..." [ identificador ] ) } ;

laço           = "cycle" identificador "from" expressão "to" expressão
                     [ "step" expressão ] ":" bloco
               | "cycle" identificador "in" expressão ":" bloco
               | "persist" expressão ":" bloco
               | "perform" ":" bloco "persist" expressão ;

bloco_erro     = "monitor" ":" bloco
                 { "handle" [ tipo [ "as" identificador ] | identificador ]
                   ":" bloco }
                 [ "ensure" ":" bloco ]
               | "retry" expressão ":" bloco
                 [ ( "handle" | "recover" ) [ identificador ] ":" bloco ]
               | "guard" expressão ( [ "," expressão ] | "otherwise" ":" bloco )
               | "validate" expressão ( [ "," expressão ] | "otherwise" ":" bloco )
               | "propagate" [ expressão ]
               | "defer" ":" bloco ;

concorrência   = "thread" ":" bloco
               | "parallel" [ "processos" | "processes" ] ":" bloco
               | "channel" identificador
               | "observe" identificador "in" expressão ":" bloco
               | "pulse" expressão [ "," expressão ] ;

expressão      = pipeline ;
pipeline       = ternário { ">>" op_pipeline } ;
ternário       = coalescência [ "given" coalescência "otherwise" ternário ] ;
coalescência   = ou { "??" ou } ;
op_pipeline    = "sift"    ( identificador ":" ou | identificador )
               | "morph"   ( identificador ":" ou | identificador )
               | "distill" ( identificador [ "," ] identificador ":" ou [ ou ]
                           | identificador ou ) ;
ou             = e { "or" e } ;
e              = negação { "and" negação } ;
negação        = [ "not" ] comparação ;
comparação     = adição ( [ "not" ] "in" adição
                        | { op_comp adição } ) ;
adição         = multiplicação { ( "+" | "-" ) multiplicação } ;
multiplicação  = unário { ( "*" | "/" | "%" | "~/" | "//" ) unário } ;
unário         = ( "+" | "-" | "not" ) unário | potência ;
potência       = posfixo [ "**" unário ] ;
posfixo        = primário { "." nome | "?." nome
                          | "[" índice "]" | "(" args ")"
                          | "with" dicionário } ;
índice         = expressão | [expressão] ":" [expressão] [ ":" [expressão] ] ;

primário       = literal | interpolada | identificador | "(" expressão ")"
               | tupla
               | lista | dicionário | lambda
               | compreensão_lista | compreensão_vault
               | "self" | "root"
               | ( "spawn" | "forge" ) posfixo
               | "typeof" unário
               | "cast" unário "as" identificador
               | "await" expressão
               | "stream" ou
               | "in" [ texto ]
               | "frame" primário
               | "train" posfixo "using" expressão
               | "predict" posfixo "using" expressão ;

lambda         = "lambda" [ params_lambda ] ( ":" | "=>" ) ou ;
interpolada    = "$" '"' { texto | "{" expressão "}" } '"' ;
lista          = "[" [ elemento { "," elemento } ] "]" ;
elemento       = expressão | "..." expressão ;
dicionário     = "{" [ par_ou_spread { "," par_ou_spread } ] "}" ;
par_ou_spread  = expressão ":" expressão | "..." expressão ;

compreensão_lista = "[" expressão cláusulas "]" ;
compreensão_vault = "{" expressão ":" expressão cláusulas "}" ;
cláusulas      = cláusula { cláusula } ;
cláusula       = "cycle" identificador { "," identificador }
                 "in" expressão [ "given" expressão ] ;

args           = ( expressão | "..." expressão
                 | identificador ":=" expressão )
                 { "," ( expressão | "..." expressão
                       | identificador ":=" expressão ) } ;

bloco          = NEWLINE INDENT { instrução } DEDENT ;
```

---

## 13. Funções embutidas

Disponíveis sem `adopt`. São 228 nomes, agrupados por tema:

**Tipos e conversão** — `len` `type` `str` `repr` `int` `float` `bool` `cluster`
`vault` `linhagem` `e_um`
`range` `cast`

`str` é o texto para quem **lê**; `repr` é o texto para quem **depura** —
o que se cola de volta no código. `str("oi  ")` é `oi  `, e
`repr("oi  ")` é `"oi  "`: num log, a segunda forma mostra o espaço que
sobrou no fim. Num objeto, `repr` pede o mágico de depuração e recua para o de
leitura quando não há — ver §7.

**Texto** — `join` `split` `strip` `lstrip` `rstrip` `upper` `lower` `title`
`capitalize` `swapcase` `center` `ljust` `rjust` `zfill` `replace` `startswith`
`endswith` `find` `rfind` `index_of` `last_index_of` `char_at` `substring`
`isalpha` `isdigit` `isalnum` `isspace` `isupper` `islower` `istitle`
`isnumeric` `isascii` `repeat` `reverse_str` `trim` `pad_start` `pad_end`
`includes` `concat` `char` `ord` `encode` `decode` `format` `count_str`
`expandtabs` `partition` `rpartition` `splitlines` `removeprefix` `removesuffix`
`words` `lines` `template`

**Regex** — `regex_match` `regex_search` `regex_findall` `regex_sub`
`regex_split` `regex_test` `regex_count` `regex_extract`

**Matemática** — `abs` `min` `max` `sum` `round` `floor` `ceil` `sqrt` `cbrt`
`pow` `log` `log2` `log10` `exp` `sin` `cos` `tan` `asin` `acos` `atan` `atan2`
`degrees` `radians` `hypot` `factorial` `gcd` `lcm` `comb` `perm` `clamp` `lerp`
`sign` `is_nan` `is_inf` `is_finite`

**Estatística** — `mean` `median` `stdev` `variance` `mode` `percentile`
`random` `randint` `choice` `shuffle` `sample`

**Coleções** — `sorted` `reversed` `enumerate` `zip` `append` `pop` `insert`
`remove` `keys` `values` `items` `contains` `flatten` `unique` `count` `index`
`slice` `first` `last` `take` `drop` `chunk` `interleave` `rotate` `unzip`
`merge_dicts` `invert_dict` `pick` `omit` `deep_copy` `frequencies`

**Funcional** — `map` `filter` `reduce` `compose` `pipe_fn` `partial` `curry`
`memoize` `once` `tap` `identity` `constantly` `complement` `every` `some`
`none_of` `find_first` `find_last` `flat_map` `scan` `zip_with` `chain`
`product` `permutations` `combinations` `repeat_val` `accumulate`

**Sistema** — `input` `set` `time` `sleep` `timestamp` `exists` `freeze` `thaw` `hash` `id`
`uuid` `to_json` `from_json` `hash_md5` `hash_sha256` `base64_encode`
`base64_decode` `env_var`

**Predicados** — `is_empty` `is_string` `is_number` `is_integer` `is_float`
`is_boolean` `is_list` `is_dict` `is_void` `is_callable` `coalesce` `default`
`default_val` `assert_type` `validate` `instanceof`

**Introspecção** — `has_method` `has_field` `get_fields` `get_methods` `get_mro`
`get_parent` `class_name`

**Constantes globais** — `PI` `E` `TAU` `INF` `NAN` `MAX_INT` `MIN_INT`
`NEWLINE` `TAB` `EMPTY`

---

## 14. Semântica de valores

- **Inteiros** têm precisão arbitrária.
- **Textos** são imutáveis; métodos devolvem cópias.
- **Clusters e vaults** são mutáveis e passados por referência.
- `/` sempre devolve `Float`; `~/` devolve `Integer` para operandos inteiros.
- Divisão por zero (`/`, `~/`) dispara `RuntimeError_`.
- `+` com um operando texto converte o outro para texto.
- Índices negativos contam a partir do fim.
- Em contexto booleano: `void`, `no`, `0`, `""`, `[]` e `{}` são falsos.

---

## 15. Notas de implementação

- Interpretador de árvore (tree-walking), sem bytecode. O corpo das ações e
  do programa é compilado para fechamentos Python na primeira execução, o
  que tira o despacho do caminho quente (1,5× a 1,8× conforme a carga).
- Python 3.10+, sem dependências externas.
- Ordem: lexer (`lexer.py`) → parser recursivo descendente (`parser.py`) →
  interpretador (`interpreter.py`).
- Escopos formam uma cadeia (`environment.py`); a busca sobe até o global.
- Não há verificação estática antes da execução: `dataforge check` valida apenas
  a sintaxe.
