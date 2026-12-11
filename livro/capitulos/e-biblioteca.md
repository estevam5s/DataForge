# A biblioteca padrão

Os 92 módulos que acompanham a linguagem, com o que cada um faz e os nomes que oferece. A lista sai do catálogo que o próprio DataForge usa para gerar a sua documentação, e os nomes de cada módulo foram lidos do módulo carregado. Para a assinatura e a descrição de cada função, use `dataforge doc <módulo>`.

### `Arcane.API`

A API do Kiln vista de fora: OpenAPI, coleção do Insomnia e do Postman, curl e a tabela em Markdown — tudo derivado das rotas registradas.

*Apelido: API. 7 nome(s).*

`curl`, `insomnia`, `markdown`, `openapi`, `postman`, `resumo`, `rotas`

### `Arcane.Abi`

A superficie de um modulo e o CONTRATO dele, e quebra-la e o mesmo problema que quebrar uma ABI — com outro nome e o mesmo sintoma: nao e erro de quem publicou, e erro de quem consome, depois. Compara duas versoes e diz o que quebrou (simbolo removido, aridade incompativel, parametro renomeado, tipo trocado, campo novo obrigatorio) e qual bump de semver a mudanca EXIGE. Mais o mapa de simbolos: de onde vem cada nome, o analogo do mapa que um ligador escreve.

*Apelido: Abi. 10 nome(s).*

`changelog`, `comparar`, `compativel`, `mapa`, `proxima_versao`, `quebras`, `regras`, `relatorio`, `superficie`, `veredito`

### `Arcane.Algoritmos`

Os algoritmos clássicos com a complexidade como dado: busca binária, merge sort estável, counting sort, BFS, DFS, ordem topológica que mostra o ciclo, Dijkstra que recusa peso negativo, LCS, Levenshtein, mochila 0/1, KMP e o crivo — cada um conferido contra uma implementação ingênua.

*Apelido: Algoritmos. 16 nome(s).*

`bfs`, `busca_binaria`, `caminho`, `catalogo`, `complexidade`, `crivo`, `dfs`, `dijkstra`, `kmp`, `lcs`, `levenshtein`, `limite_inferior`, `mochila`, `ordem_topologica`, `ordenar_contando`, `ordenar_mesclando`

### `Arcane.Alvo`

'Isso roda no navegador?', respondido a partir dos 'adopt'. Seis alvos descritos (servidor, cli, navegador, wasi, funcao serverless, embarcado) com o que cada um suporta e POR QUE nao suporta o resto, no mesmo vocabulario de capacidade do 'Arcane.Capacidade'. A leitura e ESTATICA e o modulo diz isso em 'limites()': um 'roda' quer dizer 'nao achei impedimento por esta via', e nao 'vai funcionar'.

*Apelido: Alvo. 7 nome(s).*

`alvos`, `conferir`, `conferir_todos`, `exigencias`, `limites`, `porque`, `relatorio`

### `Arcane.Analytics`

Análise de dados: estatística, regressão, clustering e gráficos ASCII.

*Apelido: Analytics. 65 nome(s).*

`DataFrame`, `autocorrelation`, `bar_chart`, `bin_data`, `bootstrap`, `box_plot`, `correlation`, `correlation_matrix`, `cosine_similarity`, `covariance`, `create_frame`, `cross_tab`, `cumulative_sum`, `data_types`, `describe`, `diff`, `euclidean_distance`, `exponential_smoothing`, `frequency_table`, `from_csv`, `from_dict`, `from_json`, `from_records`, `group_by`, `heatmap`, `histogram`, `iqr`, `kmeans`, `kurtosis`, `lag`, `line_chart`, `linear_regression`, `log_transform`, `manhattan_distance`, `mean`, `median`, `min_max_scale`, `missing_values`, `mode`, `moving_average`, `normalize`, `outliers`, `percentile`, `pivot_table`, `predict_linear`, `profile`, `quartiles`, `r_squared`, `rank`, `running_average`, `sample`, `scatter_plot`, `seasonality`, `silhouette_score`, `skewness`, `sparkline`, `standardize`, `stdev`, `stratified_sample`, `summary`, `trend`, `unique_counts`, `value_counts`, `variance`, `zscore`

### `Arcane.Archive`

Zip e tar: compactar, listar, conferir e extrair recusando Zip Slip e zip bomb. Comprime e descomprime VALORES em memória, em deflate cru ou em gzip, com a taxa medida.

*Apelido: Archive / Zip. 13 nome(s).*

`acrescentar`, `compactar`, `compactar_tar`, `comprimir`, `conferir`, `de_gzip`, `descomprimir`, `extrair`, `extrair_tar`, `gzip`, `ler_de`, `listar`, `taxa`

### `Arcane.Async`

Promessas, filas, agendamento e execução concorrente.

*Apelido: Async. 52 nome(s).*

`all`, `any`, `ao_criar`, `ao_falhar`, `ao_terminar`, `batch`, `buffer_op`, `catch`, `channel`, `combine_latest`, `computed`, `debounce_op`, `delay`, `distinct_op`, `effect`, `emit`, `emit_event`, `emitter`, `esperar_todas`, `event_emitter`, `filter_op`, `from_list`, `interval`, `map_op`, `merge`, `observable`, `of`, `off`, `on`, `once_event`, `parallel`, `pipe_stream`, `promise`, `race`, `receive`, `reject`, `resolve`, `retry_task`, `scan_op`, `sem_ganchos`, `send`, `sequential`, `settled`, `signal`, `skip_op`, `subject`, `subscribe`, `take_op`, `task`, `then`, `timeout`, `vivas`

### `Arcane.Bench`

Medir, comparar e descobrir a classe de custo: tempo de uma ação, implementações lado a lado sem a ordem decidir quem ganha, e a curva medida em tamanhos crescentes dizendo qual O() descreve o que aconteceu.

*Apelido: Bench. 7 nome(s).*

`classe`, `comparar`, `curva`, `medir`, `relatorio`, `repetir`, `tabela`

### `Arcane.Bigorna`

O framework de aplicações de mesa: várias telas com navegação, barra de menus com atalhos (Ctrl vira Cmd no macOS), diálogos nativos, barra de status, notificação, tabela com seleção, preferências na pasta certa de cada sistema e tema claro/escuro — sobre o Tk, sem dependência, e testável sem display.

*Apelido: Bigorna / desktop. 11 nome(s).*

`App`, `Sonda`, `Tela`, `app`, `item`, `pasta_de_config`, `rodar`, `separador`, `tem_display`, `temas`, `testar`

### `Arcane.Brasa`

O framework de aplicativos para o celular: o programa vira um PWA que o Android e o iPhone instalam na tela inicial — barra de abas, topo com voltar, lista tocável, botão flutuante, compartilhar, ligar, mapa e localização, com manifesto, service worker e ícones gerados. Sobre a Vitrine, e testável sem navegador. Não gera APK.

*Apelido: Brasa / mobile. 19 nome(s).*

`Sonda`, `app`, `botao_flutuante`, `compartilhar`, `conferir_pwa`, `enderecos_na_rede`, `icone_png`, `ligar`, `lista`, `localizacao`, `manifesto`, `mapa`, `rodar`, `secao`, `servir`, `tela`, `testar`, `topo`, `vazio`

### `Arcane.Bytes`

Dados binários: empacotar e desempacotar campos com a ordem dos bytes declarada, um cursor que anda pelo bloco sem acertar índice à mão, janela que olha sem copiar, hexadecimal, base64, bits, despejo estilo hexdump e comparação em tempo fixo.

*Apelido: Bytes. 25 nome(s).*

`achar`, `base64`, `bits`, `concatenar`, `copiar`, `de_base64`, `de_bits`, `de_hex`, `de_texto`, `desempacotar`, `despejo`, `dividir`, `empacotar`, `escrever`, `fatiar`, `hex`, `igual_em_tempo_fixo`, `inverter`, `janela`, `ler`, `ou_exclusivo`, `para_texto`, `preencher`, `tamanho`, `tipos`

### `Arcane.C`

Falar com biblioteca nativa: abrir .so/.dylib/.dll, chamar funcao com assinatura declarada, struct e uniao com o layout de verdade (tamanho, alinhamento e deslocamento), ponteiro cru com aritmetica, memoria alocada a mao e callback — uma acao da linguagem chamada de dentro do C. Sobre ctypes, da biblioteca padrao: zero dependencia.

