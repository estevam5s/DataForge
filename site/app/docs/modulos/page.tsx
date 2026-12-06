// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/modulos.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "O sistema de módulos",
  description: "adopt e relay — o que é público, onde mora cada módulo, e como isso se compara a CommonJS e a ECMAScript.",
};

const blocos: Bloco[] = [
  {"p": "Toda linguagem grande acaba precisando responder quatro perguntas sobre módulos: **o que um arquivo oferece**, **onde mora o que ele pede**, **quantas vezes ele carrega** e **o que acontece quando dois se pedem em círculo**. Esta seção responde as quatro, com o comportamento medido — não com a intenção."},
  {"p": "As duas palavras:"},
  { code: `adopt Arcane.Math as Math          // o módulo inteiro, com apelido
adopt Arcane.Math.{sqrt, floor}    // só o que interessa
adopt {sqrt as raiz} from Arcane.Math
adopt ./util as U                  // um arquivo vizinho
adopt @/lib/util as L              // a partir da raiz do projeto
adopt * from ./util                // todo nome que util exporta
m := adopt("./plugins/" + nome)    // decidido em execução

relay somar, Ponto                 // o que ESTE arquivo oferece
relay {somar, Ponto as P} from ./util   // re-exporta, com outro nome
`, lang: 'df', title: `trecho — as formas` },
  {"h2": "Ao lado de CommonJS e ECMAScript"},
  {"p": "A tabela existe para quem chega de uma das duas. Onde a DataForge difere, ela difere de propósito, e a coluna da direita diz por quê."},
  {"table": {"head": ["Pergunta", "CommonJS", "ECMAScript (ESM)", "DataForge"], "rows": [["importar", "`require('x')`", "`import x from 'x'`", "`adopt x as X`"], ["exportar", "`module.exports =`", "`export`", "`relay`"], ["export padrão", "sim (`module.exports`)", "sim (`export default`)", "**não existe**"], ["quando resolve", "em execução", "antes de executar", "em execução, e o `check` confere antes"], ["carrega quantas vezes", "uma", "uma", "**uma**"], ["o que é público sem declarar", "nada", "nada", "**tudo**"], ["ciclo", "devolve o parcial", "vive com TDZ", "**erro**"], ["import dinâmico", "`require()` em qualquer lugar", "`import()`", "`adopt(expr)`"], ["re-exportar", "`module.exports = require(…)`", "`export { a } from`", "`relay {a} from`"], ["tudo de uma vez", "—", "`import * as`", "`adopt * from` (no escopo)"], ["a partir da raiz", "caminho do `NODE_PATH`", "alias do bundler", "`@/` (a pasta do forge.toml)"], ["ordem de `export`", "irrelevante", "içado", "**depois** da declaração"]]}},
  {"callout": {"tipo": "nota", "titulo": "Sem export padrão, de propósito", "texto": "O `export default` obriga quem importa a inventar um nome, e dois arquivos que importam o mesmo módulo o chamam de coisas diferentes. Aqui o nome vem de quem escreveu (`relay somar`) ou do apelido explícito (`as U`) — e procurar por `somar` no projeto acha todos os usos."}},
  {"h2": "Tudo é público até você dizer o contrário"},
  {"p": "Um arquivo **sem** `relay` oferece tudo o que declara no topo. É o oposto do padrão de CommonJS e ESM, e a razão é o arquivo pequeno: obrigar um `relay` num módulo de três ações é cerimônia sem ganho."},
  { code: `interno := 42

action publica():
    yield "oi"
`, lang: 'df', title: `aberto.df` },
  { code: `adopt ./aberto as A
out A.publica(), A.interno       // oi 42 — os dois visíveis
`, lang: 'df' },
  {"p": "**O primeiro `relay` fecha a porta.** A partir dele, o arquivo declara o que exporta, e o resto vira interno:"},
  { code: `interno := 42

action publica():
    yield "oi"

relay publica          // agora 'interno' não atravessa mais
`, lang: 'df' },
  {"p": "Essa é também a fronteira que o analisador usa: um módulo com `relay` diz o que é contrato, e `A.interno` passa a ser acusado **antes de rodar**."},
  {"h2": "`relay` vem depois, e isso não é detalhe"},
  {"p": "Em JavaScript, `export function f(){}` funciona em qualquer posição, porque a declaração é içada. Aqui o `relay` **lê** os nomes que já existem:"},
  { code: `relay usar              // erro: 'usar' ainda não existe

action usar():
    yield 1
`, lang: 'df' },
  { code: `erro: 'usar' is not defined
  dica: define it before the 'relay', or remove it from the list
`, lang: 'text' },
  {"p": "A forma certa é o `relay` no fim do arquivo, que é também onde ele se lê melhor — a última linha responde \"o que este arquivo oferece?\" sem obrigar a percorrer tudo."},
  {"h2": "Um módulo carrega uma vez, e o estado é compartilhado"},
  {"p": "Como em CommonJS e em ESM. Dois arquivos que adotam o mesmo módulo recebem **o mesmo** módulo — e o estado dele é único no programa:"},
  { code: `out "carregando contador.df"
total := 0

action somar():
    total += 1
    yield total

relay somar
`, lang: 'df', title: `contador.df` },
  { code: `adopt ./contador as C

action usar():
    yield C.somar()

relay usar
`, lang: 'df', title: `a.df` },
  { code: `adopt ./contador as C
adopt ./a as A

out C.somar()      // 1
out A.usar()       // 2  — o MESMO contador
out C.somar()      // 3
`, lang: 'df', title: `main.df` },
  { code: `carregando contador.df
1
2
3
`, lang: 'text', title: `saída` },
  {"p": "A mensagem de carga aparece **uma vez**. É o que torna um módulo um bom lugar para configuração e um lugar perigoso para estado mutável: `total` acima é global ao programa, e duas rotas de um servidor escrevendo nele perdem atualizações — ver [concorrência](/docs/tecnicas/concorrencia)."},
  {"h2": "Projeto grande: raiz, fachada, curinga e carga dinâmica"},
  {"p": "Quatro formas resolvem os problemas que só aparecem quando o projeto passa de uma pasta. Os blocos desta seção formam **um projeto só**: os arquivos têm o nome no título, e o último os usa."},
  { code: `steady VERSAO := "1.0"

record Ponto:
    x: Integer
    y: Integer

blueprint Caixa(lado):
    action area():
        yield self.lado ** 2

action gritar(t):
    yield t.upper()

relay VERSAO, Ponto, Caixa, gritar
`, lang: 'df', title: `texto.df` },
  {"p": "**A fachada** reúne o que vários arquivos internos oferecem numa API só, e escolhe o nome de fora. `relay {…} from` re-exporta só os nomes listados — o resto de `texto.df` continua interno:"},
  { code: `relay {gritar, Ponto as P, VERSAO} from ./texto
`, lang: 'df', title: `index.df` },
  {"p": "**`@/`** começa na pasta do `forge.toml`, como o alias `@/` do TypeScript: um arquivo fundo em `src/a/b/` deixa de escrever `../../../lib/util`, que quebra a cada pasta movida. Sem `forge.toml`, `@/` é a pasta do programa principal. **`adopt * from`** põe todo nome exportado no escopo, como `from m import *` — use em script e em teste, onde a origem é óbvia; em código de projeto, o apelido diz de onde cada nome veio. E **`adopt(expr)`** escolhe o módulo em execução — um plugin pelo nome, uma implementação por plataforma. O caminho é resolvido a partir do arquivo que escreve a chamada, e o módulo carrega uma vez: dois `adopt` do mesmo arquivo devolvem o mesmo objeto."},
  { code: `adopt ./index as Lib
adopt * from ./texto

out Lib.gritar("fachada"), Lib.P(1, 2).x, Lib.VERSAO
out gritar("curinga"), Caixa(3).area()

nome := "texto"
dinamico := adopt("./" + nome)
out dinamico.gritar("dinâmico")
assert dinamico is adopt("./texto"), "carrega uma vez só"
`, lang: 'df', title: `main.df` },
  {"callout": {"tipo": "nota", "titulo": "O módulo é o arquivo, não o nome", "texto": "Dois arquivos em pastas diferentes que pedem `./config` recebem cada um o SEU `config.df`. O cache dos módulos já foi pelo nome escrito no `adopt`, e o segundo recebia o do primeiro, calado — hoje é pelo caminho real."}},
  {"p": "O `check` acompanha as quatro formas: ele lê a fachada até o arquivo de dentro, acusa `Lib.gritarr` com sugestão, e recusa um `relay {naoTem} from` antes de rodar. Para usar código de **outra linguagem** pelo mesmo `adopt` — Rust, Go, C, C++, JavaScript, TypeScript, Python —, veja [interoperabilidade](/docs/tecnicas/interoperabilidade)."},
  {"h2": "Por onde seguir"},
  {"cards": [{"href": "/docs/modulos/resolucao", "title": "Resolução", "desc": "o algoritmo exato: onde a linguagem procura, e em que ordem"}, {"href": "/docs/modulos/carga", "title": "Carga e ciclos", "desc": "quando o arquivo executa, e o que acontece num círculo"}, {"href": "/docs/modulos/superficie", "title": "A superfície", "desc": "como o analisador atravessa a fronteira e confere a chamada"}, {"href": "/docs/modulos/templates", "title": "Templates", "desc": "a camada de visão, e por que ela não é a linguagem"}, {"href": "/docs/bibliotecas", "title": "Escrever uma biblioteca", "desc": "do primeiro arquivo ao pacote publicado"}]},
  {"h2": "Mais sobre módulos"},
  {"p": "Renomear sem quebrar quem importa, esconder o interno, quebrar um ciclo, e dividir um arquivo que cresceu demais."},
  {"cards": [{"href": "/docs/modulos/renomear", "title": "Renomear sem quebrar", "desc": "relay novo as antigo — o nome novo e o velho, o mesmo objeto, e o abi dizendo que é compatível."}, {"href": "/docs/modulos/fachada", "title": "A fachada: um index.df", "desc": "relay from ./x — reunir vários módulos internos numa API só, e esconder o resto."}, {"href": "/docs/modulos/ciclos", "title": "Ciclos de import", "desc": "Por que A → B → A não sobe, como o check mostra a cadeia, e as três formas de quebrá-la."}, {"href": "/docs/modulos/visibilidade", "title": "O que é público", "desc": "Sem relay, tudo do topo sai — inclusive o que começa com _. Só o relay esconde."}, {"href": "/docs/modulos/biblioteca-padrao", "title": "Achar na biblioteca padrão", "desc": "Os módulos Arcane, os apelidos, e como descobrir o que existe sem sair do terminal."}, {"href": "/docs/modulos/estado", "title": "O estado de um módulo", "desc": "Um módulo carrega uma vez, e o que ele guarda é compartilhado por todos que o adotam."}, {"href": "/docs/modulos/entrada", "title": "O ponto de entrada", "desc": "app.df monta, main.df sobe — e por que importar um módulo não pode ter efeito."}, {"href": "/docs/modulos/python", "title": "Adotar do Python", "desc": "adopt Python.x — o que atravessa, o que não converte, e o custo para quem instala."}, {"href": "/docs/modulos/dividir", "title": "Dividir um arquivo grande", "desc": "Quando partir, por onde partir, e como fazer isso sem quebrar quem já adota o arquivo."}]},
];

const headings = [{ id: 'ao-lado-de-commonjs-e-ecmascript', text: "Ao lado de CommonJS e ECMAScript", level: 2 as const }, { id: 'tudo-e-publico-ate-voce-dizer-o-contrario', text: "Tudo é público até você dizer o contrário", level: 2 as const }, { id: 'relay-vem-depois-e-isso-nao-e-detalhe', text: "`relay` vem depois, e isso não é detalhe", level: 2 as const }, { id: 'um-modulo-carrega-uma-vez-e-o-estado-e-compartilhado', text: "Um módulo carrega uma vez, e o estado é compartilhado", level: 2 as const }, { id: 'projeto-grande-raiz-fachada-curinga-e-carga-dinamica', text: "Projeto grande: raiz, fachada, curinga e carga dinâmica", level: 2 as const }, { id: 'por-onde-seguir', text: "Por onde seguir", level: 2 as const }, { id: 'mais-sobre-modulos', text: "Mais sobre módulos", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"O sistema de módulos"}
      description={"adopt e relay — o que é público, onde mora cada módulo, e como isso se compara a CommonJS e a ECMAScript."}
      href={"/docs/modulos"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
