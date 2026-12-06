# Instalação e o primeiro programa

Este capítulo deixa o DataForge funcionando na sua máquina, mostra como
escrever, rodar e conferir um programa, e apresenta as ferramentas que
você vai usar no resto do livro: o terminal, o console interativo, o
analisador e o editor.

## O terminal

O DataForge é usado pelo **terminal**, a janela em que se digitam
comandos. No macOS ele se chama Terminal (em Aplicativos › Utilitários);
no Linux, quase toda distribuição tem um atalho, em geral Ctrl+Alt+T; no
Windows, use o PowerShell ou o Windows Terminal.

Três comandos bastam para começar:

| Comando | macOS / Linux | Windows (PowerShell) |
|---|---|---|
| mostrar a pasta atual | `pwd` | `pwd` |
| listar os arquivos | `ls` | `ls` ou `dir` |
| entrar numa pasta | `cd nome` | `cd nome` |
| voltar uma pasta | `cd ..` | `cd ..` |

Neste livro, uma linha de terminal aparece com `$` na frente. O `$` não é
digitado: ele só indica "isto é um comando".

## Instalando

Há três caminhos, e todos chegam ao mesmo lugar.

**macOS e Linux, pelo instalador.** Um comando baixa o instalador e o
executa:

```console
$ curl -fsSL https://dataforge-lang-phi.vercel.app/instalar.sh | sh
```

O instalador cria um ambiente próprio em `~/.dataforge`, sem tocar no
Python do sistema e sem pedir senha de administrador, e põe o comando
`dataforge` no seu caminho. Ele precisa de um Python 3.10 ou mais novo;
se a máquina não tiver um — o `python3` de um Mac novo é o 3.9, e o
Windows não traz nenhum —, o instalador baixa um Python só para o
DataForge, dentro da mesma pasta. Você não precisa instalar nada antes. Se você prefere ler um script antes de
executá-lo (e é um bom hábito), baixe primeiro e rode depois:

```console
$ curl -fsSL -o instalar.sh \
    https://dataforge-lang-phi.vercel.app/instalar.sh
$ less instalar.sh
$ sh instalar.sh
```

**Windows, pelo PowerShell:**

```console
$ [Net.ServicePointManager]::SecurityProtocol = 3072
$ irm https://dataforge-lang-phi.vercel.app/instalar.ps1 | iex
```

A primeira linha liga o TLS 1.2 (o número 3072), que o PowerShell do
Windows 10 não usa sozinho: sem ela, o download falha antes de começar,
com uma mensagem que não fala em TLS.

**Qualquer sistema, pelo pip.** Se você já tem Python 3.10 ou mais novo,
o DataForge está no índice de pacotes do Python com o nome
`dataforge-lang`:

```console
$ pip install dataforge-lang
```

O nome do pacote é `dataforge-lang`, mas os comandos instalados são
`dataforge` e o atalho `df`, que fazem a mesma coisa. Este livro usa
sempre `dataforge`, por clareza.

Para conferir:

```text
$ dataforge --version
DataForge v1.0.0
Python 3.13.9 ...
```

A primeira linha é a versão da linguagem; a segunda, a do Python sobre o
qual ela roda, que varia de máquina para máquina.

## Atualizando

Quando sair uma versão nova da linguagem, um comando a atualiza, no
macOS, no Linux e no Windows:

```text
$ dataforge atualizar
  instalada:  DataForge 1.0.0  (pelo instalador do site)
  Há uma versão nova publicada.
  atualizando…
  ✓ DataForge 1.0.1 instalado
```

O comando descobre **como** a linguagem foi instalada — pelo
instalador, pelo `pip`, pelo `pipx` ou como executável — e atualiza pelo
mesmo caminho. `dataforge atualizar --check` só mostra a versão
publicada e o que faria, sem mudar nada. No Windows, a troca roda num
processo à parte, porque um programa em execução não pode substituir o
próprio arquivo.

> **Cuidado com instalações antigas.** Se você instalou o DataForge mais
> de uma vez, por caminhos diferentes, pode haver duas versões no
> computador, e o terminal pode encontrar a errada. Um sintoma típico é um
> erro de sintaxe num recurso que o livro diz que existe. `dataforge
> --version` mostra qual está sendo usada, e `which dataforge` (ou
> `Get-Command dataforge` no Windows) mostra onde ela mora.

## O primeiro programa

Crie uma pasta para os exercícios do livro, entre nela, e crie um arquivo
chamado `ola.df` com qualquer editor de texto:

```dataforge titulo=ola.df
out "Olá, mundo!"
```

A extensão `.df` identifica um programa DataForge. Para rodá-lo:

```console executa
$ dataforge run ola.df
```

`out` é a instrução que **imprime**: escreve um valor na saída do
programa, seguido de uma quebra de linha. É a primeira palavra da
linguagem que você aprende, e a que mais vai usar enquanto aprende,
porque é com ela que se vê o que um programa está fazendo.