*Apelido: C / Nativo. 25 nome(s).*

`Biblioteca`, `Bloco`, `Ponteiro`, `RetornoDeChamada`, `alinhamento_de`, `alocar`, `carregar`, `copiar`, `de_bytes`, `do_processo`, `endianness`, `enumeracao`, `errno`, `estrutura`, `liberar`, `matematica`, `nulo`, `padrao`, `para_bytes`, `ponteiro`, `retorno_de_chamada`, `tamanho_de`, `tipos`, `uniao`, `zerar_errno`

### `Arcane.Capacidade`

A fronteira de CAPACIDADE: roda uma acao com a lista de poderes que ela pode alcancar, e recusa o resto pelo NOME da capacidade que falta. A ponte para o Python e capacidade propria, e nunca vem junto. NAO e caixa contra programa hostil, e o modulo diz isso em 'limites()': ele bloqueia a autoridade ambiente (o 'adopt'), e nao tira o que foi ENTREGUE — o que e o modelo de capacidade, nao um defeito.

*Apelido: Capacidade. 6 nome(s).*

`capacidades`, `executar`, `exige`, `limites`, `modulos_de`, `observar`

### `Arcane.Chaves`

Ciclo de vida de chave criptográfica: propósito cobrado, prazo, rotação que mantém as antigas decifrando o passado, identificador no dado cifrado, cifragem em envelope (DEK/KEK), recifragem, derivação por contexto (HKDF) e exportação do cofre cifrada pela senha mestra.

*Apelido: Chaves. 6 nome(s).*

`ESTADOS`, `PROPOSITOS`, `cofre`, `derivar_de`, `e_chave`, `usar`

### `Arcane.Cli`

A linha de comando de um programa escrito em DataForge: opções tipadas com valor padrão e escolhas, argumentos posicionais, subcomandos, ajuda gerada da declaração, perguntas no terminal e console interativo.

*Apelido: Cli. 12 nome(s).*

`Comando`, `Console`, `comando`, `confirmar`, `console`, `erro`, `escolher`, `largura`, `limpar`, `perguntar`, `segredo`, `tem_terminal`

### `Arcane.Collections`

Estruturas de dados e algoritmos: pilha, fila, grafo, união-busca.

*Apelido: Collections. 63 nome(s).*

`add`, `batched`, `binary_search`, `bottom_n`, `cartesian`, `chain_vaults`, `chunk_evenly`, `counter`, `deep_merge`, `default_vault`, `deque`, `difference`, `discard`, `elements`, `extend_left`, `first_key`, `flatten_deep`, `frozen`, `graph`, `group`, `group_by`, `heap`, `heap_peek`, `heap_pop`, `heap_push`, `index_by`, `intersection`, `is_disjoint`, `is_subset`, `is_superset`, `last_key`, `merge_sorted`, `most_common`, `move_to_end`, `n_largest`, `n_smallest`, `named`, `ordered`, `ordered_vault`, `pairwise`, `partition`, `peek`, `peek_left`, `pop`, `pop_left`, `priority_queue`, `push`, `push_left`, `queue`, `rotate`, `set`, `sliding_window`, `sort_by`, `sort_by_field`, `stack`, `subtract`, `symmetric_difference`, `top_n`, `total`, `union`, `union_find`, `unique_by`, `zip_longest`

### `Arcane.Color`

Cor de 24 bits no terminal, tabela, moldura, barra de progresso e árvore.

*Apelido: Color / Cor. 66 nome(s).*

`auto`, `badge`, `bar`, `bg_rgb`, `black`, `blink`, `blue`, `bold`, `box`, `bright_blue`, `bright_cyan`, `bright_green`, `bright_magenta`, `bright_red`, `bright_white`, `bright_yellow`, `cyan`, `dim`, `error`, `force`, `gradient`, `gray`, `green`, `grey`, `hex`, `hidden`, `info`, `info_msg`, `italic`, `magenta`, `muted`, `on_black`, `on_blue`, `on_bright_blue`, `on_bright_cyan`, `on_bright_green`, `on_bright_magenta`, `on_bright_red`, `on_bright_white`, `on_bright_yellow`, `on_cyan`, `on_gray`, `on_green`, `on_grey`, `on_magenta`, `on_red`, `on_white`, `on_yellow`, `paint`, `rainbow`, `red`, `reverse`, `rgb`, `rule`, `spinner_frames`, `strike`, `strip`, `success`, `supports`, `table`, `tree`, `underline`, `warning`, `white`, `width`, `yellow`

### `Arcane.Compilador`

O caminho de compilacao como dado: os tokens, a arvore, o HIR (a arvore depois do acucar, com a lista do que e acucar e do que so parece), o MIR (bloco basico, aresta, laco e tratador) e as analises que so o grafo responde — alcance, vivacidade, constante em todo caminho, escapatoria e o nome que so um ramo define. O LIR diz o que o compilador de fechamentos compilou e o que recuou para a arvore.

*Apelido: Compilador. 26 nome(s).*

`acucares`, `acucares_conhecidos`, `alcance`, `arvore`, `blocos`, `constantes`, `corpos`, `dominancia`, `dot`, `escapam`, `fases`, `hir`, `lir`, `mir`, `nao_e_acucar`, `onde_talvez_nao_definidas`, `otimizar`, `passes`, `provadas`, `ramos_mortos`, `resolucao`, `ssa`, `talvez_nao_definidas`, `texto`, `tokens`, `vivas`

### `Arcane.Concurrent`

Threads, processos, canal bloqueante, grupo de tarefas e prazo.

*Apelido: Concurrent / Paralelo. 35 nome(s).*

`Ator`, `anel`, `atomico`, `ator`, `barreira`, `canal`, `com_prazo`, `com_trava`, `condicao`, `contador`, `dormir`, `esperar`, `esperar_primeira`, `esperar_todas`, `evento`, `executor`, `fila_sem_trava`, `grupo`, `lotes`, `map`, `map_processos`, `mutex`, `nucleos`, `para_cada`, `pilha_sem_trava`, `pool_processos`, `processo`, `promessa`, `repetir_a_cada`, `rodar`, `semaforo`, `sou_principal`, `thread_atual`, `threads_vivas`, `trava_leitura_escrita`

### `Arcane.Cortex`

Aprendizado de máquina: regressão, árvore, floresta, k-NN, Naive Bayes, k-médias e PCA.

*Apelido: Cortex. 25 nome(s).*

`acuracia`, `aplicar_escala`, `arvore`, `avaliar`, `bayes_texto`, `carregar`, `categorico`, `dividir`, `embaralhar`, `erro`, `escalonar`, `floresta`, `importancia`, `kmedias`, `linear`, `logistica`, `matriz`, `pca`, `prever`, `prever_um`, `probabilidade`, `resumo`, `salvar`, `validacao_cruzada`, `vizinhos`

### `Arcane.Crucible`

Framework de testes: suítes, matchers, fixtures, dublês e benchmark.

*Apelido: Crucible. 61 nome(s).*

`after`, `after_all`, `approx`, `banco`, `before`, `before_all`, `benchmark`, `booleans`, `capture`, `cenario`, `check`, `clusters`, `com_relogio`, `contrato`, `corrida`, `database`, `describe`, `determinismo`, `diff`, `expect`, `fail`, `fixture`, `flaky`, `floats`, `forall`, `freeze_time`, `instantaneo`, `instavel`, `integers`, `json`, `junit`, `matchers_novos`, `mock`, `mutacoes`, `mutar`, `one_of`, `only`, `pending`, `relatorio_de_mutacao`, `relogio`, `report`, `reset`, `results`, `run`, `servidor_falso`, `snapshot`, `snapshot_dir`, `spy`, `stub`, `suite`, `summary`, `table`, `tag`, `tap`, `temp_dir`, `temp_file`, `test`, `texts`, `timed`, `trial`, `vaults`

### `Arcane.Crypto`

Hashes, HMAC, senhas, codificações, aleatoriedade segura e cifragem de arquivo (ChaCha20-Poly1305). Assina e verifica JWT (HS256/384/512), com o algoritmo decidido por quem verifica e não pelo token.

*Apelido: Crypto. 53 nome(s).*

