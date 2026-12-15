// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/iot_zynio.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Ganchos: uma URL que manda o ar obedecer",
  description: "O webhook de entrada do Zynio: token zgh_, ação fixa, sem chave — e a assinatura sha256= quando o gancho tem segredo.",
};

const blocos: Bloco[] = [
  {"p": "Um gancho é o contrário do webhook: **o seu sistema chama o Zynio**. Cada gancho tem uma ação fixa (ligar um ar, executar uma cena…), configurada em **Desenvolvedores → Ganchos**, e uma URL com um token `zgh_…`. Quem tem a URL dispara a ação — sem chave de API."},
  {"p": "Serve para o que não sabe guardar chave: um botão físico, um formulário, uma automação de outro serviço. E por isso o gancho pode ter um **segredo**: com ele, o Zynio exige `X-Zynio-Assinatura: sha256=<hmac do corpo>`, e uma URL vazada sozinha não basta."},
  { code: `adopt Arcane.Zynio as Zynio

// A assinatura que um gancho com segredo exige: HMAC-SHA256 do corpo.
corpo := "{\\"temperatura\\":23}"
out Zynio.assinatura_gancho("zws_exemplo", corpo)
assert Zynio.assinatura_gancho("zws_exemplo", corpo).startswith("sha256=")

// Um token que não é de gancho é recusado antes de qualquer pedido.
monitor:
    Zynio.gancho("zyn_isto_e_uma_chave_de_api")
handle Error as e:
    out e.message`, lang: 'df' },
  { code: `adopt Arcane.Zynio as Zynio
adopt Arcane.OS as OS

env := OS.env()
r := Zynio.gancho(env["ZYNIO_GANCHO"], {"temperatura": 23}, env["ZYNIO_GANCHO_SEGREDO"] ?? "")
out r`, lang: 'df', title: `precisa de um gancho de verdade` },
  {"p": "`gancho()` serializa o corpo **uma vez** e assina esses bytes — os mesmos que vão no fio. Montar o JSON, assinar, e deixar a biblioteca HTTP serializar de novo é a forma clássica de uma assinatura correta não conferir."},
  {"callout": {"tipo": "atencao", "titulo": "Gancho sem segredo é uma senha na URL", "texto": "Uma URL de gancho aparece em log de proxy, em histórico de navegador, em print de tela. Para qualquer ação que custe algo — ligar um ar à noite —, crie o gancho **com** segredo."}},
];

const headings: never[] = [];

export default function Pagina() {
  return (
    <DocPage
      title={"Ganchos: uma URL que manda o ar obedecer"}
      description={"O webhook de entrada do Zynio: token zgh_, ação fixa, sem chave — e a assinatura sha256= quando o gancho tem segredo."}
      href={"/docs/iot/zynio/ganchos"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
