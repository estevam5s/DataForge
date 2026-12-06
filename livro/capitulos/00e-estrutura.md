# A estrutura do livro

O livro tem seis partes, oito apêndices e algumas páginas de abertura e de encerramento. Esta página é o mapa: o que há em cada capítulo, e em que ordem vale a pena lê-los.

## Parte I — Fundamentos

As peças com que todo programa é feito. Ao fim dela, você escreve programas completos.

| Cap. | Título | O que traz |
|---|---|---|
| {{cap:01-linguagens}} | O que é uma linguagem de programação | do que o computador faz às linguagens: sintaxe, compilar e interpretar, paradigmas, tipos e memória |
| {{cap:02-instalacao}} | Instalação e o primeiro programa | o terminal, a instalação, o primeiro programa, o primeiro erro, o console e o editor |
| {{cap:03-valores-e-variaveis}} | Valores, tipos e variáveis | tipos, variáveis, anotações, constantes, conversões e escopo |
| {{cap:04-operadores}} | Operadores e expressões | aritmética, comparação, lógica, `in`, `??`, arredondamento e precedência |
| {{cap:05-texto}} | Texto | interpolação, textos como sequências, métodos, caracteres e o `Arcane.Text` |
| {{cap:06-decisoes}} | Decisões | `given`, `orif`, `otherwise`, o ternário, `match` e guardas |
| {{cap:07-lacos}} | Repetição | `cycle`, `persist`, `perform`, `halt`, `skip`, `range` e os padrões com laços |
| {{cap:08-colecoes}} | Coleções | Cluster, Vault, Set e tuplas, compreensões, desestruturação e spread |
| {{cap:09-acoes}} | Ações 
| {{cap:10-erros}} | Erros | `monitor`, `handle`, `trigger`, `propagate`, `retry`, `defer` e a estratégia de tratamento |

## Parte II — Estruturando programas

Como dar forma a um programa que cresce: tipos próprios, objetos, contratos e módulos.

| Cap. | Título | O que traz |
|---|---|---|
| {{cap:11-records-e-enums}} | Records e enums | tipos de dados imutáveis e enumerações, com igualdade estrutural |
| {{cap:12-pattern-matching}} | Casamento de padrões | match e point: desmontar dados pela forma, com guardas e exaustividade |
| {{cap:13-blueprints}} | Blueprints: objetos e classes | construção, encapsulamento, propriedades, herança, traits e sobrecarga de operadores |
| {{cap:14-oop-avancada}} | Orientação a objetos avançada | contratos, modificadores, sobrecarga, `augment`, reflexão, metaclasses, princípios e padrões de projeto |
| {{cap:15-tipos}} | O sistema de tipos | tipagem gradual, uniões, tipos literais, refinamentos, opacos e genéricos |
| {{cap:16-funcional}} | Pipelines e programação funcional | `sift`, `morph`, `distill`, ordem superior, composição, pureza e verbos de tabela |
| {{cap:17-generators}} | Sequências preguiçosas | stream action e emit: sequências preguiçosas e infinitas |
| {{cap:18-modulos}} | Módulos e pacotes | adopt e relay, organização de projetos, pacotes e o forge.toml |

## Parte III — Ferramentas do ofício

O que separa um programa que roda de um programa em que se confia.

| Cap. | Título | O que traz |
|---|---|---|
| {{cap:19-ferramentas}} | O analisador, o formatador e o linter | `check`, `fmt`, `lint`, `fix`, as ferramentas de inspeção e o servidor de linguagem |
| {{cap:20-testes}} | Testes | `assert`, `dataforge test`, `crucible` e `trial`, fixtures, dublês, cobertura e TDD |
| {{cap:21-depuracao-e-desempenho}} | Depuração e desempenho | o depurador, medir antes de otimizar, complexidade e comparação rigorosa |

## Parte IV — A biblioteca e as aplicações

Arquivos, bancos, tabelas de dados, concorrência, web, painéis, outras linguagens e segurança.

| Cap. | Título | O que traz |
|---|---|---|
| {{cap:22-arquivos-e-dados}} | Arquivos, CSV, JSON e datas | arquivos de texto, CSV, JSON, o sistema operacional e datas |
| {{cap:23-banco-de-dados}} | Banco de dados | SQL, parâmetros, transações, migrações, paginação, índices e outros bancos |
| {{cap:24-quadro}} | Tabelas de dados: o Quadro | a tabela de dados: carregar, limpar, transformar, agrupar e juntar |
| {{cap:25-concorrencia}} | Concorrência e paralelismo | `async`, `parallel`, `thread`, canais, condições de corrida e processos |
| {{cap:26-kiln}} | Web com o Kiln | HTTP, rotas, APIs, templates, middleware, upload, tempo real, HTTPS e HTTP/2, testes e produção |
| {{cap:27-vitrine}} | Painéis de dados com a Vitrine | painéis e aplicações de dados no navegador, sem JavaScript |
| {{cap:28-interop}} | Conversando com outras linguagens | Python, JavaScript, TypeScript, Rust, Go, C, C++ e Java pelo mesmo adopt |
| {{cap:29-seguranca}} | Segurança | injeção, escape, senhas, tokens, segredos, SSRF, autorização e capacidades |

