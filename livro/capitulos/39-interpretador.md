# Por dentro do interpretador

O capítulo {{cap:01-linguagens}} apresentou o caminho que um programa percorre: texto,
tokens, árvore, análise, execução. Este capítulo abre cada etapa. Primeiro
olhamos o que o próprio DataForge faz com um programa, usando as
ferramentas que mostram as representações intermediárias. Depois
construímos, em DataForge, um interpretador completo para uma linguagem
pequena, com as mesmas peças do interpretador de verdade: lexer, parser,
árvore e avaliador. Ao fim, você saberá como uma linguagem de programação
funciona, e terá escrito uma.

## O caminho de um programa, visto de perto

O comando `dataforge ir` mostra cada fase do processamento de um
arquivo. Para este programa de três linhas:

```dataforge arquivo=exemplo.df
total := 2 + 3 * 4
given total bigger 10:
    out "grande"
```

### Fase 1: o lexer e os tokens

```console executa
$ dataforge ir exemplo.df --fase=tokens
```

O **lexer** (`lexer.py`) leu os caracteres e os agrupou em **tokens**,
cada um com o tipo, o valor e a posição (linha e coluna). Repare em três
coisas:

- Os espaços sumiram: eles separam tokens, mas não são tokens.
- `bigger` virou um token do tipo `BIGGER`, e `total` um `IDENTIFIER`:
  o lexer consulta a tabela de **palavras reservadas** (`KEYWORDS`, em
  `tokens.py`) para decidir.
- A indentação virou tokens **`INDENT`** e **`DEDENT`**. É assim que uma
  linguagem com blocos por recuo funciona: o lexer mantém uma pilha das
  indentações abertas, emite `INDENT` quando a linha recua mais que a
  anterior e um `DEDENT` para cada nível que fecha. Para o parser, os
  dois tokens são exatamente como as chaves `{` e `}` de outras
  linguagens.

O lexer também é quem decide se `//` é comentário ou divisão (as nove
regras do apêndice C), e quem entende os textos interpolados, guardando
as partes `{…}` para serem analisadas como expressões.

### Fase 2: o parser e a árvore

O **parser** (`parser.py`) lê a sequência de tokens e monta a **árvore
sintática abstrata** (AST). Cada nó é uma classe de `ast_nodes.py`:
`Assignment`, `GivenBlock`, `BinaryOp`, `IntegerLiteral`. A expressão
`2 + 3 * 4` vira esta árvore:

```text
Assignment
├── target: total
└── value: BinaryOp (+)
    ├── left:  IntegerLiteral 2
    └── right: BinaryOp (*)
        ├── left:  IntegerLiteral 3
        └── right: IntegerLiteral 4
```

A precedência (a multiplicação antes da soma) não está escrita em lugar
nenhum da árvore: ela **é a forma** da árvore. A soma está acima, a
multiplicação abaixo, e como a avaliação começa pelas folhas, a
multiplicação acontece primeiro.

O parser do DataForge é **recursivo descendente**: há uma função para
cada nível de precedência, e cada uma chama a do nível de cima para ler
os seus operandos. O trecho real que lê somas e multiplicações:

```python
def parse_addition(self):
    left = self.parse_multiplication()
    while self.current().type in (TokenType.PLUS, TokenType.MINUS):
        op = self.advance().value
        right = self.parse_multiplication()
        left = ast.BinaryOp(left=left, op=op, right=right, ...)
    return left

def parse_multiplication(self):
    left = self.parse_unary()
    while self.current().type in (TokenType.STAR, TokenType.SLASH, ...):
        op = self.advance().value
        right = self.parse_unary()
        left = ast.BinaryOp(left=left, op=op, right=right, ...)
    return left
```

`parse_addition` pede a `parse_multiplication` cada operando, e por isso
uma multiplicação inteira vira **um** operando da soma. O laço `while`
faz a associatividade à esquerda: `10 - 3 - 2` é `(10 - 3) - 2`. Essa
técnica, uma função por nível, é a forma mais clara de escrever um
parser, e é a que você vai usar na segunda metade deste capítulo.

### Fase 3: o grafo de fluxo

