// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/kiln_extra.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "HTTPS e HTTP/2",
  description: "Kiln.https liga o TLS do Python ao servidor, e o HTTP/2 vem junto pelo ALPN — com HPACK, controle de fluxo e h2c na mesma porta.",
};

const blocos: Bloco[] = [
  {"p": "Duas linhas transformam um servidor Kiln em HTTPS, e o navegador que fala HTTP/2 passa a usá-lo sem configuração nenhuma: o protocolo é combinado no mesmo aperto de mão do TLS (ALPN)."},
  { code: `adopt Kiln

server loja on 8443:
    route GET "/":
        respond text "olá, com cadeado"

par := Kiln.certificado_local("certs")      // só para desenvolvimento
Kiln.https(loja, par["certificado"], par["chave"])
ignite loja`, lang: 'df', title: `https.df` },
  { code: `$ dataforge run https.df
  Kiln 'loja' no ar em https://127.0.0.1:8443
$ curl -sk --http2 -w ' (%{http_version})\\n' https://127.0.0.1:8443/
olá, com cadeado (2)`, lang: 'bash' },
  {"h2": "O certificado"},
  {"p": "`Kiln.certificado_local(pasta)` gera um par autoassinado com o `openssl` da máquina e devolve `{certificado, chave}`. Ele prova que a conexão é cifrada, **não quem está do outro lado** — o navegador desconfia dele, e deve. Em produção, o certificado vem de uma autoridade (a Let's Encrypt é gratuita)."},
  { code: `adopt Kiln
adopt Arcane.IO as IO

par := Kiln.certificado_local("certs-teste")
assert IO.exists(par["certificado"]) and IO.exists(par["chave"])
// gerar de novo devolve o mesmo par: ele não é refeito a cada partida
assert Kiln.certificado_local("certs-teste") is par`, lang: 'df' },
  {"table": {"head": ["Decisão", "Por quê"], "rows": [["o TLS é o do módulo `ssl` do Python", "criptografia caseira é o pior código que um framework web pode ter; o `ssl` é o OpenSSL do sistema"], ["TLS 1.2 no mínimo", "o 1.0 e o 1.1 foram descontinuados (RFC 8996)"], ["os arquivos são conferidos no `Kiln.https`, e não no `ignite`", "um caminho errado vira erro na linha que o escreveu, e não um servidor que não sobe"], ["o aperto de mão roda na thread da conexão", "um cliente lento no TLS não segura os outros"]]}},
  {"h2": "HTTP/2"},
  {"p": "Com HTTPS ligado, o servidor oferece `h2` e `http/1.1` no ALPN. O cliente que fala HTTP/2 o escolhe; o que não fala continua no HTTP/1.1, na mesma porta. As rotas, o middleware, a sessão e o `after` são **os mesmos** nos dois — o pedido passa pela mesma função (`executar_pedido`), e só a moldura muda."},
  {"table": {"head": ["Peça", "O que faz", "Conferida contra"], "rows": [["HPACK", "comprime os cabeçalhos, com tabela dinâmica e Huffman", "os vetores da RFC 7541, Apêndice C"], ["fluxos", "vários pedidos ao mesmo tempo numa conexão", "20 pedidos simultâneos pelo `httpx`"], ["controle de fluxo", "`WINDOW_UPDATE` — uma resposta maior que a janela chega inteira", "200 KB pelo `curl`"], ["h2c", "HTTP/2 sem TLS, com conhecimento prévio", "`curl --http2-prior-knowledge`"]]}},
  {"p": "O h2c serve para o que fica **atrás** de um proxy (o proxy fala TLS com o mundo e HTTP/2 limpo com o Kiln). Ele divide a porta com o HTTP/1.1: o servidor espia os primeiros bytes da conexão, e o prefácio do HTTP/2 (`PRI * HTTP/2.0`) decide."},
  {"h2": "O que não existe"},
  {"list": ["**HTTP/3 (QUIC)** — exige UDP e um TLS que o `ssl` do Python não oferece.", "**Renovação automática de certificado** — é trabalho de borda: o Caddy faz sozinho, ou o certbot com o certificado apontado para o Kiln.", "**WebSocket sobre HTTP/2** (RFC 8441) — o `wss://` do navegador cai no HTTP/1.1 pelo ALPN, e funciona.", "**Server push** — os navegadores o removeram."]},
  {"callout": {"tipo": "dica", "titulo": "Um proxy na frente ainda faz sentido", "texto": "Para um serviço público grande, o nginx ou o Caddy fazem o trabalho de borda: renovar o certificado, comprimir, servir estáticos e conter abuso. O HTTPS do Kiln resolve o caso que antes exigia um proxy só para ter cadeado — a ferramenta interna, o painel na rede local, o serviço entre serviços."}},
];

const headings = [{ id: 'o-certificado', text: "O certificado", level: 2 as const }, { id: 'http2', text: "HTTP/2", level: 2 as const }, { id: 'o-que-nao-existe', text: "O que não existe", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"HTTPS e HTTP/2"}
      description={"Kiln.https liga o TLS do Python ao servidor, e o HTTP/2 vem junto pelo ALPN — com HPACK, controle de fluxo e h2c na mesma porta."}
      href={"/docs/kiln/https"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
