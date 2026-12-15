// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/iot_zynio.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Zynio: os limites, e o que não fingir",
  description: "O que a API não tem como saber, o que o módulo deliberadamente não faz, e as armadilhas que custam tempo.",
};

const blocos: Bloco[] = [
  {"h2": "O que a API não tem como saber"},
  {"table": {"head": ["Limite", "Porque", "O que fazer"], "rows": [["se o ar está **mesmo** ligado", "infravermelho só vai num sentido; o ar não responde", "`ligado` é o último comando. Quem usa o controle remoto não avisa ninguém"], ["o estado com o transmissor fora", "sem rede, nenhum comando chega — nem um que corrija", "olhe `hub_online` antes de confiar no `ligado`"], ["o consumo exato", "a potência é nominal; o compressor cicla", "`potencia_w` × horas é um teto, não a conta"]]}},
  {"h2": "O que o módulo não faz, de propósito"},
  {"list": ["**Não reenvia comando.** Um \"ligar\" repetido conta duas vezes na trava do compressor. Retentativa é decisão de quem escreve o programa.", "**Não guarda a chave.** Ela vem do ambiente, ou de quem chama; nada é escrito em disco.", "**Não cai no simulador escondido.** `do_ambiente()` escolhe, mas `out z` e `z.simulado` dizem qual.", "**Não implementa as 35 ferramentas como métodos.** As que não têm método próprio estão a um `z.chamar(nome, {…})` de distância, com o esquema que `z.ferramentas()` descreve."]},
  {"h2": "Armadilhas que custam tempo"},
  {"table": {"head": ["Sintoma", "Causa"], "rows": [["o programa sempre mostra o escritório de exemplo", "`ZYNIO_CHAVE` não chega ao processo — ou a chave foi escrita no lugar do **nome** da variável. Ver [A chave](/docs/iot/zynio/chave)"], ["`ar[\"ligado\"] is yes` é sempre falso", "`ligado` é 0/1; use `given ar[\"ligado\"]:`"], ["o webhook nunca confere", "a assinatura foi calculada sobre o JSON relido, e não sobre `req[\"raw_body\"]`"], ["`Módulo 'Arcane.Zynio' não encontrado`", "o `dataforge` do PATH é uma instalação anterior ao módulo; `dataforge --version` e `which dataforge` dizem qual roda"], ["409 seguidos numa rotina", "a rotina disputa o ar com uma pessoa, ou repete o comando; espere minutos, não segundos"], ["424 em todos os ares de uma sala", "o transmissor ou o agente do escritório caiu — Infra → Agentes no painel"]]}},
  {"cards": [{"title": "Biblioteca: Arcane.Zynio", "desc": "Todas as funções e métodos, com as assinaturas.", "href": "/docs/biblioteca/zynio"}, {"title": "Segurança da informação", "desc": "Segredo no código, rotação, e a varredura.", "href": "/docs/seguranca/mapa"}]},
];

const headings = [{ id: 'o-que-a-api-nao-tem-como-saber', text: "O que a API não tem como saber", level: 2 as const }, { id: 'o-que-o-modulo-nao-faz-de-proposito', text: "O que o módulo não faz, de propósito", level: 2 as const }, { id: 'armadilhas-que-custam-tempo', text: "Armadilhas que custam tempo", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Zynio: os limites, e o que não fingir"}
      description={"O que a API não tem como saber, o que o módulo deliberadamente não faz, e as armadilhas que custam tempo."}
      href={"/docs/iot/zynio/limites"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
