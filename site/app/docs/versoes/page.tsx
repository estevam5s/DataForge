// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/versoes.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Versões",
  description: "O que mudou, quando, e por quê.",
};

const blocos: Bloco[] = [
  {"p": "DataForge segue [versionamento semântico](https://semver.org): `MAIOR.MENOR.CORREÇÃO`. Enquanto a linguagem está em 1.x, mudança que quebra código existente sobe o número do meio — e vem com o caminho de migração."},
  {"callout": {"tipo": "nota", "titulo": "A versão pública é 1.0.0", "texto": "Os números 3.x e 4.x que aparecem no histórico são de desenvolvimento, antes do primeiro lançamento. Quem instala hoje instala a 1.0.0."}},
  {"h2": "O que pode quebrar, e quando"},
  {"p": "**Acrescentar é livre. Tirar e renomear exigem uma versão maior.** Um símbolo novo não quebra ninguém; um símbolo que some quebra todo programa que o usava."},
  {"p": "Isso não é uma promessa em prosa: `doc/superficie.json` guarda a lista de tudo o que é público — as 81 palavras reservadas, as 228 funções embutidas, os 37 módulos e cada símbolo deles, os apelidos, os 53 comandos da CLI e os 177 códigos de erro. Um teste falha quando algo some dessa lista."},
  {"table": {"head": ["", "Quer dizer", "Exemplo"], "rows": [["**1.x.y → 2.0.0**", "um programa válido pode parar de funcionar", "uma palavra reservada some; um módulo muda de nome"], ["**1.2.0 → 1.3.0**", "há capacidade nova, e o que existia continua", "um módulo novo; um parâmetro opcional novo"], ["**1.2.3 → 1.2.4**", "correção, sem interface nova", "um bug de arredondamento; uma mensagem melhor"]]}},
  {"callout": {"tipo": "atencao", "titulo": "O que NÃO está coberto", "texto": "O **texto** das mensagens de erro (o código `DF0301` é estável; a frase melhora — case pelo código). A representação em texto de um valor. Qualquer coisa dentro de `dataforge/`, que é implementação. Desempenho. E os pacotes que você alcança pela ponte, que não são nossos."}},
  {"p": "A política inteira está em [`doc/ESTABILIDADE.md`](https://github.com/estevam5s/DataForge/blob/main/doc/ESTABILIDADE.md), com o caminho que uma remoção percorre antes de acontecer."},
  {"h2": "1.0.0 — o lançamento"},
  {"p": "A primeira versão pública reúne tudo o que foi construído. O que ela traz:"},
  {"h3": "A linguagem"},
  {"list": ["**81 palavras reservadas**, lexer com INDENT/DEDENT, parser recursivo descendente, AST tipada, analisador estático e interpretador de árvore — todos próprios, em Python puro, **sem dependência de runtime**.", "**Orientação a objetos completa**: `blueprint`, `record` imutável, `trait`, herança, `private`/`protected` que valem de verdade, propriedades `get`/`set`, métodos estáticos, sobrecarga de operadores, `final` e `abstract` com contrato conferido na declaração.", "**Pattern matching estrutural** com `match`/`point`/`when`/`default`, sobre literais, sequências, vaults, records e membros de enum.", "**Generators preguiçosos** (`stream action` + `emit`), inclusive infinitos.", "**Pipelines** `>> sift / morph / distill`, compreensões, spread, desestruturação, interpolação `$\"{x}\"`, `??` e `?.`.", "**Decoradores** `@Nome` com pilha, argumentos nomeados e metadados legíveis por `Arcane.Meta`.", "**Generics** `<T>` aceitos pelo analisador — documentam a relação entre entrada e saída."]},
  {"h3": "Erros: 177 códigos"},
  {"p": "De 10 para 177, em 15 famílias. As classes e o catálogo nascem da **mesma tabela** — antes eram duas listas escritas à mão, e elas divergiam."},
  {"list": ["`handle` compara por **herança**: `handle RuntimeError` pega `DivisionByZeroError`.", "`handle KeyError:` agora **filtra**. Antes virava nome de variável e o bloco engolia qualquer erro em silêncio — com 177 tipos isso deixa de ser detalhe.", "Exceção do Python vira erro da linguagem. `[].min()` subia como `Internal Error` que nem `monitor` capturava.", "`e.campos`, `e.nota` e `e.dica` legíveis pelo programa.", "`dataforge erros` lista o catálogo; `explain` aceita o código **ou** o nome da classe."]},
  {"h3": "Crucible — o framework de testes"},
  {"p": "Dez palavras contextuais, 59 matchers, dublês, teste por propriedade com contraexemplo encolhido, benchmark com p95 e quatro formatos de relatório. Ver [Crucible](/docs/crucible)."},
  {"h3": "Forge — cinco bancos de dados"},
  {"p": "PostgreSQL, MySQL, MariaDB, MongoDB, Redis e SQLite — cada driver falando o protocolo por socket, **sem dependência**. Mais construtor de consultas que nunca põe valor no texto do SQL, e ORM com relações que custam duas consultas em vez de N+1. Ver [banco de dados](/docs/banco-de-dados)."},
  {"h3": "Kiln — o framework web"},
  {"p": "Dez palavras próprias, roteamento, middleware, sessão, templates com escape automático. Ver [Kiln](/docs/kiln)."},
  {"h3": "Análise de complexidade"},
  {"p": "`dataforge big-o` diz a classe de cada ação **e o porquê**, distinguindo divisão e conquista de recursão exponencial. Ver [Big-O](/docs/big-o)."},
  {"h3": "Ferramentas"},
  {"table": {"head": ["Comando", "Faz"], "rows": [["`run`, `repl`, `watch`", "executar"], ["`check`, `lint`, `fmt`", "analisar e formatar"], ["`crucible`, `test`", "testar"], ["`big-o`, `custo`, `profile`, `bench`", "medir"], ["`erros`, `explain`", "entender um erro"], ["`new`, `init`, `info`", "criar projeto"], ["`add`, `install`, `pack`, `publish`", "pacotes"], ["`doc`, `stats`, `fix`, `editor`", "o resto"]]}},
  {"h3": "Ecossistema"},
  {"list": ["**22 módulos** `Arcane.*` na biblioteca padrão, com 753 símbolos", "**20 pacotes** no registro, escritos em DataForge", "**Extensão do VS Code** com 103 snippets, Big-O no editor, custo de import e painel de bancos", "**200 exercícios** e 42 exemplos, todos rodando", "**891 testes** automatizados"]},
  {"h2": "O caminho até aqui"},
  {"p": "As versões de desenvolvimento, e o que cada uma acrescentou:"},
  {"table": {"head": ["", "O que entrou"], "rows": [["**4.2**", "Kiln (framework web), Arcane.Excel sem dependência, extensão do VS Code"], ["**4.1**", "OOP completa: visibilidade, propriedades, estáticos, operadores, abstratos, generics, decoradores"], ["**4.0**", "Records, enums, pattern matching, generators, interpolação, ternário, `??`, `?.`, analisador estático, gerenciador de pacotes, seis ferramentas de linha de comando"], ["**3.1**", "Módulos, `relay`, detecção de ciclos, stack traces"], ["**3.0**", "Blueprints, traits, herança, `monitor`/`handle`/`ensure`"]]}},
  {"h2": "Bugs corrigidos que valem registro"},
  {"p": "Os que mudaram o comportamento da linguagem, e não só uma mensagem:"},
  {"table": {"head": ["Sintoma", "Causa"], "rows": [["`private` do pai recusado ao próprio pai", "a checagem olhava o blueprint da **instância**, não o de quem declarou o membro"], ["`[].min()` incapturável", "exceção do Python subia crua, sem virar erro da linguagem"], ["`handle KeyError:` engolia tudo", "o nome virava variável em vez de filtro"], ["`// 200, application/json` virava divisão", "comentário começando com número era lido como operando"], ["`// 10 — o dobro` virava divisão", "o travessão não marcava prosa"], ["campos mutáveis compartilhados entre instâncias", "o literal do padrão era avaliado uma vez, na declaração"], ["closures num laço viam o último valor", "o escopo era reaproveitado mesmo quando o corpo o capturava"], ["`profile` somava 207%", "recursão contada duas vezes; agora mede tempo **próprio**"], ["`-v` nunca ligava o modo verboso", "só flags com `--` eram reconhecidas; `-v` caía entre os alvos"], ["erros de sintaxe diziam `<stdin>`", "o nome do arquivo não chegava ao lexer e ao parser"]]}},
  {"p": "Cada um tem teste de regressão. A suíte só cresce."},
  {"h2": "O que ainda não existe"},
  {"p": "Declarado, para não haver surpresa. Esta lista é conferida **rodando** a cada revisão: cinco itens que estavam aqui saíram porque passaram a existir, e deixá-los seria a documentação mentindo sobre a linguagem — o defeito mais caro que uma página destas pode ter."},
  {"list": ["**Bytecode** — é interpretador de árvore com **compilação para fechamentos** (1,5× a 1,8×, medido). Acima dela há o acelerador (texto Python para ações puras e laços quentes) e o degrau nativo (C, para o que só faz conta, com o `cc` da máquina). Para CPU pesada a resposta é `P.map_processos` (4,71× em 10 núcleos) ou a ponte para o `numpy`.", "**HTTP/3 para a internet aberta** — `Kiln.http3` existe (QUIC com o TLS 1.3 por dentro, conferido contra a RFC 9001 e contra o cliente `aioquic`), mas a criptografia é escrita à mão e sem tempo constante: serve para rede interna. Para um serviço público, um proxy na frente.", "**`Cluster<T>` e `Vault<K,V>`** — o limite de um parâmetro de tipo é cobrado; o tipo do **conteúdo** de uma coleção, não.", "**Sincronização automática** — `mutex`, `semaforo`, `barreira`, `contador` e canal bloqueante existem, mas nada é aplicado sozinho: o `check` **avisa** sobre escrita concorrente, e recusar proibiria o uso correto com mutex.", "**Um *shim* de versão no PATH** — versões lado a lado e pino por projeto existem e são cobrados; o que não há é um atalho que resolva a versão antes de o Python subir."]},
  {"h2": "O que esta lista dizia, e não era mais verdade"},
  {"p": "Cinco linhas desta página descreviam a linguagem de um ano atrás. Cada uma foi conferida com um comando, e o comando está aqui:"},
  {"table": {"head": ["Dizia", "O que é hoje", "Como conferir"], "rows": [["não há autocompletar sensível a contexto", "`p.` oferece os campos e métodos do record; `c.` inclui o que veio da mãe; `self.` traz o campo criado com `self.x := …`; `xs.`, `t.` e `v.` vêm das tabelas do **interpretador**; e quando não prova o tipo, ele **cala**", "`pytest tests/test_lsp.py -k ponto`"], ["não há ponto de parada", "o DAP tem `setBreakpoints`, parada condicional, contagem de passagens, logpoint, parada por thread e **vigia** — de escrita e de leitura", "`pytest tests/test_dap.py`"], ["sem mutex; a coordenação é por `channel`", "`C.mutex()`, `C.com_trava`, semáforo, barreira, contador atômico, canal bloqueante, STM e atores", "o exercício 257, e `Arcane.Concurrent`"], ["o `match` não avisa se um membro de enum ficou de fora", "avisa em cinco formas, inclusive no padrão **aninhado** — `[Cor.A, x]` sem o `Cor.B`", "`dataforge check` num `match` incompleto"], ["generics documentam, não restringem", "`<T extends X>` é cobrado nas **duas** metades: o `check` na chamada e a execução no valor — inclusive através de um `adopt`", "`dataforge check` em `maior<T extends Number>(\"x\", \"y\")`"]]}},
  {"callout": {"tipo": "atencao", "titulo": "Por que isto vale uma seção", "texto": "Uma lista de ausências que envelhece é pior que nenhuma: ela é lida como verdade, e manda alguém construir por fora o que a linguagem já entrega. Foi o que aconteceu aqui por cinco itens ao mesmo tempo — e é por isso que `Arcane.Ecossistema.o_que_nao_existe()` passou a ser **conferido contra o disco**, e que `doc/conclusao.html` passou a ser gerado."}},
  {"p": "O plano completo está no [roadmap](/roadmap), e a lista viva em [`Arcane.Ecossistema`](/docs/biblioteca/ecossistema)."},
];

