// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "O livro",
  description: "DataForge: a linguagem de programação — 40 capítulos, 703 páginas e 706 programas executados. Baixe o PDF ou leia aqui.",
};

const blocos: Bloco[] = [
  {"p": "*DataForge: a linguagem de programação, do primeiro programa ao interpretador* — 40 capítulos em seis partes, 8 apêndices e **703 páginas**. Do que é uma linguagem de programação até um interpretador construído do zero, passando por dados, web, concorrência, matemática e aprendizado de máquina."},
  {"cards": [{"title": "Baixar o PDF", "desc": "703 páginas, 17 × 24 cm, com sumário e links.", "href": "/livro/dataforge-o-livro.pdf"}, {"title": "Ler no navegador", "desc": "o livro inteiro numa página, com as imagens.", "href": "/livro/ler/"}, {"title": "Ler capítulo por capítulo", "desc": "cada capítulo é uma página daqui, com os exemplos executáveis.", "href": "/docs/livro/00a-agradecimentos"}]},
  {"h2": "Os códigos do livro funcionam?"},
  {"p": "Sim — e isso é conferido, não prometido. Nenhuma saída de programa foi escrita à mão: **os 706 programas do livro foram executados** pela construção, com o interpretador da versão 1.0.0, e o que aparece impresso abaixo de cada código é a saída real daquela execução."},
  {"table": {"head": ["Quando", "O que acontece"], "rows": [["ao **construir o livro** (`python3 livro/construir.py`)", "cada bloco de código DataForge é gravado num arquivo e executado; um bloco que falha — ou que termina com um código diferente do declarado — **para a construção**, e o PDF não é gerado"], ["a cada **mudança na linguagem**", "o livro é reconstruído: um programa que mudasse de saída apareceria no texto, e um que quebrasse impediria o PDF de sair"], ["ao **gerar este site**", "cada capítulo vira uma página, e cada bloco é executado de novo pelo `tools/executar_docs.py` — o selo **testado** em cima do código diz isso"], ["quando **você clica em Executar**", "o código roda no seu navegador, com o próprio interpretador compilado para WebAssembly (Pyodide)"]]}},
  {"p": "Esta edição foi construída em 06/12/2026. Os capítulos que dependem de ferramentas de fora — os compiladores de Rust, Go, C e C++, o Node e o JDK no capítulo de interoperabilidade — rodaram com as ferramentas da máquina em que o livro foi composto; na sua, cada ponte diz qual ferramenta falta."},
  {"h2": "Para quem é"},
  {"p": "Para quem nunca programou — a Parte I começa explicando o que um computador faz com um programa — e para quem já programa em outra linguagem e quer conhecer esta: cada capítulo traz um resumo, perguntas para revisar e exercícios. A página [Para quem é este livro](/docs/livro/00d-para-quem) e a [Estrutura do livro](/docs/livro/00e-estrutura) explicam como lê-lo."},
  {"h2": "O sumário"},
  {"h2": "Abertura"},
  {"table": {"head": ["", "Capítulo", "Página do PDF", "Programas executados"], "rows": [["—", "[Agradecimentos](/docs/livro/00a-agradecimentos)", "20", "—"], ["—", "[Prefácio](/docs/livro/00b-prefacio)", "22", "—"], ["—", "[Introdução](/docs/livro/00c-introducao)", "24", "1"], ["—", "[Para quem é este livro](/docs/livro/00d-para-quem)", "27", "—"], ["—", "[A estrutura do livro](/docs/livro/00e-estrutura)", "29", "—"], ["—", "[Sobre o livro](/docs/livro/00f-sobre-o-livro)", "35", "3"]]}},
  {"h2": "Parte I — Fundamentos"},
  {"p": "O que é uma linguagem de programação, e as peças com que todo programa é feito: valores, nomes, decisões, repetição, coleções, ações e erros."},
  {"table": {"head": ["", "Capítulo", "Página do PDF", "Programas executados"], "rows": [["1", "[O que é uma linguagem de programação](/docs/livro/01-linguagens)", "40", "4"], ["2", "[Instalação e o primeiro programa](/docs/livro/02-instalacao)", "51", "11"], ["3", "[Valores, tipos e variáveis](/docs/livro/03-valores-e-variaveis)", "63", "27"], ["4", "[Operadores e expressões](/docs/livro/04-operadores)", "77", "24"], ["5", "[Texto](/docs/livro/05-texto)", "91", "29"], ["6", "[Decisões](/docs/livro/06-decisoes)", "106", "18"], ["7", "[Repetição](/docs/livro/07-lacos)", "117", "24"], ["8", "[Coleções](/docs/livro/08-colecoes)", "130", "33"], ["9", "[Ações](/docs/livro/09-acoes)", "146", "26"], ["10", "[Erros](/docs/livro/10-erros)", "163", "15"]]}},
  {"h2": "Parte II — Estruturando programas"},
  {"p": "Como dar forma a um programa que cresce: tipos próprios, objetos, contratos, funções que recebem funções, sequências preguiçosas e módulos."},
  {"table": {"head": ["", "Capítulo", "Página do PDF", "Programas executados"], "rows": [["11", "[Records e enums](/docs/livro/11-records-e-enums)", "178", "19"], ["12", "[Casamento de padrões](/docs/livro/12-pattern-matching)", "192", "13"], ["13", "[Blueprints: objetos e classes](/docs/livro/13-blueprints)", "204", "23"], ["14", "[Orientação a objetos avançada](/docs/livro/14-oop-avancada)", "225", "18"], ["15", "[O sistema de tipos](/docs/livro/15-tipos)", "244", "16"], ["16", "[Pipelines e programação funcional](/docs/livro/16-funcional)", "257", "12"], ["17", "[Sequências preguiçosas](/docs/livro/17-generators)", "267", "10"], ["18", "[Módulos e pacotes](/docs/livro/18-modulos)", "276", "11"]]}},
  {"h2": "Parte III — Ferramentas do ofício"},
  {"p": "Analisador estático, formatador, testes, cobertura, depurador e medição. O que separa um programa que roda de um programa em que se confia."},
  {"table": {"head": ["", "Capítulo", "Página do PDF", "Programas executados"], "rows": [["19", "[O analisador, o formatador e o linter](/docs/livro/19-ferramentas)", "288", "10"], ["20", "[Testes](/docs/livro/20-testes)", "299", "10"], ["21", "[Depuração e desempenho](/docs/livro/21-depuracao-e-desempenho)", "311", "7"]]}},
  {"h2": "Parte IV — A biblioteca e as aplicações"},
  {"p": "Arquivos, bancos de dados, tabelas de dados, concorrência, web, painéis, outras linguagens e segurança."},
  {"table": {"head": ["", "Capítulo", "Página do PDF", "Programas executados"], "rows": [["22", "[Arquivos, CSV, JSON e datas](/docs/livro/22-arquivos-e-dados)", "322", "15"], ["23", "[Banco de dados](/docs/livro/23-banco-de-dados)", "334", "12"], ["24", "[Tabelas de dados: o Quadro](/docs/livro/24-quadro)", "347", "17"], ["25", "[Concorrência e paralelismo](/docs/livro/25-concorrencia)", "364", "9"], ["26", "[Web com o Kiln](/docs/livro/26-kiln)", "375", "7"], ["27", "[Painéis de dados com a Vitrine](/docs/livro/27-vitrine)", "387", "7"], ["28", "[Conversando com outras linguagens](/docs/livro/28-interop)", "400", "7"], ["29", "[Segurança](/docs/livro/29-seguranca)", "412", "12"]]}},
  {"h2": "Parte V — Dados, matemática e ciência"},
  {"p": "Matemática, cálculo numérico, álgebra linear, estatística, análise e engenharia de dados, e aprendizado de máquina: o trabalho para o qual a linguagem foi pensada."},
  {"table": {"head": ["", "Capítulo", "Página do PDF", "Programas executados"], "rows": [["30", "[Matemática no computador](/docs/matematica/numeros)", "424", "24"], ["31", "[Cálculo numérico](/docs/matematica/calculo-numerico)", "438", "13"], ["32", "[Álgebra linear](/docs/matematica/algebra-linear)", "451", "12"], ["33", "[Estatística e probabilidade](/docs/matematica/estatistica)", "463", "16"], ["34", "[Análise de dados: um estudo de caso](/docs/dados/estudo-de-caso)", "478", "14"], ["35", "[Engenharia de dados](/docs/dados/pipeline-completo)", "499", "9"], ["36", "[Aprendizado de máquina](/docs/dados/aprendizado-de-maquina)", "514", "12"], ["37", "[Séries temporais](/docs/livro/37-series-temporais)", "530", "6"], ["38", "[Modelando dados com classes](/docs/livro/38-dados-com-classes)", "540", "3"]]}},
  {"h2": "Parte VI — Por dentro da linguagem"},
  {"p": "Do texto à execução: lexer, parser, árvore, analisador e interpretador. E um sistema completo, do zero."},
  {"table": {"head": ["", "Capítulo", "Página do PDF", "Programas executados"], "rows": [["39", "[Por dentro do interpretador](/docs/livro/39-interpretador)", "549", "8"], ["40", "[Projeto final: um sistema completo](/docs/livro/40-projeto-final)", "564", "5"]]}},
  {"h2": "Apêndices"},
  {"table": {"head": ["", "Capítulo", "Página do PDF", "Programas executados"], "rows": [["A", "[Palavras da linguagem](/docs/livro/a-palavras)", "579", "113"], ["B", "[Gramática](/docs/livro/b-gramatica)", "618", "—"], ["C", "[Armadilhas](/docs/livro/c-armadilhas)", "624", "19"], ["D", "[Funções embutidas](/docs/livro/d-embutidas)", "634", "—"], ["E", "[A biblioteca padrão](/docs/livro/e-biblioteca)", "646", "—"], ["F", "[A linha de comando](/docs/livro/f-cli)", "676", "—"], ["G", "[Sobre a linguagem](/docs/livro/g-sobre-a-linguagem)", "683", "2"], ["H", "[Glossário](/docs/livro/h-glossario)", "688", "—"]]}},
  {"h2": "Encerramento"},
  {"table": {"head": ["", "Capítulo", "Página do PDF", "Programas executados"], "rows": [["—", "[Sobre o autor](/docs/livro/z1-sobre-o-autor)", "700", "—"], ["—", "[Como entrar em contato](/docs/livro/z2-contato)", "701", "—"]]}},
  {"callout": {"tipo": "nota", "titulo": "Uma cópia só", "texto": "O PDF, a versão para o navegador e as páginas daqui saem do mesmo Markdown, em `livro/capitulos/`. Corrigir um exemplo no livro corrige as três na próxima construção."}},
];

