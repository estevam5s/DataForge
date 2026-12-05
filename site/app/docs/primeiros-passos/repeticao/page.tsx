// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/primeiros_passos_avancado.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Repetir",
  description: "cycle para contar e percorrer, persist para repetir enquanto for verdade.",
};

const blocos: Bloco[] = [
  {"p": "Repetir é a razão de existir do computador: ele faz a mesma coisa mil vezes sem cansar e sem errar. Há duas formas, e a escolha é a pergunta que você está fazendo."},
  {"table": {"head": ["Pergunta", "Use"], "rows": [["*“faça isto para cada número de 1 a 10”*", "`cycle i from 1 to 10`"], ["*“faça isto para cada item da lista”*", "`cycle item in lista`"], ["*“faça isto enquanto for verdade”*", "`persist condicao`"]]}},
  { code: `// A tabuada do 7 — 'from ... to' inclui as DUAS pontas.
cycle i from 1 to 10:
    out $"7 x {i} = {7 * i}"

// Somar uma lista, item por item.
total := 0
cycle preco in [10, 25, 7]:
    total += preco
assert total is 42

// Dobrar ate passar de 1000.
n := 1
passos := 0
persist n smaller 1000:
    n := n * 2
    passos += 1
out $"{passos} dobras: {n}"
assert n is 1024`, lang: 'df' },
  {"h2": "Parar antes, ou pular"},
  { code: `// 'halt' sai do laco; 'skip' pula para a proxima volta.
primeiro_par := void
cycle n in [7, 3, 8, 5, 10]:
    given n % 2 isnt 0:
        skip
    primeiro_par := n
    halt
assert primeiro_par is 8`, lang: 'df' },
  {"callout": {"tipo": "atencao", "titulo": "O laço que nunca termina", "texto": "Um `persist` cuja condição nunca fica falsa roda para sempre — o programa parece travado. Confira que alguma coisa **dentro** do laço muda a condição. Ctrl+C interrompe."}},
  {"h2": "Contar para trás, e de dois em dois"},
  { code: `regressiva := []
cycle i from 5 to 1 step -1:
    regressiva.append(i)
assert regressiva is [5, 4, 3, 2, 1]

pares := []
cycle i from 0 to 10 step 2: pares.append(i)
assert pares is [0, 2, 4, 6, 8, 10]`, lang: 'df' },
  {"p": "Quando o corpo do laço é uma instrução só, ela pode ficar na mesma linha do `:`, como no segundo laço."},
  {"h2": "Os três padrões que mais aparecem"},
  {"p": "Quase todo laço faz uma destas três coisas: **somar**, **contar** ou **achar o maior**. Repare que a variável nasce **antes** do laço:"},
  { code: `vendas := [120, 340, 90, 500, 210]

total := 0
acima_de_200 := 0
maior := vendas[0]
cycle v in vendas:
    total += v
    given v bigger 200: acima_de_200 += 1
    given v bigger maior: maior := v

assert total is 1260
assert acima_de_200 is 3
assert maior is 500`, lang: 'df' },
  {"h2": "Laço dentro de laço"},
  { code: `tabela := []
cycle linha from 1 to 3:
    cycle coluna from 1 to 3:
        tabela.append(linha * coluna)
assert tabela is [1, 2, 3, 2, 4, 6, 3, 6, 9]`, lang: 'df' },
  {"h2": "Sair dos dois laços de uma vez"},
  {"p": "`halt` sai só do laço **mais de dentro**. Para sair do de fora, dê um nome a ele com `as` e escreva o nome depois do `halt`:"},
  { code: `matriz := [[3, 8, 1], [9, 4, 7], [2, 6, 5]]
achado := void
cycle linha in matriz as linhas:
    cycle numero in linha:
        given numero bigger 8:
            achado := numero
            halt linhas
assert achado is 9`, lang: 'df' },
  {"p": "O mesmo vale para `skip linhas`, que abandona a linha inteira e passa para a próxima. Veja mais em [Laços](/docs/lacos)."},
  {"p": "Próximo: [Listas e vaults](/docs/primeiros-passos/colecoes)."},
];

const headings = [{ id: 'parar-antes-ou-pular', text: "Parar antes, ou pular", level: 2 as const }, { id: 'contar-para-tras-e-de-dois-em-dois', text: "Contar para trás, e de dois em dois", level: 2 as const }, { id: 'os-tres-padroes-que-mais-aparecem', text: "Os três padrões que mais aparecem", level: 2 as const }, { id: 'laco-dentro-de-laco', text: "Laço dentro de laço", level: 2 as const }, { id: 'sair-dos-dois-lacos-de-uma-vez', text: "Sair dos dois laços de uma vez", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Repetir"}
      description={"cycle para contar e percorrer, persist para repetir enquanto for verdade."}
      href={"/docs/primeiros-passos/repeticao"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
