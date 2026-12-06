# O analisador, o formatador e o linter

Escrever um programa que roda é a primeira metade do trabalho. A segunda
é ter **confiança** de que ele faz o que deve, de que continua fazendo
depois da próxima mudança, e de que outra pessoa consegue lê-lo. A
Parte III apresenta as ferramentas que o DataForge traz para isso. Este
capítulo cobre as que leem o código sem executá-lo: o analisador
estático, o formatador, o linter, e as ferramentas de inspeção.

## O analisador estático: `dataforge check`

O `check` lê o programa, monta a árvore e a percorre procurando erros que
dá para **provar** sem rodar. Ele já apareceu várias vezes no livro; aqui
está uma visão de conjunto do que ele confere.

```dataforge arquivo=pedidos.df
record Pedido:
    id: Integer
    cliente: String
    total: Float

enum Estado:
    Aberto
    Pago
    Enviado

action criar(id: Integer, cliente: String) -> Pedido:
    yield Pedido(id, cliente, 0.0)

action rotulo(e):
    match e:
        point Estado.Aberto:
            yield "aberto"
        point Estado.Pago:
            yield "pago"

p := criar(1, "Ana")
out p.clientte
out criar("dois", "Bruno")
out totl
xs := [1, 2, 3]
out xs[5]
cycle i from 10 to 1:
    out i
out rotulo(Estado.Pago)
```

```console executa encerra=1
$ dataforge check pedidos.df
```

Numa única passada, sem executar nada, o analisador encontrou:

- um `match` que esquece um membro do enum (aviso);
- um campo que o record não tem, com a sugestão do nome certo;
- um argumento do tipo errado, pela anotação da ação;
- um nome que não existe em lugar nenhum;
- um índice fora do alcance de uma lista literal;
- um laço que nunca roda (aviso), com as duas correções possíveis.

O `check` aceita um arquivo, uma pasta (todos os `.df` dentro) ou um
padrão. Ele sai com código 1 quando há erro, o que permite usá-lo num
servidor de integração contínua para recusar uma mudança com defeito.

### Otimista de propósito

O analisador do DataForge segue uma regra: **só acusa o que consegue
provar**. Quando não tem como saber (um valor que vem de uma chamada, de
um arquivo, da rede), ele se cala, e a conferência em execução assume.

Essa regra é deliberada. Um analisador que acusa código correto (um
**falso alarme**) ensina as pessoas a ignorar o que ele diz, e então ele
deixa de servir para os alarmes verdadeiros. Por isso, quando o `check`
aponta algo, vale a pena levar a sério: ele tem como provar.

### Avisos, erros e o modo estrito

Erros são o que certamente falha. **Avisos** são o que provavelmente
está errado, mas pode ser intencional: um `match` que não cobre todos os
casos, uma escrita concorrente sem proteção, uma comparação com `??` sem
parênteses. `--strict` trata avisos como erros, para equipes que querem
manter zero avisos.

### Silenciar uma regra, explicitamente

Às vezes o analisador está certo e o código também: um exercício que
**demonstra** um caso inalcançável, por exemplo. Um comentário
`// df: permitir <regra>` na linha (ou na linha de cima) silencia aquela
regra ali, e só ali:

```dataforge arquivo=silencio.df
action f(x):
    match x:
        point n:
            yield "qualquer"
        // df: permitir point-inalcancavel
        point 0:
            yield "nunca chega aqui"

out f(0)
```

```console executa
$ dataforge check silencio.df
```

A regra precisa ser **nomeada**. Um "permitir tudo" esconderia o próximo
erro, que ninguém pediu para esconder.

### Formatos de saída

O `check` também fala outros formatos: `--formato=github` produz
anotações que aparecem na linha do pull request no GitHub, e o servidor
de linguagem do editor usa o mesmo analisador a cada tecla digitada.

## O formatador: `dataforge fmt`

Discutir onde vão os espaços é uma perda de tempo que toda equipe já
viveu. O `fmt` reescreve o código num **estilo único**: quatro espaços
por nível, um espaço em volta de operadores, nenhum espaço sobrando
dentro de parênteses. Ele muda a aparência, nunca o significado.

```dataforge arquivo=desarrumado.df
action   calcular( preco,quantidade ):
  subtotal:=preco*quantidade
  given subtotal bigger 100 :
        yield subtotal*0.9
  yield subtotal
out   calcular(30,4)
```

```console executa encerra=1
$ dataforge fmt desarrumado.df --check
```

