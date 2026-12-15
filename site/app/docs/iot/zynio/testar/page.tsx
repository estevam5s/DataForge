// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/iot_zynio.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Testar sem escritório",
  description: "O simulador: um escritório na memória com a forma da API, falhas provocadas, escritório próprio e testes no Crucible.",
};

const blocos: Bloco[] = [
  {"p": "`Zynio.simulador()` devolve o **mesmo cliente** de `Zynio.cliente()`, com um transporte que responde da memória em vez da rede. Todo método funciona igual, e nada sai da máquina — é o que torna um programa de automação testável no CI."},
  {"h2": "O que ele imita"},
  {"table": {"head": ["Da API", "No simulador"], "rows": [["os campos de um ar", "os mesmos, com `ligado` em 0/1, `ligado_desde` e `hub_online`"], ["a linha da Atividade", "os mesmos campos e o mesmo texto de ação"], ["os filtros da Atividade", "`aparelho`, `origem`, `falhas`, `de`, `ate`, `busca`, `limite`"], ["falhas agrupadas", "com a mesma tabela de dicas do Zynio"], ["409, 422, 424", "trava (4 trocas em 10 min), faixa do ar, transmissor fora"], ["o painel", "os totais"], ["MCP", "cinco das 35 ferramentas, com o mesmo esquema e os mesmos erros"]]}},
  {"p": "Os campos foram conferidos contra a API de verdade — e a conferência achou três diferenças que um programa sentiria: o nome do ar na Atividade (`aparelho_nome`), o `ligado` booleano onde a API devolve inteiro, e a ausência de `ligado_desde`. Um dublê que diverge do original aprova o programa que quebra no escritório; os testes da linguagem agora travam essa forma."},
  {"h2": "Provocar falha"},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
z.desconectar(4)                       // o transmissor do ar 4 sai da rede
assert z.ar(4)["hub_online"] is 0
monitor:
    z.desligar(4)
handle Error as e:
    assert e.status is 424
    out $"424: {e.detalhe}"
z.reconectar(4)
assert z.desligar(4)["ligado"] is 0`, lang: 'df' },
  {"h2": "Um escritório próprio"},
  {"p": "Passe só o que importa ao teste; o resto (faixa, transmissor, `ligado_desde`…) vem com os padrões do escritório de exemplo:"},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador({
    "salas": [{"id": 1, "nome": "Loja"}, {"id": 2, "nome": "Estoque"}],
    "ares": [
        {"id": 10, "nome": "Ar da vitrine", "projeto_id": 1, "ligado": yes},
        {"id": 11, "nome": "Ar do caixa", "projeto_id": 1},
        {"id": 20, "nome": "Ar do estoque", "projeto_id": 2, "ligado": yes}]})

assert len(z.ligados()) is 2
assert z.ar(11)["temp_min"] is 16 and z.ar(10)["projeto_nome"] is "Loja"
z.desligar_sala(1)
assert [a["nome"] cycle a in z.ligados()] is ["Ar do estoque"]`, lang: 'df' },
  {"h2": "No Crucible"},
  {"p": "A regra de negócio mora numa ação que **recebe** o cliente; o teste passa o simulador, e a produção passa `Zynio.cliente()`. É o mesmo princípio da placa simulada em [Testar IoT sem placa](/docs/iot/sem-placa)."},
  { code: `adopt Arcane.Zynio as Zynio
adopt Arcane.Crucible as Crucible

// A regra: desligar o que está ligado há mais de 'horas' horas.
action desligar_esquecidos(z, horas, agora):
    feitos := []
    cycle ar in z.ligados():
        given ar["ligado_desde"] isnt void and (agora - ar["ligado_desde"]) / 3600 bigger_eq horas:
            z.desligar(ar["id"])
            feitos.append(ar["nome"])
    yield feitos

crucible "Esquecidos ligados":
    trial "desliga só o que passou do limite":
        z := Zynio.simulador()
        // no escritório de exemplo, o ar 1 foi ligado há 1 h e o 4 há 4 h
        agora := z.ar(1)["ligado_desde"] + 3600
        expect desligar_esquecidos(z, 2, agora) is ["Ar dos devs"]
        expect z.ar(1)["ligado"] is 1

    trial "um transmissor fora não para os outros":
        z := Zynio.simulador()
        z.desconectar(4)
        expect_raises := no
        monitor:
            desligar_esquecidos(z, 0, z.ar(1)["ligado_desde"] + 99999)
        handle Error as e:
            expect_raises := e.status is 424
        expect expect_raises

r := Crucible.run()
assert r["verde"]`, lang: 'df' },
  {"p": "O segundo teste mostra um defeito de verdade: um `desligar` que falha no meio do laço **para** a ação, e os ares seguintes ficam ligados. A versão em [Rotinas](/docs/iot/zynio/rotinas) põe o `monitor` dentro do laço por isso."},
  {"h2": "O que o simulador não cobre"},
  {"list": ["as 30 ferramentas MCP fora das cinco principais (respondem *ferramenta desconhecida*);", "zonas e fluxos (listas vazias), temporizadores, agendamentos e relatórios;", "o limite por minuto (429) e a demora real de um comando (até 8 s);", "o próprio infravermelho — que, no escritório, também não confirma nada."]},
];

const headings = [{ id: 'o-que-ele-imita', text: "O que ele imita", level: 2 as const }, { id: 'provocar-falha', text: "Provocar falha", level: 2 as const }, { id: 'um-escritorio-proprio', text: "Um escritório próprio", level: 2 as const }, { id: 'no-crucible', text: "No Crucible", level: 2 as const }, { id: 'o-que-o-simulador-nao-cobre', text: "O que o simulador não cobre", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Testar sem escritório"}
      description={"O simulador: um escritório na memória com a forma da API, falhas provocadas, escritório próprio e testes no Crucible."}
      href={"/docs/iot/zynio/testar"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
