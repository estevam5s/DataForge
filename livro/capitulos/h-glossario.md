# Glossário

Os termos que o livro usa, em ordem alfabética, com o capítulo em que cada um é explicado. As palavras da linguagem aparecem em `fonte de código`.

### A

**ABC, curva**: Ordenação dos itens pela participação acumulada num total; a classe A reúne os que somam os primeiros 80%. *Capítulo {{cap:36-analise-de-dados}}.*

**Ação**: A função do DataForge, declarada com `action`. Recebe parâmetros e devolve um valor com `yield`. *Capítulo {{cap:09-acoes}}.*

**`adopt`**: Instrução que traz um módulo para o programa: da biblioteca padrão, de outro arquivo, de um pacote ou de outra linguagem. *Capítulo {{cap:18-modulos}}.*

**Agrupamento**: Aprendizado sem alvo que divide os exemplos em grupos parecidos; o k-médias é o algoritmo mais comum. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Algoritmo**: Sequência finita e precisa de passos que resolve um problema. *Capítulo {{cap:01-linguagens}}.*

**Amostra**: A parte dos dados que se tem em mãos, a partir da qual se tiram conclusões sobre a população. *Capítulo {{cap:35-estatistica}}.*

**Analisador estático**: Programa que examina o código sem executá-lo, procurando erros; no DataForge, `dataforge check`. *Capítulo {{cap:19-ferramentas}}.*

**Analisador léxico**: Primeira fase do interpretador: transforma o texto do programa numa sequência de tokens. *Capítulo {{cap:30-interpretador}}.*

**Analisador sintático**: Fase que monta a árvore sintática a partir dos tokens, conferindo a gramática. *Capítulo {{cap:30-interpretador}}.*

**Anotação de tipo**: Declaração do tipo esperado de um nome, parâmetro ou retorno (`idade: Integer`); a linguagem a cobra em execução. *Capítulo {{cap:15-tipos}}.*

**API**: Interface que um programa oferece a outros; na web, o conjunto de rotas que respondem dados em JSON. *Capítulo {{cap:26-kiln}}.*

**Árvore de decisão**: Modelo que aprende uma sequência de perguntas sobre os atributos até chegar a uma resposta. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Árvore sintática**: Representação do programa como uma árvore de nós (instruções e expressões) que o interpretador percorre. *Capítulo {{cap:30-interpretador}}.*

**Assimetria**: Medida de para que lado fica a cauda mais longa de uma distribuição. *Capítulo {{cap:35-estatistica}}.*

**Atributo**: Uma coluna de um conjunto de dados de aprendizado de máquina: uma medida de cada exemplo. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Autovetor**: Vetor que uma matriz só estica, sem mudar a direção; o estado estacionário de uma cadeia de Markov é um deles. *Capítulo {{cap:34-algebra-linear}}.*

### B

**Baseline**: O desempenho de uma estratégia trivial (como chutar sempre a classe mais comum), que um modelo precisa superar. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Bisseção**: Método de achar raízes que divide ao meio um intervalo em que a função troca de sinal; lento e sempre convergente. *Capítulo {{cap:33-calculo-numerico}}.*

**`blueprint`**: A classe do DataForge: o molde de objetos mutáveis, com campos, métodos, herança e traits. *Capítulo {{cap:13-blueprints}}.*

**Bootstrap**: Técnica que estima a incerteza de uma estatística reamostrando os próprios dados, com reposição, milhares de vezes. *Capítulo {{cap:35-estatistica}}.*

**Bronze, prata e ouro**: As três camadas de um lago de dados: o dado como chegou, o dado limpo e o dado pronto para uma pergunta. *Capítulo {{cap:37-engenharia-de-dados}}.*

### C

**Cadeia de Markov**: Processo em que a chance de ir para cada estado depende só do estado atual; descrito por uma matriz de transição. *Capítulo {{cap:34-algebra-linear}}.*

**Casamento de padrões**: Desmontar um valor pela forma, com `match` e `point`, escolhendo o ramo que casa. *Capítulo {{cap:12-pattern-matching}}.*