`out` aceita vários valores separados por vírgula, e os imprime separados
por um espaço:

```dataforge
out "Dois mais dois é", 2 + 2
out "Um texto", 3.5, yes
out
out "A linha acima ficou em branco."
```

Um `out` sozinho imprime uma linha vazia.

## Anatomia de um programa

Um programa DataForge é uma sequência de **instruções**, uma por linha,
executadas de cima para baixo. Não há ponto e vírgula no fim da linha, e
não há uma função `main` obrigatória: a primeira linha do arquivo é a
primeira a rodar.

```dataforge
// Um comentário começa com duas barras e vai até o fim da linha.
# O jogo da velha também abre um comentário.
/* E este formato
   atravessa várias linhas. */

preco := 12.5           // uma instrução: guardar um valor num nome
quantidade := 3         // outra instrução
out preco * quantidade  // e outra: imprimir o produto
```

Três regras de forma valem para o livro inteiro:

1. **Uma instrução por linha.** O fim da linha encerra a instrução.
2. **Blocos são marcados por indentação.** Uma instrução que abre um
   bloco termina com dois-pontos, e o bloco são as linhas seguintes com
   recuo maior. O bloco termina quando o recuo volta.
3. **Indentação só com espaços, quatro por nível.** Um caractere de
   tabulação é erro. Configure o editor para inserir espaços ao apertar
   Tab (a extensão do DataForge faz isso sozinha).

```dataforge
temperatura := 31

given temperatura bigger 30:
    out "Está quente."
    out "Beba água."
out "Esta linha está fora do bloco: roda sempre."
```

As duas linhas recuadas formam o bloco do `given`, que só roda quando a
condição é verdadeira. A última linha voltou ao recuo zero e por isso
está fora dele. Em linguagens como C e JavaScript, os blocos são
delimitados por chaves e a indentação é só estética; em DataForge, como em
Python, **a indentação é a estrutura**. Isso obriga o código a ter a
aparência do que ele faz.

Um bloco de uma instrução só pode ficar na mesma linha:

```dataforge
temperatura := 12
given temperatura smaller 15: out "Leve um casaco."
```

## Erros: o primeiro contato

Errar faz parte, e o DataForge trata o erro como uma conversa. Um nome
escrito errado:

```dataforge encerra=1
preco := 10
out prerco * 2
```

A mensagem tem quatro partes, e elas são sempre as mesmas:

- **o cabeçalho**, com o código do erro (`DF0101`) e a frase que o
  descreve;
- **o lugar**, no formato `arquivo:linha:coluna`;
- **o trecho**, com uma seta embaixo do ponto exato;
- **a nota e a dica**, que dizem o que foi encontrado e o que fazer.

O código entre colchetes identifica o tipo do erro e pode ser consultado:
`dataforge explain DF0101` explica aquele erro em detalhe, com exemplos.

Um erro de indentação, para comparar:

```dataforge encerra=1
given 2 bigger 1:
out "sem recuo"
```

Este foi detectado antes de qualquer linha rodar, pelo parser: o programa
nem começou.

## Conferir antes de rodar

O `dataforge check` lê o programa, constrói a árvore e procura erros sem
executar nada. É o hábito mais útil que você pode adquirir: rode o
`check` antes do `run`, sempre.

```dataforge arquivo=conta.df
action total(preco, quantidade):
    yield preco * quantidade

out total(10)
out totl(10, 2)
```

```console executa encerra=1
$ dataforge check conta.df
```

Os dois erros foram encontrados sem rodar o programa: a ação chamada com
um argumento a menos e o nome com uma letra faltando, com a sugestão do
nome certo. Num programa de dez linhas isso economiza segundos; num
sistema de duzentos arquivos, onde um erro só apareceria quando aquele
caminho fosse executado, economiza dias. O capítulo {{cap:19-ferramentas}} é sobre o
analisador.

## O console interativo

O comando `dataforge repl` abre um **console interativo** (*REPL*,
de *read-eval-print loop*): você digita uma instrução, ele executa e
mostra o resultado, e espera a próxima. É o melhor lugar para
experimentar uma ideia pequena sem criar um arquivo.

```text
$ dataforge repl
   (um quadro com o nome da linguagem e as instruções)
forge> 2 ** 10
=> 1024
forge> nome := "Ana"
forge> nome.upper()
=> ANA
forge> :type nome
String  = Ana
forge> :exit
⚡ Até a próxima!
```

O console mostra o valor de uma expressão, depois de `=>`, sem precisar
de `out`; uma atribuição não mostra nada. Os comandos que começam com `:`
são do próprio console: `:type` mostra o tipo e o valor de uma
expressão, `:tokens` e `:ast` mostram o que o lexer e o parser fizeram
com uma linha, `:load arquivo.df` carrega um arquivo, `:help` lista
todos e `:exit` (ou `exit`) sai.

