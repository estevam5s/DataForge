// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Por dentro do interpretador",
  description: "O [capítulo 1, “O que é uma linguagem de programação”](/docs/livro/01-linguagens) apresentou o caminho que um programa percorre:",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 39 · Parte VI · Por dentro da linguagem* — do livro [DataForge: a linguagem de programação](/docs/livro), página 549 do PDF."},
  {"p": "O [capítulo 1, “O que é uma linguagem de programação”](/docs/livro/01-linguagens) apresentou o caminho que um programa percorre: texto, tokens, árvore, análise, execução. Este capítulo abre cada etapa. Primeiro olhamos o que o próprio DataForge faz com um programa, usando as ferramentas que mostram as representações intermediárias. Depois construímos, em DataForge, um interpretador completo para uma linguagem pequena, com as mesmas peças do interpretador de verdade: lexer, parser, árvore e avaliador. Ao fim, você saberá como uma linguagem de programação funciona, e terá escrito uma."},
  {"h2": "O caminho de um programa, visto de perto"},
  {"p": "O comando `dataforge ir` mostra cada fase do processamento de um arquivo. Para este programa de três linhas:"},
  { code: `total := 2 + 3 * 4
given total bigger 10:
    out "grande"`, lang: 'df', title: `exemplo.df` },
  {"h3": "Fase 1: o lexer e os tokens"},
  { code: `$ dataforge ir exemplo.df --fase=tokens`, lang: 'bash' },
  {"p": "O **lexer** (`lexer.py`) leu os caracteres e os agrupou em **tokens**, cada um com o tipo, o valor e a posição (linha e coluna). Repare em três coisas:"},
  {"list": ["Os espaços sumiram: eles separam tokens, mas não são tokens.", "`bigger` virou um token do tipo `BIGGER`, e `total` um `IDENTIFIER`: o lexer consulta a tabela de **palavras reservadas** (`KEYWORDS`, em `tokens.py`) para decidir.", "A indentação virou tokens **`INDENT`** e **`DEDENT`**. É assim que uma linguagem com blocos por recuo funciona: o lexer mantém uma pilha das indentações abertas, emite `INDENT` quando a linha recua mais que a anterior e um `DEDENT` para cada nível que fecha. Para o parser, os dois tokens são exatamente como as chaves `{` e `}` de outras linguagens."]},
  {"p": "O lexer também é quem decide se `//` é comentário ou divisão (as nove regras do apêndice C), e quem entende os textos interpolados, guardando as partes `{…}` para serem analisadas como expressões."},
  {"h3": "Fase 2: o parser e a árvore"},
  {"p": "O **parser** (`parser.py`) lê a sequência de tokens e monta a **árvore sintática abstrata** (AST). Cada nó é uma classe de `ast_nodes.py`: `Assignment`, `GivenBlock`, `BinaryOp`, `IntegerLiteral`. A expressão `2 + 3 * 4` vira esta árvore:"},
  { code: `Assignment
├── target: total
└── value: BinaryOp (+)
    ├── left:  IntegerLiteral 2
    └── right: BinaryOp (*)
        ├── left:  IntegerLiteral 3
        └── right: IntegerLiteral 4`, lang: 'text' },
  {"p": "A precedência (a multiplicação antes da soma) não está escrita em lugar nenhum da árvore: ela **é a forma** da árvore. A soma está acima, a multiplicação abaixo, e como a avaliação começa pelas folhas, a multiplicação acontece primeiro."},
  {"p": "O parser do DataForge é **recursivo descendente**: há uma função para cada nível de precedência, e cada uma chama a do nível de cima para ler os seus operandos. O trecho real que lê somas e multiplicações:"},
  { code: `def parse_addition(self):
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
    return left`, lang: 'text' },
  {"p": "`parse_addition` pede a `parse_multiplication` cada operando, e por isso uma multiplicação inteira vira **um** operando da soma. O laço `while` faz a associatividade à esquerda: `10 - 3 - 2` é `(10 - 3) - 2`. Essa técnica, uma função por nível, é a forma mais clara de escrever um parser, e é a que você vai usar na segunda metade deste capítulo."},
  {"h3": "Fase 3: o grafo de fluxo"},
  {"p": "Para analisar o programa, a árvore é transformada num **grafo de fluxo de controle**: os trechos que sempre rodam juntos viram **blocos básicos**, e as arestas mostram para onde a execução pode ir."},
  { code: `$ dataforge ir exemplo.df --fase=mir`, lang: 'bash' },
  {"p": "O `given` partiu o programa em três blocos: a entrada termina com a comparação e tem duas saídas, uma para o bloco do `out` (sim) e outra direto para a junção (não). Sobre esse grafo, o analisador calcula coisas que a árvore sozinha não mostra:"},
  { code: `$ dataforge ir exemplo.df --fase=analises`, lang: 'bash' },
  {"p": "A análise de **constantes** provou que `total` vale 14 sem executar o programa, seguindo o grafo. É esse tipo de raciocínio que permite ao `check` acusar um laço que nunca roda ou um ramo morto."},
  {"h3": "Fase 4: SSA"},
  {"p": "Uma representação usada em todos os compiladores modernos é a **SSA** (*static single assignment*): cada nome recebe valor **uma única vez**. Quando o mesmo nome é atribuído em dois lugares, ele vira duas versões numeradas; onde dois caminhos se encontram, uma função **φ** (fi) escolhe a versão conforme o caminho de onde a execução veio."},
  { code: `x := 1
given yes:
    x := 2
otherwise:
    x := 3
out x`, lang: 'df', title: `ssa.df` },
  { code: `$ dataforge ir ssa.df --fase=ssa`, lang: 'bash' },
  {"p": "`x` virou quatro versões: `x₁` (a inicial), `x₂` e `x₃` (uma por ramo), e `x₄ := φ(x₂, x₃)` na junção. Com a condição sendo `yes`, a análise provou que o ramo do `otherwise` nunca roda, e que `x₄` vale 2. A SSA torna esse tipo de prova simples, porque cada versão tem um único lugar onde nasce."},
  {"h3": "Fase 5: a execução"},
  {"p": "O **interpretador** (`interpreter.py`) percorre a árvore e executa cada nó. O despacho é por tipo do nó: um `BinaryOp` é avaliado por `eval_BinaryOp`, um `GivenBlock` é executado por `exec_GivenBlock`. O método central, de verdade:"},
  { code: `def evaluate(self, node, env):
    classe = node.__class__
    metodo = self._tabela_eval.get(classe)
    ...
    return metodo(node, env)

def eval_IntegerLiteral(self, node, env):
    return node.value`, lang: 'text' },
  {"p": "Os nomes vivem em **ambientes** (`environment.py`): cada escopo é um dicionário com um ponteiro para o escopo de fora. Procurar um nome é subir essa cadeia até achar:"},
  { code: `def get(self, name):
    escopo = self
    while escopo is not None:
        variaveis = escopo.variables
        if name in variaveis:
            return variaveis[name]
        escopo = escopo.parent
    ...`, lang: 'text' },
  {"p": "Uma closure ([capítulo 9, “Ações”](/docs/livro/09-acoes)) é exatamente isto: uma ação que guarda o ponteiro para o ambiente em que nasceu, e por isso continua enxergando os nomes dele depois que a ação de fora terminou."},
  {"h3": "O compilador de fechamentos"},
  {"p": "Percorrer a árvore a cada execução tem um custo: para cada nó, consultar a tabela de despacho, ler os campos, chamar o método. Num laço que roda um milhão de vezes, isso se repete um milhão de vezes. O DataForge faz uma otimização: na primeira vez que o corpo de uma ação roda, ele é transformado numa árvore de **funções Python prontas** (fechamentos), uma por nó, que já sabem o que fazer sem consultar nada. Executar passa a ser chamar funções."},
  { code: `$ dataforge ir exemplo.df --fase=lir`, lang: 'bash' },
  {"p": "Todos os nós deste programa viraram fechamentos. Os que não sabem ser compilados **recuam** para o interpretador de árvore, com o mesmo resultado, só mais lentos. A técnica dá um ganho de 1,5 a 1,8 vezes, medido, e é a razão de o DataForge, apesar de interpretado, ter um desempenho razoável."},
  {"h2": "Construindo uma linguagem: a Calc"},
  {"p": "A melhor forma de entender um interpretador é escrever um. Vamos construir, em DataForge, um interpretador para a **Calc**, uma linguagem pequena com números, variáveis, as quatro operações, parênteses, potência e a instrução `mostre`:"},
  { code: `preco = 12.5
qtd = 3
mostre preco * qtd
mostre (preco + 2) * qtd - 1
mostre 2 ^ 3 ^ 2`, lang: 'text' },
  {"p": "São as mesmas peças do DataForge, em miniatura."},
  {"h3": "Os tokens"},
  {"p": "Um token da Calc tem um tipo, um valor e uma posição. Um record serve:"},
  { code: `record Token:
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

relay Token, tokenizar`, lang: 'df', title: `calc_lexer.df` },
  {"p": "O lexer anda pela linha com um índice. Dígitos seguidos (e um ponto) formam um número; letras formam um nome, que vira `MOSTRE` se for a palavra reservada; os símbolos viram tokens de um caractere. Qualquer outra coisa é um erro, com a coluna. No fim, um token `FIM` marca o fim da entrada, o que simplifica o parser: ele nunca precisa conferir se ainda há tokens."},
  { code: `adopt ./calc_lexer as L

cycle t in L.tokenizar("total = (preco + 2.5) * 3"):
    out t.tipo, t.valor`, lang: 'df' },
  {"h3": "A árvore"},
  {"p": "Cada tipo de nó é um record:"},
  { code: `record Numero:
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

relay Numero, Variavel, Binaria, Negativo, Atribuicao, Mostre`, lang: 'df', title: `calc_arvore.df` },
  {"h3": "O parser"},
  {"p": "A gramática da Calc, na notação do apêndice B, com um nível por precedência (da mais baixa para a mais alta):"},
  { code: `instrucao  = "mostre" expressao | NOME "=" expressao
expressao  = termo { ("+" | "-") termo }
termo      = fator { ("*" | "/") fator }
fator      = "-" fator | potencia
potencia   = primario [ "^" fator ]
primario   = NUMERO | NOME | "(" expressao ")"`, lang: 'text' },
  {"p": "Cada regra vira uma ação. O parser guarda os tokens e a posição atual num blueprint, porque as ações compartilham esse estado:"},
  { code: `adopt ./calc_arvore as A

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

relay analisar`, lang: 'df', title: `calc_parser.df` },
  {"p": "Três detalhes merecem atenção:"},
  {"list": ["`expressao` pede a `termo` cada operando, e `termo` pede a `fator`: é a mesma estrutura do `parse_addition` do DataForge, e é por ela que a multiplicação liga mais forte que a soma.", "A potência chama `fator` para o expoente, e não `primario`. Isso faz `2 ^ 3 ^ 2` ser `2 ^ (3 ^ 2)`, a associatividade à direita da matemática, sem nenhum código especial.", "`analisar` exige o `FIM` depois da instrução. Sem isso, `mostre 1 2` seria aceito, ignorando o `2`: um parser precisa confirmar que leu **tudo**."]},
  {"h3": "O avaliador"},
  {"p": "O avaliador percorre a árvore com casamento de padrões ([capítulo 12, “Casamento de padrões”](/docs/livro/12-pattern-matching)): um `point` por tipo de nó. As variáveis vivem num vault, o **ambiente** da Calc:"},
  { code: `adopt ./calc_arvore as A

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

relay avaliar, executar`, lang: 'df', title: `calc_avaliador.df` },
  {"p": "`avaliar` é recursiva, como o `evaluate` do interpretador de verdade: para avaliar uma `Binaria`, avalia os dois lados e combina. O ambiente é compartilhado entre as linhas, e por isso uma variável atribuída numa linha é vista nas seguintes."},
  {"h3": "Juntando tudo"},
  {"p": "O interpretador completo é um laço que, para cada linha, tokeniza, analisa e executa, e reporta os erros com o número da linha:"},
  { code: `adopt ./calc_lexer as Lexer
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
""")`, lang: 'df', title: `calc.df` },
  {"p": "Em menos de duzentas linhas, uma linguagem completa: lexer com posições, parser recursivo descendente com precedência e associatividade corretas, árvore tipada, avaliador recursivo, ambiente de variáveis e mensagens de erro com linha e coluna. A diferença para o DataForge é de **escala**, e não de natureza: o DataForge tem mais de oitenta palavras reservadas, dezenas de tipos de nó, um analisador estático, um compilador de fechamentos e uma biblioteca padrão; mas cada uma dessas peças segue o mesmo desenho que você acabou de escrever."},
  {"h3": "Para ir além"},
  {"p": "Algumas extensões naturais da Calc, cada uma ensinando uma ideia nova:"},
  {"list": ["**Funções**: `dobro(x) = x * 2`. Exige guardar a árvore do corpo no ambiente e avaliá-la com um ambiente novo, ligado aos parâmetros: são as closures.", "**Comparações e `se`**: exige um tipo booleano e um nó de decisão.", "**Um analisador**: antes de executar, percorrer a árvore e acusar variáveis usadas antes de definidas, sem rodar nada.", "**Um compilador**: em vez de avaliar, percorrer a árvore e gerar texto em outra linguagem (Python, JavaScript) que faça a mesma conta."]},
  {"p": "O apêndice B traz a gramática completa do DataForge, escrita da mesma forma que a da Calc, e o código-fonte do interpretador está no repositório, para quem quiser seguir cada uma dessas ideias até a implementação de verdade."},
  {"h2": "Na prática: medir as fases de um programa"},
  {"p": "O capítulo mostrou as fases pelas quais um programa passa. O módulo `Arcane.Percurso` as percorre sobre um arquivo de verdade, medindo o tempo de cada uma, sem executar o programa (que poderia abrir conexões ou escrever em disco). O arquivo é o Fibonacci recursivo de sempre:"},
  { code: `action fib(n):
    given n smaller 2:
        yield n
    yield fib(n - 1) + fib(n - 2)

out [fib(i) cycle i in range(10)]`, lang: 'df', title: `fib.df` },
  { code: `adopt Arcane.Percurso as P

r := P.percorrer("fib.df")
cycle f in r["fases"]:
    marca := "sim" given f["percorrida"] otherwise "não"
    out $"{f["fase"]:<9} percorrida: {marca:<4} {f["saiu"] ?? ""}"`, lang: 'df' },
  {"p": "A última fase, a execução, aparece como não percorrida: rodar o programa é o que o programa faz, e não o que uma ferramenta de inspeção deve fazer. As outras fases (tokens, árvore, análise, representações intermediárias) são exatamente as que este capítulo descreveu, agora observadas sobre um código que você pode trocar pelo seu."},
  {"h2": "Resumo"},
  {"list": ["O lexer transforma texto em tokens, inclusive `INDENT` e `DEDENT` para os blocos por recuo.", "O parser recursivo descendente tem uma função por nível de precedência; a precedência é a forma da árvore.", "O analisador trabalha sobre o grafo de fluxo e a SSA para provar fatos sem executar.", "O interpretador despacha pelo tipo do nó; ambientes encadeados resolvem nomes; o compilador de fechamentos acelera o caminho quente.", "Uma linguagem completa cabe em poucas centenas de linhas quando cada peça tem uma responsabilidade só."]},
  {"h2": "Para revisar"},
  {"list": ["Quais são as fases de um programa, do texto à execução?", "Por que uma ferramenta de inspeção não deve executar o programa?", "O que o analisador sintático recebe e o que ele produz?"]},
  {"h2": "Exercícios"},
  {"list": ["Use `dataforge ir --fase=mir` num programa com um `cycle` e desenhe o grafo de fluxo à mão.", "Acrescente à Calc o operador de resto `%`, com a mesma precedência de `*` e `/`.", "Acrescente à Calc a instrução `mostre a, b`, que mostra vários valores separados por espaço.", "Acrescente à Calc funções de uma linha: `dobro(x) = x * 2` e `mostre dobro(21)`.", "Escreva um analisador para a Calc que, antes de executar um programa inteiro, liste as variáveis usadas antes de serem definidas."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 8 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 38", "desc": "Modelando dados com classes", "href": "/docs/livro/38-dados-com-classes"}, {"title": "Capítulo 40 →", "desc": "Projeto final: um sistema completo", "href": "/docs/livro/40-projeto-final"}]},
];

const headings = [{ id: 'o-caminho-de-um-programa-visto-de-perto', text: "O caminho de um programa, visto de perto", level: 2 as const }, { id: 'fase-1-o-lexer-e-os-tokens', text: "Fase 1: o lexer e os tokens", level: 3 as const }, { id: 'fase-2-o-parser-e-a-arvore', text: "Fase 2: o parser e a árvore", level: 3 as const }, { id: 'fase-3-o-grafo-de-fluxo', text: "Fase 3: o grafo de fluxo", level: 3 as const }, { id: 'fase-4-ssa', text: "Fase 4: SSA", level: 3 as const }, { id: 'fase-5-a-execucao', text: "Fase 5: a execução", level: 3 as const }, { id: 'o-compilador-de-fechamentos', text: "O compilador de fechamentos", level: 3 as const }, { id: 'construindo-uma-linguagem-a-calc', text: "Construindo uma linguagem: a Calc", level: 2 as const }, { id: 'os-tokens', text: "Os tokens", level: 3 as const }, { id: 'a-arvore', text: "A árvore", level: 3 as const }, { id: 'o-parser', text: "O parser", level: 3 as const }, { id: 'o-avaliador', text: "O avaliador", level: 3 as const }, { id: 'juntando-tudo', text: "Juntando tudo", level: 3 as const }, { id: 'para-ir-alem', text: "Para ir além", level: 3 as const }, { id: 'na-pratica-medir-as-fases-de-um-programa', text: "Na prática: medir as fases de um programa", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Por dentro do interpretador"}
      description={"O [capítulo 1, “O que é uma linguagem de programação”](/docs/livro/01-linguagens) apresentou o caminho que um programa percorre:"}
      href={"/docs/livro/39-interpretador"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
