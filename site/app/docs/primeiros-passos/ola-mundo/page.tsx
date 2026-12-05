// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/primeiros_passos_avancado.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Olá, mundo — de verdade",
  description: "O que acontece quando você roda um arquivo: a linha, a ordem, e o que 'out' faz.",
};

const blocos: Bloco[] = [
  {"p": "Um programa é uma lista de instruções que o computador executa **de cima para baixo**, uma de cada vez. O primeiro programa de toda linguagem mostra um texto na tela — e aqui isso se escreve com `out`."},
  { code: `out "Ola, mundo!"
out "Esta e a segunda linha."
out 2 + 3
out "o dobro de", 21, "e", 21 * 2`, lang: 'df', title: `ola.df` },
  { code: `dataforge run ola.df`, lang: 'bash' },
  {"table": {"head": ["Você escreveu", "Sai na tela", "Porque"], "rows": [["`out \"Ola, mundo!\"`", "`Ola, mundo!`", "o texto entre aspas sai como está"], ["`out 2 + 3`", "`5`", "sem aspas, é uma **conta**, e o resultado sai"], ["`out \"a\", 1`", "`a 1`", "a vírgula separa várias coisas, com um espaço entre elas"]]}},
  {"callout": {"tipo": "dica", "titulo": "Aspas mudam tudo", "texto": "`out \"2 + 3\"` mostra `2 + 3`; `out 2 + 3` mostra `5`. Entre aspas é **texto**, e o texto não é calculado. É a primeira distinção de toda linguagem, e a que mais confunde no começo."}},
  {"h2": "Comentários"},
  { code: `// Tudo depois de // e comentario: o computador ignora.
// Serve para quem LE o codigo — inclusive voce, daqui a um mes.
out "so esta linha roda"   // e aqui tambem pode`, lang: 'df' },
  {"h2": "Juntar texto e valor"},
  {"p": "Um texto que começa com `$` pode carregar contas entre chaves. É a forma de montar uma frase com números sem emendar pedaços com vírgula:"},
  { code: `nome := "Ana"
pontos := 42
out $"{nome} fez {pontos} pontos, o dobro seria {pontos * 2}"
out $"com duas casas: {pontos / 7:.2f}"

frase := $"{nome}: {pontos}"
assert frase is "Ana: 42"`, lang: 'df' },
  {"table": {"head": ["Forma", "Sai", "Para quê"], "rows": [["`$\"total {t}\"`", "`total 30`", "o valor entra no meio do texto"], ["`$\"{v:.2f}\"`", "`6.00`", "número com duas casas depois da vírgula"], ["`\"a\" + \"b\"`", "`ab`", "juntar dois textos"], ["`\"-\" * 5`", "`-----`", "repetir um texto"]]}},
  {"h2": "Texto de várias linhas"},
  {"p": "Aspas simples não cruzam a linha. Para um bloco de texto — uma mensagem longa, um menu —, use três aspas:"},
  { code: `menu := """1 - Cadastrar
2 - Listar
3 - Sair"""
out menu
assert len(menu.split("\\n")) is 3`, lang: 'df' },
  {"h2": "Pratique"},
  {"p": "Escreva um programa que mostre um recibo de três linhas: o nome do produto, a quantidade e o total. Compare com este:"},
  { code: `produto := "Cafe"
quantidade := 3
preco := 18.5
out $"Produto: {produto}"
out $"Quantidade: {quantidade}"
out $"Total: R$ {quantidade * preco:.2f}"
assert $"{quantidade * preco:.2f}" is "55.50"`, lang: 'df', title: `recibo.df` },
  {"p": "Próximo: [Variáveis e contas](/docs/primeiros-passos/variaveis-e-contas)."},
];

const headings = [{ id: 'comentarios', text: "Comentários", level: 2 as const }, { id: 'juntar-texto-e-valor', text: "Juntar texto e valor", level: 2 as const }, { id: 'texto-de-varias-linhas', text: "Texto de várias linhas", level: 2 as const }, { id: 'pratique', text: "Pratique", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Olá, mundo — de verdade"}
      description={"O que acontece quando você roda um arquivo: a linha, a ordem, e o que 'out' faz."}
      href={"/docs/primeiros-passos/ola-mundo"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
