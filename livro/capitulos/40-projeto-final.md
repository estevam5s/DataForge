# Projeto final: um sistema completo

Este último capítulo junta o livro inteiro num sistema de verdade: o de
pedidos de uma padaria. Ele tem regras de negócio com tipos e contratos,
um banco de dados com migrações e transações, uma API web, um relatório
de vendas e uma suíte de testes. Cada arquivo abaixo é parte de um único
projeto, gravado em disco e executado durante a composição do livro, e
cada decisão de desenho remete ao capítulo que a explicou.

## O problema

A padaria Pão Quente quer receber pedidos pela internet. Um pedido tem
um cliente e itens (produto e quantidade), e passa por estados: aberto,
pago, pronto, entregue, ou cancelado. As regras:

- só um pedido aberto recebe itens (um pedido fechado recusa);
- um pedido vazio não avança;
- um pedido só pode ser cancelado enquanto estiver aberto ou pago;
- dinheiro é exato, sem arredondamentos;
- a gerência quer saber, a qualquer momento, quanto cada produto vendeu.

## A arquitetura

O sistema é dividido em camadas, cada uma num módulo, e cada camada só
conhece a de baixo:

```text
src/main.df          o programa: monta tudo e liga o servidor
src/api.df           a web: rotas, validação de entrada, códigos HTTP
src/repositorio.df   o banco: tabelas, migrações, transações
src/dominio.df       as regras: tipos, estados, pedido
tests/               os testes de cada camada
```

O **domínio** não sabe que existe um banco ou uma web: ele só conhece
pedidos, produtos e regras. Isso é o que permite testá-lo sozinho, e
trocar o banco ou a interface sem tocar nas regras. O manifesto do
projeto:

```toml arquivo=forge.toml
[project]
name = "padaria"
version = "1.0.0"
entry = "src/main.df"
dataforge = ">=1.0"
```

## O domínio

```dataforge arquivo=src/dominio.df
// dominio.df: as regras da padaria, sem banco e sem web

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

relay Centavos, Estado, Produto, Item, Pedido, dinheiro
```

As decisões, e onde o livro as discutiu:

- **Dinheiro em centavos inteiros** (`Centavos`), e não em `Float`. Um
  inteiro é exato, e o banco SQLite o guarda sem conversão. A formatação
  para "R$ 1.234,56" acontece só na saída (capítulos {{cap:03-valores-e-variaveis}} e {{cap:05-texto}}).
- **Refinamentos** (`Centavos`, `Quantidade`) fazem a regra "preço não
  negativo, quantidade positiva" valer em toda fronteira, em vez de
  espalhada por `given` (capítulo {{cap:15-tipos}}).
- **Um enum com comportamento**: o próprio `Estado` sabe qual é o
  seguinte, e um estado final se recusa a avançar (capítulos {{cap:11-records-e-enums}} e {{cap:12-pattern-matching}}).
- **Records** para o que não muda (produto, item) e um **blueprint**
  para o que muda (o pedido) (capítulos {{cap:11-records-e-enums}} e {{cap:13-blueprints}}).
- **Contratos** (`expects`, `invariant`) transformam as regras do
  problema em verificações executáveis, com mensagens que dizem qual
  regra foi violada (capítulo {{cap:14-oop-avancada}}).

## O repositório

```dataforge arquivo=src/repositorio.df
// repositorio.df: guardar e ler pedidos num SQLite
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

relay Repositorio
```

O repositório é a única parte do sistema que fala SQL (capítulo {{cap:23-banco-de-dados}}):

- as **migrações** criam o esquema, uma vez cada;
- todo valor vai como **parâmetro** (`?`), nunca concatenado;
- `salvar_novo` grava o pedido e os itens numa **transação**: se um item
  falhar, o pedido não fica gravado pela metade. A ação `gravar`, criada
  dentro de `salvar_novo`, é uma **closure** que enxerga e atualiza o `id`
  de fora (capítulo {{cap:09-acoes}});
- o repositório converte linhas do banco em records do domínio, e o
  resto do sistema nunca vê um vault de banco.

## A API

```dataforge arquivo=src/api.df
// api.df: a padaria na web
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

relay app, repo
```

A API traduz entre HTTP e o domínio (capítulo {{cap:26-kiln}}):

- a entrada é **validada na fronteira**: cliente vazio, produto
  inexistente e quantidade inválida viram respostas 400, 404 e 422, com
  mensagens claras, em vez de erros 500;
- uma regra de negócio violada (avançar um pedido entregue) vira **409
  Conflict**, com a mensagem do próprio contrato do domínio;
- como o status depende do resultado, a rota responde com
  `Kiln.json(corpo, status)`, a forma de `respond` com status calculado.

O banco em memória (`":memory:"`) mantém o exemplo autocontido. Em
produção, o caminho viria de uma variável de ambiente (capítulo {{cap:22-arquivos-e-dados}}).

## O programa principal

```dataforge arquivo=src/main.df
// main.df: simula um dia de pedidos e mostra o relatório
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
// ignite API.app at "0.0.0.0"
```

## Os testes

Cada camada tem os seus testes. Os do domínio não precisam de banco nem
de web; os da API exercitam o sistema inteiro, pela mesma porta que um
cliente usaria.

```dataforge arquivo=tests/dominio_test.df
adopt ../src/dominio as D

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
        expect(lambda => D.Produto(9, "x", -1)).to_raise()
```