const headings = [{ id: 'o-que-pode-quebrar-e-quando', text: "O que pode quebrar, e quando", level: 2 as const }, { id: '100-o-lancamento', text: "1.0.0 — o lançamento", level: 2 as const }, { id: 'a-linguagem', text: "A linguagem", level: 3 as const }, { id: 'erros-177-codigos', text: "Erros: 177 códigos", level: 3 as const }, { id: 'crucible-o-framework-de-testes', text: "Crucible — o framework de testes", level: 3 as const }, { id: 'forge-cinco-bancos-de-dados', text: "Forge — cinco bancos de dados", level: 3 as const }, { id: 'kiln-o-framework-web', text: "Kiln — o framework web", level: 3 as const }, { id: 'analise-de-complexidade', text: "Análise de complexidade", level: 3 as const }, { id: 'ferramentas', text: "Ferramentas", level: 3 as const }, { id: 'ecossistema', text: "Ecossistema", level: 3 as const }, { id: 'o-caminho-ate-aqui', text: "O caminho até aqui", level: 2 as const }, { id: 'bugs-corrigidos-que-valem-registro', text: "Bugs corrigidos que valem registro", level: 2 as const }, { id: 'o-que-ainda-nao-existe', text: "O que ainda não existe", level: 2 as const }, { id: 'o-que-esta-lista-dizia-e-nao-era-mais-verdade', text: "O que esta lista dizia, e não era mais verdade", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Versões"}
      description={"O que mudou, quando, e por quê."}
      href={"/docs/versoes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
