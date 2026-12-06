// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/gramatica_doc.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Gramática — Módulos",
  description: "3 produções: adopt, relay e mark. Cada exemplo é aceito pelo parser.",
};

const blocos: Bloco[] = [
  {"p": "Três palavras ligam arquivos: `adopt` traz, `relay` declara o que sai, e `mark` aplica um decorador."},
  {"table": {"head": ["Produção", "Nós que ela produz"], "rows": [["`adopt`", "`AdoptStatement`, `AdocaoDinamica`"], ["`relay`", "`RelayStatement`"], ["`mark`", "`MarkDecorator`"]]}},
  {"h2": "adopt"},
  { code: `adocao        = "adopt" caminho [ "as" nome ]
              | "adopt" caminho "." "{" nome { "," nome } "}"
              | "adopt" "{" nome "as" nome { "," … } "}" "from" caminho
              | "adopt" "*" "from" caminho ;
caminho       = nome { "." nome } | ( "./" | "../" | "@/" ) segmento { "/" segmento } ;
adocao_dinamica = "adopt" "(" expressao ")" ;     (* expressao: o modulo em execucao *)`, lang: 'text' },
  { code: `adopt Arcane.Math as M
adopt Arcane.Math.{sqrt, floor}
adopt {sqrt as raiz} from Arcane.Math
adopt * from Arcane.Math
m := adopt("Arcane.Math")`, lang: 'df' },
  {"callout": {"tipo": "nota", "titulo": "O que engana", "texto": "`@/` comeca na pasta do forge.toml. `adopt * from` poe no escopo todo nome exportado. `adopt(expr)` resolve em execucao, a partir do arquivo que o escreve, e devolve o mesmo modulo que o `adopt` estatico (carrega uma vez)."}},
  {"h2": "relay"},
  { code: `exportacao    = "relay" saida { "," saida } | "relay" "from" caminho
              | "relay" "{" nome [ "as" nome ] { "," … } "}" "from" caminho ;
saida         = nome [ "as" nome ] ;`, lang: 'text' },
  { code: `action novo():
    yield 1
relay novo, novo as antigo`, lang: 'df' },
  {"callout": {"tipo": "nota", "titulo": "O que engana", "texto": "Com `relay`, só o que está listado sai do módulo. `novo as antigo` exporta o mesmo objeto com outro nome — é como se renomeia sem quebrar quem usa o nome velho, e o `dataforge abi` concorda."}},
  {"h2": "mark"},
  { code: `decorador     = "mark" "@" expressao NEWLINE ( acao | blueprint ) ;`, lang: 'text' },
  { code: `action dec(f):
    yield f
mark @dec
action h():
    yield 1`, lang: 'df' },
  {"callout": {"tipo": "nota", "titulo": "O que engana", "texto": "Um decorador que devolve `void` não substitui o alvo."}},
  {"p": "Estas produções saem de `dataforge/gramatica.py`. No terminal: `dataforge gramatica modulos`. Volte para [a gramática](/docs/referencia/gramatica)."},
];

const headings = [{ id: 'adopt', text: "adopt", level: 2 as const }, { id: 'relay', text: "relay", level: 2 as const }, { id: 'mark', text: "mark", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Gramática — Módulos"}
      description={"3 produções: adopt, relay e mark. Cada exemplo é aceito pelo parser."}
      href={"/docs/referencia/gramatica/modulos"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
