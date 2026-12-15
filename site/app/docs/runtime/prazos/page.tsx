// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/runtime_mais.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Prazos e relógios",
  description: "apos, a_cada e cancelar — sem uma thread por relógio.",
};

const blocos: Bloco[] = [
  {"p": "Um relógio por thread é o jeito ingênuo: mil temporizadores, mil threads dormindo. O laço guarda todos os prazos num **heap** e dorme até o mais próximo — mil temporizadores custam uma thread."},
  { code: `adopt Arcane.Laco as L

laco := L.novo()
batidas := []
no_cancelamento := {"n": 0}
relogio := L.a_cada(laco, 10, lambda => batidas.append("tique"))

action cancelar_relogio():
    L.cancelar(relogio)
    no_cancelamento["n"] := len(batidas)

L.apos(laco, 35, cancelar_relogio)
L.apos(laco, 80, lambda => L.parar(laco))
L.rodar(laco)

// Quantas batidas cabem em 35 ms depende do relógio da máquina (no
// Windows ele anda de 15 em 15 ms). O que o cancelamento promete é
// outra coisa: depois dele, nenhuma batida a mais.
assert len(batidas) bigger_eq 1
assert len(batidas) is no_cancelamento["n"]
assert L.cancelada(relogio)`, lang: 'df' },
  {"table": {"head": ["Função", "Faz"], "rows": [["`L.agendar(laco, acao)`", "na próxima volta"], ["`L.apos(laco, ms, acao)`", "uma vez, depois de `ms`"], ["`L.a_cada(laco, ms, acao)`", "a cada `ms`, até ser cancelado"], ["`L.cancelar(tarefa)`", "desmarca — vale para tarefa e para fibra"]]}},
  {"callout": {"tipo": "atencao", "titulo": "O prazo é um mínimo, não uma promessa", "texto": "`apos(laco, 10, f)` roda `f` **não antes** de 10 ms. Se o laço estiver ocupado com uma tarefa lenta, roda depois dela. `L.estatisticas(laco)[\"maior_atraso_ms\"]` mostra quanto o pior prazo atrasou — e um número alto ali quer dizer que alguma tarefa está bloqueando o laço."}},
];

const headings: never[] = [];

export default function Pagina() {
  return (
    <DocPage
      title={"Prazos e relógios"}
      description={"apos, a_cada e cancelar — sem uma thread por relógio."}
      href={"/docs/runtime/prazos"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
