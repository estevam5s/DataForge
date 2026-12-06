// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "A estrutura do livro",
  description: "As seis partes do livro, os apêndices, e as dependências entre os capítulos.",
};

const blocos: Bloco[] = [
  {"p": "** — do livro [DataForge: a linguagem de programação](/docs/livro), página 29 do PDF."},
  {"p": "O livro tem seis partes, oito apêndices e algumas páginas de abertura e de encerramento. Esta página é o mapa: o que há em cada capítulo, e em que ordem vale a pena lê-los."},
  {"h2": "Parte I — Fundamentos"},
  {"p": "As peças com que todo programa é feito. Ao fim dela, você escreve programas completos."},
  {"table": {"head": ["Cap.", "Título", "O que traz"], "rows": [["[1](/docs/livro/01-linguagens)", "O que é uma linguagem de programação", "do que o computador faz às linguagens: sintaxe, compilar e interpretar, paradigmas, tipos e memória"], ["[2](/docs/livro/02-instalacao)", "Instalação e o primeiro programa", "o terminal, a instalação, o primeiro programa, o primeiro erro, o console e o editor"], ["[3](/docs/livro/03-valores-e-variaveis)", "Valores, tipos e variáveis", "tipos, variáveis, anotações, constantes, conversões e escopo"], ["[4](/docs/livro/04-operadores)", "Operadores e expressões", "aritmética, comparação, lógica, `in`, `??`, arredondamento e precedência"], ["[5](/docs/livro/05-texto)", "Texto", "interpolação, textos como sequências, métodos, caracteres e o `Arcane.Text`"], ["[6](/docs/livro/06-decisoes)", "Decisões", "`given`, `orif`, `otherwise`, o ternário, `match` e guardas"], ["[7](/docs/livro/07-lacos)", "Repetição", "`cycle`, `persist`, `perform`, `halt`, `skip`, `range` e os padrões com laços"], ["[8](/docs/livro/08-colecoes)", "Coleções", "Cluster, Vault, Set e tuplas, compreensões, desestruturação e spread"], ["[9](/docs/livro/09-acoes)", "Ações"], ["[10](/docs/livro/10-erros)", "Erros", "`monitor`, `handle`, `trigger`, `propagate`, `retry`, `defer` e a estratégia de tratamento"]]}},
  {"h2": "Parte II — Estruturando programas"},
  {"p": "Como dar forma a um programa que cresce: tipos próprios, objetos, contratos e módulos."},
  {"table": {"head": ["Cap.", "Título", "O que traz"], "rows": [["[11](/docs/livro/11-records-e-enums)", "Records e enums", "tipos de dados imutáveis e enumerações, com igualdade estrutural"], ["[12](/docs/livro/12-pattern-matching)", "Casamento de padrões", "match e point: desmontar dados pela forma, com guardas e exaustividade"], ["[13](/docs/livro/13-blueprints)", "Blueprints: objetos e classes", "construção, encapsulamento, propriedades, herança, traits e sobrecarga de operadores"], ["[14](/docs/livro/14-oop-avancada)", "Orientação a objetos avançada", "contratos, modificadores, sobrecarga, `augment`, reflexão, metaclasses, princípios e padrões de projeto"], ["[15](/docs/livro/15-tipos)", "O sistema de tipos", "tipagem gradual, uniões, tipos literais, refinamentos, opacos e genéricos"], ["[16](/docs/livro/16-funcional)", "Pipelines e programação funcional", "`sift`, `morph`, `distill`, ordem superior, composição, pureza e verbos de tabela"], ["[17](/docs/livro/17-generators)", "Sequências preguiçosas", "stream action e emit: sequências preguiçosas e infinitas"], ["[18](/docs/livro/18-modulos)", "Módulos e pacotes", "adopt e relay, organização de projetos, pacotes e o forge.toml"]]}},
  {"h2": "Parte III — Ferramentas do ofício"},
  {"p": "O que separa um programa que roda de um programa em que se confia."},
  {"table": {"head": ["Cap.", "Título", "O que traz"], "rows": [["[19](/docs/livro/19-ferramentas)", "O analisador, o formatador e o linter", "`check`, `fmt`, `lint`, `fix`, as ferramentas de inspeção e o servidor de linguagem"], ["[20](/docs/livro/20-testes)", "Testes", "`assert`, `dataforge test`, `crucible` e `trial`, fixtures, dublês, cobertura e TDD"], ["[21](/docs/livro/21-depuracao-e-desempenho)", "Depuração e desempenho", "o depurador, medir antes de otimizar, complexidade e comparação rigorosa"]]}},
  {"h2": "Parte IV — A biblioteca e as aplicações"},
  {"p": "Arquivos, bancos, tabelas de dados, concorrência, web, painéis, outras linguagens e segurança."},
  {"table": {"head": ["Cap.", "Título", "O que traz"], "rows": [["[22](/docs/livro/22-arquivos-e-dados)", "Arquivos, CSV, JSON e datas", "arquivos de texto, CSV, JSON, o sistema operacional e datas"], ["[23](/docs/livro/23-banco-de-dados)", "Banco de dados", "SQL, parâmetros, transações, migrações, paginação, índices e outros bancos"], ["[24](/docs/livro/24-quadro)", "Tabelas de dados: o Quadro", "a tabela de dados: carregar, limpar, transformar, agrupar e juntar"], ["[25](/docs/livro/25-concorrencia)", "Concorrência e paralelismo", "`async`, `parallel`, `thread`, canais, condições de corrida e processos"], ["[26](/docs/livro/26-kiln)", "Web com o Kiln", "HTTP, rotas, APIs, templates, middleware, upload, tempo real, HTTPS e HTTP/2, testes e produção"], ["[27](/docs/livro/27-vitrine)", "Painéis de dados com a Vitrine", "painéis e aplicações de dados no navegador, sem JavaScript"], ["[28](/docs/livro/28-interop)", "Conversando com outras linguagens", "Python, JavaScript, TypeScript, Rust, Go, C, C++ e Java pelo mesmo adopt"], ["[29](/docs/livro/29-seguranca)", "Segurança", "injeção, escape, senhas, tokens, segredos, SSRF, autorização e capacidades"]]}},
  {"h2": "Parte V — Dados, matemática e ciência"},
  {"p": "O trabalho para o qual a linguagem foi pensada, com a matemática por trás de cada técnica."},
  {"table": {"head": ["Cap.", "Título", "O que traz"], "rows": [["[30](/docs/matematica/numeros)", "Matemática no computador", "os tipos numéricos, o ponto flutuante, Decimal, frações, funções e juros"], ["[31](/docs/matematica/calculo-numerico)", "Cálculo numérico", "raízes, derivadas, integrais, Monte Carlo, equações diferenciais e séries"], ["[32](/docs/matematica/algebra-linear)", "Álgebra linear", "vetores, matrizes, eliminação de Gauss, mínimos quadrados e cadeias de Markov"], ["[33](/docs/matematica/estatistica)", "Estatística e probabilidade", "descrição, dispersão, correlação, probabilidade, intervalos e testes de hipótese"], ["[34](/docs/dados/estudo-de-caso)", "Análise de dados: um estudo de caso", "um estudo de caso completo, da planilha com defeitos ao relatório"], ["[35](/docs/dados/pipeline-completo)", "Engenharia de dados", "contratos, qualidade, idempotência, carga incremental, lago e orquestração"], ["[36](/docs/dados/aprendizado-de-maquina)", "Aprendizado de máquina", "classificação, regressão, agrupamento, validação e responsabilidade"], ["[37](/docs/livro/37-series-temporais)", "Séries temporais", "tendência, sazonalidade, médias móveis, previsão e como medir o erro dela"], ["[38](/docs/livro/38-dados-com-classes)", "Modelando dados com classes", "records que validam a entrada, coleções que respondem perguntas e pipelines de objetos"]]}},
  {"h2": "Parte VI — Por dentro da linguagem"},
  {"p": "Do texto à execução, e um sistema completo construído do zero."},
  {"table": {"head": ["Cap.", "Título", "O que traz"], "rows": [["[39](/docs/livro/39-interpretador)", "Por dentro do interpretador", "o caminho de um programa visto de perto, e uma linguagem construída do zero"], ["[40](/docs/livro/40-projeto-final)", "Projeto final: um sistema completo", "domínio, repositório, API, testes e regras de negócio, num sistema completo"]]}},
  {"h2": "Os apêndices"},
  {"p": "Os apêndices são referência, para consultar e não para ler em sequência. Quatro deles são **gerados a partir do código** da linguagem durante a composição do livro, e por isso não podem divergir dela: se uma palavra, uma função ou um comando muda na linguagem, o apêndice muda junto."},
  {"table": {"head": ["Apêndice", "O que traz"], "rows": [["A", "as palavras reservadas, cada uma com um exemplo que roda, e a tabela de tradução de outras linguagens"], ["B", "a gramática formal da linguagem, em EBNF"], ["C", "as armadilhas mais comuns, e como evitá-las"], ["D", "as funções embutidas, que se usam sem `adopt`"], ["E", "os módulos da biblioteca padrão e os seus símbolos"], ["F", "os comandos da linha de comando"], ["G", "sobre a linguagem: história, princípios, números e limites"], ["H", "glossário de todos os termos do livro"]]}},
  {"h2": "As dependências entre as partes"},
  {"p": "A Parte I é a base de tudo. A Parte II pressupõe a I. As Partes III e IV podem ser lidas em qualquer ordem depois da II, e cada capítulo da IV é quase independente dos outros, com duas exceções: o [capítulo 24, “Tabelas de dados: o Quadro”](/docs/livro/24-quadro) usa o [22](/docs/livro/22-arquivos-e-dados), e o [27](/docs/livro/27-vitrine) usa o [26](/docs/livro/26-kiln)."},
  {"p": "A Parte V pressupõe os [capítulo 16, “Pipelines e programação funcional”](/docs/livro/16-funcional), [22](/docs/livro/22-arquivos-e-dados), [23](/docs/livro/23-banco-de-dados) e [24](/docs/livro/24-quadro). Dentro dela, os [capítulo 30, “Matemática no computador”](/docs/matematica/numeros) a [33](/docs/matematica/estatistica) formam a base matemática, e os três últimos a aplicam: quem tem pressa de chegar à prática pode ler o [34](/docs/dados/estudo-de-caso) logo depois do [33](/docs/matematica/estatistica), e voltar aos anteriores quando uma conta pedir explicação."},
  {"p": "A Parte VI usa um pouco de tudo, e o projeto final do [capítulo 40, “Projeto final: um sistema completo”](/docs/livro/40-projeto-final) é a melhor revisão do livro inteiro."},
  {"h2": "Em cada capítulo"},
  {"p": "Todo capítulo segue o mesmo desenho: uma introdução que diz o problema que ele resolve, seções que avançam do simples ao complexo, cada uma com programas que rodam, um **resumo** com as ideias que valem guardar e **exercícios** que pedem um passo além do texto. As seções numeradas aparecem no sumário, para que o livro sirva também de consulta."},
  {"cards": [{"title": "← Anterior", "desc": "Para quem é este livro", "href": "/docs/livro/00d-para-quem"}, {"title": "Próximo →", "desc": "Sobre o livro", "href": "/docs/livro/00f-sobre-o-livro"}]},
];

const headings = [{ id: 'parte-i-fundamentos', text: "Parte I — Fundamentos", level: 2 as const }, { id: 'parte-ii-estruturando-programas', text: "Parte II — Estruturando programas", level: 2 as const }, { id: 'parte-iii-ferramentas-do-oficio', text: "Parte III — Ferramentas do ofício", level: 2 as const }, { id: 'parte-iv-a-biblioteca-e-as-aplicacoes', text: "Parte IV — A biblioteca e as aplicações", level: 2 as const }, { id: 'parte-v-dados-matematica-e-ciencia', text: "Parte V — Dados, matemática e ciência", level: 2 as const }, { id: 'parte-vi-por-dentro-da-linguagem', text: "Parte VI — Por dentro da linguagem", level: 2 as const }, { id: 'os-apendices', text: "Os apêndices", level: 2 as const }, { id: 'as-dependencias-entre-as-partes', text: "As dependências entre as partes", level: 2 as const }, { id: 'em-cada-capitulo', text: "Em cada capítulo", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"A estrutura do livro"}
      description={"As seis partes do livro, os apêndices, e as dependências entre os capítulos."}
      href={"/docs/livro/00e-estrutura"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