`algorithms`, `apagar_seguro`, `base32_decode`, `base32_encode`, `base64_decode`, `base64_encode`, `base64url_decode`, `base64url_encode`, `blake2b`, `blake2s`, `chave_nova`, `cifrar`, `cifrar_arquivo`, `cifrar_pasta`, `constant_time_equals`, `decifrar`, `decifrar_arquivo`, `derivar_chave`, `e_cifrado`, `hash`, `hash_file`, `hash_password`, `hex_decode`, `hex_encode`, `hmac`, `hmac_verify`, `informacao_do_cofre`, `jwt_algoritmos`, `jwt_assinar`, `jwt_ler`, `jwt_verificar`, `mask`, `md5`, `pbkdf2`, `precisa_rehash`, `random_bytes`, `random_choice`, `random_hex`, `random_int`, `random_password`, `random_token`, `rot13`, `sha1`, `sha224`, `sha256`, `sha384`, `sha512`, `short_id`, `uuid`, `uuid4`, `uuid_hex`, `verify_password`, `xor_cipher`

### `Arcane.Data`

DataFrames, séries e transformações tabulares.

*Apelido: Data. 13 nome(s).*

`Frame`, `correlate`, `describe`, `group_by`, `merge`, `normalize`, `one_hot`, `pivot`, `read_csv`, `read_json`, `series`, `split`, `standardize`

### `Arcane.Database`

Banco de dados SQLite: tabelas, consultas, migrações e importação.

*Apelido: Database / DB. 64 nome(s).*

`Model`, `QueryBuilder`, `add_column`, `aggregate`, `backup`, `begin`, `builder`, `check_foreign_keys`, `close`, `columns`, `commit`, `connect`, `count`, `create_index`, `create_model`, `create_search`, `create_table`, `database_size`, `delete`, `drop_index`, `drop_table`, `execute`, `execute_many`, `execute_script`, `exists`, `explain`, `export_csv`, `export_json`, `foreign_keys`, `group_count`, `import_csv`, `import_json`, `in_transaction`, `increment`, `indexes`, `insert`, `insert_many`, `insert_or_ignore`, `integrity`, `memory`, `migrate`, `migrations_applied`, `paginate`, `query`, `query_one`, `rollback`, `rollback_migration`, `savepoint`, `schema_sql`, `search`, `seed`, `select`, `slow_log`, `stats`, `table_exists`, `table_info`, `tables`, `transacao`, `transaction`, `update`, `upsert`, `upsert_many`, `vacuum`, `watch_slow`

### `Arcane.Decimal`

Número decimal exato, para quando 0,1 + 0,2 precisa dar 0,3 — dinheiro, imposto, e todo número que alguém confere na mão.

*Apelido: Decimal / Exato. 16 nome(s).*

`abs`, `arredondar`, `casas`, `centavos`, `de`, `de_centavos`, `e_decimal`, `float`, `inteiro`, `media`, `modos`, `repartir`, `sinal`, `soma`, `texto`, `zero`

### `Arcane.Deteccao`

Regras de detecção sobre eventos, com correlação por chave em janela deslizante, supressão, gravidade e mapa para MITRE ATT&CK; indicadores de comprometimento com prazo e normalização; padrões sobre conteúdo e leitura de log de acesso. O alerta carrega os eventos que o causaram.

*Apelido: Deteccao. 7 nome(s).*

`GRAVIDADES`, `TIPOS_DE_INDICADOR`, `indicadores`, `ler_linha`, `motor`, `padrao`, `varrer`

### `Arcane.Dominio`

As pecas de um modelo de dominio que se sustenta (DDD): valor (igualdade por conteudo, imutavel, com regra cobrada na criacao), entidade (igualdade por identidade), agregado (a unica porta de escrita, com invariantes conferidas na SAIDA de cada comando e desfazer quando o comando falha no meio), evento (um fato no passado, imutavel), regra (condicao de negocio que se combina com e/ou/nao e explica o "nao"), repositorio (guarda agregados INTEIROS), unidade de trabalho (confirma tudo ou nada, e so entao publica) e contexto delimitado (com a traducao que atravessa a fronteira).

*Apelido: Dominio. 23 nome(s).*

`Agregado`, `Armazem`, `Contexto`, `Entidade`, `Evento`, `Projecao`, `Regra`, `Repositorio`, `Unidade`, `Valor`, `agregado`, `armazem`, `contexto`, `entidade`, `evento`, `novo_id`, `projecao`, `reconstituir`, `regra`, `repositorio`, `repositorio_de`, `unidade`, `valor`

### `Arcane.Dsl`

Combinadores para escrever uma linguagem pequena, propria: texto, numero, nome, aspas, espaco, sequencia, alternativa, repeticao, opcional e separado_por, com 'analisar' devolvendo Resultado e a falha dizendo a posicao e o que era esperado.

*Apelido: Dsl. 18 nome(s).*

`adiado`, `analisar`, `ate`, `entre_aspas`, `espaco`, `exigir`, `gramatica`, `mapear`, `muitos`, `nome`, `numero`, `opcional`, `ou`, `qualquer_de`, `separado_por`, `seq`, `simbolo`, `texto`

### `Arcane.Ecossistema`

O inventario da implementacao, CONFERIDO contra ela. Cada componente do desenho do ecossistema aponta arquivos de verdade e carrega um de tres estados: 'existe', 'equivale' (ha outra peca que responde a mesma pergunta, nomeada) ou 'nao-existe' (com o porque escrito). 'conferir()' cobra as duas direcoes — todo caminho citado existe no disco, e todo modulo do nucleo aparece em algum componente —, e e isso que impede o mapa de mentir quando uma peca muda de nome. 'o_que_nao_existe()' e a resposta honesta a 'o DataForge tem backend LLVM?'.

*Apelido: Ecossistema. 11 nome(s).*

`ESTADOS`, `arvore`, `componentes`, `conferir`, `definir`, `equivalencias`, `glossario`, `grupos`, `numeros`, `o_que_nao_existe`, `relatorio`

### `Arcane.Email`

Montar e enviar e-mail: texto e HTML juntos, anexos, cópia oculta que não vaza no cabeçalho, SMTP com TLS por padrão, prévia sem enviar e caixa de teste com o mesmo contrato.

*Apelido: Email. 6 nome(s).*

`Caixa`, `Mensagem`, `caixa`, `enviar`, `mensagem`, `valido`

### `Arcane.Estrutura`

Layout binario com NOME, e o ponteiro que o percorre: uma estrutura de campos nomeados com a ordem dos bytes cobrada e o alinhamento declarado (e conferido), uma janela que le e escreve no bloco original sem copiar, um bloco que sabe dizer quando foi liberado, e um ponteiro com aritmetica por ELEMENTO, cast, distancia e dono fraco. Fica entre o Arcane.Bytes, que empacota por formato posicional, e o Arcane.C, que exige FFI.

*Apelido: Estrutura. 33 nome(s).*

`Bloco`, `Janela`, `Molde`, `MoldeDeBits`, `Ponteiro`, `alinhamento_de`, `bit_ligado`, `bits_e`, `bits_nao`, `bits_ou`, `bits_xou`, `bloco`, `campos_de_bits`, `contar_uns`, `crc32`, `de_bytes`, `definir`, `desfazer_zigzag`, `desligar_bit`, `deslocar`, `janela`, `janelas`, `ler_varint`, `ligar_bit`, `mapear`, `nulo`, `ponteiro`, `tamanho_de`, `tipos`, `trocar_ordem`, `uniao`, `varint`, `zigzag`

### `Arcane.Eventos`

Publicar e assinar sem as duas partes se conhecerem: emissor com curinga, ouvinte de uma vez só, contexto por thread que atravessa as camadas, fila de trabalho em segundo plano, e fila persistente em SQLite que sobrevive ao processo, com recuo exponencial, atraso e hora marcada, prioridade, chave contra repetição e carta morta.

*Apelido: Eventos. 10 nome(s).*

`Emissor`, `Fila`, `FilaPersistente`, `com_contexto`, `contexto`, `emissor`, `fila`, `fila_persistente`, `guardar`, `por`

### `Arcane.Evolucao`

Como uma API muda sem pegar ninguém de surpresa: marcar uma ação como obsoleta (desde quando, por quê, o que usar) ou experimental, e manter um nome antigo que avisa. O aviso sai uma vez por ação, na saída de erro, e DF_OBSOLETOS=erro o transforma em erro no CI.

*Apelido: Evolucao. 5 nome(s).*

`avisos`, `esquecer`, `experimental`, `obsoleta`, `renomeada`

### `Arcane.Excel`

Planilhas .xlsx: ler, gravar, fórmulas e conversão para CSV e frame.

