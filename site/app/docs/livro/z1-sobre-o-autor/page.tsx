// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Sobre o autor",
  description: "Quem escreveu o livro e a linguagem.",
};

const blocos: Bloco[] = [
  {"p": "** — do livro [DataForge: a linguagem de programação](/docs/livro), página 668 do PDF."},
  {"p": "**Estevam Souza** é desenvolvedor de software no Brasil e o criador do DataForge. Escreveu a linguagem, o interpretador, a biblioteca padrão, as ferramentas e o site de documentação, e é o autor deste livro."},
  {"p": "O seu trabalho diário é construir produtos de software como serviço (SaaS) para pequenas e médias empresas: sistemas de gestão, painéis de indicadores, automações e integrações com pagamentos e bancos de dados, publicados na nuvem. Foi desse trabalho, e da distância que ele via entre as ferramentas de dados disponíveis e quem precisava usá-las em português, que nasceu a ideia de uma linguagem com pipelines na sintaxe, dinheiro exato por padrão e mensagens de erro que explicam o que fazer."},
  {"p": "Ele acredita que uma ferramenta só é boa quando diz a verdade sobre si mesma, e por isso o DataForge documenta os seus limites com o mesmo cuidado com que documenta os seus recursos, e este livro executa cada programa que imprime."},
  {"cards": [{"title": "← Apêndice H", "desc": "Glossário", "href": "/docs/livro/h-glossario"}, {"title": "Próximo →", "desc": "Como entrar em contato", "href": "/docs/livro/z2-contato"}]},
];

const headings: never[] = [];

export default function Pagina() {
  return (
    <DocPage
      title={"Sobre o autor"}
      description={"Quem escreveu o livro e a linguagem."}
      href={"/docs/livro/z1-sobre-o-autor"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
