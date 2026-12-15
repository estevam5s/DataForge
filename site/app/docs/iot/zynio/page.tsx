// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/iot_zynio.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Zynio: o ar-condicionado pela API",
  description: "Arcane.Zynio liga a linguagem ao Zynio (Clima Escritório): ler os ares, comandar, receber avisos, e testar tudo sem escritório.",
};

const blocos: Bloco[] = [
  {"p": "O [Zynio](https://zynio.com.br) controla os ares-condicionados de um escritório por **infravermelho**: um transmissor em cada sala aprende os botões do controle original e os repete quando alguém pede, pelo painel, pela Alexa, por uma agenda ou pela API. `Arcane.Zynio` é a API dele dentro da linguagem."},
  {"p": "É IoT de um jeito diferente do resto desta seção. Com `Arcane.IoT` o programa fala com uma **placa** pelo cabo; aqui ele fala com um **serviço** pela internet, e o serviço fala com o hardware. Não há porta serial, firmware nem pino — há chave de API, status HTTP e um escritório que pode estar sem rede."},
  {"table": {"head": ["", "Arcane.IoT", "Arcane.Zynio"], "rows": [["do outro lado", "uma placa no cabo USB", "a API de app.zynio.com.br"], ["o hardware", "o que você ligou nos pinos", "ares de verdade, por infravermelho"], ["confirmação", "o pino tem valor para ler", "**nenhuma**: o infravermelho só vai num sentido"], ["sem o hardware", "`IoT.conectar_simulada`", "`Zynio.simulador()`"]]}},
  {"h2": "O primeiro programa"},
  { code: `adopt Arcane.Zynio as Zynio

// Sem chave, um escritório de mentira na memória: nada sai da máquina.
z := Zynio.simulador()
out z

cycle ar in z.ares():
    out $"{ar['nome']}: {Zynio.descrever(ar)}"

assert len(z.ligados()) is 2`, lang: 'df' },
  {"p": "Para o escritório de verdade, troque `Zynio.simulador()` por `Zynio.cliente()`, que lê a chave da variável `ZYNIO_CHAVE`. Ou use `Zynio.do_ambiente()`, que escolhe sozinho: o cliente real quando a variável existe, o simulador quando não existe — e **diz qual escolheu**, no `out z` e em `z.simulado`."},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.do_ambiente()
given z.simulado:
    out "sem ZYNIO_CHAVE: usando o simulador"
otherwise:
    out $"falando com {z.base}"`, lang: 'df' },
  {"callout": {"tipo": "atencao", "titulo": "Por que dizer qual escolheu", "texto": "Um programa que cai no simulador **calado** faz um \"desliguei os ares às 19h\" acontecer num escritório de mentira, todo dia, com a saída certinha. Por isso o simulador se apresenta como simulador, e nunca como um cliente \"com chave\"."}},
  {"h2": "O que o módulo cobre"},
  {"table": {"head": ["Frente", "O que é", "Página"], "rows": [["Leitura", "ares, salas, painel, atividade, falhas agrupadas", "[Ler o escritório](/docs/iot/zynio/ler)"], ["Comandos", "ligar, desligar, ajustar, sala, zona, cena, fluxo", "[Comandar os ares](/docs/iot/zynio/comandar)"], ["Webhooks de saída", "o Zynio avisa o seu servidor, com assinatura", "[Receber avisos](/docs/iot/zynio/webhooks)"], ["Ganchos", "uma URL que manda o ar obedecer, sem chave", "[Ganchos](/docs/iot/zynio/ganchos)"], ["MCP", "as mesmas ferramentas que Claude e Cursor usam", "[MCP](/docs/iot/zynio/mcp)"], ["Simulador", "o mesmo cliente, sem rede, para teste e CI", "[Testar sem escritório](/docs/iot/zynio/testar)"]]}},
  {"h2": "Por onde começar"},
  {"cards": [{"title": "A chave de API", "desc": "Criar, os três níveis, onde guardar — e o erro mais comum.", "href": "/docs/iot/zynio/chave"}, {"title": "Quais ares estão ligados", "desc": "O programa completo: desde quando, quem ligou, e o transmissor fora da rede.", "href": "/docs/iot/zynio/ler"}, {"title": "Esquecido ligado", "desc": "Uma rotina que desliga o que ficou ligado depois do expediente.", "href": "/docs/iot/zynio/rotinas"}, {"title": "Os limites", "desc": "O que a API não pode saber, e o que este módulo não faz.", "href": "/docs/iot/zynio/limites"}]},
];

const headings = [{ id: 'o-primeiro-programa', text: "O primeiro programa", level: 2 as const }, { id: 'o-que-o-modulo-cobre', text: "O que o módulo cobre", level: 2 as const }, { id: 'por-onde-comecar', text: "Por onde começar", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Zynio: o ar-condicionado pela API"}
      description={"Arcane.Zynio liga a linguagem ao Zynio (Clima Escritório): ler os ares, comandar, receber avisos, e testar tudo sem escritório."}
      href={"/docs/iot/zynio"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