const headings = [{ id: 'os-codigos-do-livro-funcionam', text: "Os códigos do livro funcionam?", level: 2 as const }, { id: 'para-quem-e', text: "Para quem é", level: 2 as const }, { id: 'o-sumario', text: "O sumário", level: 2 as const }, { id: 'abertura', text: "Abertura", level: 2 as const }, { id: 'parte-i-fundamentos', text: "Parte I — Fundamentos", level: 2 as const }, { id: 'parte-ii-estruturando-programas', text: "Parte II — Estruturando programas", level: 2 as const }, { id: 'parte-iii-ferramentas-do-oficio', text: "Parte III — Ferramentas do ofício", level: 2 as const }, { id: 'parte-iv-a-biblioteca-e-as-aplicacoes', text: "Parte IV — A biblioteca e as aplicações", level: 2 as const }, { id: 'parte-v-dados-matematica-e-ciencia', text: "Parte V — Dados, matemática e ciência", level: 2 as const }, { id: 'parte-vi-por-dentro-da-linguagem', text: "Parte VI — Por dentro da linguagem", level: 2 as const }, { id: 'apendices', text: "Apêndices", level: 2 as const }, { id: 'encerramento', text: "Encerramento", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"O livro"}
      description={"DataForge: a linguagem de programação — 40 capítulos, 703 páginas e 706 programas executados. Baixe o PDF ou leia aqui."}
      href={"/docs/livro"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