```dataforge arquivo=tests/api_test.df
adopt Kiln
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
        expect r["status"] is 404
```

## Rodando tudo

Primeiro, o analisador, sobre o projeto inteiro:

```console executa
$ dataforge check src tests
```

Depois, os testes, com cobertura:

```console executa
$ dataforge test --cobertura
```

O relatório de cobertura é honesto sobre o que falta: o `main.df` não
é exercitado por nenhum teste (ele é a simulação do dia, e não uma
regra), e a consulta `vendas_por_produto` também não. Esta é a primeira
tarefa da seção "Para onde ir daqui", abaixo: um teste da rota
`/relatorio` que confira que um pedido cancelado não entra na soma.

E, por fim, o programa:

```console executa
$ dataforge run src/main.df
```

## Regras de domínio mais ricas: `Arcane.Dominio`

O blueprint `Pedido` deste capítulo protege as suas regras com
contratos, e o capítulo {{cap:14-oop-avancada}} mostrou o limite desse modelo: uma invariante
violada denuncia o problema, mas não desfaz o que o método já mudou.
Para domínios em que uma operação precisa acontecer **inteira ou não
acontecer**, o módulo `Arcane.Dominio` oferece os padrões do
*Domain-Driven Design*: valores, entidades, agregados com comandos,
eventos e unidades de trabalho. Num agregado, o estado só muda por
comandos declarados, e um comando que viola uma invariante é **desfeito
por inteiro**:

```dataforge
adopt Arcane.Dominio as Dom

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
    out "mudança por fora:", e.type
```

O desconto de 999 violaria a invariante; o comando foi recusado, e o
total e a versão voltaram ao que eram, sem nenhum código de desfazer
escrito à mão. E escrever no agregado por fora de um comando é proibido:
a única porta de entrada é a lista de comandos, que é exatamente a lista
de coisas que o negócio permite fazer.

## O que foi usado, e onde

| Recurso | Capítulo | Onde no projeto |
|---|---|---|
| módulos, `relay`, `adopt ../src` | 18 | todos os arquivos |
| refinamentos e enums com métodos | 11, 15 | `dominio.df` |
| records e blueprints | 11, 13 | `dominio.df` |
| contratos | 14 | `Pedido` |
| casamento de padrões | 12 | `Estado.seguinte` |
| closures | 9 | `salvar_novo` |
| banco, migrações, transações | 23 | `repositorio.df` |
| API web, validação, códigos HTTP | 26 | `api.df` |
| erros e `monitor` | 10 | `api.df` |
| tabelas de dados | 24 | `main.df` |
| testes, dublês de requisição, cobertura | 20 | `tests/` |
| analisador estático | 19 | `dataforge check` |

## Para onde ir daqui

Este projeto é um começo. Algumas evoluções naturais, cada uma
exercitando uma parte do livro:

- **Persistência de verdade**: trocar `":memory:"` por um arquivo, com o
  caminho vindo de `DATABASE_URL`.
- **Autenticação**: proteger as rotas de mudança com `Kiln.auth`, e
  decidir permissões com `Arcane.Politica` (a cozinha avança, só o
  gerente cancela).
- **Painel**: uma página da Vitrine para a gerência, com o relatório em
  gráfico e um filtro por dia.
- **Notificações**: quando um pedido fica pronto, avisar o cliente; com
  o envio isolado atrás de um contrato, testável com dublês.
- **Concorrência**: dois pedidos simultâneos do último bolo; resolver
  com uma baixa de estoque atômica (`DB.increment`) dentro da transação.
- **Publicação**: `dataforge devops` para gerar o Dockerfile e o
  pipeline, e um proxy com HTTPS na frente.

## Na prática: medir a qualidade do próprio projeto

Um sistema pronto ainda precisa de uma última verificação: a do código
como um todo. As ferramentas dos capítulos anteriores, rodadas sobre a
pasta do projeto, respondem às perguntas que um revisor faria antes de
aprovar a entrega:

```console executa qualquer-codigo
$ dataforge check src
$ dataforge lint src
$ dataforge test tests --cobertura
```

Nenhuma delas executa o sistema em produção, e todas juntas levam alguns
segundos. Num projeto de verdade, elas rodam a cada mudança, num serviço
de integração contínua, e uma mudança que quebra qualquer uma delas não
chega à versão principal. É essa disciplina, mais do que qualquer recurso
da linguagem, que mantém um sistema funcionando depois que ele cresce.

## Para revisar

1. Que verificações rodar antes de entregar um sistema?
2. Por que separar o domínio do repositório e da API?
3. Que parte do projeto final você mudaria primeiro se o banco fosse trocado por PostgreSQL?

## Palavras finais

Ao longo de trinta e um capítulos, você viu uma linguagem de programação
por inteiro: dos valores e decisões aos objetos e tipos, das ferramentas
de verificação às bibliotecas de aplicação, e por dentro do
interpretador que dá vida a tudo isso. Mais do que a sintaxe do
DataForge, o livro procurou ensinar as ideias que atravessam todas as
linguagens: nomear bem, separar responsabilidades, tornar as regras
explícitas, deixar a máquina conferir o que ela pode conferir, medir em
vez de supor, e desconfiar de tudo o que vem de fora.

Essas ideias valem para a próxima linguagem que você aprender, e para a
que vier depois dela. Bons programas.