`--check` só confere, e sai com código 1 se algo precisaria mudar: é a
forma de usá-lo na integração contínua. Sem `--check`, ele reescreve:

```console executa
$ dataforge fmt desarrumado.df
```

```dataforge titulo=depois.df
action calcular(preco, quantidade):
    subtotal := preco * quantidade
    given subtotal bigger 100:
        yield subtotal * 0.9
    yield subtotal
out calcular(30, 4)
```

O formatador é **idempotente**: formatar um arquivo já formatado não
muda nada. Essa propriedade, testada a cada versão, é o que permite
rodá-lo automaticamente ao salvar o arquivo, sem medo de oscilação.

## O linter: `dataforge lint`

O linter aponta problemas de **higiene**: código que funciona, mas que
provavelmente não é o que se quis escrever.

```dataforge arquivo=sujo.df
action total(precos, desconto):
    resultado := 0
    temporario := 42
    cycle p in precos:
        resultado += p
    yield resultado

valor := total([10, 20], 0.1)
// TODO: aplicar o desconto
out "pronto"
```

```console executa
$ dataforge lint sujo.df
```

Cada aviso aponta um possível defeito: o parâmetro `desconto` nunca é
usado (talvez o desconto devesse ser aplicado e foi esquecido), uma
variável é calculada e nunca lida, uma pendência ficou marcada. As
sugestões indicam a saída para quando é intencional: um nome começando
com sublinhado diz "eu sei que não uso isto".

## `dataforge fix`

`fix` aplica o formatador e lista, organizados, os problemas que exigem
julgamento humano (os do `check` e do `lint`). É o comando para rodar
antes de enviar uma mudança.

## Ferramentas de inspeção

Outras ferramentas leem um projeto e respondem perguntas sobre ele.

### `dataforge explain`

Cada erro tem um código, e `explain` mostra a explicação completa, com
exemplo do erro e da correção:

```console executa
$ dataforge explain DF0602
```

### `dataforge stats`

Um inventário do projeto: linhas de código, de comentário, quantas
ações, records e blueprints, e os maiores arquivos e ações, que são os
primeiros candidatos a uma divisão.

```dataforge arquivo=estatisticas/vendas.df
// totais de vendas
action total(vendas):
    yield sum(vendas)

action media(vendas):
    yield total(vendas) / len(vendas)

record Venda:
    valor: Float
    loja: String
```

```console executa
$ dataforge stats estatisticas
```

### `dataforge big-o`

O analisador de complexidade lê as ações e estima quanto o tempo de cada
uma cresce com o tamanho da entrada, na notação O-grande (capítulo {{cap:21-depuracao-e-desempenho}}):
laços aninhados sobre a mesma coleção são O(n²); uma busca que divide o
intervalo ao meio a cada passo é O(log n).

```dataforge arquivo=algoritmos.df
action tem_par_que_soma(xs, alvo):
    cycle a in xs:
        cycle b in xs:
            given a + b is alvo:
                yield yes
    yield no

action busca_binaria(xs, alvo, baixo, alto):
    given baixo bigger alto:
        yield -1
    meio := (baixo + alto) ~/ 2
    given xs[meio] is alvo:
        yield meio
    given xs[meio] smaller alvo:
        yield busca_binaria(xs, alvo, meio + 1, alto)
    yield busca_binaria(xs, alvo, baixo, meio - 1)

action soma(xs):
    total := 0
    cycle x in xs:
        total += x
    yield total
```

```console executa
$ dataforge big-o algoritmos.df
```

O analisador reconhece que as duas chamadas recursivas da busca binária
estão em ramos excludentes e que o intervalo é dividido ao meio, e por
isso classifica a busca como logarítmica, e não exponencial. Ele erra
menos que uma leitura apressada, mas é uma estimativa: para a última
palavra, meça (capítulo {{cap:21-depuracao-e-desempenho}}).

### `dataforge oop`

Para projetos orientados a objetos, `oop` calcula as métricas clássicas
de cada blueprint (profundidade de herança, número de filhas,
acoplamento, coesão) e aponta sinais de problema ligados aos princípios
de projeto do capítulo {{cap:14-oop-avancada}}. `--diagrama` produz um diagrama de classes em
Mermaid.

### `dataforge doc`

Gera documentação em Markdown a partir dos comentários que precedem cada
ação, record e blueprint. Escrever um comentário acima de cada ação
pública passa a render uma página de referência de graça.

## O servidor de linguagem