*Apelido: Excel / Xlsx. 29 nome(s).*

`addr`, `append`, `autofit`, `bold_row`, `cell`, `col_letter`, `column`, `dims`, `drop_sheet`, `formula`, `formulas`, `freeze`, `from_csv`, `from_frame`, `get`, `get_formula`, `new`, `parse_addr`, `quick`, `read`, `records`, `rows`, `save`, `set`, `sheet`, `sheets`, `to_csv`, `to_frame`, `width`

### `Arcane.Forge`

Banco de dados: SQLite, Postgres, MySQL, Redis e MongoDB pela mesma interface.

*Apelido: Forge / Banco. 31 nome(s).*

`buscar_modelo`, `colunas`, `compose`, `conectar`, `conexao`, `consultar`, `de`, `de_ambiente`, `de_csv`, `dialetos`, `esperar`, `executar`, `fechar`, `ligar`, `limpar_modelos`, `memoria`, `migracoes`, `migrar_tudo`, `modelo`, `modelos`, `motores`, `para_csv`, `ping`, `pool`, `primeiro`, `tabela`, `tabelas`, `tipos`, `transacao`, `url`, `versao`

### `Arcane.Functional`

Utilitários funcionais: composição, lentes, Maybe/Either, transdutores.

*Apelido: Functional. 56 nome(s).*

`all_pass`, `any_pass`, `both`, `chunk`, `complement`, `compose`, `constantly`, `curry`, `drop_while`, `either`, `filter`, `flat_map`, `flip`, `frequencies`, `from_either`, `from_maybe`, `group_by`, `identity`, `index_by`, `interleave`, `into`, `is_just`, `is_left`, `is_nothing`, `is_right`, `just`, `juxt`, `left`, `lens`, `map`, `match`, `maybe`, `memoize`, `nothing`, `once`, `over`, `partial`, `partition_by`, `pipe`, `reduce`, `right`, `scan`, `set_lens`, `sort_by`, `spread`, `take_while`, `tap`, `thread_first`, `thread_last`, `trampoline`, `transduce`, `try_catch`, `unique_by`, `view`, `when`, `zip_with`

### `Arcane.GitHub`

O que um programa precisa para viver no GitHub: no Actions, saídas, variáveis e resumo com delimitador seguro, anotações escapadas que aparecem na linha do PR, máscara linha a linha e grupos; webhooks com assinatura HMAC conferida em tempo constante sobre os bytes originais; e a API REST com paginação por Link e o limite de taxa que sobrou.

*Apelido: GitHub. 19 nome(s).*

`ClienteGitHub`, `anotacao`, `anotar`, `assinatura`, `cliente`, `conferir_webhook`, `contexto`, `em_actions`, `escapar_dado`, `escapar_propriedade`, `evento`, `evento_de_webhook`, `exportar`, `grupo`, `mascarar_no_log`, `no_path`, `resumo`, `saida`, `tabela_markdown`

### `Arcane.Gramatica`

A gramática da linguagem como dado: as produções em EBNF, cada uma com um exemplo conferido contra o parser, a tabela de precedência provada pela árvore, os tokens de um texto, as instruções que o parser entendeu e a validação de sintaxe sem executar nada.

*Apelido: Gramatica. 10 nome(s).*

`ebnf`, `grupos`, `instrucoes`, `palavras`, `precedencia`, `producao`, `producoes`, `raiz`, `tokens`, `validar`

### `Arcane.Html`

Ler HTML de verdade: seletor CSS, texto que junta com espaço, links absolutos, tabela como dado, escapar contra XSS, limpar toda a marcação e podar deixando só as tags permitidas.

*Apelido: Html. 11 nome(s).*

`No`, `achar`, `achar_todos`, `desescapar`, `escapar`, `ler`, `limpar`, `links_de`, `podar`, `tabela_de`, `texto_de`

### `Arcane.Http`

Servidor HTTP: rotas, middleware, JSON, arquivos estáticos.

*Apelido: Http / Server. 17 nome(s).*

`cors`, `create`, `delete`, `get`, `html_response`, `json_parser`, `json_response`, `listen`, `logger`, `patch`, `post`, `put`, `route`, `static`, `stop`, `templates`, `use`

### `Arcane.IO`

Arquivos, diretórios, JSON, CSV e shell.

*Apelido: IO. 35 nome(s).*

`abs`, `append`, `append_bytes`, `basename`, `copy`, `copy_tree`, `cwd`, `delete`, `dirname`, `exists`, `ext`, `file_exists`, `is_dir`, `is_file`, `join`, `list_dir`, `listdir`, `mkdir`, `open`, `path`, `read`, `read_bytes`, `read_csv`, `read_file`, `read_json`, `remove_tree`, `rename`, `rmdir`, `shell`, `size`, `write`, `write_bytes`, `write_csv`, `write_file`, `write_json`

### `Arcane.Inicio`

O que roda ANTES da primeira linha: as fases da partida nomeadas e em ordem, e quanto cada 'adopt' custou — que e a unica forma de responder 'por que o programa demora a comecar?' sem cronometrar a mao. Mais armazenamento por THREAD com inicializacao e finalizador (o 'threading.local' da o armazem e nao da o resto), e a pilha que se pergunta: profundidade, teto, quanto falta e os quadros abertos.

*Apelido: Inicio. 15 nome(s).*

`adocoes`, `ao_encerrar`, `definir`, `encerrando`, `esquecer_encerramento`, `fases`, `limite_da_pilha`, `limpar`, `local`, `meu`, `pilha`, `quadros`, `relatorio`, `texto_do_relatorio`, `threads_com_valor`

### `Arcane.Injecao`

Contêiner de injeção de dependência: único, transitório e por escopo, fábrica, valor pronto, dependência preguiçosa e opcional, injeção por construtor, campo e método, e detecção de ciclo com a cadeia inteira.

*Apelido: Injecao / DI. 5 nome(s).*

`ESCOPOS`, `Fornece`, `Injetar`, `Servico`, `conteiner`

### `Arcane.Integridade`

Provar que o que está aqui é o que foi posto aqui: o valor SRI de um script de CDN, o manifesto SHA-256 de uma pasta com o que foi acrescentado, removido e alterado, e o manifesto assinado com uma chave que mora fora dali.

*Apelido: Integridade. 6 nome(s).*

`assinar_manifesto`, `conferir_manifesto`, `conferir_sri`, `manifesto`, `sri`, `verificar_manifesto`

### `Arcane.Interop`

Usar outras linguagens: o 'adopt' de um .rs/.go/.c/.cpp compila com o compilador de verdade e chama pela ABI do C; o de um .js/.ts/.mjs conversa com o Node. Aqui: o que a maquina tem (linguagens), compilar sem importar, as assinaturas que a ponte leu da fonte.

*Apelido: Interop. 5 nome(s).*

`assinaturas`, `carregar`, `compilar`, `extensoes`, `linguagens`

### `Arcane.IoT`

Arduino e ESP32: Firmata pelo cabo, sketch gerado e gravado, sensores, MQTT — e um simulador de placa para testar sem hardware.

*Apelido: IoT / Arduino. 28 nome(s).*

`Mqtt`, `Placa`, `Simulador`, `abrir_serial`, `carregar`, `compilar`, `conectar`, `conectar_simulada`, `divisor`, `doctor`, `escala`, `gravar_sketch`, `histerese`, `media_movel`, `modelos`, `modos`, `monitorar`, `mqtt`, `ntc`, `nucleos`, `placas`, `portas`, `simulador`, `sketch`, `sketches`, `tem_arduino_cli`, `tensao`, `tmp36`

### `Arcane.Iter`

Iteradores preguiçosos e composição de ações: janelas, combinatória, memoize.

*Apelido: Iter. 44 nome(s).*

`accumulate`, `attr`, `batched`, `cache_info`, `chain`, `chunk`, `combinations`, `combinations_with_repetition`, `compose`, `compress`, `constant`, `count`, `curry`, `cycle_forever`, `drop`, `drop_while`, `filter_false`, `flat_map`, `flatten`, `flip`, `group_runs`, `identity`, `item`, `memoize`, `once`, `op`, `pairwise`, `partial`, `permutations`, `pipe`, `powerset`, `product`, `reduce`, `repeat`, `running_max`, `running_sum`, `slice`, `take`, `take_while`, `to_cluster`, `unique`, `unique_by`, `window`, `zip_longest`

### `Arcane.JS`

