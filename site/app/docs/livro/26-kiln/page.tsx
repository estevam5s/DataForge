// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Web com o Kiln",
  description: "A web é a forma mais comum de entregar um sistema:",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 26 · Parte IV · A biblioteca e as aplicações* — do livro [DataForge: a linguagem de programação](/docs/livro), página 375 do PDF."},
  {"p": "A web é a forma mais comum de entregar um sistema: um navegador, ou outro programa, faz pedidos a um servidor, e o servidor responde. O DataForge traz o **Kiln** (forno, em inglês), um framework web completo com palavras próprias na linguagem: `server`, `route`, `respond`, `render`. Este capítulo apresenta o protocolo HTTP, mostra como construir uma API JSON e páginas HTML, e como proteger, testar e publicar um servidor."},
  {"h2": "Como a web funciona: HTTP"},
  {"p": "Quando você abre um endereço no navegador, ele envia ao servidor um **pedido** (*request*) HTTP, que tem:"},
  {"list": ["um **método**, que diz a intenção: `GET` (ler), `POST` (criar), `PUT` (substituir), `PATCH` (alterar parte), `DELETE` (apagar);", "um **caminho**, como `/produtos/42`, às vezes com uma **query**: `/produtos?categoria=bebidas&pagina=2`;", "**cabeçalhos** (*headers*), com informações como o formato aceito e a credencial do usuário;", "opcionalmente um **corpo** (*body*), com os dados enviados, em geral JSON ou um formulário."]},
  {"p": "O servidor devolve uma **resposta** com um **código de status**, cabeçalhos e um corpo. Os códigos se agrupam por centena:"},
  {"table": {"head": ["Código", "Significa"], "rows": [["200 OK, 201 Created, 204 No Content", "deu certo"], ["301, 302", "o recurso está em outro endereço"], ["400 Bad Request", "o pedido está malformado"], ["401 Unauthorized", "falta autenticação"], ["403 Forbidden", "autenticado, mas sem permissão"], ["404 Not Found", "o recurso não existe"], ["429 Too Many Requests", "pedidos demais em pouco tempo"], ["500 Internal Server Error", "o servidor falhou"]]}},
  {"h2": "O primeiro servidor"},
  { code: `adopt Kiln

server ola on 8080:
    route GET "/":
        respond html "<h1>Olá do Kiln</h1>"

    route GET "/ping":
        respond text "pong"

r := Kiln.test(ola, "GET", "/")
out r["status"], r["body"]
out Kiln.test(ola, "GET", "/ping")["body"]
out Kiln.test(ola, "GET", "/nao-existe")["status"]`, lang: 'df' },
  {"p": "`server nome on porta:` declara uma aplicação; cada `route MÉTODO \"caminho\":` declara o que fazer com um pedido; `respond` envia a resposta e **encerra** a rota, como `yield` encerra uma ação. Um caminho sem rota recebe 404 automaticamente."},
  {"p": "Declarar um servidor **não** o liga. `Kiln.test` executa um pedido diretamente na aplicação, sem rede nenhuma: é como os exemplos deste capítulo rodam, e é como se testa uma aplicação web em DataForge. Para ligar o servidor de verdade e atender o navegador, usa-se `ignite`:"},
  { code: `ignite ola                      # escuta em 127.0.0.1:8080
ignite ola at "0.0.0.0"         # escuta em todas as interfaces`, lang: 'text' },
  {"p": "A separação entre **montar** (`server`) e **ligar** (`ignite`) é o que permite que um arquivo de testes adote a aplicação sem que ela suba e bloqueie o programa. Um projeto costuma ter um `app.df`, que declara o servidor, e um `main.df`, que o adota e chama `ignite`."},
  {"p": "As palavras do Kiln (`server`, `route`, `respond`, `render` e outras) são **contextuais**: só têm esse significado dentro de um bloco `server`. Fora dele, `route` e `render` continuam livres como nomes de variáveis e ações."},
  {"h2": "Parâmetros, query e corpo"},
  {"p": "Um trecho do caminho que começa com `:` é um **parâmetro**, disponível em `params`. A query fica em `query`, o corpo em `body`, e o pedido inteiro em `req`:"},
  { code: `adopt Kiln

server api on 0:
    route GET "/usuarios/:id":
        respond json {"id": params["id"], "formato": query["f"] ?? "curto"}

    route POST "/eco":
        respond 201 json {"recebi": body}

out Kiln.test(api, "GET", "/usuarios/42")["body"]
out Kiln.test(api, "GET", "/usuarios/42?f=longo")["body"]
out Kiln.test(api, "POST", "/eco", {"nome": "Ana"})`, lang: 'df' },
  {"p": "Dois cuidados. Os parâmetros chegam como **texto**: `params[\"id\"]` é `\"42\"`, e não 42. E a query, o corpo e os cabeçalhos vêm **de fora**: a chave pode não vir, e indexar sem `??` derruba a rota com um erro 500. O `params` é a exceção: se a rota casou, o parâmetro existe."},
  {"p": "`respond` aceita um código de status antes do formato: `respond 201 json …`, `respond 404 json …`, `respond 204`."},
  {"h2": "Uma API completa"},
  {"p": "Uma API **REST** organiza as rotas em torno de **recursos** (produtos, clientes, pedidos), com os métodos HTTP como verbos. O exemplo a seguir guarda os dados numa lista em memória; num sistema real, as ações chamariam o banco de dados do [capítulo 23, “Banco de dados”](/docs/livro/23-banco-de-dados)."},
  { code: `adopt Kiln
adopt Arcane.Concurrent as Conc

produtos := [
    {"id": 1, "nome": "Café 500g", "preco": 18.9},
    {"id": 2, "nome": "Chá verde", "preco": 9.5},
]
trava := Conc.mutex()

action achar(id):
    cycle p in produtos:
        given p["id"] is int(id): yield p
    yield void

action criar(dados):
    trava.acquire()
    defer trava.release()
    novo := {"id": len(produtos) + 1, "nome": dados["nome"],
             "preco": dados["preco"]}
    produtos.append(novo)
    yield novo

server loja on 0:
    route GET "/produtos":
        respond json {"itens": produtos, "total": len(produtos)}

    route GET "/produtos/:id":
        p := achar(params["id"])
        given p is void:
            respond 404 json {"erro": $"produto {params["id"]} não existe"}
        respond json p

    route POST "/produtos":
        given "nome" not in body or "preco" not in body:
            respond 400 json {"erro": "informe nome e preco"}
        respond 201 json criar(body)

    route DELETE "/produtos/:id":
        p := achar(params["id"])
        given p is void:
            respond 404 json {"erro": "não existe"}
        produtos.remove(p)
        respond 204

out Kiln.test(loja, "GET", "/produtos")["body"]["total"]
out Kiln.test(loja, "GET", "/produtos/2")["body"]["nome"]
out Kiln.test(loja, "GET", "/produtos/9")
out Kiln.test(loja, "POST", "/produtos", {"nome": "Mate"})["status"]
mate := {"nome": "Mate", "preco": 12.0}
novo := Kiln.test(loja, "POST", "/produtos", mate)
out novo["status"], novo["body"]
out Kiln.test(loja, "DELETE", "/produtos/1")["status"]
out [p["nome"] cycle p in produtos]`, lang: 'df' },
  {"p": "Repare na trava em `criar`. O Kiln atende **cada pedido numa thread**: dois `POST` simultâneos poderiam ler o mesmo `len(produtos)` e gerar o mesmo id. Essa é a condição de corrida do [capítulo 25, “Concorrência e paralelismo”](/docs/livro/25-concorrencia), e numa rota ela é invisível, porque quem escreve a rota não vê thread nenhuma. Estado em memória compartilhado entre rotas precisa de proteção; o analisador estático avisa quando uma rota escreve num nome de fora."},
  {"h2": "Páginas HTML com templates"},
  {"p": "Para páginas, `render` combina um **template** (um arquivo HTML com marcações) com os dados. A pasta dos templates é declarada com `views`:"},
  { code: `<!doctype html>
<title>{{titulo}}</title>
<h1>{{titulo}}</h1>
{{#produtos}}
<article><h2>{{nome}}</h2><p>R$ {{preco}}</p></article>
{{/produtos}}
{{^produtos}}<p>Nenhum produto cadastrado.</p>{{/produtos}}`, lang: 'text', title: `views/catalogo.html` },
  { code: `adopt Kiln

produtos := [
    {"nome": "Café 500g", "preco": "18,90"},
    {"nome": "Pão <integral>", "preco": "8,50"},
]

server site on 0:
    views "views"
    route GET "/":
        render "catalogo.html" with {"titulo": "Catálogo",
                                     "produtos": produtos}
    route GET "/vazio":
        render "catalogo.html" with {"titulo": "Vazio", "produtos": []}

out Kiln.test(site, "GET", "/")["body"]
out "Nenhum produto" in Kiln.test(site, "GET", "/vazio")["body"]`, lang: 'df' },
  {"p": "As marcações seguem o estilo *Mustache*: `{{nome}}` insere um valor, `{{#lista}}…{{/lista}}` repete o trecho para cada item, e `{{^lista}}…{{/lista}}` mostra o trecho quando a lista está vazia."},
  {"p": "Repare no `Pão <integral>`: os sinais de menor e maior foram **escapados** (`&lt;` e `&gt;`). Todo valor inserido num template é escapado por padrão. Sem isso, um nome de produto cadastrado como `<script>…</script>` executaria código no navegador de cada visitante: o ataque de **XSS** (*cross-site scripting*), que o [capítulo 29, “Segurança”](/docs/livro/29-seguranca) detalha."},
  {"h2": "Middleware: o que vale para todas as rotas"},
  {"p": "Um **middleware** é uma ação que roda **antes** das rotas, para todos os pedidos: autenticação, limite de requisições, registro de acessos, CORS. O Kiln traz os mais comuns prontos:"},
  { code: `adopt Kiln

tokens := {"tk-ana": "Ana", "tk-bia": "Bia"}

action usuario_do_token(token):
    yield tokens[token] ?? void

server privado on 0:
    middleware Kiln.rate_limit(3, 60)
    middleware Kiln.auth(usuario_do_token)

    route GET "/eu":
        respond json {"usuario": req["state"]["user"]}

out "sem credencial:", Kiln.test(privado, "GET", "/eu")["status"]
errado := Kiln.test(privado, "GET", "/eu", void,
                    {"Authorization": "Bearer xyz"})
out "token inválido:", errado["status"]
certo := Kiln.test(privado, "GET", "/eu", void,
                   {"Authorization": "Bearer tk-ana"})
out "autenticado:", certo["body"]["usuario"]
excesso := Kiln.test(privado, "GET", "/eu", void,
                     {"Authorization": "Bearer tk-bia"})
out "quarto pedido no minuto:", excesso["status"]`, lang: 'df' },
  {"p": "`Kiln.auth` lê o token do cabeçalho `Authorization`, chama a sua ação para descobrir o usuário, e responde 401 se ela devolver `void`; o usuário fica em `req[\"state\"][\"user\"]` para as rotas. `Kiln.rate_limit(3, 60)` permite três pedidos por minuto por cliente e responde 429 ao excesso, com o cabeçalho `Retry-After`. Outros middlewares prontos cuidam de CORS, cabeçalhos de segurança (HSTS, CSP), limite de tamanho do corpo e proteção contra CSRF em formulários."},
  {"p": "Um middleware próprio é uma ação que recebe o pedido; o bloco `after` roda depois das rotas, para ajustar a resposta."},
  {"h2": "Arquivos estáticos, upload e tempo real"},
  {"list": ["`assets \"pasta\"` serve os arquivos de uma pasta (CSS, imagens, JavaScript) diretamente.", "Um formulário com arquivo chega com os campos em `req[\"body\"]` e os arquivos em `req[\"files\"]`; `Kiln.salvar_upload` grava um upload recusando nomes perigosos, tamanhos acima do limite e extensões fora da lista.", "`Kiln.sse` envia **eventos do servidor** (*server-sent events*), um fluxo contínuo para atualizar uma página ao vivo.", "`Kiln.ws` aceita conexões **WebSocket**, para comunicação nos dois sentidos, como num chat; `Kiln.sala` transmite uma mensagem para todos os conectados."]},
  {"h2": "Testar uma aplicação web"},
  {"p": "Como `Kiln.test` não precisa de rede, as rotas se testam como qualquer ação, com a suíte do [capítulo 20, “Testes”](/docs/livro/20-testes):"},
  { code: `adopt Kiln

server app on 0:
    route GET "/soma/:a/:b":
        respond json {"resultado": int(params["a"]) + int(params["b"])}

    route GET "/saude":
        respond json {"ok": yes}`, lang: 'df', title: `app.df` },
  { code: `adopt Kiln
adopt ../app as App

crucible "API":
    trial "soma dois números":
        r := Kiln.test(App.app, "GET", "/soma/2/3")
        expect r["status"] is 200
        expect r["body"]["resultado"] is 5

    trial "verificação de saúde":
        expect Kiln.test(App.app, "GET", "/saude")["body"]["ok"] is yes

    trial "rota inexistente":
        expect Kiln.test(App.app, "GET", "/xyz")["status"] is 404`, lang: 'df', title: `tests/app_test.df` },
  { code: `$ dataforge test`, lang: 'bash' },
  {"p": "`Kiln.test` roda tudo na mesma thread. Defeitos de concorrência (dois pedidos ao mesmo tempo) só aparecem com o servidor ligado de verdade, e para isso há os testes de carga."},
  {"h2": "Em produção"},
  {"p": "Quatro cuidados ao publicar um servidor Kiln:"},
  {"list": ["**Escute em `0.0.0.0` dentro de um contêiner.** O padrão `127.0.0.1` significa \"só esta máquina\", e dentro de um contêiner isso é o próprio contêiner: o log diz que o servidor subiu, e ninguém de fora consegue acessá-lo.", "**Cifre a conexão.** `Kiln.https(app, certificado, chave)` liga o HTTPS, e o HTTP/2 vem junto (veja a seção abaixo). Num serviço público grande, um nginx ou Caddy na frente ainda cuida da renovação do certificado, da compressão e dos arquivos estáticos; `dataforge devops nginx` gera a configuração.", "**Configure pelo ambiente.** Porta, URL do banco e segredos vêm de variáveis de ambiente.", "**Gere os artefatos.** `dataforge devops` gera Dockerfile, compose, manifestos do Kubernetes e o pipeline de integração contínua, seguindo boas práticas (usuário sem privilégio, verificação de saúde, limites de recursos)."]},
  {"h2": "HTTPS e HTTP/2"},
  {"p": "Duas linhas transformam um servidor Kiln em HTTPS:"},
  { code: `adopt Kiln

server loja on 8443:
    route GET "/":
        respond text "olá, com cadeado"

par := Kiln.certificado_local("certs")
Kiln.https(loja, par["certificado"], par["chave"])
ignite loja`, lang: 'df', title: `https.df` },
  {"p": "`Kiln.certificado_local` gera, com o `openssl` da máquina, um par autoassinado para desenvolvimento. Ele prova que a conexão é cifrada, mas não **quem** está do outro lado — por isso o navegador desconfia dele. Em produção, o certificado vem de uma autoridade certificadora (a Let's Encrypt é gratuita). O TLS é o do módulo `ssl` do Python, sobre o OpenSSL do sistema: o framework não traz criptografia própria, que é o pior tipo de código para se escrever à mão."},
  {"p": "Com o HTTPS ligado, o HTTP/2 vem de graça. O navegador e o servidor combinam o protocolo no próprio aperto de mão do TLS (o mecanismo se chama ALPN): quem fala HTTP/2 o usa, e quem não fala continua no HTTP/1.1, na mesma porta. As rotas, os middlewares e a sessão são os mesmos nos dois. O HTTP/2 permite vários pedidos ao mesmo tempo numa única conexão e comprime os cabeçalhos (com o HPACK, conferido contra os exemplos da própria especificação). Sem TLS, o servidor ainda aceita HTTP/2 de quem já sabe que ele fala (o h2c), que é o caso de um Kiln atrás de um proxy."},
  {"p": "E o HTTP/3: `Kiln.http3(app)`, depois do `Kiln.https`, serve o mesmo app por QUIC, na mesma porta em UDP, e toda resposta HTTPS passa a anunciá-lo no cabeçalho `Alt-Svc` — é por ele que o navegador descobre que pode trocar. O QUIC traz o TLS 1.3 por dentro, que o `ssl` do Python não entrega, e por isso a criptografia dele é escrita à mão e conferida contra os vetores das RFCs. Serve para rede interna; para um serviço público, o HTTP/3 fica num proxy."},
  {"p": "O que continua de fora: a renovação automática de certificado."},
  {"h2": "Na prática: uma API de indicadores"},
  {"p": "O tipo de API mais comum num ambiente de dados não cadastra nada: só **responde perguntas**. A API abaixo serve os indicadores de vendas para um painel ou para outra equipe, com um filtro opcional por loja na query, e é testada sem abrir nenhuma porta:"},
  { code: `adopt Kiln

vendas := [
    {"loja": "centro", "valor": 120.0}, {"loja": "praia", "valor": 80.0},
    {"loja": "centro", "valor": 200.0}, {"loja": "praia", "valor": 50.0},
]

action indicadores(linhas: Cluster) -> Vault:
    total := sum([l["valor"] cycle l in linhas])
    ticket := 0
    given len(linhas) bigger 0:
        ticket := round(total / len(linhas), 2)
    yield {"pedidos": len(linhas), "total": total, "ticket": ticket}

server api on 8080:
    route GET "/indicadores":
        loja := query["loja"] ?? void
        linhas := vendas
        given loja isnt void:
            linhas := [v cycle v in vendas given v["loja"] is loja]
        respond json indicadores(linhas)

out Kiln.test(api, "GET", "/indicadores")["body"]
out Kiln.test(api, "GET", "/indicadores?loja=praia")["body"]
out Kiln.test(api, "GET", "/indicadores?loja=norte")["body"]`, lang: 'df' },
  {"p": "A regra de cálculo (`indicadores`) é uma ação comum, fora da rota: ela se testa sozinha e se reaproveita num relatório. A rota só faz o trabalho de web: ler a query, chamar a regra, responder JSON. E a loja sem vendas devolve zeros em vez de um erro de divisão, porque a ação trata a lista vazia, o caso que mais derruba APIs de indicadores na primeira semana."},
  {"h2": "Resumo"},
  {"list": ["HTTP é pedido (método, caminho, cabeçalhos, corpo) e resposta (status, cabeçalhos, corpo).", "`server nome on porta:` declara; `route MÉTODO \"caminho\":` responde; `respond [status] json|html|text valor` encerra a rota; `ignite` liga.", "`params`, `query`, `body` e `req` trazem o pedido; o que vem de fora pode faltar, e `??` evita o erro 500.", "`views` e `render … with {…}` produzem HTML, com escape automático.", "`middleware` aplica autenticação, limite de requisições e outros a todas as rotas.", "`Kiln.test` testa sem rede; cada pedido real roda numa thread."]},
  {"h2": "Para revisar"},
  {"list": ["Por que a regra de cálculo fica fora da rota?", "O que `Kiln.test` permite que um servidor de verdade não permitiria num teste?", "Que caso derruba APIs de indicadores na primeira semana, e como evitá-lo?"]},
  {"h2": "Exercícios"},
  {"list": ["Escreva uma API de tarefas com rotas para listar, criar, concluir e apagar, e teste cada rota com `Kiln.test`.", "Acrescente validação ao `POST`: título obrigatório e com no máximo 100 caracteres, respondendo 400 com uma mensagem clara.", "Troque a lista em memória da API de tarefas por um banco SQLite.", "Escreva uma página HTML com template que liste as tarefas, mostrando \"Nenhuma tarefa\" quando a lista estiver vazia.", "Proteja as rotas de escrita com `Kiln.auth` e deixe a listagem pública."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 7 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 25", "desc": "Concorrência e paralelismo", "href": "/docs/livro/25-concorrencia"}, {"title": "Capítulo 27 →", "desc": "Painéis de dados com a Vitrine", "href": "/docs/livro/27-vitrine"}]},
];

const headings = [{ id: 'como-a-web-funciona-http', text: "Como a web funciona: HTTP", level: 2 as const }, { id: 'o-primeiro-servidor', text: "O primeiro servidor", level: 2 as const }, { id: 'parametros-query-e-corpo', text: "Parâmetros, query e corpo", level: 2 as const }, { id: 'uma-api-completa', text: "Uma API completa", level: 2 as const }, { id: 'paginas-html-com-templates', text: "Páginas HTML com templates", level: 2 as const }, { id: 'middleware-o-que-vale-para-todas-as-rotas', text: "Middleware: o que vale para todas as rotas", level: 2 as const }, { id: 'arquivos-estaticos-upload-e-tempo-real', text: "Arquivos estáticos, upload e tempo real", level: 2 as const }, { id: 'testar-uma-aplicacao-web', text: "Testar uma aplicação web", level: 2 as const }, { id: 'em-producao', text: "Em produção", level: 2 as const }, { id: 'https-e-http2', text: "HTTPS e HTTP/2", level: 2 as const }, { id: 'na-pratica-uma-api-de-indicadores', text: "Na prática: uma API de indicadores", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Web com o Kiln"}
      description={"A web é a forma mais comum de entregar um sistema:"}
      href={"/docs/livro/26-kiln"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