**Closure**: Ação que lembra os nomes do escopo em que nasceu, mesmo depois de ele terminar. *Capítulo {{cap:09-acoes}}.*

**`Cluster`**: A lista do DataForge: sequência ordenada e mutável de valores, escrita entre colchetes. *Capítulo {{cap:08-colecoes}}.*

**Coalescência**: O operador `??`, que devolve o lado direito quando o esquerdo é `void`. *Capítulo {{cap:04-operadores}}.*

**Cobertura de testes**: A fração das linhas executáveis que os testes executaram; `dataforge test --cobertura`. *Capítulo {{cap:20-testes}}.*

**Coeficiente**: O peso que um modelo linear dá a cada atributo; o sinal diz para que lado ele empurra a previsão. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Compilador**: Programa que traduz o código de uma linguagem para outra, em geral para código de máquina, antes da execução. *Capítulo {{cap:01-linguagens}}.*

**Compreensão**: Expressão que constrói uma coleção a partir de outra: `[x * 2 cycle x in xs given x bigger 0]`. *Capítulo {{cap:08-colecoes}}.*

**Concorrência**: Várias tarefas em andamento ao mesmo tempo, intercaladas; não exige vários núcleos. *Capítulo {{cap:25-concorrencia}}.*

**Condição de corrida**: Erro em que o resultado depende da ordem em que threads acessam um dado compartilhado. *Capítulo {{cap:25-concorrencia}}.*

**Contrato**: Condições que uma ação ou objeto promete (pré-condições, pós-condições, invariantes) e a linguagem confere. *Capítulo {{cap:14-oop-avancada}}.*

**Correlação**: Medida, entre -1 e 1, de quanto duas variáveis variam juntas de forma linear. *Capítulo {{cap:35-estatistica}}.*

**CSV**: Formato de texto para tabelas: uma linha por registro, campos separados por vírgula. *Capítulo {{cap:22-arquivos-e-dados}}.*

### D

**`Decimal`**: Tipo numérico exato, em base dez, escrito com o sufixo `d` (`19.99d`); o tipo certo para dinheiro. *Capítulo {{cap:32-matematica}}.*

**Decorador**: Ação aplicada a outra com `mark @nome`, que a envolve ou a anota. *Capítulo {{cap:09-acoes}}.*

**`defer`**: Instrução que agenda um código para rodar na saída da ação, aconteça o que acontecer. *Capítulo {{cap:10-erros}}.*

**Depurador**: Ferramenta que para o programa numa linha e mostra os valores; `dataforge debug`. *Capítulo {{cap:21-depuracao-e-desempenho}}.*

**Deriva de esquema**: Mudança na forma do dado que chega (campo novo, tipo diferente, campo ausente), separada em compatível e quebra. *Capítulo {{cap:37-engenharia-de-dados}}.*

**Derivada numérica**: Aproximação da taxa de variação de uma função por diferenças entre pontos próximos. *Capítulo {{cap:33-calculo-numerico}}.*

**Desestruturação**: Atribuir as partes de uma coleção ou record a vários nomes de uma vez: `a, b := par`. *Capítulo {{cap:08-colecoes}}.*

**Desvio padrão**: Medida de dispersão na mesma unidade dos dados: a raiz quadrada da variância. *Capítulo {{cap:35-estatistica}}.*

**Determinante**: Número associado a uma matriz quadrada; mede o fator de área da transformação, e zero indica que não há inversa. *Capítulo {{cap:34-algebra-linear}}.*

**`distill`**: Etapa de pipeline que reduz uma coleção a um valor só, com um acumulador e um valor inicial. *Capítulo {{cap:16-funcional}}.*

### E

**Eliminação de Gauss**: Algoritmo que resolve sistemas lineares zerando os elementos abaixo da diagonal e substituindo de trás para a frente. *Capítulo {{cap:34-algebra-linear}}.*

**`emit`**: Instrução que produz um valor de uma `stream action` sem encerrá-la. *Capítulo {{cap:17-generators}}.*