Para analisar o programa, a árvore é transformada num **grafo de fluxo
de controle**: os trechos que sempre rodam juntos viram **blocos
básicos**, e as arestas mostram para onde a execução pode ir.

```console executa
$ dataforge ir exemplo.df --fase=mir
```

O `given` partiu o programa em três blocos: a entrada termina com a
comparação e tem duas saídas, uma para o bloco do `out` (sim) e outra
direto para a junção (não). Sobre esse grafo, o analisador calcula
coisas que a árvore sozinha não mostra:

```console executa
$ dataforge ir exemplo.df --fase=analises
```

A análise de **constantes** provou que `total` vale 14 sem executar o
programa, seguindo o grafo. É esse tipo de raciocínio que permite ao
`check` acusar um laço que nunca roda ou um ramo morto.

### Fase 4: SSA

Uma representação usada em todos os compiladores modernos é a **SSA**
(*static single assignment*): cada nome recebe valor **uma única vez**.
Quando o mesmo nome é atribuído em dois lugares, ele vira duas versões
numeradas; onde dois caminhos se encontram, uma função **φ** (fi)
escolhe a versão conforme o caminho de onde a execução veio.

```dataforge arquivo=ssa.df
x := 1
given yes:
    x := 2
otherwise:
    x := 3
out x
```

```console executa
$ dataforge ir ssa.df --fase=ssa
```

`x` virou quatro versões: `x₁` (a inicial), `x₂` e `x₃` (uma por ramo),
e `x₄ := φ(x₂, x₃)` na junção. Com a condição sendo `yes`, a análise
provou que o ramo do `otherwise` nunca roda, e que `x₄` vale 2. A SSA
torna esse tipo de prova simples, porque cada versão tem um único lugar
onde nasce.

### Fase 5: a execução

O **interpretador** (`interpreter.py`) percorre a árvore e executa cada
nó. O despacho é por tipo do nó: um `BinaryOp` é avaliado por
`eval_BinaryOp`, um `GivenBlock` é executado por `exec_GivenBlock`. O
método central, de verdade:

```python
def evaluate(self, node, env):
    classe = node.__class__
    metodo = self._tabela_eval.get(classe)
    ...
    return metodo(node, env)

def eval_IntegerLiteral(self, node, env):
    return node.value
```

Os nomes vivem em **ambientes** (`environment.py`): cada escopo é um
dicionário com um ponteiro para o escopo de fora. Procurar um nome é
subir essa cadeia até achar:

```python
def get(self, name):
    escopo = self
    while escopo is not None:
        variaveis = escopo.variables
        if name in variaveis:
            return variaveis[name]
        escopo = escopo.parent
    ...
```

Uma closure (capítulo {{cap:09-acoes}}) é exatamente isto: uma ação que guarda o
ponteiro para o ambiente em que nasceu, e por isso continua enxergando
os nomes dele depois que a ação de fora terminou.

### O compilador de fechamentos

Percorrer a árvore a cada execução tem um custo: para cada nó, consultar
a tabela de despacho, ler os campos, chamar o método. Num laço que roda
um milhão de vezes, isso se repete um milhão de vezes. O DataForge faz
uma otimização: na primeira vez que o corpo de uma ação roda, ele é
transformado numa árvore de **funções Python prontas** (fechamentos),
uma por nó, que já sabem o que fazer sem consultar nada. Executar passa
a ser chamar funções.

```console executa
$ dataforge ir exemplo.df --fase=lir
```

Todos os nós deste programa viraram fechamentos. Os que não sabem ser
compilados **recuam** para o interpretador de árvore, com o mesmo
resultado, só mais lentos. A técnica dá um ganho de 1,5 a 1,8 vezes,
medido, e é a razão de o DataForge, apesar de interpretado, ter um
desempenho razoável.

## Construindo uma linguagem: a Calc

A melhor forma de entender um interpretador é escrever um. Vamos
construir, em DataForge, um interpretador para a **Calc**, uma linguagem
pequena com números, variáveis, as quatro operações, parênteses,
potência e a instrução `mostre`:

```text
preco = 12.5
qtd = 3
mostre preco * qtd
mostre (preco + 2) * qtd - 1
mostre 2 ^ 3 ^ 2
```