O que acompanha a ponte para JavaScript e TypeScript: trazer um objeto do Node como dado (valor), construir com new (novo), soltar a referencia e a versao do Node.

*Apelido: JS. 6 nome(s).*

`carregar`, `disponivel`, `novo`, `soltar`, `valor`, `versao`

### `Arcane.Janela`

Aplicação de mesa nativa com zero dependência: o Tk vem na biblioteca padrão. A árvore é separada do desenho, como na Vitrine — e por isso uma tela se testa sem display nenhum.

*Apelido: Janela / desktop. 10 nome(s).*

`App`, `No`, `Sonda`, `Tela`, `abrir`, `app`, `componentes`, `montar`, `tem_display`, `testar`

### `Arcane.Laco`

O laco de eventos, o escalonador e as fibras: UMA thread dormindo no seletor do sistema (epoll, kqueue ou select) em vez de uma thread por conexao. Fila de prazos com 'apos' e 'a_cada', fila de prontas com teto opcional (contrapressao), executor para o trabalho que bloqueia, cancelamento, e fibras de verdade — um 'stream action' suspenso em cada 'emit'.

*Apelido: Laco / Reator. 29 nome(s).*

`Canal`, `a_cada`, `agendar`, `apos`, `canal`, `cancelada`, `cancelar`, `ceder`, `depois_de`, `dormir`, `enviar`, `escrever`, `esperar`, `esquecer`, `estatisticas`, `executar`, `falhas`, `fechar`, `fibra`, `fibras`, `ler`, `mecanismo`, `novo`, `parar`, `pedidos`, `quando_escrever`, `quando_ler`, `receber`, `rodar`

### `Arcane.Lago`

Data Lake: Parquet nativo, partições Hive, camadas bronze/prata/ouro e compactação.

*Apelido: Lago / Parquet. 18 nome(s).*

`acrescentar`, `arquivos`, `camada`, `compactar`, `esquema`, `esquema_parquet`, `eventos`, `gravar`, `gravar_parquet`, `lago`, `ler`, `ler_parquet`, `particoes`, `promover`, `remover_particao`, `tabelas`, `tamanho`, `vacuo`

### `Arcane.Lavra`

A consulta tipada: o cliente diz exatamente quais campos quer, numa consulta indentada, e recebe exatamente aqueles. O esquema nasce dos 'record' que já existem; traz resolvedores, contexto, trechos, variáveis, diretivas, contratos, uniões, introspecção, validação antes de executar, lote contra o N+1, paginação por cursor, limites de profundidade e custo, assinaturas por WebSocket e federação de vários serviços.

*Apelido: Lavra. 42 nome(s).*

`assinatura`, `busca`, `campo`, `cliente`, `conferir`, `contexto`, `contrato`, `descrever`, `diretiva`, `em_segundo_plano`, `entao`, `entrada`, `enum`, `erro`, `escalar`, `esquema`, `estender`, `executar`, `fonte`, `introspeccao`, `juntar`, `ler`, `limites`, `local`, `lote`, `lotes`, `mapa`, `montar`, `montar_assinaturas`, `mudanca`, `pagina`, `parar`, `pedir`, `portao`, `preencher`, `recusar`, `servir`, `texto_do_esquema`, `tipo`, `tipo_pagina`, `uniao`, `validar`

### `Arcane.Logging`

Registro estruturado de eventos, com níveis e destinos.

*Apelido: Logging / Log. 14 nome(s).*

`as_json`, `debug`, `default`, `error`, `fatal`, `info`, `levels`, `log`, `logger`, `set_level`, `stats`, `to_file`, `trace`, `warn`

### `Arcane.Macro`

A arvore como dado: ler o corpo de uma acao, percorrer, transformar e gerar codigo. 'citar' transforma texto em arvore, 'reescrever' devolve uma acao com o corpo trocado, 'nome_fresco' e 'renomear' dao higiene, e 'derivar' e a macro de atributo que gera __str__, __eq__, __lt__ e para_vault a partir dos campos.

*Apelido: Macro. 13 nome(s).*

`acao`, `arvore`, `citar`, `compilar`, `derivar`, `derivaveis`, `nome_fresco`, `percorrer`, `reescrever`, `renomear`, `substituir`, `texto`, `transformar`

### `Arcane.Malha`

Chamada entre serviços que não mente: cliente HTTP com prazo, retry com recuo e tremor, disjuntor de três estados, descoberta por nome e propagação automática do rastro do pedido.

*Apelido: Malha. 23 nome(s).*

`Cliente`, `Disjuntor`, `Passo`, `RETENTAVEIS`, `Saga`, `cabecalhos_de_contexto`, `cliente`, `comecar_contexto`, `contexto`, `de`, `disjuntor`, `onde`, `padrao`, `propagar`, `rastro`, `recuo`, `registrar`, `resumo`, `saga`, `saude`, `servicos`, `terminar_contexto`, `vale_repetir`

### `Arcane.Math`

Matemática, álgebra linear e estatística básica.

*Apelido: Math. 72 nome(s).*

`E`, `INF`, `NAN`, `PI`, `TAU`, `abs`, `acos`, `asin`, `atan`, `atan2`, `cbrt`, `ceil`, `clamp`, `comb`, `complexo`, `complexo_conjugado`, `complexo_de_polar`, `complexo_exp`, `complexo_fase`, `complexo_log`, `complexo_modulo`, `complexo_partes`, `complexo_polar`, `complexo_raiz`, `complexo_texto`, `cos`, `degrees`, `determinant`, `dot`, `exp`, `factorial`, `fibonacci`, `floor`, `fracao`, `fracao_de_texto`, `fracao_dividido`, `fracao_float`, `fracao_limitar`, `fracao_menos`, `fracao_partes`, `fracao_soma`, `fracao_texto`, `fracao_vezes`, `gcd`, `hypot`, `identity`, `is_prime`, `lcm`, `lerp`, `log`, `log10`, `log2`, `map_range`, `matrix`, `max`, `mean`, `median`, `min`, `ones`, `perm`, `pow`, `radians`, `random`, `round`, `sin`, `sqrt`, `stdev`, `sum`, `tan`, `transpose`, `variance`, `zeros`

### `Arcane.Memoria`

O ciclo de vida visto de dentro: referência fraca, mapa fraco, ação ao descartar, instâncias vivas por blueprint, tamanho e layout. E o COLETOR sob controle: ligar, desligar, 'sem_gc' num trecho sensível a latência (que religa mesmo se o corpo falhar), limiares por geração, 'congelar' o que já vive para tirá-lo das varreduras, e a conta por geração. Mais a arena: um lote preparado de uma vez e reaproveitado, com 'limpar' soltando tudo numa chamada.

*Apelido: Memoria. 24 nome(s).*

`ao_descartar`, `arena`, `arena_estatisticas`, `coletar`, `comparar_layout`, `devolver`, `estatisticas`, `fraca`, `gc_congelados`, `gc_congelar`, `gc_descongelar`, `gc_desligar`, `gc_geracoes`, `gc_ligado`, `gc_ligar`, `gc_limiares`, `layout`, `limpar`, `mapa_fraco`, `pegar`, `referencias`, `sem_gc`, `tamanho`, `vivos`

### `Arcane.Meta`

Metadados de decorador: ler @Nome em tempo de execução.

*Apelido: Meta. 12 nome(s).*

`arg`, `descrever`, `filtrar`, `ler`, `limpar`, `marcar`, `metodos_com`, `nomes`, `opcao`, `tem`, `todos`, `todos_de`

### `Arcane.OS`

Sistema operacional, ambiente, disco e processo atual.

*Apelido: OS. 43 nome(s).*

`arch`, `argv`, `argv_completo`, `beside`, `chdir`, `cpu_count`, `cwd`, `disk_usage`, `env`, `env_names`, `executable`, `exit`, `get_env`, `has_env`, `home`, `hostname`, `info`, `is_linux`, `is_mac`, `is_posix`, `is_tty`, `is_windows`, `line_separator`, `machine`, `memory_info`, `name`, `parent_pid`, `path_separator`, `pid`, `platform`, `processor`, `python_version`, `release`, `script`, `script_dir`, `separator`, `set_env`, `temp_dir`, `terminal_size`, `unset_env`, `user`, `version`, `which`

### `Arcane.Objetos`

Cópia rasa e funda, congelamento, igualdade estrutural, hash coerente, ordenação por campos e serialização polimórfica que só reconstrói os tipos autorizados e resolve ciclos.

