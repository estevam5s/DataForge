// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/iot_zynio.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Ler o escritório",
  description: "Os ares e seus campos, as salas, o painel — e o programa que diz quais estão ligados, desde quando e por quem.",
};

const blocos: Bloco[] = [
  {"p": "Tudo aqui funciona com uma chave de nível `leitura`. Nada muda no escritório."},
  {"table": {"head": ["Método", "Devolve"], "rows": [["`z.ares()`", "todos os ares que a chave enxerga"], ["`z.ar(id)`", "um ar (404 se não existe ou a chave não o enxerga)"], ["`z.procurar(texto)`", "o ar cujo nome contém o texto — e recusa quando casa com mais de um"], ["`z.ligados()`", "só os ligados"], ["`z.salas()`", "as salas (no painel, *projetos*)"], ["`z.cenas()` · `z.zonas()` · `z.fluxos()`", "o que existe para executar"], ["`z.painel()`", "o resumo da tela inicial, com os totais"], ["`z.atividade(…)` · `z.falhas(dias)`", "ver [Atividade e falhas](/docs/iot/zynio/atividade)"]]}},
  {"h2": "Os campos de um ar"},
  {"p": "Os que um programa usa — a API devolve mais (marca, ids da Alexa, quantos botões gravados):"},
  {"table": {"head": ["Campo", "O que é"], "rows": [["`id`, `nome`", "o ar"], ["`projeto_id`, `projeto_nome`", "a sala"], ["`ligado`", "**0 ou 1** — o último comando que saiu, não uma leitura do aparelho"], ["`modo`, `temperatura`, `ventilador`", "o último ajuste"], ["`temp_min`, `temp_max`", "a faixa que **este** ar aceita"], ["`ligado_desde`", "segundos desde 1970, ou `void` se desligado"], ["`hub_online`", "se o transmissor da sala está na rede agora"], ["`potencia_w`", "a potência cadastrada, para estimar consumo"]]}},
  {"callout": {"tipo": "atencao", "titulo": "`ligado` é inteiro", "texto": "A API devolve `0` e `1`, e o simulador também. Escreva `given ar[\"ligado\"]:` — e não `ar[\"ligado\"] is yes`, que é sempre falso, porque em DataForge `1 is yes` é `no`."}},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
ar := z.procurar("diretor")
out $"{ar['nome']} na sala {ar['projeto_nome']}: {Zynio.descrever(ar)}"
out $"aceita de {ar['temp_min']}° a {ar['temp_max']}°"
assert ar["ligado"] is 0 and ar["ligado_desde"] is void

// "ar d" casa com os quatro: procurar() recusa em vez de escolher.
monitor:
    z.procurar("ar d")
handle Error as e:
    out e.message`, lang: 'df' },
  {"h2": "O programa: quais estão ligados"},
  {"p": "A pergunta mais comum, respondida inteira: quais estão ligados, desde quando, quem ligou — e quais estão com o transmissor fora da rede, onde \"ligado\" pode não ser verdade."},
  { code: `adopt Arcane.Zynio as Zynio
adopt Arcane.Time as Tempo
adopt Arcane.Collections as Col

z := Zynio.do_ambiente()
out z

action desde_quando(ar):
    given ar["ligado_desde"] is void:
        yield "sem registro de quando foi ligado"
    ha := Tempo.humanize(Tempo.timestamp() - ar["ligado_desde"])
    quando := Tempo.format(Tempo.from_timestamp(ar["ligado_desde"]), "%d/%m %H:%M")
    linha := z.ultima_ligada(ar["id"])
    quem := (linha["usuario"] ?? linha["origem"]) given linha isnt void otherwise "?"
    yield $"ligado em {quando} (há {ha}) por {quem}"

ares := z.ares()
ligados := ares >> sift a: a["ligado"]
out $"== {len(ligados)} de {len(ares)} ares ligados =="
cycle ar in ligados:
    out $"  {ar['nome']} ({ar['projeto_nome']}): {Zynio.descrever(ar)}"
    out $"      {desde_quando(ar)}"
    given ar["hub_online"] is 0:
        out "      ! transmissor fora da rede: o estado pode não ser o real"

out "== por sala =="
por_sala := Col.group_by(ares, "projeto_nome")
cycle sala in sorted(por_sala.keys()):
    n := len(por_sala[sala] >> sift a: a["ligado"])
    out $"  {sala}: {n} de {len(por_sala[sala])}"

assert len(ligados) is len(z.ligados())`, lang: 'df', title: `ares_ligados.df` },
  {"p": "Contra o escritório de verdade, a saída tem esta forma (dados reais, nomes de pessoas omitidos):"},
  { code: `== 4 de 9 ares ligados ==
  Ar dos devs (Devs): frio em 16°
      ligado em 18/11 15:25 (há 22d 7h) por painel
      ! transmissor fora da rede: o estado pode não ser o real
  Ar servidor (Sala Bancada): frio em 22°
      ligado em 02/12 16:29 (há 8d 6h) por …`, lang: 'text' },
  {"callout": {"tipo": "nota", "titulo": "Ligado há 22 dias?", "texto": "Provavelmente não. Alguém desligou pelo controle remoto — o infravermelho do controle não passa pelo Zynio —, e o transmissor da sala saiu da rede, então nem um comando novo corrigiria o estado. É exatamente o caso que o aviso de `hub_online` existe para mostrar."}},
  {"h2": "O painel"},
  { code: `adopt Arcane.Zynio as Zynio

t := Zynio.simulador().painel()["totais"]
out $"{t['ligados']} de {t['aparelhos']} ares ligados"
out $"{t['hubs_online']} de {t['hubs']} transmissores na rede"
out $"{t['comandos_24h']} comandos e {t['falhas_24h']} falhas nas últimas 24 h"
assert t["aparelhos"] is 4`, lang: 'df' },
  {"h2": "Quanto já gastou"},
  {"p": "`potencia_w` e `ligado_desde` dão uma **estimativa** — a potência nominal vezes o tempo ligado. O compressor não trabalha o tempo todo na potência cheia, então o número real costuma ser menor; para conta de luz, use os relatórios do painel, que usam a tarifa cadastrada."},
  { code: `adopt Arcane.Zynio as Zynio
adopt Arcane.Time as Tempo

z := Zynio.simulador()
steady TARIFA := 0.85                      // R$ por kWh: a sua tarifa
total := 0.0
cycle ar in z.ligados():
    horas := (Tempo.timestamp() - ar["ligado_desde"]) / 3600
    kwh := ar["potencia_w"] / 1000 * horas
    total += kwh * TARIFA
    out $"{ar['nome']}: {horas:.1f} h, até {kwh:.1f} kWh"
out $"no máximo R$ {total:.2f} desde que foram ligados"
assert total bigger 0`, lang: 'df' },
];

const headings = [{ id: 'os-campos-de-um-ar', text: "Os campos de um ar", level: 2 as const }, { id: 'o-programa-quais-estao-ligados', text: "O programa: quais estão ligados", level: 2 as const }, { id: 'o-painel', text: "O painel", level: 2 as const }, { id: 'quanto-ja-gastou', text: "Quanto já gastou", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Ler o escritório"}
      description={"Os ares e seus campos, as salas, o painel — e o programa que diz quais estão ligados, desde quando e por quem."}
      href={"/docs/iot/zynio/ler"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
