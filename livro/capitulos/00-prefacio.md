# Prefácio

Este livro ensina a programar com o DataForge e, ao mesmo tempo, ensina o
que é uma linguagem de programação. As duas coisas andam juntas de
propósito. Quem aprende só a sintaxe de uma linguagem sabe escrever nela;
quem entende por que ela é como é sabe aprender a próxima em uma semana.

O DataForge é uma linguagem interpretada, de propósito geral, escrita em
Python e sem nenhuma dependência externa no seu núcleo. Ela tem tudo o que
uma linguagem completa precisa ter: um analisador léxico que transforma o
texto em palavras, um analisador sintático que monta uma árvore com essas
palavras, um analisador estático que procura erros antes de o programa
rodar, e um interpretador que executa a árvore. Em volta disso há uma
biblioteca padrão com mais de noventa módulos, um gerenciador de pacotes,
um framework web, um framework de painéis de dados, um depurador e um
servidor de linguagem para o editor.

## Para quem é este livro

Para três leitores diferentes, e cada um pode tomar um caminho próprio.

**Quem nunca programou** deve ler a Parte I na ordem, digitando cada
exemplo. Os capítulos começam do zero: o que é um valor, o que é uma
variável, por que um computador precisa que lhe digam tudo. Nenhum
conhecimento anterior é pressuposto além de saber usar um terminal para
abrir uma pasta, e mesmo isso o capítulo 2 explica.

**Quem já programa em outra linguagem** pode ler o capítulo 1 em
diagonal, instalar o DataForge pelo capítulo 2, e usar a tabela de
tradução do apêndice A como mapa. A partir do capítulo 3 os capítulos
apontam, sempre que vale a pena, onde o DataForge se parece com Python,
JavaScript ou Java, e principalmente onde ele é diferente.

**Quem quer entender como uma linguagem funciona por dentro** encontra na
Parte V o caminho que um programa percorre, do texto à execução, com o
código do próprio interpretador. A Parte III, sobre as ferramentas, mostra
o que um analisador estático consegue provar e por que ele se cala quando
não consegue.

## Como o livro está organizado

- **Parte I — Fundamentos.** O que é uma linguagem, como instalar, valores,
  operadores, texto, decisões, laços, coleções, ações e erros. Ao fim dela
  você escreve programas completos.
- **Parte II — Estruturando programas.** Records, enums, casamento de
  padrões, blueprints (classes), contratos, o sistema de tipos, funções de
  ordem superior, generators e módulos.
- **Parte III — Ferramentas do ofício.** O analisador estático, o
  formatador, o linter, os testes, a cobertura, o depurador e o perfilador.
- **Parte IV — A biblioteca e as aplicações.** Arquivos, JSON e CSV, banco
  de dados, tabelas de dados, concorrência, o framework web Kiln, o
  framework de painéis Vitrine, as pontes para outras linguagens e
  segurança.
- **Parte V — Por dentro da linguagem.** Como o interpretador funciona, e
  um sistema completo construído do zero.
- **Apêndices.** As palavras reservadas, a gramática formal, as
  armadilhas mais comuns, as funções embutidas, os módulos da biblioteca
  e os comandos da linha de comando.

## Todo exemplo deste livro roda

Esta é a promessa central, e ela não depende de cuidado: depende de como o
livro é feito. Cada programa impresso aqui foi gravado num arquivo e
executado pelo interpretador do DataForge durante a composição do livro. O
quadro marcado **Saída**, logo abaixo do código, é o que o interpretador
imprimiu, e não uma transcrição feita à mão. Se um exemplo deixasse de
funcionar, a composição pararia e o livro não seria gerado.

Um exemplo:

```dataforge
nome := "leitor"
out $"Olá, {nome}! Este programa rodou de verdade."
out 6 * 7
```

Quando um exemplo existe justamente para mostrar um erro, o quadro de
saída diz com que código o programa terminou, e mostra a mensagem que o
interpretador escreveu. Ler mensagens de erro é metade do ofício, e o
DataForge se esforça para que elas digam o que fazer:

```dataforge encerra=1
precos := {"cafe": 4.5, "pao": 0.8}
out precos["café"]
```

Repare em três coisas nessa mensagem, porque elas se repetem no livro
inteiro: ela aponta o arquivo, a linha e a coluna; desenha o trecho com uma
seta embaixo do problema; e termina com uma dica. A chave pedida tinha
acento, e as que existiam não.

Alguns blocos são marcados com o nome de um arquivo. Eles formam um
programa de vários arquivos: os que são módulos são gravados lado a lado,
e o programa principal os adota. Blocos de linha de comando aparecem com
fundo escuro, e as linhas que começam com `$` também foram executadas, com
a saída real abaixo delas.

## Convenções

| Forma | Significa |
|---|---|
| `cycle`, `given`, `action` | código, palavras da linguagem, nomes de arquivo |
| **negrito** | um termo definido naquele ponto, ou um alerta |
| *itálico* | ênfase, ou termo de outra língua |
| `Arcane.Math` | um módulo da biblioteca padrão |
| `dataforge check` | um comando de terminal |

Os nomes da linguagem são em inglês curto (`given`, `cycle`, `yield`), e os
nomes da biblioteca e das mensagens são em português. Os exemplos usam
nomes em português para tudo o que é do programa (`total`, `pedidos`,
`calcular_media`), porque é assim que se escreve DataForge no dia a dia.

## O que você precisa

Um computador com macOS, Linux ou Windows, Python 3.10 ou mais novo (o
instalador cuida disso), um editor de texto e vontade de digitar. Copiar e
colar funciona, mas digitar ensina: os erros que os dedos cometem são os
mesmos que você vai cometer depois, e é melhor conhecê-los aqui.

Bom proveito.
