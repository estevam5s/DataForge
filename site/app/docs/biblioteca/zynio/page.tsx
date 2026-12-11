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
  description: "A API do Zynio (Clima Escritório): ares, salas, transmissores, temporizador, agenda, luzes, persianas, relatórios, cenas, zonas e fluxos com a chave zyn_ do ambiente, uma coleção de requisições igual ao Cliente de API do painel, cada status com a dica certa (409 é a trava do compressor, 424 é o escritório sem agente), webhooks de saída conferidos sobre os bytes originais e com prazo, ganchos assinados, o servidor MCP, e um simulador que responde como a API sem chave e sem rede.",
};

const blocos: Bloco[] = [
  {"p": "Cliente da API do [Zynio](https://zynio.com.br) (Clima Escritório), que controla ares-condicionados por infravermelho. Com ele um programa lê os ares, comanda, recebe avisos assinados, dispara ganchos e fala com o servidor MCP — e testa tudo isso sem escritório, com `Zynio.simulador()`."},
  {"p": "O guia, com os casos completos, está em **[IoT → Zynio](/docs/iot/zynio)**. Esta página é a referência."},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.do_ambiente()          // ZYNIO_CHAVE no ambiente, ou o simulador
out z
cycle ar in z.ligados():
    out $"{ar['nome']}: {Zynio.descrever(ar)}"`, lang: 'df', title: `Em cinco linhas` },
  {"h2": "Criar o cliente"},
  {"table": {"head": ["Função", "Devolve"], "rows": [["`cliente(chave = \"\", base = BASE, prazo = 20.0)`", "o cliente da API; sem `chave`, lê `ZYNIO_CHAVE`. Recusa na hora um valor que não começa com `zyn_`"], ["`do_ambiente()`", "o cliente real se `ZYNIO_CHAVE` existe; senão, o simulador — e `z.simulado` diz qual"], ["`simulador(escritorio = void)`", "o mesmo cliente com um escritório na memória; sem rede, sem chave"]]}},
  {"p": "Atributos do cliente: `z.base` (a URL), `z.simulado` (`yes` só no simulador) e `z.ultimo` — o último pedido, com `metodo`, `caminho`, `status` e `ms`, que é a primeira coisa a olhar quando algo demora."},
  {"h2": "Ler"},
  {"p": "Chave de nível `leitura` basta."},
  {"table": {"head": ["Método", "Devolve"], "rows": [["`z.ares()`", "todos os ares que a chave enxerga"], ["`z.ar(id)`", "um ar"], ["`z.procurar(texto)`", "o ar cujo nome contém o texto; recusa se casar com mais de um"], ["`z.ligados()`", "só os ligados"], ["`z.salas()` · `z.cenas()` · `z.zonas()` · `z.fluxos()`", "as listas do painel"], ["`z.painel()`", "`{totais, aparelhos, …}` — `totais` traz ares, ligados, transmissores na rede, comandos e falhas das últimas 24 h"], ["`z.atividade(limite, aparelho, origem, falhas, de, ate, busca)`", "as últimas linhas da Atividade, da mais nova para a mais velha (1 a 500)"], ["`z.falhas(dias = 30)`", "`{dias, total, grupos}` — as falhas agrupadas pelo motivo, com a dica do Zynio (1 a 90 dias)"], ["`z.ultima_ligada(id)`", "a última linha que ligou este ar com sucesso, ou `void`"]]}},
  {"p": "Os campos de um ar que um programa usa: `id`, `nome`, `projeto_id`, `projeto_nome`, `ligado` (**0 ou 1**), `modo`, `temperatura`, `ventilador`, `temp_min`, `temp_max`, `ligado_desde` (segundos, ou `void`), `hub_online` e `potencia_w`."},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
ar := z.procurar("devs")
out $"{ar['nome']}: {Zynio.descrever(ar)}, transmissor na rede: {ar['hub_online'] is 1}"
assert ar["ligado"] is 1 and ar["ligado_desde"] isnt void

