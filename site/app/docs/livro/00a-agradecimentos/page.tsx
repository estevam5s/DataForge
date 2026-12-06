// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Agradecimentos",
  description: "Os agradecimentos do livro DataForge: a linguagem de programação.",
};

const blocos: Bloco[] = [
  {"p": "** — do livro [DataForge: a linguagem de programação](/docs/livro), página 20 do PDF."},
  {"p": "Um livro sobre uma linguagem de programação é, antes de tudo, um livro sobre o trabalho de muita gente que nunca vai aparecer nele."},
  {"p": "Aos criadores e mantenedores do **Python**, sobre o qual o DataForge é construído, e cuja biblioteca padrão tornou possível escrever um interpretador inteiro, um servidor web, um leitor de Parquet e um algoritmo de criptografia sem nenhuma dependência externa. Aos autores das linguagens que vieram antes e emprestaram as suas melhores ideias a esta: o casamento de padrões do ML e do Rust, os pipelines do F# e do shell do Unix, os records imutáveis do Kotlin e do Java moderno, a clareza de mensagens de erro do Elm, que mostrou que um compilador pode ser gentil sem ser vago."},
  {"p": "Aos autores dos livros que ensinaram gerações a pensar sobre linguagens, interpretadores e programas, em especial *Structure and Interpretation of Computer Programs*, de Abelson e Sussman, e *Crafting Interpreters*, de Robert Nystrom, cuja influência está em cada capítulo da última parte."},
  {"p": "Às comunidades de software livre que publicam o seu trabalho para que qualquer pessoa aprenda com ele: o pandoc, o poppler e o Chromium, com que este livro foi composto; o Next.js e a Vercel, que hospedam o site da linguagem; e as centenas de pessoas que escrevem documentação, respondem perguntas e corrigem erros sem esperar nada em troca."},
  {"p": "A quem usa a linguagem, relata um erro ou sugere uma melhoria no repositório do projeto: cada relato vira uma correção, um teste que impede o erro de voltar, ou uma das armadilhas descritas no apêndice C, para que o próximo leitor não caia nela."},
  {"p": "E a você, que abriu este livro. Uma linguagem só existe de verdade quando alguém escreve programas nela."},
  {"cards": [{"title": "Próximo →", "desc": "Prefácio", "href": "/docs/livro/00b-prefacio"}]},
];

const headings: never[] = [];

export default function Pagina() {
  return (
    <DocPage
      title={"Agradecimentos"}
      description={"Os agradecimentos do livro DataForge: a linguagem de programação."}
      href={"/docs/livro/00a-agradecimentos"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
