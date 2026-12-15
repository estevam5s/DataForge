// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/iot_zynio.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Atividade e falhas",
  description: "Quem fez o quê e se deu certo: os filtros da Atividade, as falhas agrupadas com a dica do Zynio, e um relatório do dia.",
};

const blocos: Bloco[] = [
  {"p": "Toda ação no escritório vira uma linha na Atividade — do painel, da Alexa, da agenda, da API. É dela que saem as respostas a *quem ligou*, *o que falhou hoje* e *por que este ar não obedece*."},
  {"table": {"head": ["Campo", "O que é"], "rows": [["`quando`", "segundos desde 1970"], ["`aparelho_id`, `aparelho_nome`", "o ar (vazio em ações que não são de ar)"], ["`acao`", "o texto, como `Ligar: Frio 21° · ventilação auto` ou `Desligar`"], ["`ok`", "1 deu certo, 0 falhou"], ["`detalhe`", "o motivo da falha"], ["`origem`, `usuario`", "de onde veio (`painel`, `api`, `alexa`, `agenda`…) e quem"]]}},
  {"h2": "Os filtros"},
  { code: `adopt Arcane.Zynio as Zynio
adopt Arcane.Time as Tempo

z := Zynio.simulador()
z.ligar(2, 21, "frio")
z.desligar(1)
z.desconectar(3)
monitor:
    z.ligar(3)
handle Error as e:
    out $"falhou: {e.detalhe}"

hoje := Tempo.timestamp() - 86400
out len(z.atividade(50))                                // as últimas 50
out z.atividade(10, 2)[0]["acao"]                       // só o ar 2
out len(z.atividade(50, falhas := yes))                 // só as que falharam
out len(z.atividade(50, busca := "diretor"))            // texto, ar ou origem
out len(z.atividade(50, de := hoje, origem := "api"))   // de ontem para cá, pela API

assert z.atividade(10, 2)[0]["acao"] is "Ligar: Frio 21° · ventilação auto"
assert len(z.atividade(50, falhas := yes)) is 1`, lang: 'df' },
  {"p": "`de` e `ate` aceitam segundos ou um `DateTime` da linguagem. A API devolve no máximo **500** linhas por pedido, e o módulo recusa um limite fora disso em vez de deixá-lo ser cortado em silêncio."},
  {"h2": "Quem ligou este ar"},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
assert z.ultima_ligada(2) is void           // nunca foi ligado aqui
z.ligar(2)
linha := z.ultima_ligada(2)
out $"{linha['aparelho_nome']}: {linha['acao']} por {linha['usuario'] ?? linha['origem']}"`, lang: 'df' },
  {"p": "No escritório de exemplo, os dois ares que começam ligados já têm a linha de quem os ligou (a agenda). `ultima_ligada` olha as últimas 100 ações do ar e devolve a última que **ligou com sucesso**. Para *desde quando*, prefira o campo `ligado_desde` do próprio ar — ele não depende de a ação estar entre as 100."},
  {"h2": "As falhas, agrupadas"},
  {"p": "Cem linhas de falha com o mesmo motivo são um problema só. `z.falhas(dias)` pede ao Zynio o agrupamento que a tela de Atividade mostra: o motivo, quantas vezes, os ares afetados — e, quando o Zynio reconhece o caso, a **dica** e a tela do painel onde se resolve."},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
z.desconectar(1)
cycle _ from 1 to 3:
    monitor:
        z.desligar(1)
    handle Error as e:
        pass_ := e

f := z.falhas(7)
out $"{f['total']} falhas em {f['dias']} dias"
cycle g in f["grupos"]:
    out $"{g['vezes']}x  {g['motivo']}  ({', '.join(g['ares'])})"
    given g["dica"] isnt void:
        out $"     → {g['dica']} (painel: {g['rota']})"
assert f["grupos"][0]["rota"] is "/transmissores"`, lang: 'df' },
  {"p": "No escritório de verdade, as três mais comuns costumam ser *Nenhum botão gravado para o modo frio* (falta gravar o controle), *o agente não respondeu a tempo* e *transmissor fora da rede local*."},
  {"h2": "O relatório do dia"},
  { code: `adopt Arcane.Zynio as Zynio
adopt Arcane.Time as Tempo
adopt Arcane.Collections as Col

z := Zynio.simulador()
z.ligar(2)
z.desligar(4)
z.ligar(3, 20)

linhas := z.atividade(500, de := Tempo.timestamp() - 86400)
falhas := linhas >> sift l: not l["ok"]
out $"{len(linhas)} ações nas últimas 24 h, {len(falhas)} com falha"

por_ar := Col.group_by(linhas >> sift l: l["aparelho_nome"] isnt void, "aparelho_nome")
cycle nome in sorted(por_ar.keys()):
    out $"  {nome}: {len(por_ar[nome])}"
// as 3 de agora, mais as 2 com que o escritório de exemplo começa
assert len(linhas) is 5 and len(falhas) is 0`, lang: 'df' },
];

const headings = [{ id: 'os-filtros', text: "Os filtros", level: 2 as const }, { id: 'quem-ligou-este-ar', text: "Quem ligou este ar", level: 2 as const }, { id: 'as-falhas-agrupadas', text: "As falhas, agrupadas", level: 2 as const }, { id: 'o-relatorio-do-dia', text: "O relatório do dia", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Atividade e falhas"}
      description={"Quem fez o quê e se deu certo: os filtros da Atividade, as falhas agrupadas com a dica do Zynio, e um relatório do dia."}
      href={"/docs/iot/zynio/atividade"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
