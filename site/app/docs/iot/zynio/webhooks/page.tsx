// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/iot_zynio.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Receber os avisos do Zynio",
  description: "Webhooks de saída: os eventos, a assinatura t=…,v1=…, um receptor no Kiln testado sem rede, e as entregas repetidas.",
};

const blocos: Bloco[] = [
  {"p": "Em vez de perguntar ao Zynio de minuto em minuto, o seu servidor recebe um `POST` quando algo acontece. Configure em **Desenvolvedores → Webhooks** com o endereço público do servidor e os eventos que quiser; o segredo `zws_…` aparece uma vez só."},
  { code: `adopt Arcane.Zynio as Zynio

cycle evento in sorted(Zynio.EVENTOS.keys()):
    out $"{evento}: {Zynio.EVENTOS[evento]}"
assert "ar.falha" in Zynio.EVENTOS`, lang: 'df' },
  {"h2": "A assinatura"},
  {"p": "Cada entrega traz `X-Zynio-Assinatura: t=<instante>,v1=<hmac>`, o HMAC-SHA256 do segredo sobre `\"<instante>.<corpo>\"`. Conferir exige duas coisas que quase todo receptor esquece:"},
  {"list": ["**Os bytes originais.** Ler o JSON e serializar de novo muda espaços e ordem das chaves, e nada mais confere. No Kiln, o corpo cru é `req[\"raw_body\"]`.", "**O instante.** Sem ele, uma entrega gravada e reenviada uma semana depois passa. O módulo recusa o que tem mais de 5 minutos."]},
  { code: `adopt Arcane.Zynio as Zynio

steady SEGREDO := "zws_exemplo"
corpo := "{\\"evento\\":\\"ar.ligado\\",\\"dados\\":{\\"aparelho_id\\":8}}"
assinatura := Zynio.assinatura_webhook(SEGREDO, corpo)
out assinatura

assert Zynio.conferir_webhook(SEGREDO, corpo, assinatura)
assert not Zynio.conferir_webhook("outro", corpo, assinatura)
assert not Zynio.conferir_webhook(SEGREDO, corpo + " ", assinatura)          // um byte a mais
assert not Zynio.conferir_webhook(SEGREDO, corpo, "t=1,v1=" + assinatura.split("v1=")[1])  // velha`, lang: 'df' },
  {"h2": "Um receptor no Kiln"},
  {"p": "`evento_de_webhook` confere e devolve `{evento, entrega, criado_em, dados}` — ou levanta com status 401, e aí a resposta é 401 sem processar nada. O teste abaixo usa `Kiln.test`, que executa a rota sem abrir porta:"},
  { code: `adopt Kiln
adopt Arcane.Zynio as Zynio

steady SEGREDO := "zws_exemplo"
vistas := {}

server avisos on 8080:
    route POST "/zynio":
        monitor:
            ev := Zynio.evento_de_webhook(headers, req["raw_body"], SEGREDO)
        handle Error as e:
            respond 401 json {"erro": "assinatura não confere"}
        // O Zynio tenta de novo quando não recebe 2xx: a mesma entrega
        // pode chegar duas vezes, e processar duas vezes é o defeito.
        given vistas[ev["entrega"]] ?? no:
            respond json {"ok": yes, "repetida": yes}
        vistas[ev["entrega"]] := yes  // df: permitir escrita-concorrente
        respond json {"ok": yes, "evento": ev["evento"]}

corpo := "{\\"evento\\":\\"ar.falha\\",\\"dados\\":{\\"aparelho_id\\":3}}"
cab := {"X-Zynio-Assinatura": Zynio.assinatura_webhook(SEGREDO, corpo), "X-Zynio-Entrega": "ent_1"}

r := Kiln.test(avisos, "POST", "/zynio", corpo, cab)
assert r["status"] is 200
r2 := Kiln.test(avisos, "POST", "/zynio", corpo, cab)
out r2["body"]
r3 := Kiln.test(avisos, "POST", "/zynio", corpo, {"X-Zynio-Assinatura": "t=1,v1=00"})
assert r3["status"] is 401`, lang: 'df', title: `receptor.df` },
  {"p": "Para subir de verdade, acrescente `ignite avisos at \"0.0.0.0\"` e ponha o servidor atrás de HTTPS. As tentativas de entrega espaçam (1 min, 5 min, 30 min…) enquanto o servidor não responde 2xx — então responda rápido e deixe o trabalho pesado para depois."},
  {"callout": {"tipo": "nota", "titulo": "Por que o `permitir` no `vistas`", "texto": "Cada pedido roda numa thread, e o `check` avisa quando uma rota escreve num nome de fora (`escrita-concorrente`). Aqui a escrita é uma chave por entrega — duas threads não disputam a mesma chave pelo mesmo motivo. Num servidor com vários processos, a memória não é compartilhada: guarde as entregas vistas num banco."}},
];

const headings = [{ id: 'a-assinatura', text: "A assinatura", level: 2 as const }, { id: 'um-receptor-no-kiln', text: "Um receptor no Kiln", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Receber os avisos do Zynio"}
      description={"Webhooks de saída: os eventos, a assinatura t=…,v1=…, um receptor no Kiln testado sem rede, e as entregas repetidas."}
      href={"/docs/iot/zynio/webhooks"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
