// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Sobre a linguagem",
  description: "Este apêndice reúne, num lugar só, o que é o DataForge visto de fora:",
};

const blocos: Bloco[] = [
  {"p": "*Apêndice G* — do livro [DataForge: a linguagem de programação](/docs/livro), página 683 do PDF."},
  {"p": "Este apêndice reúne, num lugar só, o que é o DataForge visto de fora: de onde ele veio, que princípios guiam as suas decisões, o tamanho do que existe, e, com a mesma ênfase, **o que não existe**. Os números abaixo não foram escritos à mão: os blocos que os imprimem perguntam à própria linguagem."},
  {"h2": "A história"},
  {"p": "O DataForge começou como um interpretador pequeno, escrito em Python, para testar uma ideia: uma linguagem em que os dados descessem por um encanamento de transformações (`>> sift`, `>> morph`, `>> distill`) e em que as mensagens de erro falassem português. O primeiro registro no repositório público do projeto é de fevereiro de 2026."},
  {"p": "A partir daí, a linguagem cresceu em camadas. Primeiro o núcleo (o analisador léxico, o sintático, a árvore e o interpretador), depois os records, os enums e o casamento de padrões, depois o analisador estático e as ferramentas de linha de comando, depois a biblioteca padrão, o gerenciador de pacotes, o framework web e o de painéis. A versão **1.0.0** foi marcada em setembro de 2026, quando a linguagem passou a ter uma promessa de estabilidade escrita (o que pode e o que não pode mudar entre versões). A série **1.1** foi a primeira publicada no índice de pacotes do Python, com o nome `dataforge-lang`."},
  {"p": "Uma regra acompanhou todo o desenvolvimento e explica muito do que a linguagem é: **nenhuma afirmação sem prova que roda**. A documentação do site executa cada um dos seus blocos de código; este livro executa cada um dos seus programas; os 408 exercícios do repositório terminam com verificações automáticas. Foi essa regra que achou boa parte dos defeitos corrigidos ao longo do caminho."},
  {"h2": "A linguagem em números"},
  { code: `adopt Arcane.Ecossistema as Eco
adopt Arcane.Gramatica as G

n := Eco.numeros()
out $"módulos na biblioteca padrão:   {n["modulos"]}"
out $"símbolos nesses módulos:        {n["simbolos"]}"
out $"comandos da linha de comando:   {n["comandos"]}"
palavras := G.palavras()
out $"palavras reservadas:            {len(palavras["reservadas"])}"
out $"palavras contextuais:           {len(palavras["contextuais"])}"
out $"produções da gramática formal:  {len(G.producoes())}"
out $"módulos do núcleo:              {n["modulos_do_nucleo"]}"`, lang: 'df' },
  {"p": "As **palavras contextuais** (como `route`, `get` ou `type`) só são palavras da linguagem onde o que vem depois confirma; no resto do programa, continuam livres para serem usadas como nomes."},
  {"h2": "Os princípios"},
  {"p": "Toda linguagem é um conjunto de escolhas, e cada escolha tem um custo. As do DataForge seguem um punhado de princípios, e a própria linguagem os confere: o módulo `Arcane.Principios` lista cada um, com o veredito honesto de quanto ele é cumprido."},
  { code: `adopt Arcane.Principios as P

cycle p in P.principios():
    out $"{p["numero"]:>2}. {p["principio"]:<32} {p["veredito"]}"
out P.veredito()`, lang: 'df' },
  {"p": "O veredito não é \"dez de dez\", e não deve ser: um relatório que aprovasse todos os princípios seria a prova de que ninguém o leu. Em palavras, as escolhas que mais marcam a linguagem são estas:"},
  {"list": ["**Zero dependência no núcleo.** Tudo o que vem com a linguagem roda com o Python que está instalado. É o que permite instalar em uma rede fechada, num servidor antigo ou num computador de laboratório sem permissão de administrador.", "**Mensagens que dizem o que fazer.** Toda mensagem de erro aponta o arquivo, a linha e a coluna, desenha o trecho e termina com uma dica. Nenhuma mensagem cita um tipo do Python, que o usuário da linguagem não tem como procurar.", "**Seguro por padrão.** O valor de um usuário nunca vai cru para o SQL; a extração de um pacote recusa caminhos para fora da pasta; a desserialização de dados de fora recusa formatos que executam código; dinheiro tem um tipo exato com literal próprio.", "**Otimista na análise, rigoroso na execução.** O analisador estático só acusa o que consegue provar; um falso alarme ensina a desligar a verificação. A execução confere os tipos anotados em toda fronteira.", "**Não inventar que existe.** A documentação diz o que a linguagem não faz com a mesma clareza com que diz o que faz, e uma lista conferida do que falta faz parte da própria biblioteca."]},
  {"h2": "O que não existe"},
  {"p": "Saber os limites de uma ferramenta é tão importante quanto saber o que ela faz. Os do DataForge, na versão deste livro:"},
  {"list": ["**Não há compilação para código de máquina.** O DataForge é um interpretador de árvore, com uma etapa que transforma a árvore em funções Python uma única vez (o que o torna de 1,5 a 1,8 vez mais rápido). Laços numéricos pesados devem ir para o numpy, pela ponte com o Python, ou para uma função em C ou Rust, pela ponte nativa. Para entregar um programa, `dataforge empacotar` monta um único arquivo `.pyz` com o interpretador dentro — ele ainda precisa de um Python no destino.", "**O paralelismo de CPU usa processos.** Por causa do interpretador global do Python, `thread` e `parallel` sobrepõem entrada e saída, mas não contas. Para usar vários núcleos há `parallel processos:`, com a mesma forma do `parallel`, e `map_processos`.", "**A linguagem não sincroniza sozinha.** Duas threads que escrevem na mesma variável perdem atualizações; o analisador avisa, e os mutex, semáforos e canais do `Arcane.Concurrent` são a solução.", "**O HTTP/3 do framework web é para rede interna.** HTTPS, HTTP/2 e HTTP/3 ele fala (`Kiln.https`, `Kiln.http3`), mas a criptografia do QUIC é escrita à mão, sem tempo constante; a renovação automática de certificado e o trabalho de borda de um serviço público grande continuam sendo de um nginx ou de um Caddy na frente.", "**O interpretador não roda dentro do celular.** O APK que `dataforge mobile apk` monta é a casca nativa de um aplicativo que roda no servidor.", "**Não há ponte para a JVM além do Java.** As pontes cobrem Python, JavaScript, TypeScript, Rust, Go, C, C++ e Java; Kotlin e Scala compilados para `.class` não são lidos.", "**Não há alocador de memória próprio.** O controle disponível é o do coletor do Python (ligar, desligar, congelar), e não o da alocação."]},
  {"p": "A lista completa, conferida contra o código a cada execução dos testes, sai de `Arcane.Ecossistema.o_que_nao_existe()`."},
  {"h2": "Licença"},
  {"p": "O DataForge é software livre, distribuído sob a licença MIT: pode ser usado, copiado, modificado e redistribuído, inclusive em produtos comerciais, desde que o aviso de licença acompanhe as cópias."},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 2 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Apêndice F", "desc": "A linha de comando", "href": "/docs/livro/f-cli"}, {"title": "Apêndice H →", "desc": "Glossário", "href": "/docs/livro/h-glossario"}]},
];

const headings = [{ id: 'a-historia', text: "A história", level: 2 as const }, { id: 'a-linguagem-em-numeros', text: "A linguagem em números", level: 2 as const }, { id: 'os-principios', text: "Os princípios", level: 2 as const }, { id: 'o-que-nao-existe', text: "O que não existe", level: 2 as const }, { id: 'licenca', text: "Licença", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Sobre a linguagem"}
      description={"Este apêndice reúne, num lugar só, o que é o DataForge visto de fora:"}
      href={"/docs/livro/g-sobre-a-linguagem"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