Tudo o que o `check` sabe, o editor também sabe. O comando `dataforge
lsp` é um **servidor de linguagem** (Language Server Protocol), usado pela
extensão do VS Code: sublinha os erros enquanto se digita, mostra o tipo
e a documentação ao passar o mouse sobre um nome, completa nomes de
variáveis, de membros e de módulos, e salta para a definição de uma ação
mesmo em outro arquivo. Como é o mesmo analisador, o que o editor diz e o
que o `check` diz nunca divergem.

## Entregar um programa: `dataforge empacotar`

Para entregar um programa a quem não instalou o DataForge, o comando
`dataforge empacotar` monta **um único arquivo** com o interpretador, o
programa e a pasta dele (os módulos vizinhos, os pacotes instalados, os
arquivos de dados):

```text
$ dataforge empacotar src/main.df
✓ main.pyz  (1735 KB, 3 arquivo(s) do programa)
  rode com: python3 main.pyz   (ou ./main.pyz no macOS e no Linux)
  ficaram de fora, por parecerem segredo: .env
```

O arquivo é um *zipapp*, um formato que o próprio Python sabe executar:
basta ter um Python 3.10 ou mais novo no destino. Os argumentos depois do
nome chegam ao programa por `OS.argv()`. Arquivos com cara de segredo
(`.env`, chaves `.pem` e `.key`) ficam de fora, e o comando diz quais.
Para um executável que dispensa até o Python, há `dataforge desktop
empacotar --terminal`, que usa o PyInstaller.

## Um fluxo de trabalho

Combinando as ferramentas, um fluxo que funciona bem para qualquer
projeto:

1. O editor, com a extensão, mostra os erros enquanto se escreve.
2. Antes de cada mudança ir para o repositório, `dataforge fix` formata
   e lista o que falta resolver.
3. Na integração contínua, quatro comandos recusam uma mudança com
   defeito:

```text
$ dataforge fmt . --check
$ dataforge check . --strict
$ dataforge lint .
$ dataforge test
```

O próximo capítulo é sobre o quarto comando.

## Na prática: o analisador como revisor

O analisador estático é o colega que lê o código antes de ele rodar. O
arquivo abaixo tem três erros que só apareceriam em execução, e dois
deles só num caminho que talvez nunca rode durante os testes manuais:

```dataforge arquivo=revisar.df
record Pedido:
    id: Integer
    total: Float

action desconto(p: Pedido, pct: Float) -> Float:
    yield p.totl * pct

action resumo(pedidos: Cluster) -> String:
    given len(pedidos) is 0:
        yield $"nenhum pedido, ultimo: {ultimo}"
    yield $"{len(pedidos)} pedidos"

out resumo([Pedido(1, 10.0)])
out desconto(Pedido(1, 10.0))
```

```console executa qualquer-codigo
$ dataforge check revisar.df
```

O analisador acusou o campo com o nome errado (com a sugestão do certo),
o nome que não existe no ramo da lista vazia e a chamada com um
argumento a menos. Nenhum desses erros exigiu executar o programa, e o
do ramo vazio é exatamente o tipo de erro que escapa: o caso "lista
vazia" raramente é testado à mão, e é o que quebra em produção no
primeiro dia sem pedidos.

## Resumo

- `check` encontra erros provados sem executar: nomes, membros,
  aridade, tipos, índices, laços vazios, `match` incompleto, ciclos de
  importação. Ele se cala quando não pode provar.
- `// df: permitir regra` silencia uma regra nomeada numa linha.
- `fmt` padroniza o estilo e é idempotente; `--check` só confere.
- `lint` aponta higiene: parâmetros e variáveis não usados, pendências.
- `explain`, `stats`, `big-o`, `oop` e `doc` inspecionam o projeto.
- O servidor de linguagem leva o mesmo analisador para o editor.

## Para revisar

1. Que tipo de erro o analisador estático acha que um teste manual dificilmente acharia?
2. Por que o analisador prefere se calar a dar um falso alarme?
3. Qual a diferença entre `check`, `lint` e `fmt`?

## Exercícios

1. Escreva um arquivo com cinco erros diferentes que o `check` consiga
   encontrar, e confira a saída.
2. Desarrume um programa do capítulo {{cap:09-acoes}} (espaços, recuos de dois) e
   formate-o com `fmt`.
3. Rode `lint` em um dos seus exercícios e corrija cada aviso.
4. Escreva três ações de complexidades diferentes (constante, linear,
   quadrática) e confira o que o `big-o` diz.
5. Por que um analisador que acusa código correto é pior que um que deixa
   de acusar alguns erros?