## Parte V — Dados, matemática e ciência

O trabalho para o qual a linguagem foi pensada, com a matemática por trás de cada técnica.

| Cap. | Título | O que traz |
|---|---|---|
| {{cap:30-matematica}} | Matemática no computador | os tipos numéricos, o ponto flutuante, Decimal, frações, funções e juros |
| {{cap:31-calculo-numerico}} | Cálculo numérico | raízes, derivadas, integrais, Monte Carlo, equações diferenciais e séries |
| {{cap:32-algebra-linear}} | Álgebra linear | vetores, matrizes, eliminação de Gauss, mínimos quadrados e cadeias de Markov |
| {{cap:33-estatistica}} | Estatística e probabilidade | descrição, dispersão, correlação, probabilidade, intervalos e testes de hipótese |
| {{cap:34-analise-de-dados}} | Análise de dados: um estudo de caso | um estudo de caso completo, da planilha com defeitos ao relatório |
| {{cap:35-engenharia-de-dados}} | Engenharia de dados | contratos, qualidade, idempotência, carga incremental, lago e orquestração |
| {{cap:36-aprendizado-de-maquina}} | Aprendizado de máquina | classificação, regressão, agrupamento, validação e responsabilidade |
| {{cap:37-series-temporais}} | Séries temporais | tendência, sazonalidade, médias móveis, previsão e como medir o erro dela |
| {{cap:38-dados-com-classes}} | Modelando dados com classes | records que validam a entrada, coleções que respondem perguntas e pipelines de objetos |

## Parte VI — Por dentro da linguagem

Do texto à execução, e um sistema completo construído do zero.

| Cap. | Título | O que traz |
|---|---|---|
| {{cap:39-interpretador}} | Por dentro do interpretador | o caminho de um programa visto de perto, e uma linguagem construída do zero |
| {{cap:40-projeto-final}} | Projeto final: um sistema completo | domínio, repositório, API, testes e regras de negócio, num sistema completo |

## Os apêndices

Os apêndices são referência, para consultar e não para ler em sequência. Quatro deles são **gerados a partir do código** da linguagem durante a composição do livro, e por isso não podem divergir dela: se uma palavra, uma função ou um comando muda na linguagem, o apêndice muda junto.

| Apêndice | O que traz |
|---|---|
| A | as palavras reservadas, cada uma com um exemplo que roda, e a tabela de tradução de outras linguagens |
| B | a gramática formal da linguagem, em EBNF |
| C | as armadilhas mais comuns, e como evitá-las |
| D | as funções embutidas, que se usam sem `adopt` |
| E | os módulos da biblioteca padrão e os seus símbolos |
| F | os comandos da linha de comando |
| G | sobre a linguagem: história, princípios, números e limites |
| H | glossário de todos os termos do livro |

## As dependências entre as partes

A Parte I é a base de tudo. A Parte II pressupõe a I. As Partes III e IV podem ser lidas em qualquer ordem depois da II, e cada capítulo da IV é quase independente dos outros, com duas exceções: o capítulo {{cap:24-quadro}} usa o {{cap:22-arquivos-e-dados}}, e o {{cap:27-vitrine}} usa o {{cap:26-kiln}}.

A Parte V pressupõe os capítulos {{cap:16-funcional}}, {{cap:22-arquivos-e-dados}}, {{cap:23-banco-de-dados}} e {{cap:24-quadro}}. Dentro dela, os capítulos {{cap:30-matematica}} a {{cap:33-estatistica}} formam a base matemática, e os três últimos a aplicam: quem tem pressa de chegar à prática pode ler o {{cap:34-analise-de-dados}} logo depois do {{cap:33-estatistica}}, e voltar aos anteriores quando uma conta pedir explicação.

A Parte VI usa um pouco de tudo, e o projeto final do capítulo {{cap:40-projeto-final}} é a melhor revisão do livro inteiro.

## Em cada capítulo

Todo capítulo segue o mesmo desenho: uma introdução que diz o problema que ele resolve, seções que avançam do simples ao complexo, cada uma com programas que rodam, um **resumo** com as ideias que valem guardar e **exercícios** que pedem um passo além do texto. As seções numeradas aparecem no sumário, para que o livro sirva também de consulta.