**`enum`**: Tipo com um conjunto fechado de valores nomeados. *Capítulo {{cap:11-records-e-enums}}.*

**Erro padrão**: O desvio da média de uma amostra: o desvio dos dados dividido pela raiz do tamanho da amostra. *Capítulo {{cap:35-estatistica}}.*

**Escalonamento**: Pôr atributos numéricos na mesma escala (média 0 e desvio 1, por exemplo) antes de treinar um modelo. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Escopo**: A região do programa em que um nome existe. *Capítulo {{cap:03-valores-e-variaveis}}.*

**Escore z**: A quantos desvios padrão um valor está da média. *Capítulo {{cap:35-estatistica}}.*

**ETL**: Extrair, transformar e carregar: as três etapas de um pipeline de dados, mantidas separadas. *Capítulo {{cap:37-engenharia-de-dados}}.*

**Euler, método de**: O passo mais simples para resolver uma equação diferencial: o próximo valor é o atual mais a taxa vezes o passo. *Capítulo {{cap:33-calculo-numerico}}.*

**Exaustividade**: Propriedade de um `match` que cobre todos os casos possíveis; o analisador avisa quando falta um. *Capítulo {{cap:12-pattern-matching}}.*

### F

**F1**: Média harmônica da precisão e da revocação; a medida resumida de um classificador com classes desbalanceadas. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**`Float`**: Número em ponto flutuante binário de 64 bits; rápido, e incapaz de representar exatamente 0,1. *Capítulo {{cap:32-matematica}}.*

**Floresta aleatória**: Conjunto de árvores de decisão, cada uma treinada numa amostra diferente, que decidem por votação. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Formatador**: Ferramenta que reescreve o código num estilo único; `dataforge fmt`. *Capítulo {{cap:19-ferramentas}}.*

### G

**Generator**: Ação que produz uma sequência sob demanda, um valor por vez; em DataForge, `stream action`. *Capítulo {{cap:17-generators}}.*

**Genérico**: Tipo ou ação parametrizado por outro tipo, como `Cluster<T>` ou `action primeiro<T>(xs: Cluster<T>) -> T`. *Capítulo {{cap:15-tipos}}.*

**`given`**: A instrução de decisão do DataForge (o `if` de outras linguagens), com `orif` e `otherwise`. *Capítulo {{cap:06-decisoes}}.*

**Gramática**: As regras que dizem que sequências de palavras formam um programa válido; a do DataForge está no apêndice B. *Capítulo {{cap:30-interpretador}}.*

### H

**Herança**: Relação em que um blueprint (a filha) recebe os campos e métodos de outro (a mãe), com `extends`. *Capítulo {{cap:13-blueprints}}.*

### I

**Idempotência**: Propriedade de uma operação que pode ser repetida sem mudar o resultado; essencial em cargas de dados. *Capítulo {{cap:37-engenharia-de-dados}}.*

**Imutabilidade**: Propriedade de um valor que não pode ser alterado depois de criado, como um `record`. *Capítulo {{cap:11-records-e-enums}}.*

**Interpolação**: Montar um texto com valores dentro: `$"total: {x}"`. *Capítulo {{cap:05-texto}}.*

**Interpretador**: Programa que executa o código diretamente, sem traduzi-lo antes para código de máquina. *Capítulo {{cap:01-linguagens}}.*

**Intervalo de confiança**: Faixa de valores, calculada a partir de uma amostra, construída para conter o valor verdadeiro com uma frequência conhecida. *Capítulo {{cap:35-estatistica}}.*

**Intervalo interquartil**: A diferença entre o terceiro e o primeiro quartis; a largura da metade central dos dados. *Capítulo {{cap:35-estatistica}}.*

**Invariante**: Condição que um objeto promete manter sempre verdadeira, conferida ao fim de cada operação pública. *Capítulo {{cap:14-oop-avancada}}.*

### J

**JSON**: Formato de texto para dados estruturados, com objetos, listas, números, textos e booleanos. *Capítulo {{cap:22-arquivos-e-dados}}.*

### K

