// GERADO por 'tools/gerar_paginas_biblioteca.py'. Nao edite aqui.
// O que e escrito a mao mora em
// 'site/scripts/conteudo_biblioteca/zynio.py'; as tabelas saem do
// proprio modulo, a cada geracao.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Arcane.Zynio",
  description: "A API do Zynio (Clima Escritório): ares, salas, cenas, zonas e fluxos com a chave zyn_ do ambiente, cada status com a dica certa (409 é a trava do compressor, 424 é o escritório sem agente), webhooks de saída conferidos sobre os bytes originais e com prazo, ganchos assinados, o servidor MCP, e um simulador que responde como a API sem chave e sem rede.",
};

const blocos: Bloco[] = [
  {"h2": "Constantes"},
  {"table": {"head": ["Nome", "Valor"], "rows": [["`BASE`", "`\"https://app.zynio.com.br\"`"], ["`EVENTOS`", "`{\"ar.ligado\": \"Um ar foi ligado (painel, API, Alexa, agen…`"], ["`MODOS`", "`[\"frio\", \"quente\", \"ventilar\", \"seco\", \"auto\"]`"], ["`NIVEIS`", "`{\"leitura\": \"Consulta ares, salas, transmissores, ativida…`"], ["`VENTILACOES`", "`[\"auto\", \"baixa\", \"media\", \"alta\"]`"]]}},
  {"h2": "Funções (9)"},
  {"table": {"head": ["Assinatura"], "rows": [["`ClienteZynio(chave='', base='https://app.zynio.com.br', prazo=20.0, _transporte=None)`"], ["`assinatura_gancho(segredo, corpo)`"], ["`assinatura_webhook(segredo, corpo, momento=None)`"], ["`cliente(chave='', base='https://app.zynio.com.br', prazo=20.0)`"], ["`conferir_webhook(segredo, corpo, assinatura, tolerancia=300, agora=None)`"], ["`descrever(ar)`"], ["`evento_de_webhook(cabecalhos, corpo, segredo, tolerancia=300)`"], ["`gancho(token, corpo=None, segredo='', base='https://app.zynio.com.br', prazo=20.0, _transporte=None)`"], ["`simulador(escritorio=None)`"]]}},
];

const headings = [{ id: 'constantes', text: "Constantes", level: 2 as const }, { id: 'funcoes-9', text: "Funções (9)", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Arcane.Zynio"}
      description={"A API do Zynio (Clima Escritório): ares, salas, cenas, zonas e fluxos com a chave zyn_ do ambiente, cada status com a dica certa (409 é a trava do compressor, 424 é o escritório sem agente), webhooks de saída conferidos sobre os bytes originais e com prazo, ganchos assinados, o servidor MCP, e um simulador que responde como a API sem chave e sem rede."}
      href={"/docs/biblioteca/zynio"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