## O editor

Qualquer editor de texto serve, mas um editor que conhece a linguagem
ajuda muito: colore o código, mostra erros enquanto você digita, completa
nomes e permite navegar até a definição de uma ação. O DataForge traz uma
extensão para o Visual Studio Code e os editores derivados dele (VSCodium,
Cursor), instalada por um comando:

```console
$ dataforge editor
```

A extensão traz a coloração, trechos prontos (*snippets*), o servidor de
linguagem (que é o mesmo analisador do `check`, rodando a cada
alteração) e o depurador integrado, que o capítulo {{cap:21-depuracao-e-desempenho}} apresenta.

## Um projeto

Um arquivo solto serve para aprender. Um programa de verdade é um
**projeto**: uma pasta com um manifesto, o código-fonte e os testes. O
comando `dataforge init` cria um:

```text
$ dataforge init loja
✓ projeto 'loja' iniciado
    forge.toml
    src/main.df
    tests/principal_test.df
```

O `forge.toml` é o **manifesto** do projeto: o nome, a versão, a versão
do DataForge exigida, o arquivo de entrada e as dependências.

```toml
[project]
name = "loja"
version = "0.1.0"
entry = "src/main.df"
dataforge = ">=1.0.0"

[dependencies]

[scripts]
start = "run src/main.df"
test = "test tests/"
```

Dentro da pasta do projeto, `dataforge run src/main.df` roda o programa e
`dataforge test` roda os testes. Para começar com mais que um esqueleto,
`dataforge new` oferece dez modelos completos (linha de comando, API web,
site, análise de dados, biblioteca, painel, bot e outros), cada um
gerando um projeto que roda e passa nos próprios testes:

```console executa
$ dataforge new --list
```

Os capítulos {{cap:18-modulos}} e {{cap:20-testes}} voltam aos projetos, aos pacotes e aos testes.

## Os comandos que você vai usar

| Comando | Faz |
|---|---|
| `dataforge run arquivo.df` | executa um programa |
| `dataforge check arquivo.df` | procura erros sem executar |
| `dataforge fmt arquivo.df` | formata o código no estilo padrão |
| `dataforge lint arquivo.df` | aponta problemas de estilo e higiene |
| `dataforge test` | roda os testes do projeto |
| `dataforge repl` | abre o console interativo |
| `dataforge explain DF0101` | explica um código de erro |
| `dataforge help` | lista todos os comandos |

O apêndice F traz a lista completa.

## Na prática: um programa que conversa

Programas de verdade recebem dados de fora. A forma mais simples é
perguntar a quem está no terminal, com `input`. Ele mostra uma pergunta,
espera a pessoa digitar e devolve o texto. Quando a entrada acaba (num
programa que recebe os dados por um cano, ou num teste automático, como
o que compõe este livro), `input` devolve `void`, e `??` escolhe um valor
padrão:

```dataforge
nome := input("Como você se chama? ") ?? "visitante"
idade_texto := input("Quantos anos você tem? ") ?? "30"
idade := int(idade_texto)
out ""
out $"Olá, {nome}!"
out $"Daqui a dez anos você terá {idade + 10} anos."
```

Este livro não tem ninguém digitando, e por isso o programa usou os
padrões. Rode-o no seu terminal e responda às perguntas: a mesma linha
`input(...) ?? padrao` serve aos dois casos. Repare também em `int`, que
transforma o texto digitado em número: `input` sempre devolve texto,
porque não tem como saber o que a pessoa quis dizer com "30".

## Resumo

- Instale pelo instalador, pelo PowerShell ou por `pip install
  dataforge-lang`; confira com `dataforge --version`.
- Um programa é um arquivo `.df` com uma instrução por linha, executado de
  cima para baixo; `out` imprime.
- Blocos são definidos por indentação de quatro espaços; tabulação é
  erro.
- `dataforge check` encontra erros antes de rodar; `dataforge repl` é
  para experimentar.

## Para revisar

1. O que acontece quando `input` encontra o fim da entrada, e por que isso importa para programas automatizados?
2. Para que serve `dataforge check` se o programa pode simplesmente ser executado?
3. Que três informações toda mensagem de erro do DataForge traz?

## Exercícios

1. Escreva um programa que imprima seu nome, sua cidade e o ano atual,
   cada um numa linha.
2. Faça o mesmo com um único `out`. O que muda na saída?
3. Escreva de propósito um programa com um erro de indentação e outro com
   um nome inexistente. Compare as mensagens do `run` e do `check`.
4. Use `dataforge explain` com o código de um dos erros que você obteve.
5. Abra o console com `dataforge repl` e descubra o tipo de `10 / 2` e o
   de `10 ~/ 2`. Por que são diferentes? (O capítulo {{cap:04-operadores}} responde.)