**k-médias**: Algoritmo de agrupamento que divide os pontos em k grupos em torno de centros. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Kiln**: O framework web do DataForge: rotas, templates, middleware e testes sem rede. *Capítulo {{cap:26-kiln}}.*

### L

**Lago de dados**: Armazenamento de dados em arquivos colunares organizados em pastas por partição. *Capítulo {{cap:37-engenharia-de-dados}}.*

**Lambda**: Ação anônima escrita numa expressão: `lambda x: x * 2`. *Capítulo {{cap:09-acoes}}.*

**Lei dos grandes números**: A frequência de um evento se aproxima da sua probabilidade quando o número de repetições cresce. *Capítulo {{cap:35-estatistica}}.*

**Linter**: Ferramenta que aponta problemas de estilo e higiene no código; `dataforge lint`. *Capítulo {{cap:19-ferramentas}}.*

**Logaritmo**: A função inversa da exponencial; transforma multiplicação em soma, e variações percentuais em diferenças. *Capítulo {{cap:32-matematica}}.*

### M

**Marca d'água**: O maior valor já processado de um campo crescente, guardado para que a próxima carga leia só o que é novo. *Capítulo {{cap:37-engenharia-de-dados}}.*

**`match`**: Instrução de casamento de padrões, com um ramo `point` por forma e `default` para o resto. *Capítulo {{cap:12-pattern-matching}}.*

**Matriz**: Tabela retangular de números; em DataForge, uma lista de linhas. *Capítulo {{cap:34-algebra-linear}}.*

**Matriz de confusão**: Tabela que cruza as classes reais com as previstas, mostrando onde um classificador erra. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Média**: A soma dos valores dividida pela quantidade; sensível a valores extremos. *Capítulo {{cap:35-estatistica}}.*

**Mediana**: O valor do meio dos dados ordenados; robusta a valores extremos. *Capítulo {{cap:35-estatistica}}.*

**Mínimos quadrados**: Método que ajusta um modelo escolhendo os parâmetros que minimizam a soma dos quadrados dos erros. *Capítulo {{cap:34-algebra-linear}}.*

**Módulo**: Arquivo ou componente da biblioteca que agrupa ações e tipos e os oferece a outros com `relay`. *Capítulo {{cap:18-modulos}}.*

**`monitor`**: O bloco que observa erros, com `handle` para tratá-los e `ensure` para o que sempre roda. *Capítulo {{cap:10-erros}}.*

**Monte Carlo**: Família de métodos que estimam um valor por sorteios aleatórios repetidos. *Capítulo {{cap:33-calculo-numerico}}.*

**`morph`**: Etapa de pipeline que transforma cada elemento de uma coleção. *Capítulo {{cap:16-funcional}}.*

### N

**Naive Bayes**: Classificador que usa a frequência de cada palavra em cada classe; clássico em filtros de spam. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**`NAN`**: O valor de ponto flutuante "não é um número", resultado de contas sem sentido; não é igual a si mesmo. *Capítulo {{cap:32-matematica}}.*

**Newton-Raphson**: Método de achar raízes pela reta tangente; muito rápido perto da raiz, e sem garantia de convergência. *Capítulo {{cap:33-calculo-numerico}}.*

**Normal, distribuição**: A curva em sino, que descreve medidas que são a soma de muitos efeitos pequenos e independentes. *Capítulo {{cap:35-estatistica}}.*

### O

**One-hot**: Codificação de uma categoria em colunas 0/1, uma por valor distinto. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Orquestração**: Executar as etapas de um pipeline na ordem das dependências, pulando o que depende de uma falha. *Capítulo {{cap:37-engenharia-de-dados}}.*

**`out`**: A instrução que escreve valores na saída do programa. *Capítulo {{cap:02-instalacao}}.*

### P

**Pacote**: Biblioteca distribuída para outros projetos, instalada com `dataforge add`. *Capítulo {{cap:18-modulos}}.*

**Paradigma**: Um estilo de organizar programas: imperativo, orientado a objetos, funcional, declarativo. *Capítulo {{cap:01-linguagens}}.*

