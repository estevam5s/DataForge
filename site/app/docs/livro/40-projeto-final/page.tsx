// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Projeto final: um sistema completo",
  description: "Este último capítulo junta o livro inteiro num sistema de verdade:",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 40 · Parte VI · Por dentro da linguagem* — do livro [DataForge: a linguagem de programação](/docs/livro), página 564 do PDF."},
  {"p": "Este último capítulo junta o livro inteiro num sistema de verdade: o de pedidos de uma padaria. Ele tem regras de negócio com tipos e contratos, um banco de dados com migrações e transações, uma API web, um relatório de vendas e uma suíte de testes. Cada arquivo abaixo é parte de um único projeto, gravado em disco e executado durante a composição do livro, e cada decisão de desenho remete ao capítulo que a explicou."},
  {"h2": "O problema"},
  {"p": "A padaria Pão Quente quer receber pedidos pela internet. Um pedido tem um cliente e itens (produto e quantidade), e passa por estados: aberto, pago, pronto, entregue, ou cancelado. As regras:"},
  {"list": ["só um pedido aberto recebe itens (um pedido fechado recusa);", "um pedido vazio não avança;", "um pedido só pode ser cancelado enquanto estiver aberto ou pago;", "dinheiro é exato, sem arredondamentos;", "a gerência quer saber, a qualquer momento, quanto cada produto vendeu."]},
  {"h2": "A arquitetura"},
  {"p": "O sistema é dividido em camadas, cada uma num módulo, e cada camada só conhece a de baixo:"},
  { code: `src/main.df          o programa: monta tudo e liga o servidor
src/api.df           a web: rotas, validação de entrada, códigos HTTP
src/repositorio.df   o banco: tabelas, migrações, transações
src/dominio.df       as regras: tipos, estados, pedido
tests/               os testes de cada camada`, lang: 'text' },
  {"p": "O **domínio** não sabe que existe um banco ou uma web: ele só conhece pedidos, produtos e regras. Isso é o que permite testá-lo sozinho, e trocar o banco ou a interface sem tocar nas regras. O manifesto do projeto:"},
  { code: `[project]
name = "padaria"
version = "1.0.0"
entry = "src/main.df"
dataforge = ">=1.0"`, lang: 'toml', title: `forge.toml` },
  {"h2": "O domínio"},
  { code: `// dominio.df: as regras da padaria, sem banco e sem web

type Centavos := Integer where valor bigger_eq 0
type Quantidade := Integer where valor bigger 0

enum Estado:
    Aberto
    Pago
    Pronto
    Entregue
    Cancelado

    action seguinte():
        match self:
            point Estado.Aberto:
                yield Estado.Pago
            point Estado.Pago:
                yield Estado.Pronto
            point Estado.Pronto:
                yield Estado.Entregue
            default:
                trigger $"um pedido {self.name.lower()} não avança"

    action cancelavel():
        yield self is Estado.Aberto or self is Estado.Pago

record Produto:
    id: Integer
    nome: String
    preco: Centavos

record Item:
    produto: Produto
    quantidade: Quantidade

    action subtotal() -> Centavos:
        yield self.produto.preco * self.quantidade

action dinheiro(centavos: Integer) -> String:
    reais := centavos ~/ 100
    resto := centavos % 100
    milhares := str(reais)
    partes := []
    persist len(milhares) bigger 3:
        partes.insert(0, milhares[-3:])
        milhares := milhares[:-3]
    partes.insert(0, milhares)
    yield $"R$ {".".join(partes)},{resto:02d}"

blueprint Pedido(id: Integer, cliente: String):
    estado := Estado.Aberto
    itens: Cluster := []
    invariant self.cliente.strip() isnt "", "o pedido precisa de um cliente"

    action adicionar(produto: Produto, quantidade: Integer):
        expects self.estado is Estado.Aberto, "o pedido já foi fechado"
        expects quantidade bigger 0, "a quantidade precisa ser positiva"
        self.itens.append(Item(produto, quantidade))

    action total() -> Integer:
        yield sum([i.subtotal() cycle i in self.itens])

    action avancar():
        expects len(self.itens) bigger 0, "um pedido vazio não avança"
        self.estado := self.estado.seguinte()

    action cancelar():
        expects self.estado.cancelavel(), "não pode mais ser cancelado"
        self.estado := Estado.Cancelado

    action resumo():
        yield {"id": self.id, "cliente": self.cliente,
               "estado": self.estado.name, "itens": len(self.itens),
               "total": self.total(),
               "total_formatado": dinheiro(self.total())}

relay Centavos, Estado, Produto, Item, Pedido, dinheiro`, lang: 'df', title: `src/dominio.df` },
  {"p": "As decisões, e onde o livro as discutiu:"},
  {"list": ["**Dinheiro em centavos inteiros** (`Centavos`), e não em `Float`. Um inteiro é exato, e o banco SQLite o guarda sem conversão. A formatação para \"R$ 1.234,56\" acontece só na saída ([capítulo 3, “Valores, tipos e variáveis”](/docs/livro/03-valores-e-variaveis) e [5](/docs/livro/05-texto)).", "**Refinamentos** (`Centavos`, `Quantidade`) fazem a regra \"preço não negativo, quantidade positiva\" valer em toda fronteira, em vez de espalhada por `given` ([capítulo 15, “O sistema de tipos”](/docs/livro/15-tipos)).", "**Um enum com comportamento**: o próprio `Estado` sabe qual é o seguinte, e um estado final se recusa a avançar ([capítulo 11, “Records e enums”](/docs/livro/11-records-e-enums) e [12](/docs/livro/12-pattern-matching)).", "**Records** para o que não muda (produto, item) e um **blueprint** para o que muda (o pedido) ([capítulo 11, “Records e enums”](/docs/livro/11-records-e-enums) e [13](/docs/livro/13-blueprints)).", "**Contratos** (`expects`, `invariant`) transformam as regras do problema em verificações executáveis, com mensagens que dizem qual regra foi violada ([capítulo 14, “Orientação a objetos avançada”](/docs/livro/14-oop-avancada))."]},
  {"h2": "O repositório"},
  { code: `// repositorio.df: guardar e ler pedidos num SQLite
adopt Arcane.Database as DB
adopt ./dominio as D

steady MIGRACOES := [
    {"version": 1, "description": "produtos", "up": """
CREATE TABLE produtos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL,
                       preco INTEGER NOT NULL)
"""},
    {"version": 2, "description": "pedidos e itens", "up": """
CREATE TABLE pedidos (id INTEGER PRIMARY KEY AUTOINCREMENT,
                      cliente TEXT NOT NULL, estado TEXT NOT NULL);
CREATE TABLE itens (pedido_id INTEGER REFERENCES pedidos(id),
                    produto_id INTEGER REFERENCES produtos(id),
                    quantidade INTEGER NOT NULL);
"""},
]

steady SQL_PRODUTO := "SELECT * FROM produtos WHERE id = ?"
steady SQL_PEDIDO := "SELECT * FROM pedidos WHERE id = ?"
steady SQL_ITENS := "SELECT * FROM itens WHERE pedido_id = ?"

blueprint Repositorio(caminho):
    action setup():
        self.db := DB.connect(self.caminho)
        DB.migrate(self.db, MIGRACOES)

    action cadastrar_produto(nome, preco):
        yield DB.insert(self.db, "produtos", {"nome": nome, "preco": preco})

    action produtos():
        linhas := DB.select(self.db, "produtos", void, "id")
        yield [D.Produto(l["id"], l["nome"], l["preco"]) cycle l in linhas]

    action produto(id):
        linha := DB.query_one(self.db, SQL_PRODUTO, [id])
        given linha is void:
            yield void
        yield D.Produto(linha["id"], linha["nome"], linha["preco"])

    action salvar_novo(pedido):
        // o pedido e os itens entram juntos, ou nada entra
        id := void
        action gravar():
            cabecalho := {"cliente": pedido.cliente,
                          "estado": pedido.estado.name}
            id := DB.insert(self.db, "pedidos", cabecalho)
            cycle item in pedido.itens:
                linha := {"pedido_id": id,
                          "produto_id": item.produto.id,
                          "quantidade": item.quantidade}
                DB.insert(self.db, "itens", linha)
        DB.transacao(self.db, gravar)
        yield id

    action carregar(id):
        linha := DB.query_one(self.db, SQL_PEDIDO, [id])
        given linha is void:
            yield void
        pedido := D.Pedido(linha["id"], linha["cliente"])
        cycle item in DB.query(self.db, SQL_ITENS, [id]):
            produto := self.produto(item["produto_id"])
            pedido.adicionar(produto, item["quantidade"])
        pedido.estado := D.Estado.from_name(linha["estado"])
        yield pedido

    action atualizar_estado(pedido):
        DB.update(self.db, "pedidos", {"estado": pedido.estado.name},
                  {"id": pedido.id})

    action vendas_por_produto():
        yield DB.query(self.db, """
SELECT pr.nome AS produto, SUM(i.quantidade) AS unidades,
       SUM(i.quantidade * pr.preco) AS receita
FROM itens i JOIN produtos pr ON pr.id = i.produto_id
JOIN pedidos pe ON pe.id = i.pedido_id
WHERE pe.estado != 'Cancelado'
GROUP BY pr.nome ORDER BY receita DESC
""")

relay Repositorio`, lang: 'df', title: `src/repositorio.df` },
  {"p": "O repositório é a única parte do sistema que fala SQL ([capítulo 23, “Banco de dados”](/docs/livro/23-banco-de-dados)):"},
  {"list": ["as **migrações** criam o esquema, uma vez cada;", "todo valor vai como **parâmetro** (`?`), nunca concatenado;", "`salvar_novo` grava o pedido e os itens numa **transação**: se um item falhar, o pedido não fica gravado pela metade. A ação `gravar`, criada dentro de `salvar_novo`, é uma **closure** que enxerga e atualiza o `id` de fora ([capítulo 9, “Ações”](/docs/livro/09-acoes));", "o repositório converte linhas do banco em records do domínio, e o resto do sistema nunca vê um vault de banco."]},
  {"h2": "A API"},
  { code: `// api.df: a padaria na web
adopt Kiln
adopt ./dominio as D
adopt ./repositorio as R

repo := R.Repositorio(":memory:")
repo.cadastrar_produto("Pão francês", 75)
repo.cadastrar_produto("Café 500g", 1890)
repo.cadastrar_produto("Bolo de milho", 2200)

action erro(status, mensagem):
    yield {"status": status, "corpo": {"erro": mensagem}}

action criar_pedido(dados):
    cliente := dados["cliente"] ?? ""
    itens := dados["itens"] ?? []
    given cliente.strip() is "" or len(itens) is 0:
        yield erro(400, "informe o cliente e pelo menos um item")
    pedido := D.Pedido(0, cliente)
    cycle item in itens:
        produto := repo.produto(item["produto"] ?? 0)
        given produto is void:
            yield erro(404, $"produto {item["produto"] ?? "?"} não existe")
        monitor:
            pedido.adicionar(produto, item["quantidade"] ?? 0)
        handle Error as e:
            yield erro(422, "quantidade inválida")
    id := repo.salvar_novo(pedido)
    yield {"status": 201, "corpo": repo.carregar(id).resumo()}

action mudar_pedido(id, como):
    pedido := repo.carregar(int(id))
    given pedido is void:
        yield erro(404, $"pedido {id} não existe")
    monitor:
        given como is "avancar":
            pedido.avancar()
        otherwise:
            pedido.cancelar()
    handle Error as e:
        yield erro(409, e.mensagem)
    repo.atualizar_estado(pedido)
    yield {"status": 200, "corpo": pedido.resumo()}

server app on 8080:
    route GET "/produtos":
        lista := [{"id": p.id, "nome": p.nome, "preco": D.dinheiro(p.preco)}
                  cycle p in repo.produtos()]
        respond json lista

    route POST "/pedidos":
        r := criar_pedido(body ?? {})
        respond Kiln.json(r["corpo"], r["status"])

    route GET "/pedidos/:id":
        pedido := repo.carregar(int(params["id"]))
        given pedido is void:
            respond 404 json {"erro": "pedido não existe"}
        respond json pedido.resumo()

    route POST "/pedidos/:id/avancar":
        r := mudar_pedido(params["id"], "avancar")
        respond Kiln.json(r["corpo"], r["status"])

    route POST "/pedidos/:id/cancelar":
        r := mudar_pedido(params["id"], "cancelar")
        respond Kiln.json(r["corpo"], r["status"])

    route GET "/relatorio":
        respond json repo.vendas_por_produto()

relay app, repo`, lang: 'df', title: `src/api.df` },
  {"p": "A API traduz entre HTTP e o domínio ([capítulo 26, “Web com o Kiln”](/docs/livro/26-kiln)):"},
  {"list": ["a entrada é **validada na fronteira**: cliente vazio, produto inexistente e quantidade inválida viram respostas 400, 404 e 422, com mensagens claras, em vez de erros 500;", "uma regra de negócio violada (avançar um pedido entregue) vira **409 Conflict**, com a mensagem do próprio contrato do domínio;", "como o status depende do resultado, a rota responde com `Kiln.json(corpo, status)`, a forma de `respond` com status calculado."]},
  {"p": "O banco em memória (`\":memory:\"`) mantém o exemplo autocontido. Em produção, o caminho viria de uma variável de ambiente ([capítulo 22, “Arquivos, CSV, JSON e datas”](/docs/livro/22-arquivos-e-dados))."},
  {"h2": "O programa principal"},
  { code: `// main.df: simula um dia de pedidos e mostra o relatório
adopt Kiln
adopt Arcane.Quadro as Q
adopt ./api as API
adopt ./dominio as D

action pedir(cliente, itens):
    corpo := {"cliente": cliente, "itens": itens}
    yield Kiln.test(API.app, "POST", "/pedidos", corpo)["body"]

ana := pedir("Ana", [{"produto": 1, "quantidade": 10},
                     {"produto": 2, "quantidade": 1}])
bruno := pedir("Bruno", [{"produto": 3, "quantidade": 1}])
carla := pedir("Carla", [{"produto": 1, "quantidade": 6}])

cycle p in [ana, bruno, carla]:
    out $"pedido {p["id"]}: {p["cliente"]:<6} {p["total_formatado"]:>10}"

Kiln.test(API.app, "POST", "/pedidos/1/avancar")
Kiln.test(API.app, "POST", "/pedidos/1/avancar")
Kiln.test(API.app, "POST", "/pedidos/3/cancelar")
recusa := Kiln.test(API.app, "POST", "/pedidos/3/avancar")
out "avançar um cancelado:", recusa["status"], recusa["body"]["erro"]

out ""
out "RELATÓRIO DO DIA"
vendas := Q.de_vaults(Kiln.test(API.app, "GET", "/relatorio")["body"])
out vendas.mapear("receita", lambda c: D.dinheiro(c))

// Para atender pedidos de verdade, no navegador ou no celular:
// ignite API.app at "0.0.0.0"`, lang: 'df', title: `src/main.df` },
  {"h2": "Os testes"},
  {"p": "Cada camada tem os seus testes. Os do domínio não precisam de banco nem de web; os da API exercitam o sistema inteiro, pela mesma porta que um cliente usaria."},
  { code: `adopt ../src/dominio as D

crucible "Domínio":
    setup:
        pao := D.Produto(1, "Pão", 75)
        pedido := D.Pedido(1, "Ana")

    trial "o total soma os itens":
        pedido.adicionar(pao, 4)
        expect pedido.total() is 300

    trial "o pedido segue os estados em ordem":
        pedido.adicionar(pao, 1)
        pedido.avancar()
        pedido.avancar()
        expect pedido.estado is D.Estado.Pronto

    trial "um pedido vazio não avança":
        expect(lambda => pedido.avancar()).to_raise()

    trial "um pedido pago não recebe itens":
        pedido.adicionar(pao, 1)
        pedido.avancar()
        expect(lambda => pedido.adicionar(pao, 1)).to_raise()

    trial "o dinheiro sai formatado":
        expect D.dinheiro(123456789) is "R$ 1.234.567,89"
        expect D.dinheiro(5) is "R$ 0,05"

    trial "preço negativo é recusado na criação":
        expect(lambda => D.Produto(9, "x", -1)).to_raise()`, lang: 'df', title: `tests/dominio_test.df` },
  { code: `adopt Kiln
adopt ../src/api as API

action pedir(cliente, produto, quantidade):
    corpo := {"cliente": cliente,
              "itens": [{"produto": produto, "quantidade": quantidade}]}
    yield Kiln.test(API.app, "POST", "/pedidos", corpo)

crucible "API":
    trial "lista os produtos com preço formatado":
        r := Kiln.test(API.app, "GET", "/produtos")
        expect r["status"] is 200
        expect r["body"][0]["preco"] is "R$ 0,75"

    trial "cria um pedido":
        r := pedir("Ana", 2, 2)
        expect r["status"] is 201
        expect r["body"]["total"] is 3780

    trial "recusa um pedido sem cliente":
        expect pedir(" ", 1, 1)["status"] is 400

    trial "recusa um produto inexistente":
        expect pedir("Ana", 99, 1)["status"] is 404

    trial "recusa quantidade zero":
        expect pedir("Ana", 1, 0)["status"] is 422

    trial "não deixa avançar um cancelado":
        id := pedir("Bia", 1, 1)["body"]["id"]
        Kiln.test(API.app, "POST", $"/pedidos/{id}/cancelar")
        r := Kiln.test(API.app, "POST", $"/pedidos/{id}/avancar")
        expect r["status"] is 409

    trial "um pedido inexistente dá 404":
        r := Kiln.test(API.app, "GET", "/pedidos/12345")
        expect r["status"] is 404`, lang: 'df', title: `tests/api_test.df` },
  {"h2": "Rodando tudo"},
  {"p": "Primeiro, o analisador, sobre o projeto inteiro:"},
  { code: `$ dataforge check src tests`, lang: 'bash' },
  {"p": "Depois, os testes, com cobertura:"},
  { code: `$ dataforge test --cobertura`, lang: 'bash' },
  {"p": "O relatório de cobertura é honesto sobre o que falta: o `main.df` não é exercitado por nenhum teste (ele é a simulação do dia, e não uma regra), e a consulta `vendas_por_produto` também não. Esta é a primeira tarefa da seção \"Para onde ir daqui\", abaixo: um teste da rota `/relatorio` que confira que um pedido cancelado não entra na soma."},
  {"p": "E, por fim, o programa:"},
  { code: `$ dataforge run src/main.df`, lang: 'bash' },
  {"h2": "Regras de domínio mais ricas: Arcane.Dominio"},
  {"p": "O blueprint `Pedido` deste capítulo protege as suas regras com contratos, e o [capítulo 14, “Orientação a objetos avançada”](/docs/livro/14-oop-avancada) mostrou o limite desse modelo: uma invariante violada denuncia o problema, mas não desfaz o que o método já mudou. Para domínios em que uma operação precisa acontecer **inteira ou não acontecer**, o módulo `Arcane.Dominio` oferece os padrões do *Domain-Driven Design*: valores, entidades, agregados com comandos, eventos e unidades de trabalho. Num agregado, o estado só muda por comandos declarados, e um comando que viola uma invariante é **desfeito por inteiro**:"},
  { code: `adopt Arcane.Dominio as Dom

pedido := Dom.agregado("Pedido", "PED-1", total := 0, itens := 0)
pedido.invariante("o total nunca é negativo",
                  lambda p => p.ler("total", 0) bigger_eq 0)
pedido.invariante("no máximo 3 itens",
                  lambda p => p.ler("itens", 0) smaller_eq 3)

mark @pedido.comando("acrescentar")
action acrescentar(p, preco):
    p.mudar(total := p.ler("total", 0) + preco,
            itens := p.ler("itens", 0) + 1)

mark @pedido.comando("descontar")
action descontar(p, quanto):
    p.mudar(total := p.ler("total", 0) - quanto)

pedido.acrescentar(30)
pedido.acrescentar(20)
out "total:", pedido.ler("total"), "| versão:", pedido.versao()

monitor:
    pedido.descontar(999)
handle Error as e:
    out "recusado:", e.mensagem
out "depois da recusa:", pedido.ler("total"), "| versão:", pedido.versao()

monitor:
    pedido.mudar(total := 1000000)
handle Error as e:
    out "mudança por fora:", e.type`, lang: 'df' },
  {"p": "O desconto de 999 violaria a invariante; o comando foi recusado, e o total e a versão voltaram ao que eram, sem nenhum código de desfazer escrito à mão. E escrever no agregado por fora de um comando é proibido: a única porta de entrada é a lista de comandos, que é exatamente a lista de coisas que o negócio permite fazer."},
  {"h2": "O que foi usado, e onde"},
  {"table": {"head": ["Recurso", "Capítulo", "Onde no projeto"], "rows": [["módulos, `relay`, `adopt ../src`", "18", "todos os arquivos"], ["refinamentos e enums com métodos", "11, 15", "`dominio.df`"], ["records e blueprints", "11, 13", "`dominio.df`"], ["contratos", "14", "`Pedido`"], ["casamento de padrões", "12", "`Estado.seguinte`"], ["closures", "9", "`salvar_novo`"], ["banco, migrações, transações", "23", "`repositorio.df`"], ["API web, validação, códigos HTTP", "26", "`api.df`"], ["erros e `monitor`", "10", "`api.df`"], ["tabelas de dados", "24", "`main.df`"], ["testes, dublês de requisição, cobertura", "20", "`tests/`"], ["analisador estático", "19", "`dataforge check`"]]}},
  {"h2": "Para onde ir daqui"},
  {"p": "Este projeto é um começo. Algumas evoluções naturais, cada uma exercitando uma parte do livro:"},
  {"list": ["**Persistência de verdade**: trocar `\":memory:\"` por um arquivo, com o caminho vindo de `DATABASE_URL`.", "**Autenticação**: proteger as rotas de mudança com `Kiln.auth`, e decidir permissões com `Arcane.Politica` (a cozinha avança, só o gerente cancela).", "**Painel**: uma página da Vitrine para a gerência, com o relatório em gráfico e um filtro por dia.", "**Notificações**: quando um pedido fica pronto, avisar o cliente; com o envio isolado atrás de um contrato, testável com dublês.", "**Concorrência**: dois pedidos simultâneos do último bolo; resolver com uma baixa de estoque atômica (`DB.increment`) dentro da transação.", "**Publicação**: `dataforge devops` para gerar o Dockerfile e o pipeline, e um proxy com HTTPS na frente."]},
  {"h2": "Na prática: medir a qualidade do próprio projeto"},
  {"p": "Um sistema pronto ainda precisa de uma última verificação: a do código como um todo. As ferramentas dos capítulos anteriores, rodadas sobre a pasta do projeto, respondem às perguntas que um revisor faria antes de aprovar a entrega:"},
  { code: `$ dataforge check src
$ dataforge lint src
$ dataforge test tests --cobertura`, lang: 'bash' },
  {"p": "Nenhuma delas executa o sistema em produção, e todas juntas levam alguns segundos. Num projeto de verdade, elas rodam a cada mudança, num serviço de integração contínua, e uma mudança que quebra qualquer uma delas não chega à versão principal. É essa disciplina, mais do que qualquer recurso da linguagem, que mantém um sistema funcionando depois que ele cresce."},
  {"h2": "Para revisar"},
  {"list": ["Que verificações rodar antes de entregar um sistema?", "Por que separar o domínio do repositório e da API?", "Que parte do projeto final você mudaria primeiro se o banco fosse trocado por PostgreSQL?"]},
  {"h2": "Palavras finais"},
  {"p": "Ao longo de trinta e um capítulos, você viu uma linguagem de programação por inteiro: dos valores e decisões aos objetos e tipos, das ferramentas de verificação às bibliotecas de aplicação, e por dentro do interpretador que dá vida a tudo isso. Mais do que a sintaxe do DataForge, o livro procurou ensinar as ideias que atravessam todas as linguagens: nomear bem, separar responsabilidades, tornar as regras explícitas, deixar a máquina conferir o que ela pode conferir, medir em vez de supor, e desconfiar de tudo o que vem de fora."},
  {"p": "Essas ideias valem para a próxima linguagem que você aprender, e para a que vier depois dela. Bons programas."},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 5 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 39", "desc": "Por dentro do interpretador", "href": "/docs/livro/39-interpretador"}, {"title": "Apêndice A →", "desc": "Palavras da linguagem", "href": "/docs/livro/a-palavras"}]},
];