*Apelido: Objetos. 13 nome(s).*

`clonar`, `clonar_fundo`, `comparar_por`, `congelado`, `congelar`, `de_json`, `de_vault`, `hash`, `identico`, `igual`, `ordenar`, `para_json`, `para_vault`

### `Arcane.Observar`

Observabilidade: métricas com percentil, tracing aninhado e linhagem de dados.

*Apelido: Observar / Observe. 22 nome(s).*

`abrir`, `alerta_slo`, `alertar`, `arvore`, `contar`, `cronometrar`, `derivar`, `fechar`, `grafo`, `impacto`, `marcar`, `medir`, `orcamento`, `origem`, `painel`, `prometheus`, `queima`, `relatorio`, `resumo`, `salvar`, `trechos`, `valor`

### `Arcane.Padroes`

Os padrões de projeto que pedem mecanismo: único, pool, construtor, protótipo, flyweight, proxy, adaptador, composto, comandos com desfazer, cadeia, especificação, máquina de estados, memento, visitante, observável, mediador, repositório e barramento.

*Apelido: Padroes. 20 nome(s).*

`adaptar`, `barramento`, `cadeia`, `comandos`, `compartilhado`, `composto`, `construtor`, `especificacao`, `estrategias`, `maquina`, `mediador`, `memento`, `observavel`, `pool`, `prototipos`, `proxy`, `repositorio`, `restaurar`, `unico`, `visitar`

### `Arcane.Percurso`

O caminho inteiro de um arquivo, fase por fase, MEDIDO: lexer, parser, HIR, tipos, MIR, analises, SSA, passes e LIR, com o que cada fase produziu e quanto tempo levou. Responde 'onde o tempo vai' quando um arquivo demora a abrir no editor. Ele NAO executa o programa — executar e o que o programa faz, e um comando que mostra fases nao pode abrir soquete. Traz tambem as divergencias entre o caminho real e o desenho da referencia.

*Apelido: Percurso. 5 nome(s).*

`desenho`, `divergencias`, `fases`, `percorrer`, `relatorio`

### `Arcane.Perfil`

Medir com rigor, onde o 'Bench' da a media: percentis (p50, p95, p99, p999) com aquecimento separado, comparacao com SIGNIFICANCIA estatistica (Mann-Whitney, que nao supoe normalidade — tempo de execucao nao e normal), linha de base guardada para acusar regressao no CI, flame graph das ACOES da linguagem em SVG sem nada de fora, pausas do coletor medidas na fonte e contencao de trava.

*Apelido: Perfil. 16 nome(s).*

`chama_svg`, `chama_texto`, `com_trava`, `comecar_perfil`, `comparar`, `conferir`, `estatisticas_da_trava`, `gc_pausas`, `guardar`, `mann_whitney`, `medir`, `perfilar`, `relatorio`, `resumir`, `terminar_perfil`, `trava`

### `Arcane.Pipeline`

Orquestração de ETL/ELT: DAG, dependências, retry, incremental e relatório.

*Apelido: Pipeline / Fluxo. 11 nome(s).*

`esquecer_marca`, `etapa`, `fluxo`, `grafico`, `historico`, `marca`, `marcar`, `ordem`, `rodar`, `rodar_ate`, `ultima_execucao`

### `Arcane.Politica`

Motor de autorização: RBAC com herança, ABAC por atributo, ACL por objeto, grupos, isolamento por inquilino, negação explícita que vence o papel e delegação com prazo. O padrão é negar, e toda decisão diz qual regra a tomou — um motor que responde só sim/não é impossível de auditar.

*Apelido: Politica. 6 nome(s).*

`camadas`, `casa`, `de_vault`, `identidade`, `motor`, `separacao_de_funcoes`

### `Arcane.Ponte`

A ponte para o Python: perguntar se um pacote existe, explorar o que ele oferece e converter o que ele devolve.

*Apelido: Ponte / Bridge. 12 nome(s).*

`assinatura`, `atributos`, `chamavel`, `cluster`, `doc`, `empacotado`, `importar`, `onde`, `tem`, `tipo`, `vault`, `versao`

### `Arcane.Posse`

Quem e o dono, quem tomou emprestado, e quando solta: posse exclusiva com liberacao deterministica ('dono' e 'com', o RAII), emprestimo com escopo (muitos leem OU um escreve, cobrado quando roda), contagem de referencia deterministica ('compartilhado' e 'atomico') e referencia fraca que quebra o ciclo.

*Apelido: Posse. 16 nome(s).*

`Celula`, `Compartilhado`, `Dono`, `Emprestimo`, `Escopo`, `Fraco`, `atomico`, `celula`, `com`, `com_escopo`, `compartilhado`, `dono`, `e_dono`, `escopo`, `estado`, `fraco`

### `Arcane.Principios`

Os dez principios de design, cada um com uma prova que RODA e o numero que ela deu — duas delas rodam o analisador e uma roda o interpretador, porque 'verificacao antes de rodar' e 'custo zero quando desligado' sao coisas que se demonstram. O veredito nao e dez de dez de proposito: 5 cumpridos, 4 parciais e 1 que nao se aplica. E as nove TENSOES: onde dois principios se contradizem, qual venceu, o custo aceito e o arquivo onde a decisao mora.

*Apelido: Principios. 6 nome(s).*

`VEREDITOS`, `conferir`, `principios`, `relatorio`, `tensoes`, `veredito`

### `Arcane.Privacidade`

O que a LGPD pede, como operações sobre dado: pseudonimização com chave (e não hash sem chave, que se desfaz), generalização de quase-identificadores, a medida do k-anonimato, minimização por lista de permitidos, retenção, consentimento por titular e por finalidade com histórico, os direitos de acesso e eliminação percorrendo todo lugar onde o dado mora, e contagem com privacidade diferencial.

*Apelido: Privacidade. 10 nome(s).*

`Consentimentos`, `Titulares`, `consentimentos`, `contagem_privada`, `generalizar`, `k_anonimato`, `minimizar`, `pseudonimizar`, `titulares`, `vencidos`

### `Arcane.Process`

Execução de processos externos, com stdout, stderr e código de saída.

*Apelido: Process. 15 nome(s).*

`capture`, `check`, `exists`, `exit_code`, `is_running`, `kill`, `pid`, `pipeline`, `python`, `run`, `run_shell`, `spawn`, `terminate`, `wait`, `which`

### `Arcane.Quadro`

A tabela de dados: colunas nomeadas e linhas como vault. Filtrar, agrupar, resumir, juntar, pivotar, limpar a ausência e a duplicata, converter tipos, normalizar, codificar e descrever — colunar por dentro, imutável por fora.

*Apelido: Quadro. 10 nome(s).*

`Grupo`, `Quadro`, `agregacoes`, `ausente`, `de_colunas`, `de_csv`, `de_json`, `de_vaults`, `tipos`, `vazio`

### `Arcane.Qualidade`

Qualidade de dados: as seis dimensões, perfil, validação e limpeza.

*Apelido: Qualidade / Quality. 16 nome(s).*

`atualidade`, `completude`, `conferir`, `deriva`, `duplicadas`, `esperar`, `esquema_de`, `exigir_esquema`, `fora_da_faixa`, `formatos`, `perfil`, `preencher`, `relatorio`, `sem_duplicadas`, `so_validas`, `unicidade`

### `Arcane.Reativo`

Valores que avisam quando mudam: sinal (um valor com estado), derivado (calculado de outros, preguicoso e memorizado, com as dependencias DESCOBERTAS na execucao), efeito (o que acontece quando muda, com limpeza entre ciclos) e observavel (um fluxo no tempo, com morph, sift, distill, distintos, esperar, limitar, combinar e juntar). A diferenca entre valor e fluxo e mantida de proposito: um clique e fluxo, um saldo e valor.

*Apelido: Reativo. 18 nome(s).*

`Derivado`, `Efeito`, `Historico`, `Inscricao`, `Observavel`, `Recurso`, `Sinal`, `combinar`, `de_cluster`, `derivado`, `efeito`, `historico`, `intervalo`, `juntar`, `lote`, `observavel`, `recurso`, `sinal`

### `Arcane.Rede`

TCP, UDP, DNS e TLS: conexão com prazo, leitura que insiste até completar, servidor de uma thread por conexão, datagrama, resolução de nome, porta livre, espera de porta abrir e a validade do certificado de um host.

*Apelido: Rede. 16 nome(s).*