**Paralelismo**: Tarefas executadas literalmente ao mesmo tempo, em núcleos diferentes. *Capítulo {{cap:25-concorrencia}}.*

**Parquet**: Formato de arquivo colunar e comprimido, padrão em lagos de dados. *Capítulo {{cap:37-engenharia-de-dados}}.*

**Partição**: Divisão de uma tabela por um campo (como o mês), em que cada valor vira uma pasta. *Capítulo {{cap:37-engenharia-de-dados}}.*

**Percentil**: O valor abaixo do qual fica uma dada porcentagem dos dados; o P90 deixa 90% abaixo. *Capítulo {{cap:35-estatistica}}.*

**Pipeline**: Sequência de etapas pelas quais os dados passam com `>>`; também, o fluxo completo de um processo de dados. *Capítulo {{cap:16-funcional}}.*

**Ponto flutuante**: Representação de números reais com um número fixo de dígitos binários significativos e um expoente. *Capítulo {{cap:32-matematica}}.*

**População**: O conjunto inteiro sobre o qual se quer concluir algo. *Capítulo {{cap:35-estatistica}}.*

**Precedência**: A ordem em que os operadores de uma expressão são aplicados. *Capítulo {{cap:04-operadores}}.*

**Precisão**: Dos casos que o modelo marcou como positivos, a fração que de fato era positiva. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

### Q

**Quadro**: A tabela de dados do DataForge (`Arcane.Quadro`), com verbos para filtrar, agrupar, juntar e resumir. *Capítulo {{cap:24-quadro}}.*

**Quarentena**: Tabela à parte para onde vão as linhas que falham nas regras de qualidade, com o motivo. *Capítulo {{cap:37-engenharia-de-dados}}.*

**Quartis**: Os três valores que dividem os dados ordenados em quatro partes iguais. *Capítulo {{cap:35-estatistica}}.*

### R

**Raiz de uma função**: O valor em que a função vale zero. *Capítulo {{cap:33-calculo-numerico}}.*

**`record`**: Tipo de dado imutável com campos nomeados e igualdade estrutural. *Capítulo {{cap:11-records-e-enums}}.*

**Recursão**: Uma ação que chama a si mesma, reduzindo o problema a cada chamada. *Capítulo {{cap:09-acoes}}.*

**Regressão**: Prever um número a partir de atributos; a linear ajusta uma combinação linear deles. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Regressão logística**: Modelo de classificação que transforma uma combinação linear dos atributos numa probabilidade. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**`relay`**: Instrução que declara o que um módulo oferece a quem o adota. *Capítulo {{cap:18-modulos}}.*

**Revocação**: Dos casos realmente positivos, a fração que o modelo conseguiu identificar. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**RFM**: Segmentação de clientes por recência, frequência e valor das compras. *Capítulo {{cap:36-analise-de-dados}}.*

**Runge-Kutta**: Família de métodos para equações diferenciais que avaliam a taxa em vários pontos do passo; o de quarta ordem é o padrão. *Capítulo {{cap:33-calculo-numerico}}.*

**R²**: A fração da variação do alvo que um modelo de regressão explica. *Capítulo {{cap:35-estatistica}}.*

### S

**Semântica**: O significado de um programa: o que ele faz quando executado. *Capítulo {{cap:01-linguagens}}.*

**Semente**: Valor que inicializa um gerador de números aleatórios; a mesma semente produz a mesma sequência. *Capítulo {{cap:33-calculo-numerico}}.*

**`Set`**: O conjunto do DataForge: coleção sem repetição e sem ordem. *Capítulo {{cap:08-colecoes}}.*

**`sift`**: Etapa de pipeline que mantém só os elementos que satisfazem uma condição. *Capítulo {{cap:16-funcional}}.*

**Simpson, regra de**: Método de integração que aproxima a função por parábolas; erra na ordem de h⁴. *Capítulo {{cap:33-calculo-numerico}}.*

**Sintaxe**: A forma correta de escrever um programa: que palavras e símbolos, em que ordem. *Capítulo {{cap:01-linguagens}}.*

