# Para quem é este livro

Este livro foi escrito para quatro leitores, e cada um pode tomar um
caminho próprio por ele.

## Quem nunca programou

Você não precisa saber nada além de usar um computador e abrir um
terminal (e mesmo isso o capítulo {{cap:02-instalacao}} explica). Leia a
Parte I na ordem, digitando cada exemplo. Os capítulos começam do zero: o
que é um valor, o que é uma variável, por que um computador precisa que
lhe digam tudo. Ao fim da Parte I você escreverá programas completos.
Depois, siga para a Parte II, e deixe as Partes III a VI para quando já
estiver confortável.

**Sinal de que está pronto para avançar:** você consegue escrever, sem
consultar o livro, um programa que lê uma lista de números, calcula a
média e diz quantos estão acima dela.

## Quem já programa em outra linguagem

Leia o capítulo {{cap:01-linguagens}} em diagonal, instale pelo capítulo
{{cap:02-instalacao}}, e use a tabela de tradução do apêndice A como
mapa: ela mostra, para cada construção de Python, JavaScript e Java, a
forma equivalente em DataForge. A partir do capítulo
{{cap:03-valores-e-variaveis}}, os capítulos apontam onde o DataForge se
parece com o que você conhece e, principalmente, onde ele é diferente. O
apêndice C, com as armadilhas mais comuns, é leitura obrigatória: ele
lista exatamente as diferenças que mais custam tempo a quem chega de
outra linguagem (como `//` ser comentário e não divisão inteira).

## Quem trabalha ou quer trabalhar com dados

Analistas, cientistas e engenheiros de dados encontram na Parte V o
centro do livro: matemática no computador e os limites do ponto
flutuante, cálculo numérico, álgebra linear, estatística e probabilidade,
um estudo de caso completo de análise, engenharia de dados com pipelines
idempotentes e lagos em camadas, e aprendizado de máquina. Os capítulos
{{cap:22-arquivos-e-dados}} (arquivos, CSV e JSON),
{{cap:23-banco-de-dados}} (banco de dados) e {{cap:24-quadro}} (a tabela
de dados) são a base que a Parte V pressupõe. Quem já programa em Python
pode ir direto para eles depois de uma leitura rápida da Parte I.

## Quem quer entender como uma linguagem funciona

Estudantes de computação, curiosos e quem pretende criar uma linguagem
própria encontram na Parte VI o caminho que um programa percorre do texto
à execução: o analisador léxico, o sintático, a árvore, o analisador
estático e o interpretador, com o código do próprio DataForge. A Parte
III, sobre as ferramentas, mostra o que um analisador estático consegue
provar e por que ele se cala quando não consegue. Os apêndices B
(gramática formal) e D (funções embutidas) servem de referência.

## O que este livro não é

Este não é um livro de referência para ser lido de ponta a ponta como um
dicionário: os apêndices cumprem esse papel, e a documentação no site da
linguagem é sempre a fonte mais atual. Também não é um livro de ciência
da computação teórica: as ideias aparecem quando são úteis para escrever
programas melhores, e não pelo seu valor teórico. E não é um livro de
receitas para copiar: os exemplos existem para serem entendidos,
modificados e quebrados de propósito, que é como se aprende.
