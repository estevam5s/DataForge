// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Prefácio",
  description: "Por que este livro existe, e o que ele promete a quem o lê.",
};

const blocos: Bloco[] = [
  {"p": "** — do livro [DataForge: a linguagem de programação](/docs/livro), página 22 do PDF."},
  {"p": "Este livro nasceu de uma pergunta simples: por que quem aprende a programar no Brasil precisa, ao mesmo tempo, aprender a programar e aprender inglês?"},
  {"p": "As linguagens de programação mais usadas do mundo foram desenhadas em inglês, e é natural que seja assim. Mas o resultado, para quem está começando, é uma barreira dupla. A mensagem de erro que deveria ensinar diz *\"TypeError: unsupported operand type(s) for +: 'int' and 'str'\"*, e a pessoa precisa decifrar o idioma antes de decifrar o problema. A documentação de uma biblioteca de análise de dados está em inglês, os exemplos estão em inglês, e o conceito (que é simples) fica escondido atrás de duas traduções."},
  {"p": "O DataForge é uma tentativa de remover a segunda barreira sem esconder a primeira. As palavras-chave da linguagem continuam curtas e em inglês (`given`, `cycle`, `action`), porque são poucas, porque se aprendem em uma tarde e porque aproximam o leitor das outras linguagens que ele vai encontrar. Mas as mensagens de erro, a biblioteca padrão, a documentação e este livro falam português, e falam com cuidado: cada mensagem de erro diz onde está o problema, desenha a linha com uma seta embaixo e termina com uma dica do que fazer."},
  {"h2": "Por que uma linguagem para dados"},
  {"p": "A segunda decisão que moldou a linguagem foi o seu foco. O DataForge é de propósito geral (dá para escrever um servidor web, um jogo de terminal ou um aplicativo de mesa), mas foi pensado para o trabalho que mais cresce no mercado brasileiro de tecnologia: **analisar, transformar e entender dados**. Por isso a linguagem tem pipelines (`>> sift`, `>> morph`, `>> distill`) na própria sintaxe, um tipo `Decimal` com literal próprio (`19.99d`) para que dinheiro nunca seja calculado com erro de ponto flutuante, uma tabela de dados (o Quadro) integrada aos verbos de consulta, e uma biblioteca com estatística, aprendizado de máquina, leitura de Excel e de Parquet, banco de dados e um framework de painéis."},
  {"h2": "Por que um livro"},
  {"p": "A documentação de uma linguagem responde \"como se faz\". Um livro pode responder \"por quê\": por que o `Float` erra em `0.1 + 0.2`, por que uma média pode mentir, por que um pipeline precisa ser idempotente, por que o interpretador desce a árvore do jeito que desce. Este livro tenta ensinar as duas coisas ao mesmo tempo, e usa o DataForge como veículo para ideias que valem para qualquer linguagem."},
  {"p": "Há também uma promessa que só um livro feito do jeito deste pode cumprir: **todo programa impresso aqui rodou**. A composição do livro executa cada exemplo com o interpretador da linguagem e imprime a saída verdadeira logo abaixo do código; se um exemplo falhar, o livro não é gerado. Isso teve uma consequência que eu não esperava. Escrever o livro **achou erros na própria linguagem**: uma média de quartis que discordava da mediana, um arquivo Parquet que se corrompia quando o tamanho comprimido empatava com o original, mensagens de erro que saíam em inglês. Cada um deles foi corrigido antes de o capítulo ser dado como pronto, e ganhou um teste automático para nunca mais voltar. O livro é, portanto, também uma parte da verificação da linguagem."},
  {"h2": "Como aproveitar"},
  {"p": "Digite os exemplos. Copiar e colar funciona, mas os erros que os dedos cometem ao digitar são os mesmos que você cometerá depois, e é melhor conhecê-los num exemplo pequeno, com a explicação ao lado. Faça os exercícios do fim de cada capítulo: eles foram escritos para exigir um passo além do que o texto mostrou. E quando uma mensagem de erro aparecer, leia-a inteira antes de voltar ao código. Ela foi escrita para você."},
  {"p": "Estevam Souza"},
  {"cards": [{"title": "← Anterior", "desc": "Agradecimentos", "href": "/docs/livro/00a-agradecimentos"}, {"title": "Próximo →", "desc": "Introdução", "href": "/docs/livro/00c-introducao"}]},
];

const headings = [{ id: 'por-que-uma-linguagem-para-dados', text: "Por que uma linguagem para dados", level: 2 as const }, { id: 'por-que-um-livro', text: "Por que um livro", level: 2 as const }, { id: 'como-aproveitar', text: "Como aproveitar", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Prefácio"}
      description={"Por que este livro existe, e o que ele promete a quem o lê."}
      href={"/docs/livro/00b-prefacio"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