**Sobreajuste**: Quando um modelo decora os exemplos de treino, ruído incluído, e perde a capacidade de generalizar. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**SQL**: A linguagem de consulta dos bancos de dados relacionais. *Capítulo {{cap:23-banco-de-dados}}.*

**`steady`**: Declara uma constante: um nome que não pode receber outro valor. *Capítulo {{cap:03-valores-e-variaveis}}.*

**Stopwords**: Palavras muito frequentes e pouco informativas (artigos, preposições) removidas antes de analisar texto. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**`stream action`**: Ação que produz uma sequência preguiçosa com `emit`. *Capítulo {{cap:17-generators}}.*

### T

**Teorema central do limite**: A média de uma amostra tem distribuição aproximadamente normal, qualquer que seja a distribuição dos dados. *Capítulo {{cap:35-estatistica}}.*

**Teste de hipótese**: Procedimento que mede se os dados são compatíveis com uma hipótese nula, por meio do valor-p. *Capítulo {{cap:35-estatistica}}.*

**Teste de permutação**: Teste de hipótese que calcula o valor-p embaralhando os rótulos dos grupos. *Capítulo {{cap:35-estatistica}}.*

**Thread**: Linha de execução que compartilha a memória do processo com as outras. *Capítulo {{cap:25-concorrencia}}.*

**Tipo**: A classe de um valor (número, texto, lista...), que diz o que se pode fazer com ele. *Capítulo {{cap:03-valores-e-variaveis}}.*

**Tipo opaco**: Tipo que embrulha outro e não se confunde com ele: um `String` qualquer não é aceito onde se espera um `Cpf`. *Capítulo {{cap:15-tipos}}.*

**Token**: A menor unidade com significado de um programa: uma palavra, um número, um símbolo. *Capítulo {{cap:30-interpretador}}.*

**Trait**: Conjunto de métodos que vários blueprints podem compartilhar sem herança. *Capítulo {{cap:13-blueprints}}.*

**Transação**: Grupo de operações num banco que acontece por inteiro ou não acontece. *Capítulo {{cap:23-banco-de-dados}}.*

**Trapézio, regra do**: Método de integração que liga pontos vizinhos por retas. *Capítulo {{cap:33-calculo-numerico}}.*

**`trigger`**: Instrução que levanta um erro. *Capítulo {{cap:10-erros}}.*

### U

**Upsert**: Inserir uma linha, ou atualizá-la se a chave já existe; base da carga idempotente. *Capítulo {{cap:37-engenharia-de-dados}}.*

### V

**Validação cruzada**: Treinar e medir um modelo k vezes, cada vez testando numa parte diferente dos dados. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Valor-p**: A probabilidade de observar um resultado tão extremo quanto o visto, se a hipótese nula fosse verdadeira. *Capítulo {{cap:35-estatistica}}.*

**Variância**: A média dos quadrados das distâncias à média; a amostral divide por n - 1. *Capítulo {{cap:35-estatistica}}.*

**`Vault`**: O dicionário do DataForge: pares de chave e valor, escritos entre chaves. *Capítulo {{cap:08-colecoes}}.*

**Vazamento de dados**: Quando informação do teste entra no treino de um modelo, produzindo métricas otimistas e falsas. *Capítulo {{cap:38-aprendizado-de-maquina}}.*

**Vetor**: Uma lista ordenada de números; em dados, a descrição numérica de um exemplo. *Capítulo {{cap:34-algebra-linear}}.*

**Vitrine**: O framework de painéis de dados do DataForge, que roda no navegador sem JavaScript. *Capítulo {{cap:27-vitrine}}.*

**`void`**: O valor que representa ausência (o `null` de outras linguagens). *Capítulo {{cap:03-valores-e-variaveis}}.*

### W

**Welford, algoritmo de**: Cálculo da média e da variância um valor por vez, sem perder precisão numérica. *Capítulo {{cap:35-estatistica}}.*

### Y

**`yield`**: Devolve um valor e encerra a ação. *Capítulo {{cap:09-acoes}}.*