const headings = [{ id: 'o-problema', text: "O problema", level: 2 as const }, { id: 'a-arquitetura', text: "A arquitetura", level: 2 as const }, { id: 'o-dominio', text: "O domínio", level: 2 as const }, { id: 'o-repositorio', text: "O repositório", level: 2 as const }, { id: 'a-api', text: "A API", level: 2 as const }, { id: 'o-programa-principal', text: "O programa principal", level: 2 as const }, { id: 'os-testes', text: "Os testes", level: 2 as const }, { id: 'rodando-tudo', text: "Rodando tudo", level: 2 as const }, { id: 'regras-de-dominio-mais-ricas-arcanedominio', text: "Regras de domínio mais ricas: Arcane.Dominio", level: 2 as const }, { id: 'o-que-foi-usado-e-onde', text: "O que foi usado, e onde", level: 2 as const }, { id: 'para-onde-ir-daqui', text: "Para onde ir daqui", level: 2 as const }, { id: 'na-pratica-medir-a-qualidade-do-proprio-projeto', text: "Na prática: medir a qualidade do próprio projeto", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'palavras-finais', text: "Palavras finais", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Projeto final: um sistema completo"}
      description={"Este último capítulo junta o livro inteiro num sistema de verdade:"}
      href={"/docs/livro/40-projeto-final"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
