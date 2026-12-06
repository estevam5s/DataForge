// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Sobre o livro",
  description: "Como o livro foi composto: cada exemplo executado, e a saída impressa é a real.",
};

const blocos: Bloco[] = [
  {"p": "** — do livro [DataForge: a linguagem de programação](/docs/livro), página 35 do PDF."},
  {"p": "Esta página explica como o livro foi feito, como ler os exemplos e as convenções de escrita. Vale a pena lê-la antes do primeiro capítulo: ela é curta, e as convenções se repetem em todas as páginas."},
  {"h2": "Todo exemplo deste livro roda"},
  {"p": "Esta é a promessa central, e ela não depende de cuidado: depende de como o livro é feito. Cada programa impresso aqui foi gravado num arquivo e executado pelo interpretador do DataForge durante a composição do livro. O quadro marcado **Saída**, logo abaixo do código, é o que o interpretador imprimiu, e não uma transcrição feita à mão. Se um exemplo deixasse de funcionar, a composição pararia e o livro não seria gerado."},
  {"p": "Um exemplo:"},
  { code: `nome := "leitor"
out $"Olá, {nome}! Este programa rodou de verdade."
out 6 * 7`, lang: 'df' },
  {"p": "Quando um exemplo existe justamente para mostrar um erro, o quadro de saída diz com que código o programa terminou, e mostra a mensagem que o interpretador escreveu. Ler mensagens de erro é metade do ofício, e o DataForge se esforça para que elas digam o que fazer:"},
  { code: `precos := {"cafe": 4.5, "pao": 0.8}
out precos["café"]`, lang: 'df', title: `encerra com 1` },
  {"p": "Repare em três coisas nessa mensagem, porque elas se repetem no livro inteiro: ela aponta o arquivo, a linha e a coluna; desenha o trecho com uma seta embaixo do problema; e termina com uma dica. A chave pedida tinha acento, e as que existiam não."},
  {"p": "Alguns blocos são marcados com o nome de um arquivo. Eles formam um programa de vários arquivos: os que são módulos são gravados lado a lado, e o programa principal os adota. Blocos de linha de comando aparecem com fundo escuro, e as linhas que começam com `$` também foram executadas, com a saída real abaixo delas."},
  {"h2": "Convenções"},
  {"table": {"head": ["Forma", "Significa"], "rows": [["`cycle`, `given`, `action`", "código, palavras da linguagem, nomes de arquivo"], ["**negrito**", "um termo definido naquele ponto, ou um alerta"], ["*itálico*", "ênfase, ou termo de outra língua"], ["`Arcane.Math`", "um módulo da biblioteca padrão"], ["`dataforge check`", "um comando de terminal"]]}},
  {"p": "Os nomes da linguagem são em inglês curto (`given`, `cycle`, `yield`), e os nomes da biblioteca e das mensagens são em português. Os exemplos usam nomes em português para tudo o que é do programa (`total`, `pedidos`, `calcular_media`), porque é assim que se escreve DataForge no dia a dia."},
  {"h2": "Como o livro é composto"},
  {"p": "O texto de cada capítulo é escrito em Markdown, com os programas entre cercas de código. Um programa de composição percorre os capítulos na ordem e, para cada bloco de código DataForge:"},
  {"list": ["grava o código num arquivo, numa pasta temporária própria do capítulo;", "executa esse arquivo com o interpretador da linguagem, exatamente como o leitor faria com `dataforge run`;", "compara o código de saída do programa com o esperado (zero, ou o código declarado para os exemplos que mostram um erro) e **para a composição** se eles diferirem;", "insere a saída verdadeira logo abaixo do código."]},
  {"p": "Os blocos de terminal são executados linha a linha da mesma forma, e as páginas que os exemplos de painéis desenham são fotografadas por um navegador sem janela, para que as imagens também sejam as reais. Os apêndices A, B, D, E e F são gerados a partir do código-fonte da linguagem: a lista de palavras reservadas, a gramática, as funções embutidas, os módulos e os comandos que aparecem neles são os que o interpretador conhece."},
  {"p": "O resultado é que este livro não pode afirmar sobre a linguagem algo que ela não faça. Se a linguagem mudar, a próxima composição mostra a diferença: um exemplo que deixou de funcionar para tudo, e um que mudou de saída aparece com a saída nova."},
  {"h2": "A versão"},
  {"p": "Os programas deste livro foram executados com esta versão do DataForge:"},
  { code: `$ dataforge --version`, lang: 'bash' },
  {"p": "O número do Python que aparece na segunda linha é o da máquina em que o livro foi composto; qualquer Python a partir do 3.10 executa os mesmos programas."},
  {"h2": "O código e a documentação na internet"},
  {"p": "O código-fonte da linguagem, os 408 exercícios resolvidos e os projetos de exemplo estão no repositório público do projeto, e a documentação completa, com um botão para executar os exemplos no próprio navegador, está no site da linguagem. Os endereços estão na página **Como entrar em contato**, no fim do livro."},
  {"h2": "O que você precisa"},
  {"p": "Um computador com macOS, Linux ou Windows, Python 3.10 ou mais novo (o instalador cuida disso), um editor de texto e vontade de digitar. Copiar e colar funciona, mas digitar ensina: os erros que os dedos cometem são os mesmos que você vai cometer depois, e é melhor conhecê-los aqui."},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 3 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Anterior", "desc": "A estrutura do livro", "href": "/docs/livro/00e-estrutura"}, {"title": "Capítulo 1 →", "desc": "O que é uma linguagem de programação", "href": "/docs/livro/01-linguagens"}]},
];

const headings = [{ id: 'todo-exemplo-deste-livro-roda', text: "Todo exemplo deste livro roda", level: 2 as const }, { id: 'convencoes', text: "Convenções", level: 2 as const }, { id: 'como-o-livro-e-composto', text: "Como o livro é composto", level: 2 as const }, { id: 'a-versao', text: "A versão", level: 2 as const }, { id: 'o-codigo-e-a-documentacao-na-internet', text: "O código e a documentação na internet", level: 2 as const }, { id: 'o-que-voce-precisa', text: "O que você precisa", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Sobre o livro"}
      description={"Como o livro foi composto: cada exemplo executado, e a saída impressa é a real."}
      href={"/docs/livro/00f-sobre-o-livro"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