`Conexao`, `Servidor`, `certificado_de`, `conectar`, `dias_ate_vencer`, `esperar_porta`, `meu_ip`, `meu_nome`, `nome_de`, `porta_aberta`, `porta_livre`, `prazo_padrao`, `resolver`, `servir`, `servir_em_segundo_plano`, `udp`

### `Arcane.Reflexo`

Reflexão sobre blueprints, contratos e objetos: campos, métodos, modificadores, MRO, herdeiros, anotações, invocação por nome respeitando a visibilidade, criação de tipos em execução e diagrama de classes em Mermaid.

*Apelido: Reflexo. 38 nome(s).*

`anotacoes`, `blueprints`, `campos`, `contratos`, `criar_blueprint`, `cumpre`, `definir_metodo`, `descende`, `descendentes`, `diagrama`, `documentacao`, `e_instancia`, `escrever`, `especie`, `estaticos`, `faltando`, `herdeiros`, `hierarquia`, `inspecionar`, `instanciar`, `invocar`, `ler`, `maes`, `membros`, `meta`, `meta_instancia`, `metodos`, `modificadores`, `molde`, `mro`, `nome`, `operadores`, `procurar`, `propriedades`, `sugerir`, `tem`, `tipo`, `traits`

### `Arcane.Regex`

Expressões regulares e validadores brasileiros (CPF, CNPJ, telefone).

*Apelido: Regex. 46 nome(s).*

`DOTALL`, `IGNORECASE`, `MULTILINE`, `between`, `clean_whitespace`, `compile`, `count`, `escape`, `explain`, `extract`, `extract_emails`, `extract_numbers`, `extract_urls`, `extract_words`, `findall`, `finditer`, `findnamed`, `fullmatch`, `group_names`, `highlight`, `is_cnpj`, `is_cpf`, `is_date`, `is_email`, `is_exactly`, `is_ipv4`, `is_phone`, `is_url`, `mask`, `match`, `named`, `patterns`, `positions`, `remove_html`, `replace_all`, `replace_map`, `risk`, `safe_search`, `search`, `split`, `split_keep`, `sub`, `sub_with`, `subn`, `test`, `word_count`

### `Arcane.Resultado`

A falha como VALOR, e a ausencia com nome: 'ok'/'falha' para quem devolve o erro em vez de levanta-lo, com 'mapear', 'entao', 'recuperar', 'ou' e 'todos' (a primeira falha vence); e 'Talvez' ('algo'/'nada') para onde 'void' e ambiguo — distinguir 'a chave nao esta la' de 'a chave vale void'.

*Apelido: Resultado / Result. 13 nome(s).*

`Resultado`, `Talvez`, `algo`, `chave`, `de`, `erros`, `falha`, `nada`, `ok`, `primeiro`, `talvez`, `tentar`, `todos`

### `Arcane.Seguranca`

Escape por destino (HTML, atributo, JS, URL, shell, SQL LIKE, CSV, cabeçalho, log), sanitização de HTML por lista de permitidos, política e força de senha com vazamento por k-anonimato, TOTP/HOTP e códigos de recuperação, token e URL assinados com prazo e propósito, varredura de segredos por formato, redação de PII, defesa de SSRF e de travessia de caminho, limitador de taxa, bloqueio progressivo, trilha de auditoria encadeada e dez regras de análise estática.

*Apelido: Seguranca. 54 nome(s).*

`analisar`, `assinar`, `assinar_url`, `auditoria`, `caminho_seguro`, `chave_de_assinatura`, `codigos_de_recuperacao`, `conferir_pkce`, `conferir_url`, `conferir_vazamento`, `e_alta_entropia`, `e_segredo`, `entropia`, `escapar_atributo`, `escapar_cabecalho`, `escapar_csv`, `escapar_html`, `escapar_js`, `escapar_log`, `escapar_regex`, `escapar_shell`, `escapar_sql_like`, `escapar_url`, `estado_de_oauth`, `exigir_politica`, `exigir_sem_segredo`, `forca_da_senha`, `host_privado`, `hotp`, `json_seguro`, `ler_assinado`, `limitador`, `limpar_html`, `mascarar`, `mascarar_pii`, `nome_de_arquivo_seguro`, `numero_seguro`, `padroes_de_segredo`, `pkce`, `politica`, `prefixo_vazamento`, `procurar_segredos`, `redigir`, `redirecionamento_seguro`, `regras_de_analise`, `segredo`, `sem_controle`, `tentativas`, `totp_agora`, `totp_conferir`, `totp_segredo`, `totp_uri`, `url_segura`, `vazada`

### `Arcane.Serialization`

JSON, CSV, INI, TOML, XML e conversões entre eles.

*Apelido: Serialization / Serde. 26 nome(s).*

`csv_to_records`, `deep_copy`, `flatten`, `formats`, `from_base64`, `from_bytes`, `from_csv`, `from_ini`, `from_json`, `from_json_lines`, `from_json_safe`, `from_toml`, `from_xml`, `is_valid_json`, `json_lines`, `json_path`, `json_pretty`, `records_to_csv`, `to_base64`, `to_bytes`, `to_csv`, `to_ini`, `to_json`, `to_toml`, `to_xml`, `unflatten`

### `Arcane.Stm`

Memoria transacional: escritas que acontecem JUNTAS ou nao acontecem. Variavel transacional, 'atomicamente' com validacao otimista e repeticao no conflito, 'retentar' que espera em vez de girar, 'ou_entao' para compor duas operacoes bloqueantes, e estatisticas de conflito.

*Apelido: Stm / Transacional. 13 nome(s).*

`Variavel`, `atomicamente`, `definir`, `em_transacao`, `escrever`, `estatisticas`, `ler`, `modificar`, `ou_entao`, `retentar`, `valor`, `variavel`, `zerar_estatisticas`

### `Arcane.Stream`

Streaming: tópicos, partições, offsets, grupos de consumo e janelas de tempo.

*Apelido: Stream / Corrente. 17 nome(s).*

`atraso`, `confirmar`, `confirmar_ate`, `consumir`, `corrente`, `grupos`, `informacao`, `janela`, `ler_de`, `offset`, `publicar`, `publicar_lote`, `remover_topico`, `reter`, `topico`, `topicos`, `voltar`

### `Arcane.Telegram`

Bots de Telegram, do primeiro '/start' ao webhook em producao: cliente da Bot API com o limite de taxa lido de onde ele chega, tratadores por comando, texto, botao, midia e consulta inline, conversa como maquina de estados por chat, teclados, o escape de MarkdownV2 que salva a mensagem inteira, e uma sonda que testa o bot sem token e sem rede.

*Apelido: Telegram. 37 nome(s).*

`Aplicacao`, `Bot`, `BotFalso`, `Contexto`, `ESPERA_LONGA`, `Limitador`, `RAIZ`, `Sonda`, `acoes`, `app`, `bloco`, `bot`, `botao`, `botoes`, `chamar`, `codigo`, `dividir`, `escapar`, `escapar_html`, `estado_em_arquivo`, `estado_em_memoria`, `forcar_resposta`, `italico`, `ler_pagina`, `limitar`, `link`, `mencao`, `modo_servidor`, `negrito`, `paginado`, `remover_teclado`, `riscado`, `segredo_do_ambiente`, `spoiler`, `sublinhado`, `teclado`, `testar`

### `Arcane.Test`

Asserções e organização de suítes de teste.

*Apelido: Test. 34 nome(s).*

`add_test`, `assert_all`, `assert_any`, `assert_between`, `assert_close`, `assert_contains`, `assert_deep_eq`, `assert_empty`, `assert_eq`, `assert_false`, `assert_greater`, `assert_instance`, `assert_keys`, `assert_length`, `assert_less`, `assert_match`, `assert_neq`, `assert_not_contains`, `assert_not_empty`, `assert_not_void`, `assert_sorted`, `assert_throws`, `assert_true`, `assert_type`, `assert_unique`, `assert_void`, `benchmark`, `describe`, `it`, `mock`, `run`, `run_suite`, `spy`, `suite`

### `Arcane.Text`

Manipulação de texto, formatação, tabelas e conversão de caixa.

*Apelido: Text. 62 nome(s).*

