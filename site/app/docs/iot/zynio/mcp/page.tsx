// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/iot_zynio.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "MCP: as ferramentas do Zynio",
  description: "O servidor MCP do Zynio pela linguagem: listar as 35 ferramentas, chamar uma, e a diferença entre erro da ferramenta e erro do protocolo.",
};

const blocos: Bloco[] = [
  {"p": "O Zynio tem um servidor [MCP](https://modelcontextprotocol.io) em `/api/mcp` — o mesmo que Claude, Cursor e outros assistentes usam para operar o escritório. Ele fala JSON-RPC 2.0, e `Arcane.Zynio` o expõe com dois métodos: `z.ferramentas()` e `z.chamar(nome, argumentos)`."},
  {"p": "A chave decide o que cada ferramenta pode fazer: com nível `leitura`, `ligar_ar` responde 403 como a API responderia."},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
cycle f in z.ferramentas():
    so_le := f["annotations"]["readOnlyHint"]
    out $"{f['name']}{' (só lê)' given so_le otherwise ''}: {f['description']}"

ares := z.chamar("listar_ares")
out $"{len(ares)} ares"
ar := z.chamar("ligar_ar", {"aparelho_id": 2, "temperatura": 22})
assert ar["ligado"] is 1`, lang: 'df' },
  {"p": "O servidor de verdade tem **35 ferramentas**; o simulador responde as cinco acima, com o mesmo esquema. As do escritório real, por assunto:"},
  {"table": {"head": ["Assunto", "Ferramentas"], "rows": [["ares", "`listar_ares`, `ver_ar`, `ligar_ar`, `desligar_ar`, `ajustar_ar`, `apertar_botao`, `temporizador`, `cancelar_temporizador`, `corrigir_estado`"], ["salas e zonas", "`listar_salas`, `desligar_sala`, `listar_zonas`, `mudar_zona`"], ["transmissores", "`listar_transmissores`, `todos_do_transmissor`"], ["rotinas", "`listar_cenas`, `executar_cena`, `listar_fluxos`, `executar_fluxo`, `listar_agendamentos`, `criar_agendamento`, `listar_automacoes`, `executar_automacao`"], ["outros aparelhos", "`listar_dispositivos`, `comandar_dispositivo`, `musica`"], ["consulta", "`atividade`, `painel`, `relatorio`, `notificacoes`, `tempo_la_fora`, `buscar`"], ["a própria API", "`descobrir_api`, `chamar_api`, `relatar_bug`"]]}},
  {"h2": "Dois tipos de erro"},
  {"p": "O MCP separa a ferramenta que **rodou e falhou** (`isError`, com o texto do problema) do pedido que **nem chegou a rodar** (um erro JSON-RPC, como ferramenta desconhecida). O módulo levanta nos dois casos, com mensagens diferentes:"},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
monitor:
    z.chamar("ver_ar", {"aparelho_id": 99})
handle Error as e:
    out e.message                       // a ferramenta falhou: HTTP 404
    assert "HTTP 404" in e.message

monitor:
    z.chamar("ver_ar", {"id": 2})       // o argumento se chama aparelho_id
handle Error as e:
    out e.message

monitor:
    z.chamar("nao_existe")
handle Error as e:
    out e.message                       // o protocolo recusou
    assert "desconhecida" in e.message`, lang: 'df' },
  {"callout": {"tipo": "dica", "titulo": "API ou MCP?", "texto": "Para um programa, os métodos diretos (`z.ligar`, `z.ares`) são mais simples e têm validação local. O MCP vale quando o programa precisa do que só ele oferece — `temporizador`, `relatorio`, `tempo_la_fora` — ou para conferir o que um assistente vai enxergar."}},
];

const headings = [{ id: 'dois-tipos-de-erro', text: "Dois tipos de erro", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"MCP: as ferramentas do Zynio"}
      description={"O servidor MCP do Zynio pela linguagem: listar as 35 ferramentas, chamar uma, e a diferença entre erro da ferramenta e erro do protocolo."}
      href={"/docs/iot/zynio/mcp"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
