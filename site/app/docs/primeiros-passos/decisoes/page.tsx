// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/primeiros_passos_avancado.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Decidir",
  description: "given, orif e otherwise — e as comparações que decidem.",
};

const blocos: Bloco[] = [
  {"p": "Decidir é fazer uma coisa **ou** outra dependendo de uma condição. Em DataForge: `given` (*se*), `orif` (*senão, se*) e `otherwise` (*senão*). O que está recuado embaixo de cada um só roda quando ele é escolhido."},
  { code: `nota := 7.5

given nota bigger_eq 9:
    conceito := "A"
orif nota bigger_eq 7:
    conceito := "B"
orif nota bigger_eq 5:
    conceito := "C"
otherwise:
    conceito := "D"

out $"nota {nota}: conceito {conceito}"
assert conceito is "B"`, lang: 'df' },
  {"h2": "As comparações"},
  {"table": {"head": ["Escreva", "Pergunta"], "rows": [["`a is b`", "são iguais?"], ["`a isnt b`", "são diferentes?"], ["`a bigger b` / `a smaller b`", "maior? menor?"], ["`a bigger_eq b` / `a smaller_eq b`", "maior ou igual? menor ou igual?"], ["`x in lista`", "está dentro?"], ["`c1 and c2` / `c1 or c2` / `not c`", "as duas? alguma? o contrário?"]]}},
  {"callout": {"tipo": "dica", "titulo": "A ordem dos `orif` importa", "texto": "O primeiro que for verdadeiro ganha, e os outros nem são olhados. Por isso a nota 9,5 cai em `A` e não em `B` — mesmo sendo, também, maior ou igual a 7."}},
  {"h2": "Numa linha só"},
  { code: `idade := 20
situacao := "maior" given idade bigger_eq 18 otherwise "menor"
assert situacao is "maior"`, lang: 'df' },
  {"h2": "Combinar condições"},
  {"table": {"head": ["Escreva", "É verdade quando"], "rows": [["`a and b`", "as duas são verdade"], ["`a or b`", "pelo menos uma é verdade"], ["`not a`", "`a` é mentira"], ["`x in lista`", "`x` está na lista (ou no texto, ou nas chaves do vault)"]]}},
  { code: `idade := 17
com_responsavel := yes
pode_entrar := idade bigger_eq 18 or com_responsavel
assert pode_entrar

fruta := "uva"
assert fruta in ["maca", "uva", "pera"]
assert not ("kiwi" in ["maca", "uva"])`, lang: 'df' },
  {"h2": "Corpo curto na mesma linha"},
  {"p": "Quando cada ramo tem uma instrução só, ela pode ficar na mesma linha do `:`. É a mesma coisa que o bloco recuado:"},
  { code: `action classificar(n):
    given n smaller 0: yield "negativo"
    orif n is 0: yield "zero"
    otherwise: yield "positivo"

assert classificar(-5) is "negativo"
assert classificar(0) is "zero"
assert classificar(8) is "positivo"`, lang: 'df' },
  {"h2": "Muitos casos: `match`"},
  {"p": "Uma escada de `orif` comparando a mesma coisa com valores diferentes fica mais clara como `match`:"},
  { code: `action dia(n):
    match n:
        point 1:
            yield "domingo"
        point 7:
            yield "sabado"
        point d when d bigger 1 and d smaller 7:
            yield "dia util"
        default:
            yield "nao e um dia"

assert dia(1) is "domingo"
assert dia(3) is "dia util"
assert dia(9) is "nao e um dia"`, lang: 'df' },
  {"callout": {"tipo": "dica", "titulo": "O nome criado num ramo existe depois", "texto": "Se você atribuir `rotulo := ...` dentro de `given` e também dentro de `otherwise`, `rotulo` pode ser usado depois do bloco. Esqueça um ramo, e o `dataforge check` avisa que o nome talvez não exista."}},
  {"p": "Próximo: [Repetir](/docs/primeiros-passos/repeticao)."},
];

const headings = [{ id: 'as-comparacoes', text: "As comparações", level: 2 as const }, { id: 'numa-linha-so', text: "Numa linha só", level: 2 as const }, { id: 'combinar-condicoes', text: "Combinar condições", level: 2 as const }, { id: 'corpo-curto-na-mesma-linha', text: "Corpo curto na mesma linha", level: 2 as const }, { id: 'muitos-casos-match', text: "Muitos casos: `match`", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Decidir"}
      description={"given, orif e otherwise — e as comparações que decidem."}
      href={"/docs/primeiros-passos/decisoes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
