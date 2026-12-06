# Executar os exercícios

**408 exercícios em 61 módulos.** Cada linha abaixo é um comando
completo, para rodar da **raiz do repositório**.
Cada exercício verifica o próprio resultado com `assert`: se ele termina sem
erro, passou. As 405 linhas deste arquivo foram executadas uma a uma nesta
forma — **405/405 passaram**, em 86 s. Para repetir a conferência:

```bash
grep '^dataforge run ' executar-exercicios.md | sh -e && echo "os 405 passaram"
```

## Tudo de uma vez

```bash
python3 exercicios/run_all.py          # os 405, com resumo por módulo
python3 exercicios/run_all.py 14       # só o módulo 14
python3 exercicios/run_all.py 03 07    # os módulos 03 e 07
```

## Um módulo inteiro

```bash
for f in exercicios/01-fundamentos/[0-9]*.df; do dataforge run "$f"; done
```

O `[0-9]*` não é enfeite: `geometria.df` e `textos.df` (nos módulos 09 e 16)
são módulos auxiliares, feitos para serem importados por um `adopt`, e não para
rodar sozinhos.

## Índice

| Módulo | Assunto | Exercícios | Faixa |
|--------|---------|-----------:|-------|
| [01](#01-fundamentos) | fundamentos | 12 | 001-012 |
| [02](#02-controle-fluxo) | controle fluxo | 12 | 013-024 |
| [03](#03-colecoes) | colecoes | 14 | 025-038 |
| [04](#04-strings) | strings | 10 | 039-048 |
| [05](#05-acoes) | acoes | 14 | 049-062 |
| [06](#06-blueprints) | blueprints | 14 | 063-076 |
| [07](#07-erros) | erros | 10 | 077-086 |
| [08](#08-pipelines) | pipelines | 12 | 087-098 |
| [09](#09-modulos) | modulos | 12 | 099-110 |
| [10](#10-avancado) | avancado | 10 | 111-120 |
| [11](#11-tipos-e-checagem) | tipos e checagem | 6 | 121-126 |
| [12](#12-records-e-enums) | records e enums | 6 | 127-132 |
| [13](#13-desestruturacao) | desestruturacao | 6 | 133-138 |
| [14](#14-pattern-matching) | pattern matching | 6 | 139-144 |
| [15](#15-streams-e-generators) | streams e generators | 6 | 145-150 |
| [16](#16-modulos-e-projetos) | modulos e projetos | 7 | 151-157 |
| [17](#17-tempo-e-sistema) | tempo e sistema | 6 | 158-163 |
| [18](#18-dados-e-persistencia) | dados e persistencia | 6 | 164-169 |
| [19](#19-concorrencia) | concorrencia | 6 | 170-175 |
| [20](#20-projetos-finais) | projetos finais | 6 | 176-181 |
| [21](#21-oop-avancado) | oop avancado | 10 | 182-191 |
| [22](#22-web-kiln) | web kiln | 8 | 192-199 |
| [23](#23-dados-e-planilhas) | dados e planilhas | 3 | 200-202 |
| [24](#24-banco-de-dados) | banco de dados | 8 | 203-210 |
| [25](#25-testes-crucible) | testes crucible | 4 | 211-214 |
| [26](#26-complexidade) | complexidade | 4 | 215-218 |
| [27](#27-ponte-python) | ponte python | 1 | 219 |
| [28](#28-vitrine) | vitrine | 1 | 220 |
| [29](#29-banco-e-crud) | banco e crud | 4 | 221-224 |
| [30](#30-tempo-real) | tempo real | 2 | 225-226 |
| [31](#31-qualidade) | qualidade | 3 | 227-229 |
| [32](#32-microservicos) | microservicos | 2 | 230-231 |
| [33](#33-lavra) | lavra | 3 | 232-234 |
| [34](#34-binario-e-rede) | binario e rede | 3 | 235-237 |
| [35](#35-paralelismo) | paralelismo | 3 | 238-240 |
| [36](#36-quadro-e-dados) | quadro e dados | 1 | 241 |
| [37](#37-oop-sistema) | oop sistema | 10 | 242-251 |
| [38](#38-tipos) | tipos | 5 | 252-256 |
| [39](#39-concorrencia-avancada) | concorrencia avancada | 1 | 257 |
| [40](#40-metaprogramacao) | metaprogramacao | 1 | 258 |
| [41](#41-ffi-nativo) | ffi nativo | 1 | 259 |
| [42](#42-compilador) | compilador | 1 | 260 |
| [43](#43-backend) | backend | 1 | 261 |
| [44](#44-runtime) | runtime | 1 | 262 |
| [45](#45-observabilidade) | observabilidade | 1 | 263 |
| [46](#46-partida) | partida | 1 | 264 |
| [47](#47-abi-e-alvos) | abi e alvos | 1 | 265 |
| [48](#48-ecossistema) | ecossistema | 1 | 266 |
| [49](#49-decimal-e-padroes) | decimal e padroes | 1 | 267 |
| [50](#50-dominio) | dominio | 15 | 268-282 |
| [51](#51-reativo) | reativo | 15 | 283-297 |
| [52](#52-estruturas) | estruturas | 15 | 298-312 |
| [53](#53-regex-avancado) | regex avancado | 15 | 313-327 |
| [54](#54-erros) | erros | 15 | 328-342 |
| [55](#55-oop-magicos) | oop magicos | 15 | 343-357 |
| [56](#56-telegram) | telegram | 15 | 358-372 |
| [57](#57-vitrine-painel) | vitrine painel | 15 | 373-387 |
| [58](#58-iot) | iot | 10 | 388-397 |
| [59](#59-tipos-literais) | tipos literais | 2 | 398-399 |
| [60](#60-fluxo-e-colecoes) | fluxo e coleções | 6 | 400-405 |
| | **total** | **405** | |

---

## 01-fundamentos [ X ]

12 exercícios · 001-012

```bash
dataforge run exercicios/01-fundamentos/001_ola_mundo.df             # Ola, mundo
dataforge run exercicios/01-fundamentos/002_variaveis.df             # Variaveis
dataforge run exercicios/01-fundamentos/003_constantes.df            # Constantes com steady -> Erro esperado: 'PI' is steady and cannot be reassigned.
dataforge run exercicios/01-fundamentos/004_aritmetica.df            # Operadores aritmeticos
dataforge run exercicios/01-fundamentos/005_precedencia.df           # Precedencia de operadores
dataforge run exercicios/01-fundamentos/006_comparacoes.df           # Comparacoes
dataforge run exercicios/01-fundamentos/007_logica.df                # Operadores logicos
dataforge run exercicios/01-fundamentos/008_comparacao_encadeada.df  # Comparacao encadeada
dataforge run exercicios/01-fundamentos/009_atribuicao_composta.df   # Atribuicao composta
dataforge run exercicios/01-fundamentos/010_tipos_e_conversao.df     # typeof e cast
dataforge run exercicios/01-fundamentos/011_anotacoes_de_tipo.df     # Anotacoes de tipo -> Erro esperado: variable 'peso' declared as Integer but got String
dataforge run exercicios/01-fundamentos/012_entrada_de_dados.df      # Interpolacao e formatacao de saida
```

---

## 02-controle-fluxo [ X ]

12 exercícios · 013-024

```bash
dataforge run exercicios/02-controle-fluxo/013_given_simples.df    # Condicional given
dataforge run exercicios/02-controle-fluxo/014_given_aninhado.df   # Condicionais aninhadas
dataforge run exercicios/02-controle-fluxo/015_match.df            # match / point / default
dataforge run exercicios/02-controle-fluxo/016_cycle_from_to.df    # Laco cycle from/to
dataforge run exercicios/02-controle-fluxo/017_cycle_step.df       # Laco com step
dataforge run exercicios/02-controle-fluxo/018_cycle_in.df         # Laco cycle in
dataforge run exercicios/02-controle-fluxo/019_persist.df          # Laco persist (while)
dataforge run exercicios/02-controle-fluxo/020_perform.df          # Laco perform (do-while)
dataforge run exercicios/02-controle-fluxo/021_halt_skip.df        # halt e skip
dataforge run exercicios/02-controle-fluxo/022_lacos_aninhados.df  # Lacos aninhados
dataforge run exercicios/02-controle-fluxo/023_fizzbuzz.df         # FizzBuzz
dataforge run exercicios/02-controle-fluxo/024_guard.df            # guard como pre-condicao
```

---

## 03-colecoes

14 exercícios · 025-038

```bash
dataforge run exercicios/03-colecoes/025_clusters.df            # Clusters (listas)
dataforge run exercicios/03-colecoes/026_fatiamento.df          # Fatiamento
dataforge run exercicios/03-colecoes/027_metodos_de_cluster.df  # Metodos de cluster
dataforge run exercicios/03-colecoes/028_agregacoes.df          # Agregacoes numericas
dataforge run exercicios/03-colecoes/029_unique_flatten.df      # unique, flatten e chunk
dataforge run exercicios/03-colecoes/030_ordenacao.df           # Ordenacao
dataforge run exercicios/03-colecoes/031_vaults.df              # Vaults (dicionarios)
dataforge run exercicios/03-colecoes/032_vault_iteracao.df      # Percorrendo vaults
dataforge run exercicios/03-colecoes/033_vault_avancado.df      # Operacoes avancadas de vault
dataforge run exercicios/03-colecoes/034_matrizes.df            # Matrizes
dataforge run exercicios/03-colecoes/035_pilha_fila.df          # Pilha e fila
dataforge run exercicios/03-colecoes/036_busca.df               # Busca linear e binaria
dataforge run exercicios/03-colecoes/037_ordenacao_manual.df    # Bubble sort
dataforge run exercicios/03-colecoes/038_frequencias.df         # Contagem de frequencias
```

---

## 04-strings

10 exercícios · 039-048

```bash
dataforge run exercicios/04-strings/039_basico_strings.df       # Strings basicas
dataforge run exercicios/04-strings/040_caixa_e_limpeza.df      # Caixa e limpeza
dataforge run exercicios/04-strings/041_busca_em_texto.df       # Busca dentro de texto
dataforge run exercicios/04-strings/042_split_join.df           # split e join
dataforge run exercicios/04-strings/043_substituicao.df         # Substituicao e preenchimento
dataforge run exercicios/04-strings/044_inversao_palindromo.df  # Palindromo
dataforge run exercicios/04-strings/045_contagem_palavras.df    # Contagem de palavras
dataforge run exercicios/04-strings/046_template.df             # Templates de texto
dataforge run exercicios/04-strings/047_regex.df                # Expressoes regulares
dataforge run exercicios/04-strings/048_cifra_cesar.df          # Cifra de Cesar
```

---

## 05-acoes

14 exercícios · 049-062

```bash
dataforge run exercicios/05-acoes/049_acao_basica.df          # Acao basica
dataforge run exercicios/05-acoes/050_parametros_padrao.df    # Parametros com valor padrao
dataforge run exercicios/05-acoes/051_argumentos_nomeados.df  # Argumentos nomeados
dataforge run exercicios/05-acoes/052_aridade.df              # Verificacao de aridade
dataforge run exercicios/05-acoes/053_tipos_em_acoes.df       # Acoes tipadas
dataforge run exercicios/05-acoes/054_recursao.df             # Recursao
dataforge run exercicios/05-acoes/055_recursao_profunda.df    # Limite de recursao
dataforge run exercicios/05-acoes/056_acoes_de_alta_ordem.df  # Acoes de alta ordem
dataforge run exercicios/05-acoes/057_closures.df             # Closures
dataforge run exercicios/05-acoes/058_lambdas.df              # Lambdas
dataforge run exercicios/05-acoes/059_decoradores.df          # Decoradores com mark
dataforge run exercicios/05-acoes/060_defer.df                # defer
dataforge run exercicios/05-acoes/061_escopo.df               # Escopo e shadow
dataforge run exercicios/05-acoes/062_memoizacao.df           # Memoizacao manual
```

---

## 06-blueprints

14 exercícios · 063-076

```bash
dataforge run exercicios/06-blueprints/063_blueprint_basico.df       # Blueprint com construtor
dataforge run exercicios/06-blueprints/064_setup.df                  # Construtor com setup
dataforge run exercicios/06-blueprints/065_metodos_e_estado.df       # Estado mutavel
dataforge run exercicios/06-blueprints/066_heranca.df                # Heranca com extends
dataforge run exercicios/06-blueprints/067_root.df                   # root (super)
dataforge run exercicios/06-blueprints/068_traits.df                 # Traits (interfaces)
dataforge run exercicios/06-blueprints/069_polimorfismo.df           # Polimorfismo
dataforge run exercicios/06-blueprints/070_estaticos.df              # Membros estaticos
dataforge run exercicios/06-blueprints/071_sobrecarga_operadores.df  # Sobrecarga de operadores
dataforge run exercicios/06-blueprints/072_composicao.df             # Composicao
dataforge run exercicios/06-blueprints/073_heranca_profunda.df       # Cadeia de heranca
dataforge run exercicios/06-blueprints/074_introspeccao.df           # Introspeccao
dataforge run exercicios/06-blueprints/075_padrao_singleton.df       # Padrao Singleton
dataforge run exercicios/06-blueprints/076_padrao_observador.df      # Padrao Observador
```

---

## 07-erros

10 exercícios · 077-086

```bash
dataforge run exercicios/07-erros/077_monitor_handle.df      # monitor / handle
dataforge run exercicios/07-erros/078_ensure.df              # ensure (finally)
dataforge run exercicios/07-erros/079_trigger.df             # trigger (lancar erro)
dataforge run exercicios/07-erros/080_handle_tipado.df       # handle tipado
dataforge run exercicios/07-erros/081_monitor_sem_handle.df  # monitor sem handle propaga
dataforge run exercicios/07-erros/082_guard_validate.df      # guard e validate
dataforge run exercicios/07-erros/083_retry.df               # retry
dataforge run exercicios/07-erros/084_propagate.df           # propagate
dataforge run exercicios/07-erros/085_assert.df              # assert
dataforge run exercicios/07-erros/086_erros_aninhados.df     # Pilha de erros e recuperacao
```

---

## 08-pipelines

12 exercícios · 087-098

```bash
dataforge run exercicios/08-pipelines/087_sift.df                # sift (filtro)
dataforge run exercicios/08-pipelines/088_morph.df               # morph (transformacao)
dataforge run exercicios/08-pipelines/089_distill.df             # distill (reducao)
dataforge run exercicios/08-pipelines/090_pipeline_encadeado.df  # Pipeline encadeado
dataforge run exercicios/08-pipelines/091_pipeline_com_acao.df   # Pipeline com acao nomeada
dataforge run exercicios/08-pipelines/092_map_filter_reduce.df   # map, filter e reduce como metodos
dataforge run exercicios/08-pipelines/093_composicao_funcoes.df  # Composicao de funcoes
dataforge run exercicios/08-pipelines/094_currying.df            # Aplicacao parcial e curry
dataforge run exercicios/08-pipelines/095_stdlib_functional.df   # Arcane.Functional
dataforge run exercicios/08-pipelines/096_observe_stream.df      # Streams reativos
dataforge run exercicios/08-pipelines/097_pipeline_relatorio.df  # Relatorio com pipelines
dataforge run exercicios/08-pipelines/098_pipeline_texto.df      # Pipeline de limpeza de dados
```

---

## 09-modulos

12 exercícios · 099-110

```bash
dataforge run exercicios/09-modulos/099_adopt_local.df      # adopt de um modulo local
dataforge run exercicios/09-modulos/100_adopt_erro.df       # Import inexistente
dataforge run exercicios/09-modulos/101_math.df             # Arcane.Math
dataforge run exercicios/09-modulos/102_estatistica.df      # Estatistica descritiva
dataforge run exercicios/09-modulos/103_analytics.df        # Arcane.Analytics
dataforge run exercicios/09-modulos/104_regressao.df        # Regressao linear
dataforge run exercicios/09-modulos/105_dados_tabulares.df  # Dados tabulares
dataforge run exercicios/09-modulos/106_io_arquivos.df      # Arcane.IO
dataforge run exercicios/09-modulos/107_json.df             # JSON
dataforge run exercicios/09-modulos/108_database.df         # Arcane.Database
dataforge run exercicios/09-modulos/109_texto_avancado.df   # Arcane.Text
dataforge run exercicios/09-modulos/110_testes.df           # Arcane.Test
```

---

## 10-avancado

10 exercícios · 111-120

```bash
dataforge run exercicios/10-avancado/111_async_await.df               # async / await
dataforge run exercicios/10-avancado/112_threads.df                   # thread
dataforge run exercicios/10-avancado/113_channel.df                   # channel
dataforge run exercicios/10-avancado/114_parallel.df                  # parallel
dataforge run exercicios/10-avancado/115_defer_recurso.df             # defer com recursos reais
dataforge run exercicios/10-avancado/116_estruturas_dados.df          # Lista ligada com blueprints
dataforge run exercicios/10-avancado/117_arvore_binaria.df            # Arvore binaria de busca
dataforge run exercicios/10-avancado/118_maquina_estados.df           # Maquina de estados
dataforge run exercicios/10-avancado/119_inventario_completo.df       # Sistema de inventario
dataforge run exercicios/10-avancado/120_interpretador_expressoes.df  # Avaliador de expressoes em notacao polonesa reversa
```

---

## 11-tipos-e-checagem

6 exercícios · 121-126

```bash
dataforge run exercicios/11-tipos-e-checagem/121_anotacoes_basicas.df  # Anotacoes de tipo
dataforge run exercicios/11-tipos-e-checagem/122_acoes_tipadas.df      # Acoes com tipos
dataforge run exercicios/11-tipos-e-checagem/123_typeof_e_cast.df      # typeof e conversao
dataforge run exercicios/11-tipos-e-checagem/124_checagem_estatica.df  # Analise estatica
dataforge run exercicios/11-tipos-e-checagem/125_tipos_em_colecoes.df  # Tipos dentro de colecoes
dataforge run exercicios/11-tipos-e-checagem/126_any_e_gradual.df      # Tipagem gradual com Any
```

---

## 12-records-e-enums

6 exercícios · 127-132

```bash
dataforge run exercicios/12-records-e-enums/127_record_basico.df       # Records
dataforge run exercicios/12-records-e-enums/128_record_imutavel.df     # Imutabilidade e with
dataforge run exercicios/12-records-e-enums/129_record_com_metodos.df  # Records com metodos
dataforge run exercicios/12-records-e-enums/130_enum_basico.df         # Enums
dataforge run exercicios/12-records-e-enums/131_enum_com_valores.df    # Enums com valores
dataforge run exercicios/12-records-e-enums/132_enum_e_match.df        # Enums com match
```

---

## 13-desestruturacao

6 exercícios · 133-138

```bash
dataforge run exercicios/13-desestruturacao/133_desestruturar_listas.df     # Desestruturacao de listas
dataforge run exercicios/13-desestruturacao/134_resto_e_spread.df           # Resto e spread
dataforge run exercicios/13-desestruturacao/135_desestruturar_registros.df  # Desestruturar records e vaults
dataforge run exercicios/13-desestruturacao/136_comprehension_lista.df      # Compreensao de listas
dataforge run exercicios/13-desestruturacao/137_comprehension_vault.df      # Compreensao de vaults
dataforge run exercicios/13-desestruturacao/138_interpolacao.df             # Interpolacao de strings
```

---

## 14-pattern-matching

6 exercícios · 139-144

```bash
dataforge run exercicios/14-pattern-matching/139_padroes_basicos.df       # Padroes basicos
dataforge run exercicios/14-pattern-matching/140_padroes_de_tipo.df       # Padroes de tipo
dataforge run exercicios/14-pattern-matching/141_padroes_de_sequencia.df  # Padroes de sequencia
dataforge run exercicios/14-pattern-matching/142_padroes_de_registro.df   # Padroes de record e vault
dataforge run exercicios/14-pattern-matching/143_guardas_e_binding.df     # Guardas e ligacao com as
dataforge run exercicios/14-pattern-matching/144_interpretador_json.df    # Projeto: validador de dados
```

---

## 15-streams-e-generators

6 exercícios · 145-150

```bash
dataforge run exercicios/15-streams-e-generators/145_generator_basico.df    # Generators com stream action
dataforge run exercicios/15-streams-e-generators/146_generator_infinito.df  # Sequencias infinitas
dataforge run exercicios/15-streams-e-generators/147_stream_em_pipeline.df  # Streams com pipelines
dataforge run exercicios/15-streams-e-generators/148_stream_leitura.df      # Processamento incremental
dataforge run exercicios/15-streams-e-generators/149_observe_reativo.df     # observe e eventos
dataforge run exercicios/15-streams-e-generators/150_projeto_etl.df         # Projeto: ETL com streams
```

---

## 16-modulos-e-projetos

7 exercícios · 151-157

```bash
dataforge run exercicios/16-modulos-e-projetos/151_adopt_e_relay.df         # Modulos com adopt e relay
dataforge run exercicios/16-modulos-e-projetos/152_imports_seletivos.df     # Imports seletivos e apelidos
dataforge run exercicios/16-modulos-e-projetos/153_organizacao_projeto.df   # Organizando um projeto
dataforge run exercicios/16-modulos-e-projetos/154_forge_toml.df            # Manifesto e ferramentas
dataforge run exercicios/16-modulos-e-projetos/155_testes_automatizados.df  # Testes automatizados
dataforge run exercicios/16-modulos-e-projetos/156_projeto_biblioteca.df    # Projeto: biblioteca completa
dataforge run exercicios/16-modulos-e-projetos/157_check_entre_modulos.df   # O que o 'check' pega ATRAVES do adopt
```

---

## 17-tempo-e-sistema

6 exercícios · 158-163

```bash
dataforge run exercicios/17-tempo-e-sistema/158_datas_basico.df         # Datas e horas
dataforge run exercicios/17-tempo-e-sistema/159_datas_aritmetica.df     # Aritmetica com datas
dataforge run exercicios/17-tempo-e-sistema/160_cronometro.df           # Cronometragem e desempenho
dataforge run exercicios/17-tempo-e-sistema/161_sistema_e_ambiente.df   # Sistema e ambiente
dataforge run exercicios/17-tempo-e-sistema/162_processos.df            # Executando processos
dataforge run exercicios/17-tempo-e-sistema/163_logging_estruturado.df  # Registro de eventos
```

---

## 18-dados-e-persistencia

6 exercícios · 164-169

```bash
dataforge run exercicios/18-dados-e-persistencia/164_serializacao.df   # Serializacao de dados
dataforge run exercicios/18-dados-e-persistencia/165_arquivos.df       # Arquivos e diretorios
dataforge run exercicios/18-dados-e-persistencia/166_banco_sqlite.df   # Banco de dados
dataforge run exercicios/18-dados-e-persistencia/167_http_servidor.df  # Servidor HTTP
dataforge run exercicios/18-dados-e-persistencia/168_http_cliente.df   # Cliente HTTP e URLs
dataforge run exercicios/18-dados-e-persistencia/169_projeto_crud.df   # Projeto: CRUD com persistencia
```

---

## 19-concorrencia

6 exercícios · 170-175

```bash
dataforge run exercicios/19-concorrencia/170_async_await.df         # Acoes assincronas
dataforge run exercicios/19-concorrencia/171_threads.df             # Threads e paralelismo
dataforge run exercicios/19-concorrencia/172_canais.df              # Canais entre threads
dataforge run exercicios/19-concorrencia/173_defer_recursos.df      # Liberacao garantida
dataforge run exercicios/19-concorrencia/174_erros_concorrentes.df  # Erros e retentativas
dataforge run exercicios/19-concorrencia/175_projeto_worker.df      # Projeto: fila de trabalho
```

---

## 20-projetos-finais

6 exercícios · 176-181

```bash
dataforge run exercicios/20-projetos-finais/176_cli_arquivos.df      # Projeto: ferramenta de linha de comando
dataforge run exercicios/20-projetos-finais/177_analise_dados.df     # Projeto: analise de dados
dataforge run exercicios/20-projetos-finais/178_interpretador.df     # Projeto: mini linguagem
dataforge run exercicios/20-projetos-finais/179_sistema_completo.df  # Projeto: sistema de biblioteca
dataforge run exercicios/20-projetos-finais/180_revisao_geral.df     # Revisao: todos os conceitos
dataforge run exercicios/20-projetos-finais/181_proximos_passos.df   # Encerramento e proximos passos
```

---

## 21-oop-avancado

10 exercícios · 182-191

```bash
dataforge run exercicios/21-oop-avancado/182_campos_declarados.df      # Campos declarados
dataforge run exercicios/21-oop-avancado/183_metodos_estaticos.df      # Metodos estaticos
dataforge run exercicios/21-oop-avancado/184_propriedades.df           # Propriedades com get e set
dataforge run exercicios/21-oop-avancado/185_visibilidade.df           # Visibilidade: private e protected
dataforge run exercicios/21-oop-avancado/186_sobrecarga_operadores.df  # Sobrecarga de operadores
dataforge run exercicios/21-oop-avancado/187_abstratos_e_traits.df     # Blueprints abstratos e contratos de trait
dataforge run exercicios/21-oop-avancado/188_heranca_e_root.df         # Heranca e 'root'
dataforge run exercicios/21-oop-avancado/189_composicao.df             # Composicao no lugar de heranca
dataforge run exercicios/21-oop-avancado/190_records_vs_blueprints.df  # Quando usar record e quando usar blueprint
dataforge run exercicios/21-oop-avancado/191_polimorfismo.df           # Polimorfismo
```

---

## 22-web-kiln

8 exercícios · 192-199

```bash
dataforge run exercicios/22-web-kiln/192_primeiro_servidor.df    # O primeiro servidor
dataforge run exercicios/22-web-kiln/193_parametros_e_query.df   # Parametros de caminho e query string
dataforge run exercicios/22-web-kiln/194_crud_restful.df         # Uma API RESTful completa
dataforge run exercicios/22-web-kiln/195_paginas_html.df         # Paginas HTML com template
dataforge run exercicios/22-web-kiln/196_middleware_e_auth.df    # Middleware, autenticacao e limite de taxa
dataforge run exercicios/22-web-kiln/197_erros_e_estaticos.df    # Paginas de erro, redirecionamento e arquivos estaticos
dataforge run exercicios/22-web-kiln/198_servidor_de_verdade.df  # Subir o servidor de verdade
dataforge run exercicios/22-web-kiln/199_api_rest_export.df      # A API vista de fora: OpenAPI, Insomnia e curl
```

---

## 23-dados-e-planilhas

3 exercícios · 200-202

```bash
dataforge run exercicios/23-dados-e-planilhas/200_primeira_planilha.df         # Gravar e ler uma planilha
dataforge run exercicios/23-dados-e-planilhas/201_relatorio_com_formulas.df    # Relatorio com varias abas e formulas
dataforge run exercicios/23-dados-e-planilhas/202_planilha_banco_e_analise.df  # Do banco para a planilha, passando pela analise
```

---

## 24-banco-de-dados

8 exercícios · 203-210

```bash
dataforge run exercicios/24-banco-de-dados/203_conectar.df                 # Conectar e consultar
dataforge run exercicios/24-banco-de-dados/204_construtor_de_consultas.df  # Construtor de consultas
dataforge run exercicios/24-banco-de-dados/205_injecao_de_sql.df           # Injecao de SQL, e por que ela nao acontece aqui
dataforge run exercicios/24-banco-de-dados/206_transacoes.df               # Transacoes
dataforge run exercicios/24-banco-de-dados/207_modelos_e_validacao.df      # Modelos e validacao
dataforge run exercicios/24-banco-de-dados/208_relacoes_sem_n_mais_um.df   # Relacoes, e o problema do N+1
dataforge run exercicios/24-banco-de-dados/209_migracoes.df                # Migracoes
dataforge run exercicios/24-banco-de-dados/210_pool_e_conexoes.df          # Pool de conexoes
```

---

## 25-testes-crucible

4 exercícios · 211-214

```bash
dataforge run exercicios/25-testes-crucible/211_primeira_suite.df     # A primeira suite
dataforge run exercicios/25-testes-crucible/212_isolamento.df         # Isolamento entre trials
dataforge run exercicios/25-testes-crucible/213_matchers.df           # Os matchers
dataforge run exercicios/25-testes-crucible/214_dubles_e_fixtures.df  # Dubles e fixtures
```

---

## 26-complexidade

4 exercícios · 215-218

```bash
dataforge run exercicios/26-complexidade/215_medir_o_crescimento.df  # Medir o crescimento, nao o relogio
dataforge run exercicios/26-complexidade/216_memoizacao.df           # Trocar tempo exponencial por memoria linear
dataforge run exercicios/26-complexidade/217_estrutura_certa.df      # A estrutura certa
dataforge run exercicios/26-complexidade/218_espaco.df               # Complexidade de espaco
```

---

## 27-ponte-python

1 exercício · 219

```bash
dataforge run exercicios/27-ponte-python/219_ponte_python.df  # A ponte para o Python
```

---

## 28-vitrine

1 exercício · 220

```bash
dataforge run exercicios/28-vitrine/220_vitrine.df  # Uma aplicacao de dados com a Vitrine
```

---

## 29-banco-e-crud

4 exercícios · 221-224

```bash
dataforge run exercicios/29-banco-e-crud/221_crud_completo.df       # Um CRUD completo, com o banco fazendo o trabalho
dataforge run exercicios/29-banco-e-crud/222_pdv_e_transacoes.df    # Um PDV: a venda inteira, ou nenhuma
dataforge run exercicios/29-banco-e-crud/223_relatorios_e_busca.df  # Relatorio, busca e o indice que falta
dataforge run exercicios/29-banco-e-crud/224_migracoes.df           # Migracoes: mudar o schema sem perder dado
```

---

## 30-tempo-real

2 exercícios · 225-226

```bash
dataforge run exercicios/30-tempo-real/225_upload.df           # Receber arquivo
dataforge run exercicios/30-tempo-real/226_sse_e_websocket.df  # O servidor empurra: SSE e WebSocket
```

---

## 31-qualidade

3 exercícios · 227-229

```bash
dataforge run exercicios/31-qualidade/227_cobertura.df                 # Cobertura: o que os testes NAO exercitaram
dataforge run exercicios/31-qualidade/228_instantaneo_e_isolamento.df  # Instantaneo, banco isolado e teste instavel
dataforge run exercicios/31-qualidade/229_depurar.df                   # Depurar sem 'out'
```

---

## 32-microservicos

2 exercícios · 230-231

```bash
dataforge run exercicios/32-microservicos/230_malha.df  # Chamada entre servicos que nao mente
dataforge run exercicios/32-microservicos/231_saga.df   # Saga: nao existe transacao que atravesse a rede
```

---

## 33-lavra

3 exercícios · 232-234

```bash
dataforge run exercicios/33-lavra/232_lavra_basico.df                # Lavra: o esquema e a consulta
dataforge run exercicios/33-lavra/233_lavra_n1_e_limites.df          # Lavra: o N+1, os limites e a paginacao
dataforge run exercicios/33-lavra/234_lavra_servidor_e_federacao.df  # Lavra: contratos, mudancas, servidor e federacao
```

---

## 34-binario-e-rede

3 exercícios · 235-237

```bash
dataforge run exercicios/34-binario-e-rede/235_bytes.df             # Dados binarios com Arcane.Bytes
dataforge run exercicios/34-binario-e-rede/236_rede.df              # TCP, UDP e DNS com Arcane.Rede
dataforge run exercicios/34-binario-e-rede/237_eventos_cli_html.df  # Eventos, linha de comando, e-mail e HTML
```

---

## 35-paralelismo

3 exercícios · 238-240

```bash
dataforge run exercicios/35-paralelismo/238_varios_nucleos.df      # Varios nucleos, de verdade
dataforge run exercicios/35-paralelismo/239_o_que_atravessa.df     # O que atravessa para o outro processo
dataforge run exercicios/35-paralelismo/240_pipeline_em_blocos.df  # Um pipeline que usa a maquina inteira
```

---

## 36-quadro-e-dados

1 exercício · 241

```bash
dataforge run exercicios/36-quadro-e-dados/241_quadro_e_verbos.df  # O quadro, e os seis verbos do pipeline
```

---

## 37-oop-sistema

10 exercícios · 242-251

```bash
dataforge run exercicios/37-oop-sistema/242_contratos_e_segregacao.df        # Contratos pequenos, e quem depende de qual
dataforge run exercicios/37-oop-sistema/243_modificadores.df                 # O que cada modificador promete
dataforge run exercicios/37-oop-sistema/244_design_por_contrato.df           # De quem e o erro?
dataforge run exercicios/37-oop-sistema/245_sobrecarga.df                    # Sobrecarga que diz o que aceita
dataforge run exercicios/37-oop-sistema/246_metaclasses.df                   # Uma metaclasse que registra, valida e audita
dataforge run exercicios/37-oop-sistema/247_reflexao.df                      # Um validador generico escrito com reflexao
dataforge run exercicios/37-oop-sistema/248_objetos_e_serializacao.df        # Copia, imutabilidade e serializacao que nao confia no dado
dataforge run exercicios/37-oop-sistema/249_injecao_hexagonal.df             # Portas, adaptadores e o conteiner
dataforge run exercicios/37-oop-sistema/250_padroes.df                       # Padroes com mecanismo: comando, estado e especificacao
dataforge run exercicios/37-oop-sistema/251_ciclo_de_vida_e_concorrencia.df  # Nascer, viver sob threads, e morrer limpo
```

---

## 38-tipos

5 exercícios · 252-256

```bash
dataforge run exercicios/38-tipos/252_tipos_nomeados.df        # Tipos nomeados: alias, uniao, intersecao, refinamento e opaco
dataforge run exercicios/38-tipos/253_genericos_e_traits.df    # Generics, tipos indexados e o sistema de traits
dataforge run exercicios/38-tipos/254_tuplas.df                # Tuplas: a forma de tamanho fixo
dataforge run exercicios/38-tipos/255_resultado_e_reflexao.df  # A falha como valor, e a reflexao de tipos
dataforge run exercicios/38-tipos/256_posse_e_recursos.df      # Posse, emprestimo e liberacao deterministica
```

---

## 39-concorrencia-avancada

1 exercício · 257

```bash
dataforge run exercicios/39-concorrencia-avancada/257_stm_e_atomicos.df  # Memoria transacional, CAS e estruturas sem trava
```

---

## 40-metaprogramacao

1 exercício · 258

```bash
dataforge run exercicios/40-metaprogramacao/258_comptime_e_macros.df  # comptime, macros, DSL e plugin do check
```

---

## 41-ffi-nativo

1 exercício · 259

```bash
dataforge run exercicios/41-ffi-nativo/259_ffi_com_c.df  # chamar C: bibliotecas, ponteiros e callbacks
```

---

## 42-compilador

1 exercício · 260

```bash
dataforge run exercicios/42-compilador/260_pipeline_hir_mir.df  # dentro do compilador: HIR, MIR e o que o fluxo prova
```

---

## 43-backend

1 exercício · 261

```bash
dataforge run exercicios/43-backend/261_ssa_e_otimizacao.df  # SSA, o no phi, e a otimizacao que foi MEDIDA
```

---

## 44-runtime

1 exercício · 262

```bash
dataforge run exercicios/44-runtime/262_laco_e_fibras.df  # o laco de eventos, o escalonador e as fibras
```

---

## 45-observabilidade

1 exercício · 263

```bash
dataforge run exercicios/45-observabilidade/263_perfil_e_coletor.df  # medir com rigor, e o coletor sob controle
```

---

## 46-partida

1 exercício · 264

```bash
dataforge run exercicios/46-partida/264_partida_pilha_e_capacidade.df  # a partida, a pilha e a fronteira de capacidade
```

---

## 47-abi-e-alvos

1 exercício · 265

```bash
dataforge run exercicios/47-abi-e-alvos/265_superficie_e_alvos.df  # a superficie como contrato, e o alvo como restricao
```

---

## 48-ecossistema

1 exercício · 266

```bash
dataforge run exercicios/48-ecossistema/266_ecossistema_e_principios.df  # o mapa que nao pode mentir, e o principio que se mede
```

---

## 49-decimal-e-padroes

1 exercício · 267

```bash
dataforge run exercicios/49-decimal-e-padroes/267_decimal_e_exaustividade.df  # o centavo que fecha, e o caso que aparece antes de rodar
```

---

## 50-dominio

15 exercícios · 268-282

```bash
dataforge run exercicios/50-dominio/268_valor_e_entidade.df        # o que separa um valor de uma entidade
dataforge run exercicios/50-dominio/269_o_valor_recusa.df          # a regra cobrada na criacao
dataforge run exercicios/50-dominio/270_agregado_porta_unica.df    # o agregado e a unica porta de escrita
dataforge run exercicios/50-dominio/271_evento_e_unidade.df        # o fato espera a confirmacao
dataforge run exercicios/50-dominio/272_regra_como_objeto.df       # a regra de negocio que se combina e se explica
dataforge run exercicios/50-dominio/273_repositorio.df             # o repositorio guarda AGREGADOS INTEIROS
dataforge run exercicios/50-dominio/274_contexto_delimitado.df     # a fronteira entre dois modelos
dataforge run exercicios/50-dominio/275_invariante_que_estoura.df  # a invariante quebrada e um bug DELA
dataforge run exercicios/50-dominio/276_comando_desfaz.df          # o comando que falha no meio nao deixa metade
dataforge run exercicios/50-dominio/277_unidade_tudo_ou_nada.df    # a unidade confere TODOS antes de gravar QUALQUER
dataforge run exercicios/50-dominio/278_agregado_e_id.df           # a identidade nasce com o objeto
dataforge run exercicios/50-dominio/279_regra_composta.df          # regras que se combinam em arvore
dataforge run exercicios/50-dominio/280_repositorio_de_fora.df     # o mesmo contrato sobre outro armazem
dataforge run exercicios/50-dominio/281_ddd_ponta_a_ponta.df       # um caso de uso inteiro
dataforge run exercicios/50-dominio/282_dominio_erros.df           # a familia de erros do dominio
```

---

## 51-reativo

15 exercícios · 283-297

```bash
dataforge run exercicios/51-reativo/283_sinal_e_derivado.df        # um valor que outros valores acompanham
dataforge run exercicios/51-reativo/284_dependencia_descoberta.df  # a dependencia e DESCOBERTA, nao declarada
dataforge run exercicios/51-reativo/285_efeito_e_lote.df           # o efeito roda ao nascer, e o lote agrupa
dataforge run exercicios/51-reativo/286_losango.df                 # o valor que nunca existiu
dataforge run exercicios/51-reativo/287_observavel.df              # sinal e valor; observavel e fluxo
dataforge run exercicios/51-reativo/288_fonte_fria.df              # a fonte fria liga preguicoso
dataforge run exercicios/51-reativo/289_esperar_e_limitar.df       # o tempo dentro do fluxo
dataforge run exercicios/51-reativo/290_juntar_e_combinar.df       # dois fluxos num so, de duas formas
dataforge run exercicios/51-reativo/291_erro_no_fluxo.df           # a falha ENCERRA o fluxo
dataforge run exercicios/51-reativo/292_reativo_recusa.df          # o que o grafo reativo recusa
dataforge run exercicios/51-reativo/293_reativo_carrinho.df        # um carrinho que se recalcula sozinho
dataforge run exercicios/51-reativo/294_sinal_igualdade.df         # quando "mudou" nao e obvio
dataforge run exercicios/51-reativo/295_reativo_e_quadro.df        # o reativo em cima de uma tabela
dataforge run exercicios/51-reativo/296_intervalo.df               # o fluxo que bate sozinho
dataforge run exercicios/51-reativo/297_reativo_vs_eventos.df      # quatro formas de lidar com mudanca
```

---

## 52-estruturas

15 exercícios · 298-312

```bash
dataforge run exercicios/52-estruturas/298_molde_e_ordem.df            # o layout que tem NOME
dataforge run exercicios/52-estruturas/299_alinhamento.df              # o enchimento que o C insere
dataforge run exercicios/52-estruturas/300_janela.df                   # a janela nao COPIA
dataforge run exercicios/52-estruturas/301_ponteiro.df                 # andar por ELEMENTO, e nao por byte
dataforge run exercicios/52-estruturas/302_bloco_e_pendurado.df        # o ponteiro que nao aponta para nada
dataforge run exercicios/52-estruturas/303_ler_um_formato.df           # ler um formato binario de verdade
dataforge run exercicios/52-estruturas/304_uniao_e_bits.df             # os mesmos bytes, dois nomes
dataforge run exercicios/52-estruturas/305_campos_multiplos.df         # um campo com varias posicoes
dataforge run exercicios/52-estruturas/306_estruturas_recusam.df       # as seis recusas do layout
dataforge run exercicios/52-estruturas/307_estrutura_e_rede.df         # um protocolo de linha, montado e lido
dataforge run exercicios/52-estruturas/308_bloco.df                    # o bloco, e o que ele promete
dataforge run exercicios/52-estruturas/309_estrutura_e_arquivo.df      # gravar e reler do disco
dataforge run exercicios/52-estruturas/310_estrutura_vs_bytes.df       # quando usar cada um dos tres
dataforge run exercicios/52-estruturas/311_io_binario.df               # gravar bytes num arquivo
dataforge run exercicios/52-estruturas/312_estrutura_ponta_a_ponta.df  # um formato completo, do zero ao disco
```

---

## 53-regex-avancado

15 exercícios · 313-327

```bash
dataforge run exercicios/53-regex-avancado/313_grupos_nomeados.df          # o grupo nomeado que nao chegava ao resultado
dataforge run exercicios/53-regex-avancado/314_ancorar.df                  # 'match' ancora so no COMECO
dataforge run exercicios/53-regex-avancado/315_substituir_calculando.df    # a troca que CALCULA
dataforge run exercicios/53-regex-avancado/316_partir_e_recortar.df        # partir sem perder o separador
dataforge run exercicios/53-regex-avancado/317_ver_o_que_casou.df          # depurar um padrao
dataforge run exercicios/53-regex-avancado/318_explicar_um_padrao.df       # ler uma expressao regular
dataforge run exercicios/53-regex-avancado/319_o_padrao_que_trava.df       # o padrao que trava o processo
dataforge run exercicios/53-regex-avancado/320_validadores.df              # os validadores brasileiros, e o que eles NAO fazem
dataforge run exercicios/53-regex-avancado/321_regex_num_log.df            # um analisador de log completo
dataforge run exercicios/53-regex-avancado/322_flags.df                    # as tres flags, e o que cada uma muda
dataforge run exercicios/53-regex-avancado/323_regex_e_desempenho.df       # compilar uma vez, usar muitas
dataforge run exercicios/53-regex-avancado/324_escapar.df                  # o texto que vem de fora nao e um padrao
dataforge run exercicios/53-regex-avancado/325_regex_texto_estruturado.df  # ler um formato de texto sem escrever um parser
dataforge run exercicios/53-regex-avancado/326_regex_e_quadro.df           # extrair uma tabela de um texto
dataforge run exercicios/53-regex-avancado/327_regex_o_mapa.df             # o mapa do modulo, e o que ele nao faz
```

---

## 54-erros

15 exercícios · 328-342

```bash
dataforge run exercicios/54-erros/328_familias.df               # capturar por FAMILIA, e nao por nome
dataforge run exercicios/54-erros/329_o_erro_como_valor.df      # o que se lê de um erro capturado
dataforge run exercicios/54-erros/330_erro_do_usuario.df        # o erro que o programa inventa
dataforge run exercicios/54-erros/331_erros_de_colecao.df       # a familia das colecoes
dataforge run exercicios/54-erros/332_erros_de_conversao.df     # converter o que veio de fora
dataforge run exercicios/54-erros/333_defer_e_recurso.df        # fechar o que foi aberto
dataforge run exercicios/54-erros/334_retry_e_prazo.df          # insistir, e saber quando parar
dataforge run exercicios/54-erros/335_resultado_como_valor.df   # a falha como VALOR
dataforge run exercicios/54-erros/336_erros_de_tipo.df          # o valor que nao serve para a operacao
dataforge run exercicios/54-erros/337_erros_de_arquivo.df       # o sistema de arquivos falha de seis jeitos
dataforge run exercicios/54-erros/338_contrato_e_invariante.df  # o erro que aparece na FRONTEIRA
dataforge run exercicios/54-erros/339_erros_de_concorrencia.df  # o erro que acontece em OUTRA thread
dataforge run exercicios/54-erros/340_erro_que_atravessa.df     # o que 'monitor' NAO pega
dataforge run exercicios/54-erros/341_erros_no_teste.df         # afirmar que algo FALHA
dataforge run exercicios/54-erros/342_o_mapa_dos_erros.df       # as dezoito familias, e como escolher
```

---

## 55-oop-magicos

15 exercícios · 343-357

```bash
dataforge run exercicios/55-oop-magicos/343_texto_e_igualdade.df        # como um objeto se mostra e se compara
dataforge run exercicios/55-oop-magicos/344_operadores.df               # o objeto que entra numa conta
dataforge run exercicios/55-oop-magicos/345_colecao_propria.df          # o objeto que se comporta como colecao
dataforge run exercicios/55-oop-magicos/346_ordem_e_comparacao.df       # ordenar objetos
dataforge run exercicios/55-oop-magicos/347_chamavel_e_contexto.df      # o objeto que se chama, e o que se abre
dataforge run exercicios/55-oop-magicos/348_acesso_interceptado.df      # interceptar a leitura e a escrita
dataforge run exercicios/55-oop-magicos/349_conversao_e_verdade.df      # quanto vale, e se e verdade
dataforge run exercicios/55-oop-magicos/350_iterador_proprio.df         # um iterador com estado
dataforge run exercicios/55-oop-magicos/351_copia_e_congelar.df         # copiar sem levar o que nao se quer
dataforge run exercicios/55-oop-magicos/352_record_vs_blueprint.df      # quando o record basta
dataforge run exercicios/55-oop-magicos/353_heranca_e_mro.df            # 'root' com tres niveis
dataforge run exercicios/55-oop-magicos/354_custo_zero.df               # o que nao se usa nao pode custar
dataforge run exercicios/55-oop-magicos/355_reflexao.df                 # perguntar ao objeto o que ele tem
dataforge run exercicios/55-oop-magicos/356_sobrecarga_e_metaclasse.df  # despacho por forma, e a classe que nasce mudada
dataforge run exercicios/55-oop-magicos/357_o_mapa_dos_magicos.df       # o mapa, e os tres que NAO existem
```

---

## 56-telegram

15 exercícios · 358-372

```bash
dataforge run exercicios/56-telegram/358_primeiro_bot.df        # um bot inteiro, testado sem token e sem rede
dataforge run exercicios/56-telegram/359_teclados.df            # botoes, e o relogio que nao para
dataforge run exercicios/56-telegram/360_conversa.df            # a conversa como maquina de estados
dataforge run exercicios/56-telegram/361_escapar.df             # o caractere que derruba a mensagem inteira
dataforge run exercicios/56-telegram/362_middleware_e_erro.df   # o que roda antes, o que roda depois, e quando cai
dataforge run exercicios/56-telegram/363_publicar.df            # long polling, webhook e o que o 'doctor' pergunta
dataforge run exercicios/56-telegram/364_bot_completo.df        # um bot de atendimento, ponta a ponta
dataforge run exercicios/56-telegram/365_midia.df               # foto, documento e o que chega junto
dataforge run exercicios/56-telegram/366_grupo_e_admin.df       # o mesmo bot, em conversa privada e em grupo
dataforge run exercicios/56-telegram/367_inline.df              # o bot que responde sem estar no chat
dataforge run exercicios/56-telegram/368_limite_de_taxa.df      # o 429 que vem no CORPO
dataforge run exercicios/56-telegram/369_estado_persistente.df  # onde o estado do chat mora
dataforge run exercicios/56-telegram/370_teste_do_bot.df        # o que a sonda prova, e o que ela NAO prova
dataforge run exercicios/56-telegram/371_bot_com_banco.df       # o bot que guarda no banco
dataforge run exercicios/56-telegram/372_o_mapa_do_bot.df       # o mapa, e as cinco decisoes
```

---

## 57-vitrine-painel

15 exercícios · 373-387

```bash
dataforge run exercicios/57-vitrine-painel/373_um_painel_em_dez_linhas.df  # o programa de cima para baixo que vira pagina
dataforge run exercicios/57-vitrine-painel/374_layout.df                   # a area de layout e um OBJETO
dataforge run exercicios/57-vitrine-painel/375_graficos.df                 # o grafico e SVG escrito no servidor
dataforge run exercicios/57-vitrine-painel/376_grade_e_dados.df            # a grade ordena NO SERVIDOR
dataforge run exercicios/57-vitrine-painel/377_cache.df                    # o cache nao e opcional
dataforge run exercicios/57-vitrine-painel/378_sessao_e_login.df           # quem esta vendo o painel
dataforge run exercicios/57-vitrine-painel/379_paginas_e_navegacao.df      # mais de uma pagina
dataforge run exercicios/57-vitrine-painel/380_formulario.df               # o formulario que so envia uma vez
dataforge run exercicios/57-vitrine-painel/381_conteudo.df                 # o que se escreve numa pagina
dataforge run exercicios/57-vitrine-painel/382_entradas.df                 # os campos, e o que 'mudou' responde
dataforge run exercicios/57-vitrine-painel/383_tema_e_largura.df           # o layout diz ao grafico a largura em que ele vai aparecer
dataforge run exercicios/57-vitrine-painel/384_fragmento.df                # redesenhar so um pedaco
dataforge run exercicios/57-vitrine-painel/385_exportar.df                 # tirar o dado de dentro do painel
dataforge run exercicios/57-vitrine-painel/386_sessao_fora_do_processo.df  # onde a sessao mora
dataforge run exercicios/57-vitrine-painel/387_o_mapa_da_vitrine.df        # o mapa, e as nove decisoes
```

---

## 58-iot

10 exercícios · 388-397

```bash
dataforge run exercicios/58-iot/388_a_primeira_placa.df       # a primeira placa
dataforge run exercicios/58-iot/389_o_relatorio_analogico.df  # o erro numero 1 do Firmata
dataforge run exercicios/58-iot/390_escala_e_tensao.df        # do numero cru ao valor
dataforge run exercicios/58-iot/391_media_e_histerese.df      # o rele que nao bate
dataforge run exercicios/58-iot/392_pwm_e_servo.df            # o meio-termo que nao existe
dataforge run exercicios/58-iot/393_as_capacidades.df         # quem conhece a placa e a placa
dataforge run exercicios/58-iot/394_i2c.df                    # dois fios, muitos sensores
dataforge run exercicios/58-iot/395_texto_e_sete_bits.df      # o acento que quebra o protocolo
dataforge run exercicios/58-iot/396_sketch_gerado.df          # quando o programa precisa rodar NA placa
dataforge run exercicios/58-iot/397_a_estufa.df               # le, decide, age
```

---

## 59-tipos-literais

2 exercícios · 398-399

```bash
dataforge run exercicios/59-tipos-literais/398_tipo_literal.df     # Tipos literais: o valor que vira tipo
dataforge run exercicios/59-tipos-literais/399_metodo_embutido.df  # O metodo que nao existe, acusado antes de rodar
```

---

## 60-fluxo-e-colecoes

6 exercícios · 400-405

```bash
dataforge run exercicios/60-fluxo-e-colecoes/400_corpo_na_mesma_linha.df  # O corpo na mesma linha do ':'
dataforge run exercicios/60-fluxo-e-colecoes/401_defer_de_uma_linha.df    # defer de uma linha
dataforge run exercicios/60-fluxo-e-colecoes/402_laco_com_rotulo.df       # Laco com rotulo: 'halt fora' e 'skip fora'
dataforge run exercicios/60-fluxo-e-colecoes/403_rotulo_em_stream.df      # Rotulo dentro de um 'stream action'
dataforge run exercicios/60-fluxo-e-colecoes/404_colecoes_por_chave.df    # Colecoes por chave
dataforge run exercicios/60-fluxo-e-colecoes/405_acumular_e_cortar.df     # Acumular e cortar
```

---

## 61-projeto-modular

3 exercícios · 406-408

```bash
dataforge run exercicios/61-projeto-modular/406_fachada_com_relay.df          # Fachada: 'relay {…} from'
dataforge run exercicios/61-projeto-modular/407_plugins_com_adopt_dinamico.df # Plugins: 'adopt(expr)'
dataforge run exercicios/61-projeto-modular/408_raiz_e_curinga.df             # '@/' e 'adopt * from'
```
