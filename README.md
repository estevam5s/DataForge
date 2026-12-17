<div align="center">

<img src="https://dataforge.estevamsouza.com.br/marca-256.png" alt="DataForge" width="112" />

# DataForge

**Uma linguagem de programação de propósito geral, com vocabulário próprio em português: do primeiro `out "olá"` a servidor web, painel de dados, app de celular e placa Arduino.**

Lexer, parser, árvore tipada, analisador estático e interpretador escritos do zero. Os trechos que só fazem conta
são compilados para **C** e passam do Python; o resto roda num interpretador que compila a árvore para o bytecode do
próprio CPython. Zero dependência externa no runtime, e um executável único para quem não quer instalar Python.

[Site](https://dataforge.estevamsouza.com.br) · [Documentação](https://dataforge.estevamsouza.com.br/docs) · [O livro](https://dataforge.estevamsouza.com.br/docs/livro) · [Downloads](https://dataforge.estevamsouza.com.br/download) · [Roadmap](https://dataforge.estevamsouza.com.br/roadmap) · [API pública](https://dataforge.estevamsouza.com.br/api) · [PyPI](https://pypi.org/project/dataforge-lang/) · [Guia para quem vai mexer no código](CLAUDE.md)

![Python](https://img.shields.io/badge/runtime-Python_3.10+-3776AB?style=flat-square&logo=python&logoColor=white)
![C](https://img.shields.io/badge/degrau_nativo-C-A8B9CC?style=flat-square&logo=c&logoColor=black)
![Sem dependências](https://img.shields.io/badge/depend%C3%AAncias_no_runtime-nenhuma-2EA043?style=flat-square)
![Next.js](https://img.shields.io/badge/site-Next.js_15-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![VS Code](https://img.shields.io/badge/editor-VS_Code-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![Arduino](https://img.shields.io/badge/IoT-Arduino_·_ESP32-00979D?style=flat-square&logo=arduino&logoColor=white)
![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-yellow?style=flat-square)

[![CI](https://github.com/estevam5s/DataForge/actions/workflows/ci.yml/badge.svg)](https://github.com/estevam5s/DataForge/actions/workflows/ci.yml)
[![Release](https://github.com/estevam5s/DataForge/actions/workflows/release.yml/badge.svg)](https://github.com/estevam5s/DataForge/actions/workflows/release.yml)

</div>

> **Vai continuar o projeto (pessoa ou agente de IA)?** Leia o [`CLAUDE.md`](CLAUDE.md) antes da primeira mudança.
> Ele tem o mapa do código, as armadilhas da linguagem, as decisões e o motivo de cada uma, e o que é gerado
> (e portanto não se edita à mão). O portão de entrega é `bash scripts/verificar_tudo.sh`.

---

## Sumário

1. [Em números](#em-números)
2. [Como funciona em 30 segundos](#como-funciona-em-30-segundos)
3. [Plataformas](#plataformas)
4. [A linguagem](#a-linguagem)
5. [Funcionalidades](#funcionalidades)
6. [Desempenho](#desempenho)
7. [Arquitetura](#arquitetura)
8. [Um programa de ponta a ponta](#um-programa-de-ponta-a-ponta)
9. [Stack](#stack)
10. [Estrutura do repositório](#estrutura-do-repositório)
11. [Biblioteca padrão](#biblioteca-padrão)
12. [Ferramentas de linha de comando](#ferramentas-de-linha-de-comando)
13. [Segurança](#segurança)
14. [Configuração](#configuração)
15. [Instalar](#instalar)
16. [Rodar a partir do código](#rodar-a-partir-do-código)
17. [Publicar](#publicar)
18. [Editor, Docker e API](#editor-docker-e-api)
19. [Aprender](#aprender)
20. [Versões e novidades](#versões-e-novidades)
21. [Testes e checklist de entrega](#testes-e-checklist-de-entrega)
22. [Problemas comuns](#problemas-comuns)
23. [Perguntas frequentes](#perguntas-frequentes)
24. [Apêndices técnicos](#apêndices-técnicos)
25. [Estado do projeto](#estado-do-projeto)
26. [Repositórios e CI/CD](#repositórios-e-cicd)
27. [Licença](#licença)

---

## Em números

Conferidos no código em 15/12/2026 (linguagem 1.0.0, pacote do PyPI 1.1.1).

| Item | Quantidade |
|---|---|
| Palavras reservadas | 81, mais 32 contextuais (as do Kiln, os verbos de quadro, as de OOP), que continuam livres como nome |
| Funções embutidas | 231, sem `adopt` |
| Biblioteca padrão | 92 módulos e 2401 símbolos, todos em Python puro |
| Comandos da CLI | 71, em 7 grupos |
| Códigos de erro | 219, cada um com explicação em `dataforge explain` |
| Funções de teste (pytest) | mais de 4.200, em 7 ambientes da CI (Linux, macOS e Windows; Python 3.10 a 3.13) |
| Exercícios | 461, em 64 pastas por assunto, todos com `assert` e rodando a cada CI |
| Programas completos, projetos e pacotes | 50 programas, 5 projetos com `forge.toml` e testes, 20 pacotes no registro |
| Páginas da documentação | 928, com 3.393 trechos de código que compilam e 3.048 que **rodam** e mostram a saída verificada |
| O livro | 56 capítulos e apêndices, cada bloco executado na construção do PDF |
| Snippets do VS Code | 144, mais servidor de linguagem, depurador (DAP) e Big-O acima de cada ação |
| Linhas de Python do núcleo e da biblioteca | ~156 mil |
| Mais rápida que o Python | 6× num laço numérico de 10 milhões, 4,8× contando primos, 1,2× em `fib(30)` |

---

## Como funciona em 30 segundos

1. Você escreve um arquivo `.df` com o vocabulário da linguagem: `given` para decidir, `cycle` para repetir, `action` para função, `blueprint` para classe.
2. `dataforge check` lê o arquivo **e os que ele adota**, e acusa antes de rodar: nome que não existe, aridade errada, tipo errado, campo inexistente num objeto, chave ausente num vault literal, ciclo de import.
3. `dataforge run` executa. O interpretador compila cada corpo para fechamentos; as ações puras e os laços quentes viram texto Python que o CPython compila; o que só faz conta vira **C**, compilado pelo `cc` da máquina e guardado no cache.
4. Se um degrau rápido não souber tratar algo, ele devolve o trabalho ao interpretador: o resultado, a mensagem de erro, a linha e a pilha são sempre os mesmos.

```dataforge
action fib(n):
    given n smaller 2:
        yield n
    yield fib(n - 1) + fib(n - 2)

out fib(30)        // 832040, em C, depois da primeira execução
```

---

## Plataformas

| Onde | Como | Observações |
|---|---|---|
| macOS (Intel e Apple Silicon) | instalador `curl`, `pip`, executável único | o degrau nativo usa o `clang` das ferramentas de linha de comando do Xcode |
| Linux (x86-64 e ARM64, glibc e musl) | instalador `curl`, `pip`, `.deb`, PKGBUILD, executável único | testado no Debian slim e no Alpine **sem Python instalado**: o instalador traz um portátil |
| Windows 10 e 11 | instalador PowerShell, `pip`, Inno Setup, winget, Scoop, Chocolatey, executável único | o degrau nativo entra quando há `gcc`/`clang` no `PATH` |
| Docker | imagem multi-estágio, usuário sem privilégio | `docker run --rm -v "$PWD":/app dataforge run app.df` |
| Navegador | o interpretador inteiro no Pyodide | é o botão **Executar** de cada exemplo do site |
| Arduino UNO, UNO R4, Mega, ESP32 | `Arcane.IoT` pela serial (Firmata próprio) | a linguagem **controla** a placa; ela não roda dentro dela |
| Android | `dataforge mobile apk` | um APK assinado com WebView, montado sem Gradle |

---

## A linguagem

```dataforge
// variáveis, constantes, tipos opcionais, interpolação
x := 10
steady PI := 3.14159
idade: Integer := 30
out $"x vale {x}, o dobro é {x * 2}"

// decisão e repetição
given x bigger 5:
    out "grande"
orif x is 5:
    out "cinco"
otherwise:
    out "pequeno"

cycle i from 1 to 5 step 2:
    out i

// coleções, compreensões, fatias, espalhamento
nums := [1, 2, 3, 4, 5]
out [n * n cycle n in nums given n % 2 is 0]
out nums[1:3], [...nums, 6]

// ações com tipo, records imutáveis, enums
action somar(a: Integer, b: Integer) -> Integer:
    yield a + b

record Ponto:
    x: Integer
    y: Integer

enum Status:
    Ativo
    Inativo := "off"

// pattern matching estrutural
match Ponto(3, 4):
    point Ponto(x, y) when x bigger 2:
        out "à direita"
    default:
        out "outro"

// erros
monitor:
    trigger "falhou"
handle Error as e:
    out e.message

// pipeline
out nums >> sift n: n % 2 is 0 >> morph n: n * 10 >> distill a, v: a + v 0
```

### Tabela de tradução

| Conceito | DataForge |
|---|---|
| `=` / `const` / `print` | `:=` / `steady` / `out` |
| `if`/`elif`/`else`, ternário | `given`/`orif`/`otherwise`, `a given c otherwise b` |
| `for`, `while`, `do..while` | `cycle … from … to` / `cycle … in`, `persist`, `perform … persist` |
| `break`/`continue` | `halt`/`skip` (com rótulo: `halt fora`) |
| `def`/`return`, gerador | `action`/`yield`, `stream action` + `emit` |
| `class`/`new`, `@dataclass(frozen)`, `interface` | `blueprint`/`spawn`, `record`, `trait` |
| `self`/`super` | `self`/`root` |
| `import`/`export` | `adopt`/`relay` (`adopt Python.numpy as np` traz qualquer biblioteca do Python) |
| `try/catch/finally`, `throw` | `monitor/handle/ensure`, `trigger` |
| `true/false/null` | `yes/no/void` |
| `//` (divisão inteira) | `~/` (`//` é comentário) |
| `Decimal("19.99")` | `19.99d` |

As armadilhas que mais custam tempo (o `//`, o `yield` que encerra, o escopo do `cycle`) estão na
[referência](doc/REFERENCIA.md) e no [`CLAUDE.md`](CLAUDE.md#armadilhas--leia-antes-de-escrever-df).

---

## Funcionalidades

### Linguagem e tipos

- Tipos verificados com genéricos limitados (`<T extends Number>`), `type` com alias, união, interseção, refinamento (`where`) e tipo opaco; tipos literais (`"ativo" | "inativo"`); tuplas; conjuntos; o decimal exato `19.99d`.
- Pattern matching estrutural com guarda, padrão aninhado, `or` e captura, e aviso de exaustividade sobre enums.
- OOP completa: herança com MRO, traits, propriedades, contratos (`expects`/`promises`/`invariant`), sobrecarga, métodos mágicos, metaclasses, `readonly`, `exclusive`, `lazy`, `slots`.
- Concorrência: `thread`, `parallel` (que espera e propaga o erro), `parallel processos` (um núcleo por chamada), `async`/`await`, canais, STM, laço de eventos com fibras.
- Recursão de cauda sem teto (`yield f(…)` vira salto), `defer` que roda na saída da ação, laços com rótulo.

### Ferramentas

- `check` (tipos e nomes atravessando arquivos), `lint`, `fmt` idempotente, `test` com cobertura de linha, `debug` no terminal e `dap` no editor (com vigia de escrita e de leitura), `profile`, `big-o`, `oop` (métricas CK e cheiros de SOLID), `doc`, `ir` (as seis representações intermediárias).
- Gerenciador de pacotes com semver, lockfile que trava de verdade, sha256 conferido e registro estático.
- `devops`: Dockerfile, compose, CI do GitHub e do GitLab, Kubernetes, Helm, Terraform, nginx, SBOM.
- `empacotar` (um `.pyz` que roda em qualquer Python) e `mobile apk`.

### Frameworks

| Framework | Para | Em uma linha |
|---|---|---|
| **Kiln** | web | rotas, templates, middleware, HTTPS, HTTP/2, HTTP/3 (QUIC), upload, SSE e WebSocket, com `Kiln.test` sem socket |
| **Vitrine** | painéis e apps de dados | 213 componentes e 27 tipos de gráfico em SVG, zero JavaScript de terceiros |
| **Bigorna** | aplicações de mesa | telas, menus, atalhos e diálogos sobre Tk |
| **Brasa** | celular | PWA instalável com abas, lista tocável e os recursos do aparelho |
| **Crucible** | testes | `crucible`/`trial`, instantâneo, banco isolado por teste, cenário dado/quando/então |
| **Lavra** | consulta tipada | sobre SQLite, Postgres e MySQL |

### Dados, ciência e integrações

- Banco (SQLite com transação, savepoint, upsert, FTS5, migração com volta), `Arcane.Quadro` (a tabela de dados com seis verbos de pipeline), Parquet, Excel `.xlsx`, ETL com qualidade de dados, estatística, álgebra linear, aprendizado de máquina.
- IoT: serial escrita do zero (termios/ctypes), Firmata próprio que pergunta o mapa de pinos à placa, MQTT 3.1.1, simulador que fala os mesmos bytes.
- Telegram, GitHub (Actions e webhook conferido), e-mail, HTTP com disjuntor e saga (`Arcane.Malha`), pontes para C, C++, Rust, Go, Java, JavaScript e Python.

---

## Desempenho

O programa sobe de degrau sozinho, conforme o que cada trecho faz. Nenhum degrau muda o resultado: o que um não
sabe tratar, ele devolve ao de baixo.

| Degrau | Arquivo | O que faz | Quem sobe |
|---|---|---|---|
| fechamentos | `compilador.py` | a árvore vira funções Python, uma vez | todo corpo |
| texto Python, puro | `acelerador.py` | ação pura e laço quente viram texto Python, compilado pelo CPython; desiste e refaz quando não sabe | ação pura chamada 8 vezes, laço depois de 48 voltas |
| texto Python, exato | `exato.py` | o mesmo para código **com** efeito colateral (métodos, `out`, escrita em campo), sem desistir nunca: cada operação que não cabe no caminho rápido chama ali o auxiliar do interpretador | todo corpo de ação e todo laço que não é puro |
| C | `nativo.py` | o que só faz conta vira C, compilado pelo `cc` da máquina num processo à parte e guardado assinado | ação ou laço numérico |

Medido contra o Python 3.13 na mesma máquina, contando a partida do processo, melhor de três com o cache aquecido:

| Carga | DataForge | Python | |
|---|---|---|---|
| laço de 10 milhões com resto e soma | 0,06 s | 0,36 s | **6× mais rápido** |
| primos até 200 mil (laços aninhados) | 0,06 s | 0,29 s | **4,8× mais rápido** |
| `fib(30)` recursivo | 0,05 s | 0,06 s | **1,2× mais rápido** |
| 200 mil chamadas de método num `blueprint` | 0,25 s | 0,02 s | 12× mais lento |
| vault com 1 milhão de escritas | 0,17 s | 0,08 s | 2× mais lento |
| pipeline de 1 milhão | 0,13 s | 0,06 s | 2× mais lento |
| 300 mil textos interpolados | 0,09 s | 0,03 s | 3× mais lento |
| partida (`out 1`) | 0,04 s | 0,01 s | 4× mais lento |

O que é conta passa do Python porque sai dele. Texto, vault e objeto usam as estruturas do próprio CPython, e ali o
limite é chegar perto. A chamada nativa solta o GIL: numa ação só de números, threads comuns rodam em paralelo
(3,6× com quatro blocos). `DF_ACELERAR=0` desliga os degraus de texto Python e C; `DF_NATIVO=0`, só o C.
Detalhes em [/docs/compilador/backend](https://dataforge.estevamsouza.com.br/docs/compilador/backend).

---

## Arquitetura

```
 arquivo.df
     │
     ▼
 lexer.py ──► parser.py ──► árvore (ast_nodes.py) ──► typechecker.py      (dataforge check)
                                   │                   superficie.py: o que os outros .df oferecem
                                   ▼
 ┌─────────────────────────────────────────────────────────────────────────────────────┐
 │ interpreter.py — a semântica de referência                                            │
 │                                                                                       │
 │   compilador.py   a árvore vira fechamentos, uma vez                                  │
 │        │                                                                              │
 │        ├── acelerador.py   ação PURA, laço quente, pipeline ──► texto Python ──► CPython │
 │        │        │                                    (desiste e refaz quando não sabe) │
 │        │        └── nativo.py   o que só faz conta ──► C ──► cc ──► ~/.dataforge/cache │
 │        │                                                                              │
 │        └── exato.py     corpo e laço COM efeito ──► texto Python, sem desistir         │
 └─────────────────────────────────────────────────────────────────────────────────────┘
     │ adopt Arcane.X              │ adopt Python.x / ./lib.rs / ./x.java
     ▼                             ▼
 stdlib/ (92 módulos,          pontes: Python, C, C++, Rust, Go, Java, JavaScript
 importados sob demanda)
```

**Princípios**

- **Zero dependência no runtime.** `dataforge/` usa só a biblioteca padrão do Python. O compilador C é opcional: sem ele, o degrau nativo não entra e nada quebra.
- **O resultado nunca depende do degrau.** Há teste rodando cada caso com o acelerador ligado e desligado, e os 482 programas do repositório são comparados assim.
- **O analisador é otimista de propósito.** Ele só acusa o que consegue provar; um falso alarme ensina a ignorar o resto. Calibragem: zero erros em 550 arquivos conhecidamente bons.
- **Uma cópia de cada regra.** A resolução de módulo mora em `resolucao.py`, a superfície em `superficie.py`, a lista do sitemap em `nav.ts`; duas cópias divergem, e já divergiram.
- **Nenhuma mensagem fala de tipo do Python.** O usuário vê `Cluster`, não `list`; e as mensagens saem em português (`DF_IDIOMA=en` ou `es` troca).

---

## Um programa de ponta a ponta

| Etapa | Onde | Erro típico e o que significa |
|---|---|---|
| 1. Texto → tokens | `lexer.py` | `Tab` na indentação (`SyncError`); `//` lido como comentário quando era divisão (use `~/`) |
| 2. Tokens → árvore | `parser.py` | palavra reservada usada como nome (`no`, `in`, `point`…); instrução sobrando na mesma linha |
| 3. Análise | `typechecker.py` | `Undefined name`, aridade, `generic-bound`, `chave-ausente`, ciclo de import entre arquivos |
| 4. Execução | `interpreter.py` e os degraus | o erro sai com código `DFxxxx`, linha, coluna, o trecho desenhado, nota, dica e o link da doc |
| 5. Pilha | `errors.py` | cada quadro com o arquivo onde a ação nasceu, e recursão infinita resumida em uma linha |

`dataforge run arquivo.df --debug` mostra tokens, árvore e o traceback interno; `dataforge ir arquivo.df` mostra as seis
representações; `dataforge explain DF0602` explica um código.

---

## Stack

| Camada | Tecnologia |
|---|---|
| Núcleo | Python 3.10+ sem dependências (lexer, parser, analisador, interpretador, compiladores) |
| Degrau nativo | C99 compilado pelo `cc`/`clang`/`gcc` do sistema, carregado por `ctypes`, cache assinado com HMAC-SHA256 |
| Biblioteca | 92 módulos em Python puro (criptografia ChaCha20-Poly1305, HTTP/2 e HPACK, QUIC e HTTP/3, MQTT, Firmata, Parquet, XLSX escritos aqui) |
| Site e documentação | Next.js 15 (export estático), React 19, TypeScript, Tailwind CSS, Three.js no roadmap, Pyodide para o botão Executar |
| Hospedagem | VPS própria com nginx (`deploy/publicar_site.sh`), TLS no Traefik |
| Editor | extensão do VS Code em TypeScript: gramática gerada de `tokens.py`, LSP, DAP |
| Distribuição | PyPI (`dataforge-lang`), executável PyInstaller por sistema, `.deb`, PKGBUILD, Inno Setup, winget, Scoop, Chocolatey, Docker |
| CI | GitHub Actions: 7 ambientes de teste, instaladores em 3 sistemas e 2 imagens sem Python, release por tag |

---

## Estrutura do repositório

```
DataForge/
├── CLAUDE.md            guia completo para quem vai mexer (mapa, armadilhas, decisões)
├── dataforge/           a linguagem
│   ├── lexer.py · parser.py · ast_nodes.py · tokens.py
│   ├── typechecker.py · superficie.py · resolucao.py
│   ├── interpreter.py   a semântica de referência
│   ├── compilador.py    fechamentos
│   ├── acelerador.py    texto Python para o que é puro
│   ├── exato.py         texto Python para o que tem efeito colateral
│   ├── nativo.py        C para o que só faz conta
│   ├── cli.py · lsp.py · dap.py · depurador.py · formatter.py · linter.py · testrunner.py
│   ├── packages.py · project.py · versoes.py · atualizar.py
│   ├── idiomas/         catálogos de mensagens (pt, es; o inglês é o texto original)
│   └── stdlib/          92 módulos: Kiln, Vitrine, Bigorna, Brasa, Crucible, IoT, Quadro…
├── doc/                 referência, tutorial, biblioteca padrão, Kiln, Vitrine, OOP (pt-BR)
├── exercicios/          461 exercícios em 64 pastas + run_all.py
├── trilha/              18 capítulos com assert
├── projetos/            5 projetos completos com forge.toml e testes
├── packages/            20 pacotes escritos em DataForge, publicados no registro
├── livro/               o livro em PDF, construído executando cada bloco
├── editor/vscode/       a extensão
├── site/                o site e a documentação (Next.js); conteúdo em site/scripts/conteudo/
├── deploy/              nginx gerado e o script de publicação na VPS
├── packaging/           .deb, PKGBUILD, Windows (Inno, winget, Scoop, Chocolatey)
├── scripts/ · tools/    instaladores, geradores e o portão verificar_tudo.sh
└── tests/               a suíte (pytest)
```

---

## Biblioteca padrão

Gerada de `dataforge/stdlib/catalogo.py` por `tools/gerar_doc_stdlib.py`; não edite à mão.

<!-- stdlib:inicio -->
92 módulos, 2401 símbolos, mais 231 funções globais sem import.

| Módulo | Símbolos | Para quê |
|--------|----------|----------|
| `Arcane.Vitrine` | 221 | O framework de dashboards e aplicações de dados: você escreve um programa de cima para baixo e ele vira uma página web, com componentes, layout, gráficos em SVG, estado por sessão e cache — servido pelo Kiln. |
| `Kiln` | 83 | Framework web: rotas, middleware, templates, sessão e arquivos estáticos. |
| `Arcane.Math` | 72 | Matemática, álgebra linear e estatística básica. |
| `Arcane.Color` | 66 | Cor de 24 bits no terminal, tabela, moldura, barra de progresso e árvore. |
| `Arcane.Analytics` | 65 | Análise de dados: estatística, regressão, clustering e gráficos ASCII. |
| `Arcane.Database` | 64 | Banco de dados SQLite: tabelas, consultas, migrações e importação. |
| `Arcane.Collections` | 63 | Estruturas de dados e algoritmos: pilha, fila, grafo, união-busca. |
| `Arcane.Text` | 62 | Manipulação de texto, formatação, tabelas e conversão de caixa. |
| `Arcane.Crucible` | 61 | Framework de testes: suítes, matchers, fixtures, dublês e benchmark. |
| `Arcane.Functional` | 56 | Utilitários funcionais: composição, lentes, Maybe/Either, transdutores. |
| `Arcane.Seguranca` | 54 | Escape por destino (HTML, atributo, JS, URL, shell, SQL LIKE, CSV, cabeçalho, log), sanitização de HTML por lista de permitidos, política e força de senha com vazamento por k-anonimato, TOTP/HOTP e códigos de recuperação, token e URL assinados com prazo e propósito, varredura de segredos por formato, redação de PII, defesa de SSRF e de travessia de caminho, limitador de taxa, bloqueio progressivo, trilha de auditoria encadeada e dez regras de análise estática. |
| `Arcane.Time` | 54 | Datas, horas, durações e cronometragem. |
| `Arcane.Crypto` | 53 | Hashes, HMAC, senhas, codificações, aleatoriedade segura e cifragem de arquivo (ChaCha20-Poly1305). Assina e verifica JWT (HS256/384/512), com o algoritmo decidido por quem verifica e não pelo token. |
| `Arcane.Async` | 52 | Promessas, filas, agendamento e execução concorrente. |
| `Arcane.Regex` | 46 | Expressões regulares e validadores brasileiros (CPF, CNPJ, telefone). |
| `Arcane.Iter` | 44 | Iteradores preguiçosos e composição de ações: janelas, combinatória, memoize. |
| `Arcane.OS` | 43 | Sistema operacional, ambiente, disco e processo atual. |
| `Arcane.Lavra` | 42 | A consulta tipada: o cliente diz exatamente quais campos quer, numa consulta indentada, e recebe exatamente aqueles. O esquema nasce dos 'record' que já existem; traz resolvedores, contexto, trechos, variáveis, diretivas, contratos, uniões, introspecção, validação antes de executar, lote contra o N+1, paginação por cursor, limites de profundidade e custo, assinaturas por WebSocket e federação de vários serviços. |
| `Arcane.Reflexo` | 38 | Reflexão sobre blueprints, contratos e objetos: campos, métodos, modificadores, MRO, herdeiros, anotações, invocação por nome respeitando a visibilidade, criação de tipos em execução e diagrama de classes em Mermaid. |
| `Arcane.Telegram` | 37 | Bots de Telegram, do primeiro '/start' ao webhook em producao: cliente da Bot API com o limite de taxa lido de onde ele chega, tratadores por comando, texto, botao, midia e consulta inline, conversa como maquina de estados por chat, teclados, o escape de MarkdownV2 que salva a mensagem inteira, e uma sonda que testa o bot sem token e sem rede. |
| `Arcane.Concurrent` | 35 | Threads, processos, canal bloqueante, grupo de tarefas e prazo. |
| `Arcane.IO` | 35 | Arquivos, diretórios, JSON, CSV e shell. |
| `Arcane.Test` | 34 | Asserções e organização de suítes de teste. |
| `Arcane.Estrutura` | 33 | Layout binario com NOME, e o ponteiro que o percorre: uma estrutura de campos nomeados com a ordem dos bytes cobrada e o alinhamento declarado (e conferido), uma janela que le e escreve no bloco original sem copiar, um bloco que sabe dizer quando foi liberado, e um ponteiro com aritmetica por ELEMENTO, cast, distancia e dono fraco. Fica entre o Arcane.Bytes, que empacota por formato posicional, e o Arcane.C, que exige FFI. |
| `Arcane.Forge` | 31 | Banco de dados: SQLite, Postgres, MySQL, Redis e MongoDB pela mesma interface. |
| `Arcane.Excel` | 29 | Planilhas .xlsx: ler, gravar, fórmulas e conversão para CSV e frame. |
| `Arcane.Laco` | 29 | O laco de eventos, o escalonador e as fibras: UMA thread dormindo no seletor do sistema (epoll, kqueue ou select) em vez de uma thread por conexao. Fila de prazos com 'apos' e 'a_cada', fila de prontas com teto opcional (contrapressao), executor para o trabalho que bloqueia, cancelamento, e fibras de verdade — um 'stream action' suspenso em cada 'emit'. |
| `Arcane.IoT` | 28 | Arduino e ESP32: Firmata pelo cabo, sketch gerado e gravado, sensores, MQTT — e um simulador de placa para testar sem hardware. |
| `Arcane.Compilador` | 26 | O caminho de compilacao como dado: os tokens, a arvore, o HIR (a arvore depois do acucar, com a lista do que e acucar e do que so parece), o MIR (bloco basico, aresta, laco e tratador) e as analises que so o grafo responde — alcance, vivacidade, constante em todo caminho, escapatoria e o nome que so um ramo define. O LIR diz o que o compilador de fechamentos compilou e o que recuou para a arvore. |
| `Arcane.Serialization` | 26 | JSON, CSV, INI, TOML, XML e conversões entre eles. |
| `Arcane.Bytes` | 25 | Dados binários: empacotar e desempacotar campos com a ordem dos bytes declarada, um cursor que anda pelo bloco sem acertar índice à mão, janela que olha sem copiar, hexadecimal, base64, bits, despejo estilo hexdump e comparação em tempo fixo. |
| `Arcane.C` | 25 | Falar com biblioteca nativa: abrir .so/.dylib/.dll, chamar funcao com assinatura declarada, struct e uniao com o layout de verdade (tamanho, alinhamento e deslocamento), ponteiro cru com aritmetica, memoria alocada a mao e callback — uma acao da linguagem chamada de dentro do C. Sobre ctypes, da biblioteca padrao: zero dependencia. |
| `Arcane.Cortex` | 25 | Aprendizado de máquina: regressão, árvore, floresta, k-NN, Naive Bayes, k-médias e PCA. |
| `Arcane.Memoria` | 24 | O ciclo de vida visto de dentro: referência fraca, mapa fraco, ação ao descartar, instâncias vivas por blueprint, tamanho e layout. E o COLETOR sob controle: ligar, desligar, 'sem_gc' num trecho sensível a latência (que religa mesmo se o corpo falhar), limiares por geração, 'congelar' o que já vive para tirá-lo das varreduras, e a conta por geração. Mais a arena: um lote preparado de uma vez e reaproveitado, com 'limpar' soltando tudo numa chamada. |
| `Arcane.Dominio` | 23 | As pecas de um modelo de dominio que se sustenta (DDD): valor (igualdade por conteudo, imutavel, com regra cobrada na criacao), entidade (igualdade por identidade), agregado (a unica porta de escrita, com invariantes conferidas na SAIDA de cada comando e desfazer quando o comando falha no meio), evento (um fato no passado, imutavel), regra (condicao de negocio que se combina com e/ou/nao e explica o "nao"), repositorio (guarda agregados INTEIROS), unidade de trabalho (confirma tudo ou nada, e so entao publica) e contexto delimitado (com a traducao que atravessa a fronteira). |
| `Arcane.Malha` | 23 | Chamada entre serviços que não mente: cliente HTTP com prazo, retry com recuo e tremor, disjuntor de três estados, descoberta por nome e propagação automática do rastro do pedido. |
| `Arcane.Zynio` | 23 | A API do Zynio (Clima Escritório): ares, salas, transmissores, temporizador, agenda, luzes, persianas, relatórios, cenas, zonas e fluxos com a chave zyn_ do ambiente, uma coleção de requisições igual ao Cliente de API do painel, cada status com a dica certa (409 é a trava do compressor, 424 é o escritório sem agente), webhooks de saída conferidos sobre os bytes originais e com prazo, ganchos assinados, o servidor MCP, e um simulador que responde como a API sem chave e sem rede. |
| `Arcane.Observar` | 22 | Observabilidade: métricas com percentil, tracing aninhado e linhagem de dados. |
| `Arcane.Padroes` | 20 | Os padrões de projeto que pedem mecanismo: único, pool, construtor, protótipo, flyweight, proxy, adaptador, composto, comandos com desfazer, cadeia, especificação, máquina de estados, memento, visitante, observável, mediador, repositório e barramento. |
| `Arcane.Brasa` | 19 | O framework de aplicativos para o celular: o programa vira um PWA que o Android e o iPhone instalam na tela inicial — barra de abas, topo com voltar, lista tocável, botão flutuante, compartilhar, ligar, mapa e localização, com manifesto, service worker e ícones gerados. Sobre a Vitrine, e testável sem navegador. Não gera APK. |
| `Arcane.GitHub` | 19 | O que um programa precisa para viver no GitHub: no Actions, saídas, variáveis e resumo com delimitador seguro, anotações escapadas que aparecem na linha do PR, máscara linha a linha e grupos; webhooks com assinatura HMAC conferida em tempo constante sobre os bytes originais; e a API REST com paginação por Link e o limite de taxa que sobrou. |
| `Arcane.Dsl` | 18 | Combinadores para escrever uma linguagem pequena, propria: texto, numero, nome, aspas, espaco, sequencia, alternativa, repeticao, opcional e separado_por, com 'analisar' devolvendo Resultado e a falha dizendo a posicao e o que era esperado. |
| `Arcane.Lago` | 18 | Data Lake: Parquet nativo, partições Hive, camadas bronze/prata/ouro e compactação. |
| `Arcane.Reativo` | 18 | Valores que avisam quando mudam: sinal (um valor com estado), derivado (calculado de outros, preguicoso e memorizado, com as dependencias DESCOBERTAS na execucao), efeito (o que acontece quando muda, com limpeza entre ciclos) e observavel (um fluxo no tempo, com morph, sift, distill, distintos, esperar, limitar, combinar e juntar). A diferenca entre valor e fluxo e mantida de proposito: um clique e fluxo, um saldo e valor. |
| `Arcane.Http` | 17 | Servidor HTTP: rotas, middleware, JSON, arquivos estáticos. |
| `Arcane.Stream` | 17 | Streaming: tópicos, partições, offsets, grupos de consumo e janelas de tempo. |
| `Arcane.Algoritmos` | 16 | Os algoritmos clássicos com a complexidade como dado: busca binária, merge sort estável, counting sort, BFS, DFS, ordem topológica que mostra o ciclo, Dijkstra que recusa peso negativo, LCS, Levenshtein, mochila 0/1, KMP e o crivo — cada um conferido contra uma implementação ingênua. |
| `Arcane.Decimal` | 16 | Número decimal exato, para quando 0,1 + 0,2 precisa dar 0,3 — dinheiro, imposto, e todo número que alguém confere na mão. |
| `Arcane.Perfil` | 16 | Medir com rigor, onde o 'Bench' da a media: percentis (p50, p95, p99, p999) com aquecimento separado, comparacao com SIGNIFICANCIA estatistica (Mann-Whitney, que nao supoe normalidade — tempo de execucao nao e normal), linha de base guardada para acusar regressao no CI, flame graph das ACOES da linguagem em SVG sem nada de fora, pausas do coletor medidas na fonte e contencao de trava. |
| `Arcane.Posse` | 16 | Quem e o dono, quem tomou emprestado, e quando solta: posse exclusiva com liberacao deterministica ('dono' e 'com', o RAII), emprestimo com escopo (muitos leem OU um escreve, cobrado quando roda), contagem de referencia deterministica ('compartilhado' e 'atomico') e referencia fraca que quebra o ciclo. |
| `Arcane.Qualidade` | 16 | Qualidade de dados: as seis dimensões, perfil, validação e limpeza. |
| `Arcane.Rede` | 16 | TCP, UDP, DNS e TLS: conexão com prazo, leitura que insiste até completar, servidor de uma thread por conexão, datagrama, resolução de nome, porta livre, espera de porta abrir e a validade do certificado de um host. |
| `Arcane.Inicio` | 15 | O que roda ANTES da primeira linha: as fases da partida nomeadas e em ordem, e quanto cada 'adopt' custou — que e a unica forma de responder 'por que o programa demora a comecar?' sem cronometrar a mao. Mais armazenamento por THREAD com inicializacao e finalizador (o 'threading.local' da o armazem e nao da o resto), e a pilha que se pergunta: profundidade, teto, quanto falta e os quadros abertos. |
| `Arcane.Process` | 15 | Execução de processos externos, com stdout, stderr e código de saída. |
| `Arcane.Logging` | 14 | Registro estruturado de eventos, com níveis e destinos. |
| `Arcane.Url` | 14 | Endereços: ler um URL em partes, montar a partir delas, resolver caminho relativo como um navegador, trocar parâmetros preservando os outros, query string em vault (ou em cluster, quando a chave repete) e escape para caminho e para valor. |
| `Arcane.Archive` | 13 | Zip e tar: compactar, listar, conferir e extrair recusando Zip Slip e zip bomb. Comprime e descomprime VALORES em memória, em deflate cru ou em gzip, com a taxa medida. |
| `Arcane.Data` | 13 | DataFrames, séries e transformações tabulares. |
| `Arcane.Macro` | 13 | A arvore como dado: ler o corpo de uma acao, percorrer, transformar e gerar codigo. 'citar' transforma texto em arvore, 'reescrever' devolve uma acao com o corpo trocado, 'nome_fresco' e 'renomear' dao higiene, e 'derivar' e a macro de atributo que gera __str__, __eq__, __lt__ e para_vault a partir dos campos. |
| `Arcane.Objetos` | 13 | Cópia rasa e funda, congelamento, igualdade estrutural, hash coerente, ordenação por campos e serialização polimórfica que só reconstrói os tipos autorizados e resolve ciclos. |
| `Arcane.Resultado` | 13 | A falha como VALOR, e a ausencia com nome: 'ok'/'falha' para quem devolve o erro em vez de levanta-lo, com 'mapear', 'entao', 'recuperar', 'ou' e 'todos' (a primeira falha vence); e 'Talvez' ('algo'/'nada') para onde 'void' e ambiguo — distinguir 'a chave nao esta la' de 'a chave vale void'. |
| `Arcane.Stm` | 13 | Memoria transacional: escritas que acontecem JUNTAS ou nao acontecem. Variavel transacional, 'atomicamente' com validacao otimista e repeticao no conflito, 'retentar' que espera em vez de girar, 'ou_entao' para compor duas operacoes bloqueantes, e estatisticas de conflito. |
| `Arcane.Cli` | 12 | A linha de comando de um programa escrito em DataForge: opções tipadas com valor padrão e escolhas, argumentos posicionais, subcomandos, ajuda gerada da declaração, perguntas no terminal e console interativo. |
| `Arcane.Meta` | 12 | Metadados de decorador: ler @Nome em tempo de execução. |
| `Arcane.Ponte` | 12 | A ponte para o Python: perguntar se um pacote existe, explorar o que ele oferece e converter o que ele devolve. |
| `Arcane.Bigorna` | 11 | O framework de aplicações de mesa: várias telas com navegação, barra de menus com atalhos (Ctrl vira Cmd no macOS), diálogos nativos, barra de status, notificação, tabela com seleção, preferências na pasta certa de cada sistema e tema claro/escuro — sobre o Tk, sem dependência, e testável sem display. |
| `Arcane.Ecossistema` | 11 | O inventario da implementacao, CONFERIDO contra ela. Cada componente do desenho do ecossistema aponta arquivos de verdade e carrega um de tres estados: 'existe', 'equivale' (ha outra peca que responde a mesma pergunta, nomeada) ou 'nao-existe' (com o porque escrito). 'conferir()' cobra as duas direcoes — todo caminho citado existe no disco, e todo modulo do nucleo aparece em algum componente —, e e isso que impede o mapa de mentir quando uma peca muda de nome. 'o_que_nao_existe()' e a resposta honesta a 'o DataForge tem backend LLVM?'. |
| `Arcane.Html` | 11 | Ler HTML de verdade: seletor CSS, texto que junta com espaço, links absolutos, tabela como dado, escapar contra XSS, limpar toda a marcação e podar deixando só as tags permitidas. |
| `Arcane.Pipeline` | 11 | Orquestração de ETL/ELT: DAG, dependências, retry, incremental e relatório. |
| `Arcane.Web` | 11 | Cliente HTTP, URL encoding e JSON. |
| `Arcane.Abi` | 10 | A superficie de um modulo e o CONTRATO dele, e quebra-la e o mesmo problema que quebrar uma ABI — com outro nome e o mesmo sintoma: nao e erro de quem publicou, e erro de quem consome, depois. Compara duas versoes e diz o que quebrou (simbolo removido, aridade incompativel, parametro renomeado, tipo trocado, campo novo obrigatorio) e qual bump de semver a mudanca EXIGE. Mais o mapa de simbolos: de onde vem cada nome, o analogo do mapa que um ligador escreve. |
| `Arcane.Eventos` | 10 | Publicar e assinar sem as duas partes se conhecerem: emissor com curinga, ouvinte de uma vez só, contexto por thread que atravessa as camadas, fila de trabalho em segundo plano, e fila persistente em SQLite que sobrevive ao processo, com recuo exponencial, atraso e hora marcada, prioridade, chave contra repetição e carta morta. |
| `Arcane.Gramatica` | 10 | A gramática da linguagem como dado: as produções em EBNF, cada uma com um exemplo conferido contra o parser, a tabela de precedência provada pela árvore, os tokens de um texto, as instruções que o parser entendeu e a validação de sintaxe sem executar nada. |
| `Arcane.Janela` | 10 | Aplicação de mesa nativa com zero dependência: o Tk vem na biblioteca padrão. A árvore é separada do desenho, como na Vitrine — e por isso uma tela se testa sem display nenhum. |
| `Arcane.Privacidade` | 10 | O que a LGPD pede, como operações sobre dado: pseudonimização com chave (e não hash sem chave, que se desfaz), generalização de quase-identificadores, a medida do k-anonimato, minimização por lista de permitidos, retenção, consentimento por titular e por finalidade com histórico, os direitos de acesso e eliminação percorrendo todo lugar onde o dado mora, e contagem com privacidade diferencial. |
| `Arcane.Quadro` | 10 | A tabela de dados: colunas nomeadas e linhas como vault. Filtrar, agrupar, resumir, juntar, pivotar, limpar a ausência e a duplicata, converter tipos, normalizar, codificar e descrever — colunar por dentro, imutável por fora. |
| `Arcane.Tipos` | 10 | Reflexao sobre tipos: os metadados de um 'type' declarado (especie, base, regra, opaco), 'satisfaz' para conferir sem levantar, a forma ESTRUTURAL de um valor ('Cluster<Integer>', 'Tuple<Integer, String>') e os campos de um record ou instancia com o tipo de cada um. |
| `Arcane.API` | 7 | A API do Kiln vista de fora: OpenAPI, coleção do Insomnia e do Postman, curl e a tabela em Markdown — tudo derivado das rotas registradas. |
| `Arcane.Alvo` | 7 | 'Isso roda no navegador?', respondido a partir dos 'adopt'. Seis alvos descritos (servidor, cli, navegador, wasi, funcao serverless, embarcado) com o que cada um suporta e POR QUE nao suporta o resto, no mesmo vocabulario de capacidade do 'Arcane.Capacidade'. A leitura e ESTATICA e o modulo diz isso em 'limites()': um 'roda' quer dizer 'nao achei impedimento por esta via', e nao 'vai funcionar'. |
| `Arcane.Bench` | 7 | Medir, comparar e descobrir a classe de custo: tempo de uma ação, implementações lado a lado sem a ordem decidir quem ganha, e a curva medida em tamanhos crescentes dizendo qual O() descreve o que aconteceu. |
| `Arcane.Deteccao` | 7 | Regras de detecção sobre eventos, com correlação por chave em janela deslizante, supressão, gravidade e mapa para MITRE ATT&CK; indicadores de comprometimento com prazo e normalização; padrões sobre conteúdo e leitura de log de acesso. O alerta carrega os eventos que o causaram. |
| `Arcane.Capacidade` | 6 | A fronteira de CAPACIDADE: roda uma acao com a lista de poderes que ela pode alcancar, e recusa o resto pelo NOME da capacidade que falta. A ponte para o Python e capacidade propria, e nunca vem junto. NAO e caixa contra programa hostil, e o modulo diz isso em 'limites()': ele bloqueia a autoridade ambiente (o 'adopt'), e nao tira o que foi ENTREGUE — o que e o modelo de capacidade, nao um defeito. |
| `Arcane.Chaves` | 6 | Ciclo de vida de chave criptográfica: propósito cobrado, prazo, rotação que mantém as antigas decifrando o passado, identificador no dado cifrado, cifragem em envelope (DEK/KEK), recifragem, derivação por contexto (HKDF) e exportação do cofre cifrada pela senha mestra. |
| `Arcane.Email` | 6 | Montar e enviar e-mail: texto e HTML juntos, anexos, cópia oculta que não vaza no cabeçalho, SMTP com TLS por padrão, prévia sem enviar e caixa de teste com o mesmo contrato. |
| `Arcane.Integridade` | 6 | Provar que o que está aqui é o que foi posto aqui: o valor SRI de um script de CDN, o manifesto SHA-256 de uma pasta com o que foi acrescentado, removido e alterado, e o manifesto assinado com uma chave que mora fora dali. |
| `Arcane.JS` | 6 | O que acompanha a ponte para JavaScript e TypeScript: trazer um objeto do Node como dado (valor), construir com new (novo), soltar a referencia e a versao do Node. |
| `Arcane.Politica` | 6 | Motor de autorização: RBAC com herança, ABAC por atributo, ACL por objeto, grupos, isolamento por inquilino, negação explícita que vence o papel e delegação com prazo. O padrão é negar, e toda decisão diz qual regra a tomou — um motor que responde só sim/não é impossível de auditar. |
| `Arcane.Principios` | 6 | Os dez principios de design, cada um com uma prova que RODA e o numero que ela deu — duas delas rodam o analisador e uma roda o interpretador, porque 'verificacao antes de rodar' e 'custo zero quando desligado' sao coisas que se demonstram. O veredito nao e dez de dez de proposito: 5 cumpridos, 4 parciais e 1 que nao se aplica. E as nove TENSOES: onde dois principios se contradizem, qual venceu, o custo aceito e o arquivo onde a decisao mora. |
| `Arcane.Evolucao` | 5 | Como uma API muda sem pegar ninguém de surpresa: marcar uma ação como obsoleta (desde quando, por quê, o que usar) ou experimental, e manter um nome antigo que avisa. O aviso sai uma vez por ação, na saída de erro, e DF_OBSOLETOS=erro o transforma em erro no CI. |
| `Arcane.Injecao` | 5 | Contêiner de injeção de dependência: único, transitório e por escopo, fábrica, valor pronto, dependência preguiçosa e opcional, injeção por construtor, campo e método, e detecção de ciclo com a cadeia inteira. |
| `Arcane.Interop` | 5 | Usar outras linguagens: o 'adopt' de um .rs/.go/.c/.cpp compila com o compilador de verdade e chama pela ABI do C; o de um .js/.ts/.mjs conversa com o Node. Aqui: o que a maquina tem (linguagens), compilar sem importar, as assinaturas que a ponte leu da fonte. |
| `Arcane.Percurso` | 5 | O caminho inteiro de um arquivo, fase por fase, MEDIDO: lexer, parser, HIR, tipos, MIR, analises, SSA, passes e LIR, com o que cada fase produziu e quanto tempo levou. Responde 'onde o tempo vai' quando um arquivo demora a abrir no editor. Ele NAO executa o programa — executar e o que o programa faz, e um comando que mostra fases nao pode abrir soquete. Traz tambem as divergencias entre o caminho real e o desenho da referencia. |
<!-- stdlib:fim -->

---

## Ferramentas de linha de comando

| Comando | Faz |
|---|---|
| `dataforge run arquivo.df` | executa (`--time`, `--debug`) |
| `dataforge check pasta/` | tipos, nomes, aridade e alcance, atravessando arquivos (`--strict`, `--formato=github`) |
| `dataforge test` | descobre `*_test.df` e `tests/`; `--cobertura`, `--minimo=80` |
| `dataforge fmt` · `lint` · `fix` | formata, aponta higiene, corrige o que é mecânico |
| `dataforge debug` · `dap` | depurador no terminal e no editor |
| `dataforge profile` · `big-o` · `oop` | tempo próprio por ação, complexidade, métricas de OOP |
| `dataforge new` · `init` · `info` | projetos a partir de 10 modelos que passam nos próprios testes |
| `dataforge add` · `install` · `update` · `outdated` · `publish` | pacotes |
| `dataforge devops` · `empacotar` · `mobile apk` | infraestrutura, `.pyz`, APK |
| `dataforge seguranca` | segredos no projeto e caminhos vindos de fora |
| `dataforge ir` · `gramatica` · `palavras` · `explain` | a linguagem por dentro |
| `dataforge atualizar` | atualiza pelo mesmo caminho em que foi instalada |
| `dataforge repl` | console com `:type`, `:ast`, `:load` |

A lista completa, com exemplos: `dataforge help` ou [/docs/cli/referencia](https://dataforge.estevamsouza.com.br/docs/cli/referencia).

---

## Segurança

- **Cache confiável.** A árvore guardada em `~/.dataforge/cache` é assinada com HMAC-SHA256 (chave local, 0600) e conferida antes de ser lida; a pasta precisa ser do usuário e não gravável por outros. As bibliotecas do degrau nativo seguem a mesma regra: carregar é executar.
- **Pacotes.** Extração recusa `../`, links simbólicos, FIFO e dispositivo; o sha256 do lockfile é comparado com o que chegou.
- **Desserialização.** `Serialization.from_bytes` é JSON, nunca `pickle`; `from_xml` recusa DOCTYPE e ENTITY.
- **SQL.** Nome de coluna, ordenação e agregação passam por lista fechada; valores sempre por parâmetro.
- **Web.** Escape por destino (HTML, atributo, CSV, log, shell), CSRF, cabeçalhos, limite de corpo, upload com nome e extensão conferidos, SSRF bloqueado por resolução de DNS.
- **Módulos de segurança.** `Arcane.Seguranca`, `Politica` (autorização que nega por padrão), `Chaves` (ciclo de vida com rotação e envelope), `Deteccao`, `Privacidade` (pseudonimização, k-anonimato), `Integridade` (SRI, manifesto assinado).
- **Varredura.** `dataforge seguranca .` procura segredo em qualquer arquivo do projeto e cala sobre exemplo, chave `anon` do Supabase e credencial de `localhost`.

---

## Configuração

| Variável | Para |
|---|---|
| `DF_IDIOMA` | idioma das mensagens: `pt` (padrão), `en`, `es` |
| `DF_IDIOMA_CAMINHO` | pasta com catálogos de tradução de fora |
| `DF_ACELERAR=0` | desliga o acelerador, o modo exato e o nativo |
| `DF_NATIVO=0` | desliga só o degrau em C |
| `DATAFORGE_CACHE` | onde ficam as árvores e as bibliotecas nativas (padrão `~/.dataforge/cache`) |
| `DF_DOCS_URL` | o domínio dos links `doc:` das mensagens de erro |
| `DATAFORGE_SEM_TROCA=1` | ignora o pino de versão do `forge.toml` |
| `DF_OBSOLETOS=erro` | uso de símbolo obsoleto vira erro |
| `NO_COLOR` | saída sem cor |

O projeto vive no `forge.toml` (nome, versão, versão da linguagem, dependências); o `forge.lock` fixa o que foi instalado.

---

## Instalar

```bash
# macOS e Linux
curl -fsSL https://dataforge.estevamsouza.com.br/instalar.sh | sh

# Windows (PowerShell)
irm https://dataforge.estevamsouza.com.br/instalar.ps1 | iex

# pelo pip, em qualquer sistema com Python 3.10+
pip install dataforge-lang

# Docker
docker run --rm -v "$PWD":/app dataforge run app.df
```

Sem Python na máquina, o instalador baixa um Python portátil para `~/.dataforge`. Para não depender de Python nenhum,
há o **executável único** por sistema em [/download](https://dataforge.estevamsouza.com.br/download): um arquivo com o
interpretador e a biblioteca dentro.

```bash
dataforge new meu-app        # escolhe um dos modelos
cd meu-app && dataforge test
dataforge run src/main.df
```

---

## Rodar a partir do código

```bash
git clone https://github.com/estevam5s/DataForge && cd DataForge
python3 -m venv .venv && .venv/bin/pip install -e .    # editável: nunca envelhece
.venv/bin/dataforge run exercicios/01-fundamentos/001_ola.df
```

Cuidado com instalação velha no `PATH` (`.venv`, `~/.dataforge` e o Python do sistema): uma cópia antiga produz erros
que não existem no repositório. O site: `cd site && npm install && npm run dev`.

---

## Publicar

| O quê | Como |
|---|---|
| PyPI | `cd editor/vscode && npx tsc -p .`, depois `python3 -m build` e `twine upload` dos dois arquivos **nomeados** (a seção "Publicar no PyPI" do `CLAUDE.md`) |
| Release com binários | uma tag `v*` dispara o `release.yml`: executáveis para Linux, macOS Intel e ARM e Windows, instalador do Windows, `.deb`, PKGBUILD e `SHA256SUMS.txt` |
| Site | `CONSTRUIR=1 sh deploy/publicar_site.sh`: compila, envia por rsync, testa o nginx antes de trocar e confere as páginas no ar |
| Documentação da organização | `python3 scripts/sincronizar_docs_org.py` |

---

## Editor, Docker e API

- **VS Code:** `dataforge editor` instala a extensão (cores, 144 snippets, erros sublinhados, hover, completar, ir-para, depurador com F5, Big-O acima de cada ação, painel de bancos).
- **Docker:** a imagem roda como usuário sem privilégio; `dataforge devops` gera o Dockerfile e o compose de um projeto.
- **API pública:** a linguagem inteira em JSON em `/api/*.json` (sintaxe, 2401 símbolos, 71 comandos, 219 erros), com CORS aberto. Contrato em [/api](https://dataforge.estevamsouza.com.br/api).
- **Para agentes de IA:** [`llms.txt`](llms.txt) resume a linguagem para modelos.

---

## Aprender

| Caminho | Para quem |
|---|---|
| [Tutorial](doc/TUTORIAL.md) e [/docs](https://dataforge.estevamsouza.com.br/docs) | quem está começando |
| [O livro](https://dataforge.estevamsouza.com.br/docs/livro) | do primeiro programa ao interpretador, 56 capítulos com exercícios |
| `trilha/` | 18 capítulos curtos com `assert` |
| `exercicios/` | 461 exercícios; os módulos 11 a 23 têm um `.md` explicativo por exercício |
| `exercicios/62-programas-completos/` | 50 programas maiores |
| [Referência](doc/REFERENCIA.md) | a linguagem inteira, com a gramática EBNF |

---

## Versões e novidades

A linguagem é a **1.0.0** (`dataforge.VERSAO`). O pacote do PyPI tem numeração própria (1.1.1) porque o PyPI não aceita
reusar um número publicado; a extensão do VS Code também (1.1.0). O histórico está em [`CHANGELOG.md`](CHANGELOG.md) e
em [/docs/versoes](https://dataforge.estevamsouza.com.br/docs/versoes).

---

## Testes e checklist de entrega

```bash
python3 -m pytest tests/ -q                 # mais de 4.200 testes
python3 tools/rodar_programas.py            # exercícios, trilha, projetos e pacotes (503)
python3 tools/verificar_docs.py             # os trechos do site compilam
python3 tools/executar_docs.py              # e rodam
for d in exercicios projetos packages trilha; do dataforge check "$d"; done
bash scripts/verificar_tudo.sh              # o portão completo
```

O `verificar_tudo.sh` também **regera tudo e confere o diff**, compila o site e a extensão, e pede cada arquivo do
release para ver se ele baixa de verdade. Antes de entregar: tudo verde, ou dizer o que ficou vermelho e por quê.

---

## Problemas comuns

| Sintoma | Causa e solução |
|---|---|
| `LexError: Unexpected character` num arquivo que funciona | instalação velha no `PATH`: `which -a dataforge`, e use a do `.venv` editável |
| `x // 2` dá um valor estranho | `//` é comentário quando seguido de nome: use `~/` para divisão inteira |
| `'rotulo' is not defined` depois de um `cycle` | o corpo do `cycle` tem escopo próprio: crie o nome antes do laço |
| `SyncError` | tab na indentação: use quatro espaços |
| `handle RuntimeError` não pega o `trigger` | `trigger` levanta `TriggerError`; use `handle Error` para pegar qualquer coisa |
| A primeira execução de um laço numérico demora ~0,5 s | é a compilação para C, uma vez; a partir da segunda execução sai do cache |
| O degrau nativo não entra | não há `cc`/`clang`/`gcc` no `PATH`, ou `DF_NATIVO=0`; o programa roda igual, só no degrau Python |
| Uma comparação de tempo num exercício ficou estranha | o acelerador pode compilar uma das versões para C; compare contagens de operações, não milissegundos |
| `dataforge test` diz "Tudo verde" e há falha | não diz mais desde a 1.0: cada `trial` é contado; confira se o arquivo segue `*_test.df` |
| `import` de pacote falha num projeto | `dataforge install` lê o `forge.lock`; `dataforge update` resolve de novo |

---

## Perguntas frequentes

**É mais rápida que o Python?**
No que é conta, sim: laços e recursões numéricas viram C e passam do Python (6× num laço de 10 milhões). Em texto,
dicionário e objetos ela fica de 2 a 16 vezes mais lenta, porque usa as estruturas do próprio CPython. A tabela
completa está em [Desempenho](#desempenho).

**Preciso ter Python instalado?**
Não. O executável único traz tudo, e o instalador baixa um Python portátil quando a máquina não tem um que sirva.
Para usar `pip install`, sim, Python 3.10 ou mais novo.

**Por que palavras em inglês (`given`, `cycle`, `action`) numa linguagem em português?**
O vocabulário é próprio, e escolhido para não colidir com nomes que as pessoas usam: `se`, `para` e `fim` seriam
reservados e tirariam do programador nomes comuns. As mensagens, a documentação e a biblioteca são em português.

**Dá para usar bibliotecas do Python?**
Sim: `adopt Python.numpy as np`. O objeto continua sendo do Python (um `ndarray` faz a conta vetorizada dele), e o
interpretador conversa com ele por protocolo.

**Roda dentro de um Arduino?**
Não. A linguagem controla a placa pelo cabo (Firmata próprio) e gera e grava sketches com o `arduino-cli`.

**O que acontece se o código rápido errar?**
Ele não erra calado: o acelerador puro desiste e o interpretador refaz; o modo exato chama o próprio auxiliar do
interpretador em cada operação; o nativo desiste em qualquer estouro de 64 bits ou divisão por zero. E há teste
comparando os dois modos em cada caso.

---

## Apêndices técnicos

### A. Como o acelerador decide

1. Uma ação é analisada depois de 8 chamadas; um laço, depois de 48 voltas; um pipeline, com mais de 48 itens.
2. É **pura** se não imprime, não escreve nome de fora e só muta coleção que nasceu nela. Pura → `acelerador.py`; com efeito → `exato.py`.
3. Na ação pura, qualquer surpresa (tipo inesperado, divisão por zero) faz desistir, e a ação roda de novo no interpretador, desde o começo.
4. No laço puro, cada volta é uma transação: o estado de fora é guardado no fim de cada volta confirmada, o `out` espera a volta terminar e cada escrita em coleção registra como desfazer. A volta que desiste é desfeita e refeita no interpretador.

### B. O degrau nativo

1. A ação ou o laço é reescrito em C, especializado nos tipos que os valores têm (inteiro de 64 bits, real).
2. Toda soma, subtração, multiplicação e potência confere estouro; `%` e `~/` seguem a regra do Python com negativos; divisão por zero e comparação mista inteiro/real ficam de fora.
3. A compilação roda num processo destacado e o resultado vai para `~/.dataforge/cache/nativo/`, assinado. Da segunda execução em diante, a biblioteca é carregada em milissegundos.
4. Uma recursão longa troca de degrau no meio: a próxima chamada já é nativa.

### C. O lockfile que trava

`install` instala o que o `forge.lock` fixa (enquanto couber na faixa do `forge.toml`); `update` resolve de novo; o
sha256 do lock é comparado com o tarball que chegou, e um tarball trocado numa versão já publicada para a instalação.

### D. O analisador que atravessa arquivos

`superficie.py` lê o que cada `.df` oferece sem executá-lo (ações com aridade e tipos, records, blueprints, enums), e o
`check` cobra as chamadas entre módulos com a tradução de nomes do lado de quem chama. Ele cala quando não consegue
provar: o outro arquivo não compila, há ciclo, ou o `relay` nomeia algo que só existe em execução.

---

## Estado do projeto

<!-- estado:inicio -->
| Verificação | Resultado |
|-------------|-----------|
| `pytest tests/` | 4259 funções de teste |
| `exercicios/run_all.py` | 461/461 |
| `trilha/run_all.py` | 18 capítulos |
| `exercicios/62-programas-completos/` | 50 programas completos |
| Módulos da stdlib | 92 carregam, 2401 símbolos |
| Comandos da CLI | 71 |
| Códigos de erro | 219 |
| `dataforge check` × 5 pastas | 0 erros em 551 arquivos |
| Componentes do ecossistema | 47 conferidos contra o disco: 35 existem, 8 equivalem, 4 não |
| Instalação via pip, curl e Docker | funciona |

### O que ainda não existe

Lido de `Arcane.Ecossistema`, que é **conferido contra o disco** —
e não de um parágrafo, que é o que fez esta seção anunciar como
falta quatro coisas que já existiam:

| Não há | O que há no lugar |
|--------|-------------------|
| **LLVM Backend** | dois backends em camadas: 'compilador.py' percorre a arvore uma vez e a transforma em fechamentos Python (1,5x a 1,8x), e 'acelerador.py' gera TEXTO Python para… |
| **Allocator** | o alocador e o do CPython. 'Arcane.Memoria' da arena, referencia fraca, mapa fraco e controle do coletor (ligar, desligar, limiares, congelar) |
| **Bare-Metal Runtime** | nao ha, e nao ha caminho a partir daqui: o runtime e o CPython |
| **Bare-Metal** | o interpretador nao roda na placa, e nao ha caminho para isso. O que ha e outra coisa, e ela e real: 'Arcane.IoT' CONTROLA a placa pelo cabo (Firmata) e GERA o … |

A lista viva: `dataforge ecossistema`. O roadmap completo está em
[`doc/ANALISE_E_ROADMAP.md`](doc/ANALISE_E_ROADMAP.md).
<!-- estado:fim -->

---

## Repositórios e CI/CD

| Repositório | Para |
|---|---|
| [`estevam5s/DataForge`](https://github.com/estevam5s/DataForge) | a linguagem, o site, o livro e a extensão |
| [`dataforge-df/docs`](https://github.com/dataforge-df/docs) | a documentação espelhada para a organização |

**CI (`ci.yml`)**, a cada push: a suíte em 7 ambientes, os exercícios, os programas completos, o próprio código
passando nas próprias ferramentas, "nada gerado está atrasado" (regera tudo e compara), os trechos da documentação
compilando e rodando, o site e a extensão compilando, e os instaladores em macOS, Linux, Windows (PowerShell e pwsh,
com e sem Python) e em Debian slim e Alpine sem Python.

**Release (`release.yml`)**, por tag `v*`: executáveis para Linux, macOS Intel, macOS ARM e Windows testados rodando os
exemplos e exercícios pelo binário, instalador do Windows, `.deb`, PKGBUILD e `SHA256SUMS.txt`, anexados ao release.

---

## Licença

[MIT](LICENSE).
