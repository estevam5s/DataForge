// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "A linha de comando",
  description: "São 71 comandos.",
};

const blocos: Bloco[] = [
  {"p": "*Apêndice F* — do livro [DataForge: a linguagem de programação](/docs/livro), página 676 do PDF."},
  {"p": "São 71 comandos."},
  {"p": "Todos os comandos de `dataforge`, agrupados como em `dataforge help`. A lista sai do catálogo da própria linha de comando; `dataforge help <comando>` mostra as opções e exemplos de cada um."},
  {"h2": "Projeto"},
  {"table": {"head": ["Comando", "Faz", "Uso"], "rows": [["`init`", "Cria forge.toml e o esqueleto do projeto", "`dataforge init [pasta]`"], ["`api`", "exporta a API de um servidor Kiln", "`dataforge api <arquivo.df> [--formato]`"], ["`converter`", "traduz Python para DataForge", "`dataforge converter <arquivo.py\\", "pasta>`"], ["`new`", "Cria um projeto a partir de um modelo", "`dataforge new [modelo] [nome]`"], ["`info`", "Mostra o manifesto do projeto atual", "`dataforge info`"]]}},
  {"h2": "Executar"},
  {"table": {"head": ["Comando", "Faz", "Uso"], "rows": [["`run`", "Executa um programa", "`dataforge run [arquivo.df] [-- args]`"], ["`eval`", "Executa uma linha de codigo direto", "`dataforge eval '<codigo>'`"], ["`watch`", "Reexecuta a cada mudanca no arquivo", "`dataforge watch [arquivo.df]`"], ["`repl`", "Console interativo", "`dataforge repl`"]]}},
  {"h2": "Qualidade"},
  {"table": {"head": ["Comando", "Faz", "Uso"], "rows": [["`check`", "Analise estatica: nomes, aridade, tipos e alcance", "`dataforge check [alvo]`"], ["`test`", "Executa a suite de testes", "`dataforge test [alvo]`"], ["`fmt`", "Formata o codigo", "`dataforge fmt [alvo]`"], ["`lint`", "Aponta problemas de estilo e higiene", "`dataforge lint [alvo]`"], ["`seguranca`", "Procura segredo escrito no codigo e padrao arriscado", "`dataforge seguranca [alvo]`"], ["`bench`", "Mede o tempo de execucao, repetindo", "`dataforge bench <arquivo.df>`"]]}},
  {"h2": "Pacotes"},
  {"table": {"head": ["Comando", "Faz", "Uso"], "rows": [["`add`", "Instala uma dependencia e grava no forge.toml", "`dataforge add <pacote>[@versao] …`"], ["`remove`", "Desinstala e tira do forge.toml", "`dataforge remove <pacote> …`"], ["`install`", "Instala o que o forge.lock fixa", "`dataforge install`"], ["`update`", "Move as versoes e reescreve o forge.lock", "`dataforge update [pacote …]`"], ["`list`", "Mostra o que esta instalado", "`dataforge list`"], ["`tree`", "Desenha a arvore de dependencias", "`dataforge tree`"], ["`why`", "Explica por que um pacote esta instalado", "`dataforge why <pacote>`"], ["`outdated`", "Lista dependencias com versao mais nova disponivel", "`dataforge outdated`"], ["`search`", "Procura pacotes no registro", "`dataforge search <termo>`"], ["`pack`", "Empacota este projeto para publicar", "`dataforge pack`"], ["`publish`", "Publica o pacote num registro", "`dataforge publish --registry=<pasta>`"], ["`versions`", "As versoes instaladas, a ativa e a que o projeto exige", "`dataforge versions`"], ["`use`", "Fixa a versao do DataForge deste projeto", "`dataforge use <versao> [--global]`"], ["`atualizar`", "Atualiza a linguagem, do jeito que ela foi instalada", "`dataforge atualizar [versao]`"], ["`upgrade`", "Instala uma versao AO LADO da atual", "`dataforge upgrade [versao]`"], ["`workspace`", "Todos os pacotes da arvore, e os conflitos de faixa", "`dataforge workspace [pasta]`"], ["`login`", "Guarda o token de publicacao no registro da comunidade", "`dataforge login [token]`"], ["`logout`", "Esquece o token guardado", "`dataforge logout`"], ["`whoami`", "Diz de quem e o token guardado, e o que ele alcanca", "`dataforge whoami`"]]}},
  {"h2": "Analise"},
  {"table": {"head": ["Comando", "Faz", "Uso"], "rows": [["`stats`", "O tamanho e a forma do codigo", "`dataforge stats [alvo]`"], ["`profile`", "Onde o tempo foi gasto, acao por acao", "`dataforge profile <arquivo>`"], ["`fix`", "Formata e aponta o que precisa de voce", "`dataforge fix [alvo]`"]]}},
  {"h2": "Ambiente"},
  {"table": {"head": ["Comando", "Faz", "Uso"], "rows": [["`devops`", "Gera os artefatos que levam o projeto ao ar", "`dataforge devops <init\\", "docker\\", "ci\\", "k8s\\", "doctor\\", "…>`"], ["`telegram`", "Cria, roda e publica um bot de Telegram.", "`dataforge telegram <new\\", "run\\", "doctor\\", "webhook\\", "off>`"], ["`iot`", "Arduino e ESP32: a placa, do terminal.", "`dataforge iot <portas\\", "doctor\\", "monitorar\\", "sketch\\", "carregar\\", "piscar>`"], ["`empacotar`", "Um programa num arquivo so, que roda com 'python app.pyz'.", "`dataforge empacotar <arquivo.df> [--saida=app.pyz]`"], ["`desktop`", "Aplicacao de mesa nativa, com zero dependencia.", "`dataforge desktop <novo\\", "rodar\\", "empacotar\\", "doctor>`"], ["`mobile`", "Android: o PWA, e o APK que abre o app publicado.", "`dataforge mobile <novo\\", "rodar\\", "pwa\\", "apk\\", "doctor>`"], ["`vitrine`", "Sobe um painel feito com Arcane.Vitrine", "`dataforge vitrine <run\\", "dev\\", "doctor\\", "new>`"], ["`editor`", "Instala a coloracao de sintaxe no VS Code", "`dataforge editor [status\\", "remove]`"], ["`debug`", "Roda parando onde voce mandar", "`dataforge debug <arquivo.df>`"], ["`dap`", "Adaptador de depuracao para o editor", "`dataforge dap`"], ["`lsp`", "Servidor de linguagem para o editor", "`dataforge lsp`"]]}},
  {"h2": "Diagnostico"},
  {"table": {"head": ["Comando", "Faz", "Uso"], "rows": [["`explain`", "Explica um codigo de erro", "`dataforge explain <codigo>`"], ["`crucible`", "Roda as suites do Crucible, o framework de testes", "`dataforge crucible [alvo]`"], ["`big-o`", "Calcula a complexidade de cada acao, sem rodar o codigo", "`dataforge big-o [alvo]`"], ["`oop`", "Metricas de orientacao a objeto e os cheiros de SOLID", "`dataforge oop [alvo]`"], ["`custo`", "Mostra o que cada 'adopt' traz junto", "`dataforge custo [alvo]`"], ["`gramatica`", "A gramatica da linguagem, com exemplos conferidos", "`dataforge gramatica [grupo\\", "producao]`"], ["`palavras`", "Lista as palavras da linguagem, com um exemplo de cada", "`dataforge palavras [termo]`"], ["`idioma`", "Os idiomas em que a linguagem fala, e quanto de cada um existe", "`dataforge idioma [codigo]`"], ["`erros`", "Lista o catalogo de erros da linguagem", "`dataforge erros [termo]`"], ["`doc`", "Gera documentacao Markdown a partir dos comentarios", "`dataforge doc [alvo]`"], ["`deps`", "Mostra o grafo de imports do codigo", "`dataforge deps [alvo]`"], ["`tokens`", "Mostra o fluxo de tokens (lexer)", "`dataforge tokens <arquivo>`"], ["`ast`", "Mostra a arvore sintatica (parser)", "`dataforge ast <arquivo>`"], ["`abi`", "Compara duas versoes e diz se a nova QUEBRA a anterior", "`dataforge abi <antes.df> <depois.df>`"], ["`alvo`", "Este programa roda no navegador? no WASI? numa funcao?", "`dataforge alvo <arquivo> [--alvo=<nome>]`"], ["`percurso`", "Onde o tempo vai: as fases em ordem, medidas", "`dataforge percurso <arquivo>`"], ["`ecossistema`", "O inventario da implementacao, conferido contra o disco", "`dataforge ecossistema`"], ["`principios`", "Os dez principios de design, com a prova de cada um", "`dataforge principios`"], ["`ir`", "Mostra o caminho inteiro: HIR, MIR, LIR e as analises", "`dataforge ir <arquivo> [--fase=…]`"], ["`completar`", "Gera o autocompletar do terminal", "`dataforge completar <bash\\", "zsh\\", "fish>`"], ["`clean`", "Limpa caches e artefatos de build", "`dataforge clean`"], ["`version`", "Mostra a versao", "`dataforge version`"], ["`help`", "Mostra esta ajuda, ou a de um comando", "`dataforge help [comando]`"]]}},
  {"cards": [{"title": "← Apêndice E", "desc": "A biblioteca padrão", "href": "/docs/livro/e-biblioteca"}, {"title": "Apêndice G →", "desc": "Sobre a linguagem", "href": "/docs/livro/g-sobre-a-linguagem"}]},
];

const headings = [{ id: 'projeto', text: "Projeto", level: 2 as const }, { id: 'executar', text: "Executar", level: 2 as const }, { id: 'qualidade', text: "Qualidade", level: 2 as const }, { id: 'pacotes', text: "Pacotes", level: 2 as const }, { id: 'analise', text: "Analise", level: 2 as const }, { id: 'ambiente', text: "Ambiente", level: 2 as const }, { id: 'diagnostico', text: "Diagnostico", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"A linha de comando"}
      description={"São 71 comandos."}
      href={"/docs/livro/f-cli"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
