// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/iot_zynio.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Comandar os ares",
  description: "Ligar, desligar e ajustar; a sala, a zona, a cena e o fluxo — e cada status com o que fazer.",
};

const blocos: Bloco[] = [
  {"p": "Comandos pedem chave de nível `controle`. Cada um é um `POST` que o Zynio transforma em infravermelho, e pode levar **até 8 segundos**: o pedido só volta quando o transmissor respondeu."},
  {"table": {"head": ["Método", "Faz"], "rows": [["`z.ligar(id, temperatura, modo, ventilador)`", "liga; o que não vier, usa o último ajuste"], ["`z.desligar(id)`", "desliga"], ["`z.temperatura(id, graus)`", "só a temperatura"], ["`z.estado(id, {…})`", "qualquer combinação de `ligado`, `temperatura`, `modo`, `ventilador`"], ["`z.botao(id, \"extra_swing\")`", "aperta um botão gravado do controle"], ["`z.ligar_sala(id)` · `z.desligar_sala(id)`", "todos os ares de uma sala"], ["`z.zona(id, {…})`", "um sinal só para ares iguais à vista do mesmo transmissor"], ["`z.executar_cena(id)` · `z.executar_fluxo(id, dados)`", "o que foi montado no painel"]]}},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
ar := z.procurar("reunião")
r := z.ligar(ar["id"], 22, "frio", "alta")
out Zynio.descrever(r)
assert r["ligado"] is 1 and r["temperatura"] is 22

z.temperatura(ar["id"], 24)
z.estado(ar["id"], {"modo": "seco"})
assert Zynio.descrever(z.ar(ar["id"])) is "seco em 24°"

feito := z.desligar_sala(1)
out $"{feito['desligados']} desligado(s) na sala 1, {len(feito['falhas'])} falha(s)"`, lang: 'df' },
  {"h2": "Recusado antes de sair da máquina"},
  {"p": "Valor impossível não gasta pedido: o módulo confere o modo (`frio`, `quente`, `ventilar`, `seco`, `auto`), a ventilação (`auto`, `baixa`, `media`, `alta`) e a temperatura (inteira, de 10° a 35°) antes de chamar a API. A faixa de **cada ar** (`temp_min` a `temp_max`) quem confere é o Zynio, e responde 422."},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
cycle ruim in [lambda: z.ligar(1, 50), lambda: z.ligar(1, 22, "gelado"), lambda: z.estado(1, {})]:
    monitor:
        ruim()
    handle Error as e:
        out $"recusado: {e.message}"

// 31° passa na conferência local, e o ar (16° a 30°) recusa:
monitor:
    z.ligar(1, 31)
handle Error as e:
    assert e.status is 422
    out $"422: {e.detalhe}"`, lang: 'df' },
  {"h2": "Cada status, com o que fazer"},
  {"p": "Tratar tudo como \"erro\" esconde a diferença entre *tente daqui a pouco* e *ninguém está no escritório*. O erro traz `e.status` e `e.detalhe` (o texto do Zynio), e a mensagem já vem com a dica:"},
  {"table": {"head": ["Status", "Quer dizer", "O que fazer"], "rows": [["400", "pedido mal formado", "conferir o corpo"], ["401", "chave errada, revogada ou vencida", "criar outra"], ["403", "o nível ou a sala não deixa", "chave de nível `controle`"], ["404", "o ar não existe, ou a chave não o enxerga", "conferir o id e as salas da chave"], ["409", "**trava do compressor**: liga e desliga demais em pouco tempo", "esperar alguns minutos — **não** repetir"], ["422", "valor fora da faixa do ar", "ver `temp_min`/`temp_max`"], ["424", "**o comando não chegou ao ar**: transmissor ou agente sem resposta", "conferir Infra → Agentes no painel"], ["429", "limite de pedidos da chave", "esperar o `Retry-After`, que vai na dica"]]}},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()

action tentar(descricao, comando):
    monitor:
        ar := comando()
        yield $"ok     {descricao}: {Zynio.descrever(ar)}"
    handle Error as e:
        match e.status:
            point 409:
                yield $"trava  {descricao}: espere ({e.detalhe})"
            point 424:
                yield $"longe  {descricao}: não chegou ao ar ({e.detalhe})"
            default:
                yield $"erro   {descricao}: {e.message}"

// O simulador tem a trava: a quinta troca em 10 minutos é recusada.
cycle i from 1 to 5:
    out tentar($"troca {i}", lambda: (z.ligar(2) given i % 2 is 1 otherwise z.desligar(2)))

z.desconectar(3)
out tentar("ligar a reunião", lambda: z.ligar(3))`, lang: 'df' },
  {"callout": {"tipo": "perigo", "titulo": "Não repita um comando sozinho", "texto": "O ar não confirma o que recebeu, e cada \"ligar\" repetido conta na trava do compressor. Um laço de retentativa em volta de um 409 é exatamente o que a trava existe para impedir. O módulo **não** reenvia nada por conta própria, e um programa seu também não deveria."}},
  {"h2": "Sala, zona, cena ou um ar por vez?"},
  {"table": {"head": ["Use", "Quando"], "rows": [["um ar por vez", "você precisa saber, ar a ar, o que falhou"], ["`desligar_sala`", "fim do dia numa sala; devolve `{desligados, falhas}`"], ["`zona`", "vários ares **iguais** que o mesmo transmissor enxerga: um sinal só, todos obedecem juntos"], ["`executar_cena`", "um conjunto fixo montado no painel (\"reunião começando\")"], ["`executar_fluxo`", "uma rotina com lógica, montada em Rotinas → Fluxos; `dados` chega ao gatilho"]]}},
];

const headings = [{ id: 'recusado-antes-de-sair-da-maquina', text: "Recusado antes de sair da máquina", level: 2 as const }, { id: 'cada-status-com-o-que-fazer', text: "Cada status, com o que fazer", level: 2 as const }, { id: 'sala-zona-cena-ou-um-ar-por-vez', text: "Sala, zona, cena ou um ar por vez?", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Comandar os ares"}
      description={"Ligar, desligar e ajustar; a sala, a zona, a cena e o fluxo — e cada status com o que fazer."}
      href={"/docs/iot/zynio/comandar"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