`align`, `box`, `camel_case`, `char_count`, `closest`, `constant_case`, `construtor`, `currency`, `dedent`, `diff`, `distance`, `dot_case`, `escape_html`, `escape_regex`, `extract_emails`, `extract_hashtags`, `extract_links`, `extract_mentions`, `extract_numbers`, `frequency`, `fuzzy_match`, `highlight`, `indent`, `kebab_case`, `line_count`, `lorem`, `moeda`, `ngrams`, `normalize_whitespace`, `number_format`, `numero`, `pad`, `paragraph_count`, `parse_csv`, `parse_ini`, `parse_query`, `pascal_case`, `path_case`, `percentual`, `random_string`, `reading_time`, `remove_accents`, `render`, `repeat_str`, `sentence_case`, `sentence_count`, `similarity`, `slug`, `snake_case`, `strip_ansi`, `strip_html`, `table`, `template`, `title_case`, `to_csv`, `to_query`, `transliterate`, `truncate`, `unescape_html`, `unified_diff`, `word_count`, `wrap`

### `Arcane.Time`

Datas, horas, durações e cronometragem.

*Apelido: Time. 54 nome(s).*

`add_days`, `add_hours`, `add_minutes`, `add_months`, `add_seconds`, `add_weeks`, `add_years`, `age`, `date`, `datetime`, `day`, `day_of_year`, `days_between`, `days_in_month`, `diff`, `duration`, `end_of_day`, `end_of_month`, `format`, `from_iso`, `from_timestamp`, `hour`, `humanize`, `is_after`, `is_before`, `is_leap_year`, `is_same_day`, `is_weekend`, `measure`, `minute`, `monotonic`, `month`, `month_name`, `now`, `parse`, `quarter`, `second`, `sleep`, `start_of_day`, `start_of_month`, `stopwatch`, `timestamp`, `timezone_offset`, `to_br`, `to_date_string`, `to_iso`, `to_time_string`, `to_utc`, `today`, `utcnow`, `week_of_year`, `weekday`, `weekday_name`, `year`

### `Arcane.Tipos`

Reflexao sobre tipos: os metadados de um 'type' declarado (especie, base, regra, opaco), 'satisfaz' para conferir sem levantar, a forma ESTRUTURAL de um valor ('Cluster<Integer>', 'Tuple<Integer, String>') e os campos de um record ou instancia com o tipo de cada um.

*Apelido: Tipos. 10 nome(s).*

`campos`, `conferir`, `de`, `declarados`, `e_colecao`, `e_imutavel`, `existe`, `forma`, `nome_de`, `satisfaz`

### `Arcane.Url`

Endereços: ler um URL em partes, montar a partir delas, resolver caminho relativo como um navegador, trocar parâmetros preservando os outros, query string em vault (ou em cluster, quando a chave repete) e escape para caminho e para valor.

*Apelido: Url. 14 nome(s).*

`campos`, `com_query`, `desescapar`, `e_absoluto`, `escapar`, `escapar_tudo`, `host_de`, `juntar`, `ler`, `montar`, `query`, `query_lista`, `query_texto`, `sem_query`

### `Arcane.Vitrine`

O framework de dashboards e aplicações de dados: você escreve um programa de cima para baixo e ele vira uma página web, com componentes, layout, gráficos em SVG, estado por sessão e cache — servido pelo Kiln.

*Apelido: Vitrine. 221 nome(s).*

`abas`, `agendar`, `ajuda`, `antes`, `app`, `area_de_texto`, `arquivo`, `arvore`, `atualizar_a_cada`, `audio`, `autenticacao`, `autenticado`, `autocompletar`, `avaliacao`, `aviso`, `baixar`, `barra_superior`, `botao`, `busca`, `cabecalho`, `cache`, `caixa`, `calendario`, `camera`, `caminho`, `campo_validado`, `carregando`, `cartao`, `chat`, `chat_entrada`, `chat_mensagem`, `citacao`, `codigo`, `coluna`, `colunas`, `comemorar`, `compacto`, `componente`, `componentes`, `conexao`, `conexao_de`, `conexoes`, `configurar`, `configurar_pagina`, `container`, `cor`, `data`, `data_br`, `depois`, `desenhar`, `deslizante`, `deslizante_opcoes`, `dialogo`, `diferenca`, `divisor`, `editor`, `email`, `encerrar_sessao`, `entrada`, `entrar`, `erro`, `escolha`, `escolhas`, `escrever`, `espacador`, `espaco`, `esqueleto`, `estado`, `estatisticas`, `excecao`, `exigir_login`, `exigir_permissao`, `expandir`, `exportar_csv`, `exportar_excel`, `exportar_json`, `exportar_svg`, `faixa`, `fechar_conexoes`, `filtros`, `fluxo`, `formatar`, `formula`, `formulario`, `fragmento`, `fragmentos`, `frame`, `galeria`, `geral`, `grade`, `grafico`, `grafico_area`, `grafico_area_empilhada`, `grafico_bala`, `grafico_barras`, `grafico_barras_100`, `grafico_barras_h`, `grafico_bolhas`, `grafico_caixa`, `grafico_calendario`, `grafico_cascata`, `grafico_combo`, `grafico_dispersao`, `grafico_dispersao_xy`, `grafico_funil`, `grafico_gantt`, `grafico_linha`, `grafico_mapa`, `grafico_pareto`, `grafico_pizza`, `grafico_radar`, `grafico_rede`, `grafico_rosca`, `grafico_sankey`, `grafico_treemap`, `grafico_velas`, `guardar_no_chat`, `histograma`, `historico_de_chat`, `hora`, `html`, `html_da_pagina`, `i18n`, `icone`, `icones`, `iframe`, `imagem`, `indicador`, `indicadores`, `informacao`, `interruptor`, `json`, `kanban`, `lateral`, `legenda`, `linha`, `linha_do_tempo`, `link`, `logo`, `logs`, `malha`, `mapa_de_calor`, `markdown`, `markdown_para_html`, `medidor`, `menu`, `metrica`, `metricas`, `mini_grafico`, `modo_servidor`, `moeda`, `montar`, `mudancas`, `mudou`, `navegar`, `numero`, `numero_br`, `opcao`, `pagina`, `paginas`, `painel`, `paleta`, `parametro`, `parametros`, `parar`, `parar_servidor`, `passos`, `pdf`, `pedir`, `percentual`, `perfil`, `periodo`, `pilulas`, `pivo`, `plugin`, `pode`, `popover`, `progresso`, `recarregar`, `recurso`, `registrar`, `regra`, `rodar`, `rolagem`, `sair`, `saude`, `segmentado`, `segredo`, `segredos`, `segredos_mascarados`, `seletor_de_tema`, `selo`, `selos`, `senha`, `separador`, `servir`, `sessoes`, `sessoes_em_arquivos`, `sessoes_em_banco`, `status`, `subir`, `subtitulo`, `sucesso`, `t`, `tabela`, `tags`, `tarefa`, `tema`, `temas`, `testar`, `texto`, `tipos_de_grafico`, `titulo`, `toast`, `traduzir`, `usar`, `usuario`, `validar`, `vault`, `vazio`, `video`

### `Arcane.Web`

Cliente HTTP, URL encoding e JSON.

*Apelido: Web / Network. 11 nome(s).*

`check`, `close`, `decode_url`, `encode_url`, `get`, `json_parse`, `json_stringify`, `post`, `request`, `serve`, `socket`

### `Kiln`

Framework web: rotas, middleware, templates, sessão e arquivos estáticos.

*Apelido: Kiln. 82 nome(s).*

`Sala`, `after`, `any`, `app`, `audit`, `auditoria`, `auth`, `body_limit`, `buscar`, `cabecalhos_seguros`, `cache`, `certificado_local`, `comprimir`, `conferir`, `config`, `cookie`, `cors`, `csrf`, `csrf_token`, `cursor`, `delete`, `escape`, `etiqueta`, `evento`, `file`, `forge`, `get`, `group`, `guard`, `head`, `header`, `html`, `https`, `idempotente`, `json`, `ler_cursor`, `limite_de_corpo`, `links`, `listen`, `logger`, `mount`, `negociar`, `on_error`, `options`, `ordenar`, `paginar`, `patch`, `post`, `precondicao`, `problema`, `put`, `rate_limit`, `redirect`, `render`, `render_string`, `request_id`, `resource`, `route`, `routes`, `sala`, `salvar_upload`, `secure_headers`, `serve`, `session_end`, `session_start`, `sign`, `sse`, `static`, `stats`, `status`, `stop`, `stream`, `templates`, `test`, `text`, `unsign`, `upload`, `uploads`, `use`, `validar`, `validate`, `ws`