z.ligar(2)
assert z.atividade(5, 2)[0]["acao"].startswith("Ligar")
assert z.ultima_ligada(2)["aparelho_nome"] is "Ar do diretor"`, lang: 'df' },
  {"h2": "Comandar"},
  {"p": "Chave de nível `controle`. Cada comando devolve o ar como ficou."},
  {"table": {"head": ["Método", "Faz"], "rows": [["`z.ligar(id, temperatura, modo, ventilador)`", "liga; o que não vier usa o último ajuste"], ["`z.desligar(id)`", "desliga"], ["`z.temperatura(id, graus)`", "só a temperatura"], ["`z.estado(id, {ligado, temperatura, modo, ventilador})`", "qualquer combinação; chave desconhecida é recusada"], ["`z.botao(id, chave)`", "aperta um botão gravado do controle"], ["`z.ligar_sala(id)` · `z.desligar_sala(id)`", "a sala inteira; devolve `{ligados|desligados, falhas}`"], ["`z.zona(id, {…})`", "um sinal para ares iguais à vista do mesmo transmissor"], ["`z.executar_cena(id)`", "uma cena do painel"], ["`z.executar_fluxo(id, dados)`", "um fluxo; `dados` chega ao gatilho manual"]]}},
  {"p": "Validado antes de sair da máquina: `MODOS` (`frio`, `quente`, `ventilar`, `seco`, `auto`), `VENTILACOES` (`auto`, `baixa`, `media`, `alta`) e a temperatura inteira de 10° a 35°. A faixa de cada ar quem confere é o Zynio (422)."},
  {"h2": "Erros"},
  {"p": "Todo erro da API levanta com `e.status` (o código HTTP) e `e.detalhe` (o texto do Zynio), e a mensagem já traz a dica do que fazer. Decida pelo **número**, nunca pelo texto:"},
  {"table": {"head": ["`e.status`", "Quer dizer"], "rows": [["401", "chave errada, revogada ou vencida"], ["403", "o nível ou a sala da chave não deixa"], ["404", "não existe, ou a chave não enxerga"], ["409", "trava do compressor — espere minutos, não repita"], ["422", "valor fora da faixa do ar"], ["424", "o comando não chegou: transmissor ou agente sem resposta"], ["429", "limite por minuto da chave; o `Retry-After` vai na dica"]]}},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
z.desconectar(3)
monitor:
    z.ligar(3)
handle Error as e:
    match e.status:
        point 424:
            out $"não chegou ao ar: {e.detalhe}"
        default:
            out e.message`, lang: 'df' },
  {"h2": "Webhooks de saída"},
  {"p": "O Zynio avisa o seu servidor com `X-Zynio-Assinatura: t=<instante>,v1=<hmac>`. `EVENTOS` lista os sete eventos (`ar.ligado`, `ar.desligado`, `ar.ajustado`, `ar.falha`, `atividade.nova`, `notificacao.nova`, `teste.ping`)."},
  {"table": {"head": ["Função", "Faz"], "rows": [["`evento_de_webhook(cabecalhos, corpo, segredo, tolerancia = 300)`", "confere e devolve `{evento, entrega, criado_em, dados}`, ou levanta com status 401"], ["`conferir_webhook(segredo, corpo, assinatura, tolerancia = 300)`", "`yes`/`no`, em tempo constante, recusando entrega velha"], ["`assinatura_webhook(segredo, corpo, momento = void)`", "a assinatura que o Zynio mandaria — para testar o receptor"]]}},
  {"callout": {"tipo": "atencao", "titulo": "O corpo é o TEXTO que chegou", "texto": "A assinatura é sobre os bytes originais. Passar o vault já decodificado é recusado com a explicação; no Kiln, use `req[\"raw_body\"]`. Guarde `entrega`: a mesma entrega pode chegar de novo quando o seu servidor não responde 2xx."}},
  {"h2": "Ganchos"},
  {"table": {"head": ["Função", "Faz"], "rows": [["`gancho(token, corpo, segredo = \"\")`", "dispara `POST /api/ganchos/<token>`; o token começa com `zgh_`. Com segredo, assina os mesmos bytes que envia"], ["`assinatura_gancho(segredo, corpo)`", "`sha256=<hmac do corpo>`"]]}},
  {"h2": "MCP"},
  {"table": {"head": ["Método", "Faz"], "rows": [["`z.ferramentas()`", "`[{name, description, inputSchema, annotations}]` — 35 no servidor real, 5 no simulador"], ["`z.chamar(nome, argumentos)`", "chama uma ferramenta; devolve o dado, ou levanta se ela falhou (`isError`) ou o protocolo recusou"]]}},
  { code: `adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
assert "listar_ares" in [f["name"] cycle f in z.ferramentas()]
assert len(z.chamar("listar_ares")) is 4`, lang: 'df' },
  {"h2": "O simulador"},
  {"p": "Responde com os campos, os status e os textos da API de verdade — conferidos contra ela, e travados por teste. `z.desconectar(id)` tira o transmissor de um ar da rede (424 e `hub_online` 0), `z.reconectar(id)` devolve; a trava do compressor (409) recusa a quinta troca de liga/desliga em 10 minutos. Um escritório próprio precisa só de `salas` e `ares` com `id` e `nome`; o resto é completado. Ver [Testar sem escritório](/docs/iot/zynio/testar)."},
  {"callout": {"tipo": "perigo", "titulo": "A chave não vai no código", "texto": "`dataforge seguranca` acusa uma chave `zyn_`, um token `zgh_` ou um segredo `zws_` escrito num arquivo. Se aconteceu, revogue no painel e crie outra — ver [A chave de API](/docs/iot/zynio/chave)."}},
  {"h2": "Referência gerada"},
  {"p": "As tabelas abaixo saem do próprio módulo a cada geração."},
  {"h2": "Constantes"},
  {"table": {"head": ["Nome", "Valor"], "rows": [["`BASE`", "`\"https://app.zynio.com.br\"`"], ["`CENAS_LUZ`", "`[\"foco\", \"leitura\", \"reuniao\", \"apresentacao\", \"relaxar\",…`"], ["`DIAS`", "`[\"domingo\", \"segunda\", \"terça\", \"quarta\", \"quinta\", \"sext…`"], ["`DISPOSITIVOS`", "`{\"luz\": [\"ligar\", \"desligar\", \"brilho\", \"cor\", \"branco\", …`"], ["`EVENTOS`", "`{\"ar.ligado\": \"Um ar foi ligado (painel, API, Alexa, agen…`"], ["`FORMATOS_BINARIOS`", "`[\"pdf\", \"docx\", \"xlsx\", \"csv\"]`"], ["`FORMATOS_RELATORIO`", "`[\"pdf\", \"docx\", \"xlsx\", \"csv\", \"json\", \"md\", \"html\", \"xml\"]`"], ["`MODOS`", "`[\"frio\", \"quente\", \"ventilar\", \"seco\", \"auto\"]`"], ["`NIVEIS`", "`{\"leitura\": \"Consulta ares, salas, transmissores, ativida…`"], ["`VENTILACOES`", "`[\"auto\", \"baixa\", \"media\", \"alta\"]`"]]}},
  {"h2": "Funções (13)"},
  {"table": {"head": ["Assinatura"], "rows": [["`ClienteZynio(chave='', base='https://app.zynio.com.br', prazo=20.0, _transporte=None)`"], ["`Colecao(cliente_, nome='Minha coleção')`"], ["`assinatura_gancho(segredo, corpo)`"], ["`assinatura_webhook(segredo, corpo, momento=None)`"], ["`caminho_json(valor, expr)`"], ["`cliente(chave='', base='https://app.zynio.com.br', prazo=20.0)`"], ["`colecao(cliente_, nome='Minha coleção', pronta=False)`"], ["`conferir_webhook(segredo, corpo, assinatura, tolerancia=300, agora=None)`"], ["`descrever(ar)`"], ["`do_ambiente(base='https://app.zynio.com.br', prazo=20.0)`"], ["`evento_de_webhook(cabecalhos, corpo, segredo, tolerancia=300)`"], ["`gancho(token, corpo=None, segredo='', base='https://app.zynio.com.br', prazo=20.0, _transporte=None)`"], ["`simulador(escritorio=None)`"]]}},
];

