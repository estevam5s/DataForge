// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Banco de dados",
  description: "Arquivos servem para guardar dados, mas mal servem para consultá-los:",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 23 · Parte IV · A biblioteca e as aplicações* — do livro [DataForge: a linguagem de programação](/docs/livro), página 321 do PDF."},
  {"p": "Arquivos servem para guardar dados, mas mal servem para **consultá-los**: encontrar os pedidos de um cliente num CSV de um milhão de linhas exige ler o arquivo inteiro, e duas pessoas gravando no mesmo arquivo ao mesmo tempo o corrompem. Um **banco de dados** resolve as duas coisas: guarda os dados em tabelas, responde consultas com índices, e garante que gravações simultâneas não se atropelem."},
  {"p": "Este capítulo usa o **SQLite**, um banco de dados completo que mora num único arquivo e vem junto com o Python: não há servidor para instalar. O módulo `Arcane.Database` dá acesso a ele. No fim, o capítulo mostra como o mesmo código se aplica a PostgreSQL e MySQL."},
  {"h2": "Tabelas, linhas e colunas"},
  {"p": "Um banco **relacional** organiza os dados em **tabelas**. Cada tabela tem **colunas** com nome e tipo, e cada registro é uma **linha**. Uma coluna especial, a **chave primária**, identifica cada linha de forma única."},
  { code: `adopt Arcane.Database as DB

db := DB.connect(":memory:")
DB.create_table(db, "clientes", {
    "id": "INTEGER PRIMARY KEY AUTOINCREMENT",
    "nome": "TEXT NOT NULL",
    "cidade": "TEXT",
    "saldo": "REAL DEFAULT 0",
})

id_ana := DB.insert(db, "clientes", {"nome": "Ana", "cidade": "Recife",
                                     "saldo": 100})
DB.insert_many(db, "clientes", [
    {"nome": "Bruno", "cidade": "Olinda"},
    {"nome": "Carla", "cidade": "Recife", "saldo": 50},
])
out "id da Ana:", id_ana
out DB.count(db, "clientes"), "clientes"
out DB.select(db, "clientes", {"cidade": "Recife"})`, lang: 'df' },
  {"p": "`connect(\":memory:\")` cria um banco na memória, que desaparece quando o programa termina, ideal para exemplos e testes. Com um nome de arquivo, `connect(\"loja.db\")`, o banco é gravado em disco e sobrevive."},
  {"p": "Repare no Bruno, inserido sem saldo: a coluna recebeu o padrão da tabela (`DEFAULT 0`). Cada linha de `insert_many` é gravada com as suas próprias colunas."},
  {"h2": "SQL: a linguagem dos bancos"},
  {"p": "Os bancos relacionais falam **SQL** (*Structured Query Language*), uma linguagem declarativa: diz-se **o que** se quer, e o banco decide como buscar. `DB.query` executa uma consulta SQL e devolve uma lista de vaults:"},
  { code: `adopt Arcane.Database as DB

db := DB.connect(":memory:")
DB.execute_script(db, """
CREATE TABLE produtos (id INTEGER PRIMARY KEY, nome TEXT, preco REAL,
                       categoria TEXT);
INSERT INTO produtos (nome, preco, categoria) VALUES
    ('Café 500g', 18.90, 'bebidas'),
    ('Chá verde', 9.50, 'bebidas'),
    ('Pão de queijo', 4.50, 'padaria'),
    ('Bolo de milho', 22.00, 'padaria'),
    ('Suco de caju', 7.25, 'bebidas');
""")

out DB.query(db, """
SELECT nome, preco FROM produtos WHERE preco > 10 ORDER BY preco DESC
""")
out DB.query(db, """
SELECT categoria, COUNT(*) AS itens, AVG(preco) AS media
FROM produtos GROUP BY categoria
""")
out DB.query_one(db, "SELECT MAX(preco) AS mais_caro FROM produtos")`, lang: 'df' },
  {"p": "As cláusulas mais usadas, em uma tabela:"},
  {"table": {"head": ["Cláusula", "Faz", "Exemplo"], "rows": [["`SELECT colunas FROM tabela`", "escolhe colunas", "`SELECT nome, preco FROM produtos`"], ["`WHERE condição`", "filtra linhas", "`WHERE preco > 10`"], ["`ORDER BY coluna [DESC]`", "ordena", "`ORDER BY preco DESC`"], ["`GROUP BY coluna`", "agrupa para resumir", "`GROUP BY categoria`"], ["`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`", "resumem um grupo", "`AVG(preco)`"], ["`JOIN … ON …`", "combina tabelas", "veja abaixo"], ["`LIMIT n`", "no máximo n linhas", "`LIMIT 10`"]]}},
  {"h3": "Juntando tabelas"},
  {"p": "Um banco relacional evita repetir dados: em vez de escrever o nome do cliente em cada pedido, o pedido guarda o **id** do cliente, uma **chave estrangeira**. Um `JOIN` junta as duas tabelas na consulta:"},
  { code: `adopt Arcane.Database as DB

db := DB.connect(":memory:")
DB.execute_script(db, """
CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT);
CREATE TABLE pedidos (id INTEGER PRIMARY KEY,
                      cliente_id INTEGER REFERENCES clientes(id),
                      total REAL);
INSERT INTO clientes (nome) VALUES ('Ana'), ('Bruno');
INSERT INTO pedidos (cliente_id, total)
    VALUES (1, 120.0), (1, 45.5), (2, 300.0);
""")

consulta := """
SELECT c.nome, COUNT(p.id) AS pedidos, SUM(p.total) AS gasto
FROM clientes c JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.nome
ORDER BY gasto DESC
"""
cycle linha in DB.query(db, consulta):
    quantos := linha["pedidos"]
    out $"{linha["nome"]:<6} {quantos} pedido(s), R$ {linha["gasto"]:.2f}"`, lang: 'df' },
  {"h2": "Parâmetros: a regra de segurança número um"},
  {"p": "Uma consulta quase sempre depende de um valor que vem de fora: o nome que o usuário digitou, o id que veio na URL. A tentação é montar o SQL juntando textos. **Nunca faça isso.** Um valor malicioso vira parte do comando:"},
  { code: `adopt Arcane.Database as DB

db := DB.connect(":memory:")
DB.execute_script(db, """
CREATE TABLE usuarios (nome TEXT, senha TEXT);
INSERT INTO usuarios VALUES ('ana', 'segredo1'), ('bruno', 'segredo2');
""")

digitado := "ninguem' OR '1'='1"

// ERRADO: o texto digitado vira SQL
sql := "SELECT nome FROM usuarios WHERE nome = '" + digitado + "'"
perigoso := DB.query(db, sql)
out "montando o texto:", len(perigoso), "usuários vazaram"

// CERTO: o valor vai como parâmetro, separado do comando
seguro := DB.query(db, "SELECT nome FROM usuarios WHERE nome = ?",
                   [digitado])
out "com parâmetro:", len(seguro), "usuários"`, lang: 'df' },
  {"p": "O ataque se chama **injeção de SQL**, e é uma das falhas de segurança mais comuns e mais graves da web. Com `?` e a lista de valores, o banco recebe o comando e os dados separadamente, e um dado nunca é executado como comando, qualquer que seja o seu conteúdo."},
  {"p": "As funções de conveniência do módulo (`insert`, `select`, `update`, `delete`) usam parâmetros por dentro. Os **nomes** de tabelas e colunas, porém, não podem ir como parâmetro no SQL; por isso o módulo os confere, e recusa qualquer coisa que não seja um nome válido. Isso protege, por exemplo, uma ordenação escolhida pela URL:"},
  { code: `adopt Arcane.Database as DB

db := DB.connect(":memory:")
DB.create_table(db, "t", {"nome": "TEXT"})
DB.insert(db, "t", {"nome": "x"})
ordem_da_url := "nome; DROP TABLE t"
monitor:
    DB.select(db, "t", void, ordem_da_url)
handle Error as e:
    out "recusado:", e.mensagem
out DB.tables(db)`, lang: 'df' },
  {"h2": "Ler, alterar e apagar"},
  {"p": "As quatro operações básicas sobre dados (criar, ler, atualizar e apagar, o \"CRUD\") têm funções próprias, que aceitam a condição como vault:"},
  { code: `adopt Arcane.Database as DB

db := DB.connect(":memory:")
DB.create_table(db, "estoque", {"produto": "TEXT PRIMARY KEY",
                                "qtd": "INTEGER", "preco": "REAL"})
DB.insert_many(db, "estoque", [
    {"produto": "café", "qtd": 12, "preco": 18.9},
    {"produto": "chá", "qtd": 0, "preco": 9.5},
    {"produto": "mate", "qtd": 30, "preco": 12.0},
])

out DB.select(db, "estoque", {"qtd": {"gt": 0}}, "preco DESC")
out DB.update(db, "estoque", {"preco": 19.9},
              {"produto": "café"}), "linha alterada"
out DB.delete(db, "estoque", {"qtd": 0}), "linha apagada"
DB.increment(db, "estoque", "qtd", -2, {"produto": "mate"})
out DB.select(db, "estoque")`, lang: 'df' },
  {"p": "Na condição, `{\"qtd\": {\"gt\": 0}}` significa `qtd > 0`; os operadores aceitos são `gt`, `lt`, `gte`, `lte`, `ne`, `eq` e `like`. Uma lista, `{\"id\": [1, 2, 3]}`, vira `IN`."},
  {"p": "`increment` merece destaque: ele faz a conta **no banco** (`qtd = qtd - 2`), e não lendo o valor, subtraindo na memória e gravando de volta. Com dois pedidos simultâneos, ler-somar-gravar perde uma das baixas de estoque; a conta no banco, nunca."},
  {"h2": "Transações"},
  {"p": "Uma venda é várias operações: registrar o pedido, baixar o estoque, lançar o pagamento. Se a segunda falha, a primeira não pode ficar gravada sozinha. Uma **transação** agrupa operações que acontecem **todas, ou nenhuma**:"},
  { code: `adopt Arcane.Database as DB

db := DB.connect(":memory:")
DB.create_table(db, "contas", {"titular": "TEXT PRIMARY KEY",
                               "saldo": "REAL"})
DB.insert_many(db, "contas", [{"titular": "Ana", "saldo": 100.0},
                              {"titular": "Bruno", "saldo": 20.0}])

action transferir(de, para, valor):
    DB.increment(db, "contas", "saldo", -valor, {"titular": de})
    saldo := DB.query_one(db, "SELECT saldo FROM contas WHERE titular = ?",
                          [de])["saldo"]
    guard saldo bigger_eq 0, $"saldo insuficiente em {de}"
    DB.increment(db, "contas", "saldo", valor, {"titular": para})

DB.transacao(db, lambda: transferir("Ana", "Bruno", 30.0))
out DB.select(db, "contas")

monitor:
    DB.transacao(db, lambda: transferir("Bruno", "Ana", 500.0))
handle Error as e:
    out "transferência recusada:", e.mensagem
out DB.select(db, "contas")`, lang: 'df' },
  {"p": "A segunda transferência baixou o saldo do Bruno e então falhou na verificação. Como estava dentro de `transacao`, a baixa foi **desfeita**, e o banco voltou exatamente ao estado anterior. Sem a transação, o saldo do Bruno teria ficado negativo e o dinheiro teria sumido."},
  {"h2": "Migrações: o esquema também evolui"},
  {"p": "O esquema de um banco (as tabelas e colunas) muda junto com o sistema: uma coluna nova, uma tabela nova, um índice. Aplicar essas mudanças à mão em cada ambiente (o seu computador, o de teste, a produção) é receita para divergência. **Migrações** são as mudanças escritas como uma lista numerada, aplicadas em ordem, cada uma uma única vez:"},
  { code: `adopt Arcane.Database as DB

migracoes := [
    {"version": 1, "description": "cria clientes",
     "up": "CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT)"},
    {"version": 2, "description": "acrescenta email",
     "up": "ALTER TABLE clientes ADD COLUMN email TEXT"},
]

db := DB.connect(":memory:")
out "aplicadas:", DB.migrate(db, migracoes)
out "aplicadas de novo:", DB.migrate(db, migracoes)
out DB.columns(db, "clientes")`, lang: 'df' },
  {"p": "O banco guarda numa tabela interna quais versões já foram aplicadas, e por isso rodar as migrações de novo não faz nada. Em produção, basta rodar `migrate` na partida do sistema."},
  {"h2": "Listagens: paginação e relatórios"},
  {"p": "Uma tela de listagem nunca mostra tudo de uma vez. `paginate` devolve uma página e tudo o que a tela precisa para desenhar a navegação:"},
  { code: `adopt Arcane.Database as DB

db := DB.connect(":memory:")
DB.create_table(db, "itens", {"id": "INTEGER PRIMARY KEY", "nome": "TEXT"})
DB.insert_many(db, "itens", [{"nome": $"item {i}"} cycle i in range(1, 24)])

p := DB.paginate(db, "itens", 2, 10)
out "página", p["pagina"], "de", p["paginas"], "| total:", p["total"]
out [i["nome"] cycle i in p["itens"]]
out "anterior?", p["tem_anterior"], "próxima?", p["tem_proxima"]`, lang: 'df' },
  {"p": "E `aggregate` monta relatórios agrupados sem escrever SQL:"},
  { code: `adopt Arcane.Database as DB

db := DB.connect(":memory:")
DB.create_table(db, "vendas", {"vendedor": "TEXT", "valor": "REAL"})
DB.insert_many(db, "vendas", [
    {"vendedor": "Ana", "valor": 300.0},
    {"vendedor": "Bruno", "valor": 120.0},
    {"vendedor": "Ana", "valor": 80.0},
    {"vendedor": "Bruno", "valor": 500.0},
])
out DB.aggregate(db, "vendas", {"total": ["sum", "valor"],
                                "vendas": ["count", "*"]},
                 group_by := "vendedor", order_by := "total DESC")`, lang: 'df' },
  {"h2": "Desempenho: índices"},
  {"p": "Sem um **índice**, encontrar as linhas com `cidade = 'Recife'` exige ler a tabela inteira. Com um índice na coluna, o banco vai direto a elas, como o índice remissivo de um livro. `explain` mostra como o banco pretende executar uma consulta:"},
  { code: `adopt Arcane.Database as DB

db := DB.connect(":memory:")
DB.create_table(db, "clientes", {"id": "INTEGER PRIMARY KEY",
                                 "cidade": "TEXT"})
out DB.explain(db, "SELECT * FROM clientes WHERE cidade = 'Recife'")
DB.create_index(db, "clientes", ["cidade"])
out DB.explain(db, "SELECT * FROM clientes WHERE cidade = 'Recife'")`, lang: 'df' },
  {"p": "\"SCAN\" significa percorrer a tabela toda; \"SEARCH … USING INDEX\" significa usar o índice. Índices aceleram as leituras e custam um pouco nas gravações; crie-os nas colunas que aparecem em `WHERE`, `JOIN` e `ORDER BY` das consultas frequentes."},
  {"p": "Para busca de **texto** (\"produtos que mencionam 'integral'\"), o módulo cria um índice textual (FTS5) com `create_search`, e `search` devolve as linhas por relevância, muito mais rápido que um `LIKE '%termo%'`."},
  {"h2": "PostgreSQL e MySQL"},
  {"p": "O SQLite é ideal para aplicações locais, protótipos, testes e sistemas de porte pequeno e médio. Para muitos acessos simultâneos de gravação, ou para um banco compartilhado entre vários servidores, usa-se um banco servidor, como PostgreSQL ou MySQL. O módulo `Forge` conecta a eles pela URL de conexão:"},
  { code: `adopt Forge
db := Forge.de_ambiente()              # lê DATABASE_URL
db := Forge.esperar("postgres://app:senha@localhost:5432/loja")`, lang: 'text' },
  {"p": "`Forge.esperar` aguarda o banco aceitar conexões (útil quando ele sobe junto com a aplicação num contêiner) e recusa na hora uma senha errada, em vez de insistir. A URL, que contém a senha, vem de uma variável de ambiente, nunca do código."},
  {"h2": "Na prática: perguntas de negócio em SQL"},
  {"p": "Com os dados num banco, perguntas de negócio viram consultas de uma linha. O banco abaixo tem clientes e pedidos; as consultas respondem às perguntas que um gestor faria, cada uma usando um recurso do SQL:"},
  { code: `adopt Arcane.Database as DB

db := DB.memory()
DB.execute(db, """CREATE TABLE clientes (
    id INTEGER PRIMARY KEY, nome TEXT, cidade TEXT)""")
DB.execute(db, """CREATE TABLE pedidos (
    id INTEGER PRIMARY KEY, cliente_id INTEGER, mes TEXT, total REAL)""")
DB.insert_many(db, "clientes", [
    {"id": 1, "nome": "Ana", "cidade": "Recife"},
    {"id": 2, "nome": "Bia", "cidade": "Olinda"},
    {"id": 3, "nome": "Caio", "cidade": "Recife"},
    {"id": 4, "nome": "Davi", "cidade": "Caruaru"}])
DB.insert_many(db, "pedidos", [
    {"cliente_id": 1, "mes": "2026-01", "total": 120.0},
    {"cliente_id": 1, "mes": "2026-02", "total": 95.0},
    {"cliente_id": 2, "mes": "2026-01", "total": 310.0},
    {"cliente_id": 3, "mes": "2026-02", "total": 45.5},
    {"cliente_id": 1, "mes": "2026-03", "total": 60.0},
    {"cliente_id": 2, "mes": "2026-03", "total": 80.0}])

out "faturamento por cidade:"
por_cidade := """SELECT c.cidade, COUNT(*) AS pedidos, SUM(p.total) AS total
    FROM pedidos p JOIN clientes c ON c.id = p.cliente_id
    GROUP BY c.cidade ORDER BY total DESC"""
cycle l in DB.query(db, por_cidade, []):
    out $"  {l["cidade"]:<8} {l["pedidos"]} pedido(s)  R$ {l["total"]:.2f}"

out "clientes que nunca compraram:"
cycle l in DB.query(db, """SELECT nome FROM clientes
    WHERE id NOT IN (SELECT cliente_id FROM pedidos)""", []):
    out "  " + l["nome"]

out "quem comprou em todos os meses:"
todos_os_meses := """SELECT c.nome FROM clientes c
    JOIN pedidos p ON p.cliente_id = c.id
    GROUP BY c.id
    HAVING COUNT(DISTINCT p.mes) =
           (SELECT COUNT(DISTINCT mes) FROM pedidos)"""
cycle l in DB.query(db, todos_os_meses, []):
    out "  " + l["nome"]`, lang: 'df' },
  {"p": "`JOIN` liga as tabelas pela chave, `GROUP BY` agrupa, `HAVING` filtra os grupos e uma subconsulta responde \"nunca compraram\" e \"todos os meses\". Fazer o mesmo com laços no programa seria possível e mais longo; fazer no banco é mais curto, e com milhões de linhas, muito mais rápido, porque o banco usa os índices e não traz para a memória o que não precisa."},
  {"h2": "Resumo"},
  {"list": ["`DB.connect(arquivo)` abre um SQLite; `\":memory:\"` é um banco temporário.", "`create_table`, `insert`, `insert_many`, `select`, `update`, `delete`, `increment` cobrem o CRUD; `query` e `query_one` executam SQL.", "**Sempre** passe valores como parâmetros (`?`); nomes de tabela e coluna são conferidos pelo módulo.", "`transacao` faz várias operações acontecerem todas ou nenhuma.", "`migrate` aplica mudanças de esquema numeradas, uma vez cada.", "`paginate`, `aggregate`, índices e `explain` cuidam de listagens, relatórios e desempenho."]},
  {"h2": "Para revisar"},
  {"list": ["Por que fazer a agregação no banco e não num laço no programa?", "O que `HAVING` faz que `WHERE` não faz?", "Por que nunca montar um SQL com interpolação de valores vindos do usuário?"]},
  {"h2": "Exercícios"},
  {"list": ["Modele uma biblioteca com tabelas `livros`, `leitores` e `emprestimos`, e escreva a consulta dos livros emprestados a cada leitor.", "Escreva uma ação `buscar_cliente(nome)` que use parâmetro, e demonstre que a injeção de SQL não funciona com ela.", "Implemente uma venda com transação: registrar o pedido e baixar o estoque; se o estoque ficar negativo, desfazer tudo.", "Escreva três migrações para um sistema de tarefas: criar a tabela, acrescentar uma coluna de prazo, criar um índice.", "Popule uma tabela com mil linhas e compare o `explain` de uma consulta antes e depois de criar um índice."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 12 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 22", "desc": "Arquivos, CSV, JSON e datas", "href": "/docs/livro/22-arquivos-e-dados"}, {"title": "Capítulo 24 →", "desc": "Tabelas de dados: o Quadro", "href": "/docs/livro/24-quadro"}]},
];

const headings = [{ id: 'tabelas-linhas-e-colunas', text: "Tabelas, linhas e colunas", level: 2 as const }, { id: 'sql-a-linguagem-dos-bancos', text: "SQL: a linguagem dos bancos", level: 2 as const }, { id: 'juntando-tabelas', text: "Juntando tabelas", level: 3 as const }, { id: 'parametros-a-regra-de-seguranca-numero-um', text: "Parâmetros: a regra de segurança número um", level: 2 as const }, { id: 'ler-alterar-e-apagar', text: "Ler, alterar e apagar", level: 2 as const }, { id: 'transacoes', text: "Transações", level: 2 as const }, { id: 'migracoes-o-esquema-tambem-evolui', text: "Migrações: o esquema também evolui", level: 2 as const }, { id: 'listagens-paginacao-e-relatorios', text: "Listagens: paginação e relatórios", level: 2 as const }, { id: 'desempenho-indices', text: "Desempenho: índices", level: 2 as const }, { id: 'postgresql-e-mysql', text: "PostgreSQL e MySQL", level: 2 as const }, { id: 'na-pratica-perguntas-de-negocio-em-sql', text: "Na prática: perguntas de negócio em SQL", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Banco de dados"}
      description={"Arquivos servem para guardar dados, mas mal servem para consultá-los:"}
      href={"/docs/livro/23-banco-de-dados"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
