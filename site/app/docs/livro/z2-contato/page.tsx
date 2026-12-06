// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Como entrar em contato",
  description: "Como entrar em contato, relatar um erro do livro ou contribuir.",
};

const blocos: Bloco[] = [
  {"p": "** — do livro [DataForge: a linguagem de programação](/docs/livro), página 669 do PDF."},
  {"p": "Este livro e a linguagem que ele ensina estão vivos: a linguagem recebe correções e recursos novos, e o livro é recomposto a partir dela. A sua leitura pode melhorar os dois."},
  {"h2": "Onde encontrar a linguagem"},
  {"table": {"head": ["Para", "Onde"], "rows": [["a documentação completa, com exemplos que rodam no navegador", "`https://dataforge-lang-phi.vercel.app`"], ["o código-fonte, os exercícios e os projetos", "`https://github.com/estevam5s/DataForge`"], ["instalar pelo gerenciador de pacotes do Python", "`pip install dataforge-lang`"]]}},
  {"h2": "Relatar um erro"},
  {"p": "Se um exemplo do livro não funcionar na sua máquina, se uma explicação estiver errada ou confusa, ou se a linguagem se comportar de um jeito que a documentação não descreve, abra uma *issue* no repositório. Um bom relato tem quatro partes:"},
  {"list": ["**O que você fez**: o programa mínimo que mostra o problema, de preferência com menos de dez linhas.", "**O que aconteceu**: a saída completa, incluindo a mensagem de erro inteira.", "**O que você esperava**: e por quê.", "**O ambiente**: a saída de `dataforge --version` e o sistema operacional."]},
  {"p": "Um relato com essas quatro partes quase sempre vira uma correção, e cada correção ganha um teste automático, para que o mesmo erro não volte."},
  {"h2": "Sugerir, perguntar e contribuir"},
  {"p": "Sugestões de recursos, perguntas sobre a linguagem e propostas de melhoria são bem-vindas pelo mesmo repositório. Para contribuir com código ou documentação, o site tem uma página com o guia de contribuição: como rodar os testes, como a documentação é gerada e o que precisa acompanhar uma mudança na linguagem."},
  {"h2": "Falar com o autor"},
  {"p": "Para assuntos que não cabem numa *issue* (uso da linguagem numa empresa ou numa sala de aula, palestras, parcerias), escreva para `contato@estevamsouza.com.br`."},
  {"p": "Obrigado pela leitura, e bons programas."},
  {"cards": [{"title": "← Anterior", "desc": "Sobre o autor", "href": "/docs/livro/z1-sobre-o-autor"}]},
];

const headings = [{ id: 'onde-encontrar-a-linguagem', text: "Onde encontrar a linguagem", level: 2 as const }, { id: 'relatar-um-erro', text: "Relatar um erro", level: 2 as const }, { id: 'sugerir-perguntar-e-contribuir', text: "Sugerir, perguntar e contribuir", level: 2 as const }, { id: 'falar-com-o-autor', text: "Falar com o autor", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Como entrar em contato"}
      description={"Como entrar em contato, relatar um erro do livro ou contribuir."}
      href={"/docs/livro/z2-contato"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