São as mesmas peças do DataForge, em miniatura.

### Os tokens

Um token da Calc tem um tipo, um valor e uma posição. Um record serve:

```dataforge arquivo=calc_lexer.df
record Token:
    tipo: String
    valor: Any
    coluna: Integer

steady SIMBOLOS := "+-*/^()="

action parte_de_numero(c):
    yield isdigit(c) or c is "."

action parte_de_nome(c):
    yield isalnum(c) or c is "_"

action tokenizar(linha):
    tokens := []
    i := 0
    persist i smaller len(linha):
        c := linha[i]
        given c is " ":
            i += 1
            skip
        given isdigit(c):
            inicio := i
            persist i smaller len(linha) and parte_de_numero(linha[i]):
                i += 1
            tokens.append(Token("NUMERO", float(linha[inicio:i]), inicio))
            skip
        given isalpha(c):
            inicio := i
            persist i smaller len(linha) and parte_de_nome(linha[i]):
                i += 1
            palavra := linha[inicio:i]
            tipo := "MOSTRE" given palavra is "mostre" otherwise "NOME"
            tokens.append(Token(tipo, palavra, inicio))
            skip
        given c in SIMBOLOS:
            tokens.append(Token(c, c, i))
            i += 1
            skip
        trigger $"caractere inesperado '{c}' na coluna {i + 1}"
    tokens.append(Token("FIM", void, len(linha)))
    yield tokens

relay Token, tokenizar
```

O lexer anda pela linha com um índice. Dígitos seguidos (e um ponto)
formam um número; letras formam um nome, que vira `MOSTRE` se for a
palavra reservada; os símbolos viram tokens de um caractere. Qualquer
outra coisa é um erro, com a coluna. No fim, um token `FIM` marca o fim
da entrada, o que simplifica o parser: ele nunca precisa conferir se
ainda há tokens.

```dataforge
adopt ./calc_lexer as L

cycle t in L.tokenizar("total = (preco + 2.5) * 3"):
    out t.tipo, t.valor
```

### A árvore

Cada tipo de nó é um record:

```dataforge arquivo=calc_arvore.df
record Numero:
    valor: Float

record Variavel:
    nome: String

record Binaria:
    op: String
    esquerda: Any
    direita: Any

record Negativo:
    valor: Any

record Atribuicao:
    nome: String
    valor: Any

record Mostre:
    valor: Any

relay Numero, Variavel, Binaria, Negativo, Atribuicao, Mostre
```

### O parser

A gramática da Calc, na notação do apêndice B, com um nível por
precedência (da mais baixa para a mais alta):

```text
instrucao  = "mostre" expressao | NOME "=" expressao
expressao  = termo { ("+" | "-") termo }
termo      = fator { ("*" | "/") fator }
fator      = "-" fator | potencia
potencia   = primario [ "^" fator ]
primario   = NUMERO | NOME | "(" expressao ")"
```

Cada regra vira uma ação. O parser guarda os tokens e a posição atual
num blueprint, porque as ações compartilham esse estado:

```dataforge arquivo=calc_parser.df
adopt ./calc_arvore as A

blueprint Parser(tokens):
    pos := 0

    action atual():
        yield self.tokens[self.pos]

    action avancar():
        t := self.atual()
        self.pos += 1
        yield t

    action esperar(tipo):
        t := self.atual()
        given t.tipo isnt tipo:
            veio := t.valor ?? "fim"
            coluna := t.coluna + 1
            trigger $"esperava '{tipo}' na coluna {coluna}, veio '{veio}'"
        yield self.avancar()

    action instrucao():
        given self.atual().tipo is "MOSTRE":
            self.avancar()
            yield A.Mostre(self.expressao())
        nome := self.esperar("NOME").valor
        self.esperar("=")
        yield A.Atribuicao(nome, self.expressao())

    action expressao():
        esquerda := self.termo()
        persist self.atual().tipo in ["+", "-"]:
            op := self.avancar().tipo
            esquerda := A.Binaria(op, esquerda, self.termo())
        yield esquerda

    action termo():
        esquerda := self.fator()
        persist self.atual().tipo in ["*", "/"]:
            op := self.avancar().tipo
            esquerda := A.Binaria(op, esquerda, self.fator())
        yield esquerda

    action fator():
        given self.atual().tipo is "-":
            self.avancar()
            yield A.Negativo(self.fator())
        yield self.potencia()

    action potencia():
        base := self.primario()
        given self.atual().tipo is "^":
            self.avancar()
            yield A.Binaria("^", base, self.fator())
        yield base

    action primario():
        t := self.atual()
        given t.tipo is "NUMERO":
            self.avancar()
            yield A.Numero(t.valor)
        given t.tipo is "NOME":
            self.avancar()
            yield A.Variavel(t.valor)
        given t.tipo is "(":
            self.avancar()
            dentro := self.expressao()
            self.esperar(")")
            yield dentro
        trigger $"esperava um valor na coluna {t.coluna + 1}"

action analisar(tokens):
    p := Parser(tokens)
    arvore := p.instrucao()
    p.esperar("FIM")
    yield arvore

relay analisar
```

