// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/kiln_extra.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "HTTPS, HTTP/2 e HTTP/3",
  description: "Kiln.https liga o TLS do Python ao servidor, e o HTTP/2 vem junto pelo ALPN; Kiln.http3 serve o mesmo app por QUIC, na mesma porta em UDP.",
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
  {"h2": "HTTP/3"},
  {"p": "`Kiln.http3(app)`, depois do `Kiln.https`, sobe o mesmo app também por **QUIC**, na mesma porta, em UDP. Toda resposta HTTPS passa a levar `Alt-Svc: h3=\":porta\"` — é por esse anúncio que o navegador descobre o HTTP/3 e troca sozinho na próxima requisição. As rotas são as mesmas: o pedido passa pelo mesmo `executar_pedido`."},
  { code: `adopt Kiln

server loja on 8443:
    route GET "/":
        respond text "olá, por QUIC"

par := Kiln.certificado_local("certs")
Kiln.https(loja, par["certificado"], par["chave"])
Kiln.http3(loja)                     // a mesma porta, em UDP
ignite loja`, lang: 'df', title: `http3.df` },
  {"p": "O QUIC traz o TLS 1.3 **por dentro**: as mensagens do aperto de mão viajam em quadros do próprio QUIC, e cada pacote é cifrado com chaves que saem dele. O `ssl` do Python só cifra um fluxo TCP inteiro, então essas peças são escritas à mão — e cada uma é conferida por fora:"},
  {"table": {"head": ["Peça", "Conferida contra"], "rows": [["AES-128, AES-GCM", "FIPS-197 e o caso 3 do NIST"], ["X25519", "os vetores da RFC 7748"], ["chaves do QUIC (HKDF)", "a RFC 9001, Apêndice A"], ["assinatura RSA-PSS e ECDSA P-256", "a verificação do OpenSSL"], ["QPACK (as 99 entradas da tabela estática)", "o codificador do `pylsqpack`"], ["o protocolo inteiro", "o cliente `aioquic`: 50 pedidos simultâneos, POST de 200 KB, certificado RSA e EC"]]}},
  {"callout": {"tipo": "atencao", "titulo": "Para rede interna", "texto": "É criptografia escrita à mão, sem tempo constante: o AES em Python puro e a conta do RSA não resistem a quem mede o tempo de resposta. Num serviço exposto à internet, termine o HTTP/3 num proxy (nginx, Caddy) e deixe o Kiln falar HTTP/1.1 ou HTTP/2 com ele."}},
  {"p": "Ficaram de fora, e o que acontece em cada caso: **0-RTT e retomada** (o cliente faz o aperto de mão inteiro), **troca de chave** e **migração de conexão** (o cliente reabre a conexão), **controle de congestionamento** (não há), e **SSE e streaming** (respondem 501 por HTTP/3 — o HTTP/1.1 e o HTTP/2 continuam servindo). A chave do certificado precisa estar sem senha, e ser RSA ou EC P-256."},
  {"h2": "O que não existe"},
  {"list": ["**HTTP/3 exposto à internet** — `Kiln.http3` existe (acima), mas a criptografia é escrita à mão e sem tempo constante. Para um serviço público, termine o HTTP/3 num proxy.", "**Renovação automática de certificado** — é trabalho de borda: o Caddy faz sozinho, ou o certbot com o certificado apontado para o Kiln.", "**WebSocket sobre HTTP/2** (RFC 8441) — o `wss://` do navegador cai no HTTP/1.1 pelo ALPN, e funciona.", "**Server push** — os navegadores o removeram."]},
  {"callout": {"tipo": "dica", "titulo": "Um proxy na frente ainda faz sentido", "texto": "Para um serviço público grande, o nginx ou o Caddy fazem o trabalho de borda: renovar o certificado, comprimir, servir estáticos e conter abuso. O HTTPS do Kiln resolve o caso que antes exigia um proxy só para ter cadeado — a ferramenta interna, o painel na rede local, o serviço entre serviços."}},
];

const headings = [{ id: 'o-certificado', text: "O certificado", level: 2 as const }, { id: 'http2', text: "HTTP/2", level: 2 as const }, { id: 'http3', text: "HTTP/3", level: 2 as const }, { id: 'o-que-nao-existe', text: "O que não existe", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"HTTPS, HTTP/2 e HTTP/3"}
      description={"Kiln.https liga o TLS do Python ao servidor, e o HTTP/2 vem junto pelo ALPN; Kiln.http3 serve o mesmo app por QUIC, na mesma porta em UDP."}
      href={"/docs/kiln/https"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