const headings = [{ id: 'criar-o-cliente', text: "Criar o cliente", level: 2 as const }, { id: 'ler', text: "Ler", level: 2 as const }, { id: 'comandar', text: "Comandar", level: 2 as const }, { id: 'erros', text: "Erros", level: 2 as const }, { id: 'webhooks-de-saida', text: "Webhooks de saída", level: 2 as const }, { id: 'ganchos', text: "Ganchos", level: 2 as const }, { id: 'mcp', text: "MCP", level: 2 as const }, { id: 'o-simulador', text: "O simulador", level: 2 as const }, { id: 'referencia-gerada', text: "Referência gerada", level: 2 as const }, { id: 'constantes', text: "Constantes", level: 2 as const }, { id: 'funcoes-13', text: "Funções (13)", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Arcane.Zynio"}
      description={"A API do Zynio (Clima Escritório): ares, salas, transmissores, temporizador, agenda, luzes, persianas, relatórios, cenas, zonas e fluxos com a chave zyn_ do ambiente, uma coleção de requisições igual ao Cliente de API do painel, cada status com a dica certa (409 é a trava do compressor, 424 é o escritório sem agente), webhooks de saída conferidos sobre os bytes originais e com prazo, ganchos assinados, o servidor MCP, e um simulador que responde como a API sem chave e sem rede."}
      href={"/docs/biblioteca/zynio"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