Três detalhes merecem atenção:

- `expressao` pede a `termo` cada operando, e `termo` pede a `fator`:
  é a mesma estrutura do `parse_addition` do DataForge, e é por ela que
  a multiplicação liga mais forte que a soma.
- A potência chama `fator` para o expoente, e não `primario`. Isso faz
  `2 ^ 3 ^ 2` ser `2 ^ (3 ^ 2)`, a associatividade à direita da
  matemática, sem nenhum código especial.
- `analisar` exige o `FIM` depois da instrução. Sem isso, `mostre 1 2`
  seria aceito, ignorando o `2`: um parser precisa confirmar que leu
  **tudo**.

### O avaliador

O avaliador percorre a árvore com casamento de padrões (capítulo {{cap:12-pattern-matching}}):
um `point` por tipo de nó. As variáveis vivem num vault, o **ambiente**
da Calc:

```dataforge arquivo=calc_avaliador.df
adopt ./calc_arvore as A

action avaliar(nodo, ambiente):
    match nodo:
        point A.Numero(valor):
            yield valor
        point A.Variavel(nome):
            given nome not in ambiente:
                trigger $"variável '{nome}' não definida"
            yield ambiente[nome]
        point A.Negativo(valor):
            yield -avaliar(valor, ambiente)
        point A.Binaria(op, esquerda, direita):
            a := avaliar(esquerda, ambiente)
            b := avaliar(direita, ambiente)
            match op:
                point "+": yield a + b
                point "-": yield a - b
                point "*": yield a * b
                point "/":
                    given b is 0.0:
                        trigger "divisão por zero"
                    yield a / b
                point "^": yield a ** b

action formatar(n):
    // 7.0 é mostrado como 7, e 2.5 como 2.5
    given n is float(int(n)):
        yield str(int(n))
    yield str(n)

action executar(nodo, ambiente):
    match nodo:
        point A.Atribuicao(nome, valor):
            ambiente[nome] := avaliar(valor, ambiente)
        point A.Mostre(valor):
            resultado := avaliar(valor, ambiente)
            yield formatar(resultado)

relay avaliar, executar
```

`avaliar` é recursiva, como o `evaluate` do interpretador de verdade:
para avaliar uma `Binaria`, avalia os dois lados e combina. O ambiente é
compartilhado entre as linhas, e por isso uma variável atribuída numa
linha é vista nas seguintes.

### Juntando tudo

O interpretador completo é um laço que, para cada linha, tokeniza,
analisa e executa, e reporta os erros com o número da linha:

```dataforge titulo=calc.df
adopt ./calc_lexer as Lexer
adopt ./calc_parser as Parser
adopt ./calc_avaliador as Avaliador

action rodar(programa):
    ambiente := {}
    cycle numero, linha in enumerate(programa.lines()):
        given linha.strip() is "":
            skip
        monitor:
            tokens := Lexer.tokenizar(linha)
            arvore := Parser.analisar(tokens)
            saida := Avaliador.executar(arvore, ambiente)
            given saida isnt void:
                out saida
        handle Error as e:
            out $"erro na linha {numero + 1}: {e.mensagem}"

rodar("""
preco = 12.5
qtd = 3
mostre preco * qtd
mostre (preco + 2) * qtd - 1
mostre 2 ^ 3 ^ 2
mostre -2 ^ 2
mostre 10 / 4
mostre total + 1
mostre 1 / (qtd - 3)
mostre (1 + 2
x = 5 $ 2
""")
```

