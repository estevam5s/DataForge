// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/iot_zynio.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Rotinas: o ar esquecido ligado",
  description: "Um programa que desliga o que ficou ligado depois do expediente — e quando é melhor deixar a agenda do próprio Zynio fazer isso.",
};

const blocos: Bloco[] = [
  {"p": "O caso que justifica automação num escritório: alguém sai às 18h e o ar da sala de reunião fica ligado até a manhã seguinte. Há dois jeitos de resolver, e a escolha não é de gosto."},
  {"table": {"head": ["", "Agenda do Zynio", "Um programa DataForge"], "rows": [["onde roda", "no servidor do Zynio", "numa máquina sua, por cron ou systemd"], ["se a máquina desligar", "continua", "**não roda**"], ["lógica", "horário fixo", "qualquer uma: há quanto tempo, quem ligou, feriado, sala vazia"], ["chave", "nenhuma", "`controle`"]]}},
  {"p": "Para \"desligar tudo às 19h nos dias úteis\", use **Rotinas → Agenda** no painel: não depende de computador nenhum ligado. O programa vale quando a regra pede julgamento — por exemplo, desligar só o que está ligado há mais de duas horas fora do expediente."},
  {"h2": "O programa"},
  { code: `adopt Arcane.Zynio as Zynio
adopt Arcane.Time as Tempo

z := Zynio.do_ambiente()
steady LIMITE_HORAS := 2
steady FIM_DO_EXPEDIENTE := 18

agora := Tempo.timestamp()
hora := int(Tempo.format(Tempo.from_timestamp(agora), "%H"))
fora_do_horario := hora bigger_eq FIM_DO_EXPEDIENTE or hora smaller 7

esquecidos := z.ligados() >> sift a: a["ligado_desde"] isnt void and (agora - a["ligado_desde"]) / 3600 bigger_eq LIMITE_HORAS

given not fora_do_horario:
    out $"{hora}h: dentro do expediente, nada a fazer."
orif len(esquecidos) is 0:
    out "nada esquecido ligado."
otherwise:
    desligados := 0
    cycle ar in esquecidos:
        monitor:
            z.desligar(ar["id"])
            desligados += 1
            out $"desligado: {ar['nome']} (ligado há {Tempo.humanize(agora - ar['ligado_desde'])})"
        handle Error as e:
            out $"não chegou a {ar['nome']}: {e.status} {e.detalhe}"
    out $"{desligados} de {len(esquecidos)} desligados."`, lang: 'df', title: `esquecidos.df` },
  {"p": "Sem `ZYNIO_CHAVE` o programa roda contra o simulador — é assim que ele é conferido antes de ganhar uma chave de verdade. Um erro num ar não para os outros: o `monitor` fica **dentro** do laço."},
  {"h2": "Agendar"},
  { code: `# crontab -e — a cada 30 minutos, das 18h às 23h, nos dias úteis
*/30 18-23 * * 1-5  ZYNIO_CHAVE="zyn_…" /usr/local/bin/dataforge run /opt/zynio/esquecidos.df >> /var/log/esquecidos.log 2>&1`, lang: 'bash' },
  {"p": "O cron tem um `PATH` mínimo: escreva o caminho inteiro do `dataforge` (`which dataforge`). E a chave no crontab é um segredo num arquivo — num servidor, prefira um `EnvironmentFile=` do systemd com permissão 600 (`dataforge devops systemd` gera a unidade)."},
  {"callout": {"tipo": "atencao", "titulo": "Cuidado com a trava", "texto": "Uma rotina que roda a cada 5 minutos e desliga um ar que alguém acabou de religar vira um cabo de guerra — e cada troca conta na trava do compressor (409). O limite de horas no programa existe para isso: ele só age no que está ligado há tempo."}},
];

const headings = [{ id: 'o-programa', text: "O programa", level: 2 as const }, { id: 'agendar', text: "Agendar", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Rotinas: o ar esquecido ligado"}
      description={"Um programa que desliga o que ficou ligado depois do expediente — e quando é melhor deixar a agenda do próprio Zynio fazer isso."}
      href={"/docs/iot/zynio/rotinas"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