Em menos de duzentas linhas, uma linguagem completa: lexer com posições,
parser recursivo descendente com precedência e associatividade corretas,
árvore tipada, avaliador recursivo, ambiente de variáveis e mensagens de
erro com linha e coluna. A diferença para o DataForge é de **escala**, e
não de natureza: o DataForge tem mais de oitenta palavras reservadas,
dezenas de tipos de nó, um analisador estático, um compilador de
fechamentos e uma biblioteca padrão; mas cada uma dessas peças segue o
mesmo desenho que você acabou de escrever.

### Para ir além

Algumas extensões naturais da Calc, cada uma ensinando uma ideia nova:

- **Funções**: `dobro(x) = x * 2`. Exige guardar a árvore do corpo no
  ambiente e avaliá-la com um ambiente novo, ligado aos parâmetros: são
  as closures.
- **Comparações e `se`**: exige um tipo booleano e um nó de decisão.
- **Um analisador**: antes de executar, percorrer a árvore e acusar
  variáveis usadas antes de definidas, sem rodar nada.
- **Um compilador**: em vez de avaliar, percorrer a árvore e gerar
  texto em outra linguagem (Python, JavaScript) que faça a mesma conta.

O apêndice B traz a gramática completa do DataForge, escrita da mesma
forma que a da Calc, e o código-fonte do interpretador está no
repositório, para quem quiser seguir cada uma dessas ideias até a
implementação de verdade.

## Na prática: medir as fases de um programa

O capítulo mostrou as fases pelas quais um programa passa. O módulo
`Arcane.Percurso` as percorre sobre um arquivo de verdade, medindo o
tempo de cada uma, sem executar o programa (que poderia abrir conexões ou
escrever em disco). O arquivo é o Fibonacci recursivo de sempre:

```dataforge arquivo=fib.df
action fib(n):
    given n smaller 2:
        yield n
    yield fib(n - 1) + fib(n - 2)

out [fib(i) cycle i in range(10)]
```

```dataforge
adopt Arcane.Percurso as P

r := P.percorrer("fib.df")
cycle f in r["fases"]:
    marca := "sim" given f["percorrida"] otherwise "não"
    out $"{f["fase"]:<9} percorrida: {marca:<4} {f["saiu"] ?? ""}"
```

A última fase, a execução, aparece como não percorrida: rodar o programa
é o que o programa faz, e não o que uma ferramenta de inspeção deve
fazer. As outras fases (tokens, árvore, análise, representações
intermediárias) são exatamente as que este capítulo descreveu, agora
observadas sobre um código que você pode trocar pelo seu.

## Resumo

- O lexer transforma texto em tokens, inclusive `INDENT` e `DEDENT`
  para os blocos por recuo.
- O parser recursivo descendente tem uma função por nível de
  precedência; a precedência é a forma da árvore.
- O analisador trabalha sobre o grafo de fluxo e a SSA para provar
  fatos sem executar.
- O interpretador despacha pelo tipo do nó; ambientes encadeados
  resolvem nomes; o compilador de fechamentos acelera o caminho quente.
- Uma linguagem completa cabe em poucas centenas de linhas quando cada
  peça tem uma responsabilidade só.

## Para revisar

1. Quais são as fases de um programa, do texto à execução?
2. Por que uma ferramenta de inspeção não deve executar o programa?
3. O que o analisador sintático recebe e o que ele produz?

## Exercícios

1. Use `dataforge ir --fase=mir` num programa com um `cycle` e desenhe o
   grafo de fluxo à mão.
2. Acrescente à Calc o operador de resto `%`, com a mesma precedência de
   `*` e `/`.
3. Acrescente à Calc a instrução `mostre a, b`, que mostra vários valores
   separados por espaço.
4. Acrescente à Calc funções de uma linha: `dobro(x) = x * 2` e
   `mostre dobro(21)`.
5. Escreva um analisador para a Calc que, antes de executar um programa
   inteiro, liste as variáveis usadas antes de serem definidas.
