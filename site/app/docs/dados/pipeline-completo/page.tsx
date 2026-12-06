// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_dados.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Engenharia de dados",
  description: "Um pipeline que não erra em silêncio: contrato, qualidade, idempotência, carga incremental, lago e orquestração.",
};

const blocos: Bloco[] = [
  {"p": "O [estudo de caso](/docs/dados/estudo-de-caso) fez uma análise: alguém rodou um programa, olhou os números e tirou conclusões. A **engenharia de dados** cuida do que vem antes e do que vem depois: fazer os dados chegarem limpos, todo dia, sem ninguém olhando, e de um jeito que, quando algo der errado (e vai dar), seja possível saber o quê, desde quando e como consertar."},
  {"p": "Os exemplos desta página leem os arquivos `lojas-2026-03.csv`, `site-2026-03.json`, mostrados mais abaixo. O bloco a seguir os grava, e cada exemplo roda depois dele."},
  { code: `adopt Arcane.IO as ArquivosDaPagina
ArquivosDaPagina.write("lojas-2026-03.csv", """id,dia,loja,valor
L-101,2026-03-01,sul,120.00
L-102,2026-03-01,norte,80.50
L-103,2026-03-02,sul,99.90
L-104,2026-03-02,norte,
L-105,2026-03-03,sul,45.00
L-105,2026-03-03,sul,45.00
""")
ArquivosDaPagina.write("site-2026-03.json", """[
  {"pedido": "S-9001", "data": "2026-03-01T10:15:00", "total": 210.0},
  {"pedido": "S-9002", "data": "2026-03-02T19:40:00", "total": 35.5},
  {"pedido": "S-9003", "data": "2026-03-03T08:05:00", "total": -12.0}
]
""")`, lang: 'df', title: `contexto desta página` },
  {"p": "A diferença entre uma análise e um pipeline é a diferença entre cozinhar um jantar e operar um restaurante. Uma análise erra e alguém percebe: o gráfico fica estranho. Um pipeline erra e **ninguém percebe**: o número é plausível, o processo termina com código zero, e a conclusão errada vira decisão. Por isso a engenharia de dados é, em boa parte, a disciplina de **não errar em silêncio**, e esta página é organizado pelas propriedades que um pipeline precisa ter:"},
  {"table": {"head": ["Propriedade", "O que garante", "Ferramenta"], "rows": [["contrato", "o dado que chega tem a forma esperada", "`Qualidade.exigir_esquema`, `deriva`"], ["validade", "cada valor respeita as regras do negócio", "`Qualidade.conferir`"], ["idempotência", "rodar duas vezes dá o mesmo resultado", "`Database.upsert`, partição sobrescrita"], ["incrementalidade", "processar só o que é novo", "marca d'água"], ["rastreabilidade", "saber de onde veio cada número", "camadas bronze, prata e ouro"], ["observabilidade", "saber o que cada execução fez", "registro de execuções"], ["orquestração", "rodar as etapas na ordem certa", "grafo de dependências"]]}},
  {"h2": "A arquitetura em camadas"},
  {"p": "O desenho mais comum de um pipeline moderno separa os dados em três camadas, cada uma com uma promessa diferente:"},
  {"list": ["**Bronze**: o dado **como chegou**, sem mudar nada. Se uma regra de limpeza estiver errada, é daqui que se reprocessa. Nunca se apaga.", "**Prata**: o dado **limpo e conferido**: tipos certos, duplicatas removidas, regras de qualidade aplicadas. É a base de toda análise.", "**Ouro**: o dado **pronto para uma pergunta**: agregados, indicadores, tabelas que alimentam um painel."]},
  {"p": "O fluxo entre elas é **ETL**: extrair (*extract*) das fontes, transformar (*transform*) e carregar (*load*). A regra de ouro do ETL é a **separação das três etapas**: a extração só lê, a transformação só calcula (sem arquivo e sem banco, e por isso é testável), a carga só escreve."},
  {"h2": "Extrair"},
  {"p": "As fontes de um pipeline são variadas: arquivos que um sistema deposita numa pasta, respostas de uma API, tabelas de outro banco. O exemplo desta página junta duas: um CSV de vendas das lojas físicas e um JSON de pedidos do site, cada um com o seu formato."},
  { code: `id,dia,loja,valor
L-101,2026-03-01,sul,120.00
L-102,2026-03-01,norte,80.50
L-103,2026-03-02,sul,99.90
L-104,2026-03-02,norte,
L-105,2026-03-03,sul,45.00
L-105,2026-03-03,sul,45.00`, lang: 'text', title: `lojas-2026-03.csv` },
  { code: `[
  {"pedido": "S-9001", "data": "2026-03-01T10:15:00", "total": 210.0},
  {"pedido": "S-9002", "data": "2026-03-02T19:40:00", "total": 35.5},
  {"pedido": "S-9003", "data": "2026-03-03T08:05:00", "total": -12.0}
]`, lang: 'json', title: `site-2026-03.json` },
  {"p": "A extração traduz as duas para **um formato comum**, sem regra de negócio nenhuma: só renomeia campos e registra a origem de cada linha."},
  { code: `adopt Arcane.IO as IO
adopt Arcane.Serialization as S

action das_lojas(caminho: String) -> Cluster:
    linhas := IO.read_csv(caminho, yes)
    yield [{"id": l["id"], "dia": l["dia"], "canal": "loja",
            "valor": l["valor"], "origem": caminho} cycle l in linhas]

action do_site(caminho: String) -> Cluster:
    pedidos := S.from_json(IO.read(caminho))
    yield [{"id": p["pedido"], "dia": p["data"][:10], "canal": "site",
            "valor": str(p["total"]), "origem": caminho} cycle p in pedidos]

relay das_lojas, do_site`, lang: 'df', title: `extrair.df` },
  { code: `adopt ./extrair as E

bruto := E.das_lojas("lojas-2026-03.csv") + E.do_site("site-2026-03.json")
out $"{len(bruto)} linhas extraídas"
cycle l in bruto:
    out l`, lang: 'df' },
  {"p": "O valor fica como texto nas duas fontes, de propósito: o CSV entrega texto, e converter na extração seria tomar uma decisão de limpeza na etapa errada. O campo `origem` parece supérfluo e é o que vai responder, daqui a três meses, à pergunta \"de que arquivo veio esta venda?\"."},
  {"h2": "O contrato: esquema e deriva"},
  {"p": "A fonte é de outra equipe, ou de outra empresa, e ela muda sem avisar: um campo novo aparece, um número começa a chegar como texto, uma coluna some. O **esquema** descreve a forma esperada, e a **deriva** compara o esquema do lote que chegou com o esperado, separando o que **quebra** do que é **compatível**:"},
  { code: `adopt Arcane.Qualidade as Q

ontem := [{"id": 1, "dia": "2026-03-01", "valor": 120.0}]
hoje := [{"id": "2", "dia": "2026-03-02", "valor": 80.5, "cupom": "VIP"}]

esperado := Q.esquema_de(ontem)
d := Q.deriva(esperado, Q.esquema_de(hoje))
out d["resumo"]
cycle q in d["quebra"]:
    mudanca := $"{q["antes"]} -> {q["agora"]}"
    out $"QUEBRA      {q["campo"]}: {q["o_que"]} ({mudanca})"
cycle c in d["compativel"]:
    out $"compatível  {c["campo"]}: {c["o_que"]}"`, lang: 'df' },
  {"p": "Um campo novo não quebra nada: quem não o conhece o ignora. Um `id` que passou de inteiro a texto quebra tudo que junta tabelas por ele, e quebra **em silêncio**: `1` e `\"1\"` não casam numa junção, e as vendas simplesmente deixam de aparecer no relatório. `Q.exigir_esquema` faz a mesma conferência e **levanta um erro** quando há quebra; é a forma de usar a deriva como portão, no começo do pipeline."},
  {"h2": "Validar: regras de qualidade"},
  {"p": "O contrato confere a **forma**; as regras conferem o **conteúdo**. O `Arcane.Qualidade` recebe as regras como um vault por campo, e devolve um relatório que diz qual linha, qual campo, qual valor e o que se esperava, porque \"falhou\" não leva a decisão nenhuma, e \"3 de 40 mil linhas com data inválida\" leva:"},
  { code: `steady REGRAS := {
    "id":    {"obrigatorio": yes, "unico": yes},
    "dia":   {"obrigatorio": yes, "formato": "data"},
    "canal": {"em": ["loja", "site"]},
    "valor": {"obrigatorio": yes, "tipo": "numero", "minimo": 0},
}

relay REGRAS`, lang: 'df', title: `regras.df` },
  { code: `adopt Arcane.Qualidade as Q
adopt ./regras as R

// converte o texto para número, e deixa void o que não é número
action numero(texto):
    given texto is void or str(texto).strip() is "":
        yield void
    monitor:
        yield float(texto)
    handle Error:
        yield void

action transformar(bruto: Cluster) -> Vault:
    tipadas := [l with {"valor": numero(l["valor"])} cycle l in bruto]
    sem_repetidas := Q.sem_duplicadas(tipadas, ["id"])
    resultado := Q.conferir(sem_repetidas, R.REGRAS)
    boas := Q.so_validas(sem_repetidas, R.REGRAS)
    ids_bons := set([l["id"] cycle l in boas])
    quarentena := [l cycle l in sem_repetidas given l["id"] not in ids_bons]
    yield {"boas": boas, "quarentena": quarentena, "conferencia": resultado,
           "repetidas": len(tipadas) - len(sem_repetidas)}

relay transformar`, lang: 'df', title: `transformar.df` },
  { code: `adopt ./extrair as E
adopt ./transformar as T
adopt Arcane.Qualidade as Q

bruto := E.das_lojas("lojas-2026-03.csv") + E.do_site("site-2026-03.json")
r := T.transformar(bruto)
out Q.relatorio(r["conferencia"])
out $"boas: {len(r["boas"])}   quarentena: {len(r["quarentena"])}" +
    $"   repetidas removidas: {r["repetidas"]}"
cycle l in r["quarentena"]:
    out $"  quarentena: {l["id"]} ({l["canal"]}) valor={l["valor"]}"`, lang: 'df' },
  {"p": "A linha que falha **não é apagada**: vai para a **quarentena**, uma tabela à parte, com o motivo. Apagar em silêncio é o pecado capital do pipeline: o total do mês fica menor e ninguém sabe por quê. Na quarentena, alguém olha, corrige na fonte e reprocessa."},
  {"p": "Note a escolha que a transformação faz sobre o valor vazio do pedido L-104: ele vira `void`, e a regra `obrigatorio` o manda para a quarentena. A alternativa preguiçosa, transformar vazio em zero, criaria uma venda de zero reais que puxaria a média para baixo e passaria por todas as conferências."},
  {"h2": "Carregar com idempotência"},
  {"p": "Um pipeline **vai** rodar duas vezes o mesmo dia: porque falhou no meio e alguém mandou de novo, porque o agendador disparou em duplicidade, porque a fonte foi corrigida e é preciso reprocessar. **Idempotência** é a propriedade de rodar uma ou dez vezes e ter o mesmo resultado. A forma mais direta de obtê-la num banco é o **upsert**: insere se a chave não existe, atualiza se existe."},
  { code: `adopt Arcane.Database as DB

action preparar(db):
    DB.execute(db, """CREATE TABLE IF NOT EXISTS vendas (
        id TEXT PRIMARY KEY, dia TEXT, canal TEXT, valor REAL,
        origem TEXT)""")
    DB.execute(db, """CREATE TABLE IF NOT EXISTS quarentena (
        id TEXT, dia TEXT, canal TEXT, valor REAL, origem TEXT)""")

action carregar(db, boas: Cluster, quarentena: Cluster) -> Integer:
    DB.transacao(db, lambda:
        [DB.upsert(db, "vendas", l, ["id"]) cycle l in boas])
    cycle l in quarentena:
        DB.insert(db, "quarentena", l)
    yield len(boas)

relay preparar, carregar`, lang: 'df', title: `carregar.df` },
  { code: `adopt ./extrair as E
adopt ./transformar as T
adopt ./carregar as C
adopt Arcane.Database as DB

db := DB.connect("armazem.db")
C.preparar(db)

cycle execucao from 1 to 3:
    lojas := E.das_lojas("lojas-2026-03.csv")
    r := T.transformar(lojas + E.do_site("site-2026-03.json"))
    C.carregar(db, r["boas"], [])
    sql := "SELECT COUNT(*) AS n, SUM(valor) AS s FROM vendas"
    total := DB.query_one(db, sql, [])
    out $"execução {execucao}: {total["n"]} vendas, R$ {total["s"]:.2f}"
DB.close(db)`, lang: 'df' },
  {"p": "Três execuções, o mesmo resultado. Com `insert` no lugar de `upsert`, a terceira execução teria triplicado as vendas, e o relatório do mês teria três vezes o faturamento real. A transação (`DB.transacao`) completa a garantia: ou o lote inteiro entra, ou nada entra. Um pipeline que morre no meio de uma carga sem transação deixa metade de um dia no banco, que é o pior estado possível: nem vazio (que alguém notaria) nem certo."},
  {"h2": "Carga incremental: a marca d'água"},
  {"p": "Reprocessar tudo a cada execução é simples e fica caro quando o histórico cresce. A carga **incremental** processa só o que é novo, e para isso guarda uma **marca d'água**: o maior valor já processado de um campo que só cresce (uma data, um número sequencial)."},
  { code: `adopt Arcane.Database as DB

db := DB.memory()
DB.execute(db, """CREATE TABLE controle (
    tabela TEXT PRIMARY KEY, marca TEXT)""")
DB.execute(db, """CREATE TABLE eventos (
    id INTEGER PRIMARY KEY, quando TEXT, valor REAL)""")

// a fonte: eventos que vão chegando com o tempo
fonte := [
    {"id": 1, "quando": "2026-03-01T09:00", "valor": 10.0},
    {"id": 2, "quando": "2026-03-01T15:30", "valor": 25.0},
    {"id": 3, "quando": "2026-03-02T08:10", "valor": 7.5},
]

action marca_atual(db) -> String:
    sql := "SELECT marca FROM controle WHERE tabela = ?"
    linha := DB.query_one(db, sql, ["eventos"])
    yield "" given linha is void otherwise linha["marca"]

action rodar(db, fonte: Cluster) -> Integer:
    desde := marca_atual(db)
    novos := [e cycle e in fonte given e["quando"] bigger desde]
    given len(novos) is 0:
        yield 0
    DB.transacao(db, lambda:
        [DB.upsert(db, "eventos", e, ["id"]) cycle e in novos])
    nova_marca := max([e["quando"] cycle e in novos])
    controle := {"tabela": "eventos", "marca": nova_marca}
    DB.upsert(db, "controle", controle, ["tabela"])
    yield len(novos)

out $"1ª execução: {rodar(db, fonte)} novos"
out $"2ª execução: {rodar(db, fonte)} novos"
fonte.append({"id": 4, "quando": "2026-03-02T11:45", "valor": 12.0})
out $"3ª execução: {rodar(db, fonte)} novos"
out $"marca d'água: {marca_atual(db)}"
out $"eventos no banco: {DB.count(db, "eventos")}"`, lang: 'df' },
  {"p": "Dois detalhes fazem a diferença entre uma marca d'água que funciona e uma que perde dados:"},
  {"list": ["**A marca é gravada na mesma lógica de carga, depois dos dados.** Se a marca avançasse antes e a carga falhasse, os eventos daquele intervalo nunca mais seriam lidos.", "**Dado atrasado.** Um evento que chega hoje com horário de ontem fica **abaixo** da marca e é ignorado para sempre. A defesa usual é reler uma janela de segurança (as últimas 24 horas, por exemplo) a cada execução, o que só é seguro porque a carga é idempotente: o que for relido é sobrescrito, e não duplicado."]},
  {"h2": "O lago: camadas em arquivos"},
  {"p": "Bancos relacionais guardam bem a camada prata e a ouro. Para a bronze, que guarda tudo o que chegou, para sempre, e em volume, o formato usual é um **lago de dados** (*data lake*): arquivos colunares (Parquet) organizados em pastas por **partição**. O `Arcane.Lago` implementa isso sem dependência externa: a partição vira pasta (`mes=2026-03/`), e ler um mês nem abre os arquivos dos outros."},
  { code: `adopt Arcane.Lago as L
adopt Arcane.Qualidade as Q
adopt ./extrair as E
adopt ./transformar as T

lago := L.lago("lago")
bruto := E.das_lojas("lojas-2026-03.csv") + E.do_site("site-2026-03.json")
com_mes := [l with {"mes": l["dia"][:7]} cycle l in bruto]

// bronze: exatamente o que chegou, particionado por mês
L.gravar(L.camada(lago, "bronze"), "vendas", com_mes, ["mes"])

// prata: a mesma transformação de antes
action limpar(linhas: Cluster) -> Cluster:
    yield T.transformar(linhas)["boas"]
L.promover(lago, "vendas", "bronze", "prata", limpar, ["mes"])

// ouro: o total por canal, pronto para o painel
action por_canal(linhas: Cluster) -> Cluster:
    totais := {}
    cycle l in linhas:
        totais[l["canal"]] := (totais[l["canal"]] ?? 0.0) + l["valor"]
    yield [{"mes": "2026-03", "canal": c, "total": v} cycle c, v in totais]
L.promover(lago, "vendas", "prata", "ouro", por_canal, ["mes"])

cycle camada in ["bronze", "prata", "ouro"]:
    linhas := L.ler(L.camada(lago, camada), "vendas", {"mes": "2026-03"})
    out $"{camada:<7} {len(linhas)} linha(s)"
out L.ler(L.camada(lago, "ouro"), "vendas")
out L.particoes(L.camada(lago, "bronze"), "vendas")`, lang: 'df' },
  {"p": "Reprocessar um período, quando a fonte manda uma correção, é **remover a partição e gravá-la de novo**: a operação é idempotente por construção, porque o mês inteiro é substituído de uma vez."},
  {"h2": "Orquestrar: o grafo de dependências"},
  {"p": "Um pipeline real tem dezenas de etapas, e cada uma depende de outras: a prata das vendas depende da bronze das vendas; o indicador de margem depende da prata das vendas **e** da prata dos custos. Um **orquestrador** recebe esse grafo, roda as etapas numa ordem que respeita as dependências (a **ordem topológica**), registra o que aconteceu com cada uma e, quando uma falha, **não roda as que dependem dela**."},
  { code: `adopt Arcane.Algoritmos as Alg
adopt Arcane.Time as T

// quem vem antes de quem: cada etapa aponta para as que dependem dela
grafo := {
    "extrair_vendas": ["limpar_vendas"],
    "extrair_custos": ["limpar_custos"],
    "limpar_vendas": ["margem", "painel_vendas"],
    "limpar_custos": ["margem"],
    "margem": ["painel_margem"],
    "painel_vendas": [],
    "painel_margem": [],
}

// o que cada etapa faz; 'limpar_custos' vai falhar de propósito
etapas := {
    "extrair_vendas": lambda: 1200,
    "extrair_custos": lambda: 300,
    "limpar_vendas": lambda: 1180,
    "limpar_custos": lambda: 1 / 0,
    "margem": lambda: 42,
    "painel_vendas": lambda: 1,
    "painel_margem": lambda: 1,
}

action dependencias_de(alvo: String) -> Cluster:
    yield [origem cycle origem, destinos in grafo given alvo in destinos]

ordem := Alg.ordem_topologica(grafo)
out $"ordem: {ordem}"
estado := {}
cycle etapa in ordem:
    antes := dependencias_de(etapa)
    falhou := [d cycle d in antes given estado[d] isnt "ok"]
    given len(falhou) bigger 0:
        estado[etapa] := "pulada"
        out $"  pulada  {etapa:<15} (depende de {falhou})"
        skip
    monitor:
        resultado := etapas[etapa]()
        estado[etapa] := "ok"
        out $"  ok      {etapa:<15} -> {resultado}"
    handle Error as e:
        estado[etapa] := "falhou"
        out $"  FALHOU  {etapa:<15} {e.mensagem}"`, lang: 'df' },
  {"p": "A falha de `limpar_custos` derrubou exatamente o que dependia dela (`margem` e `painel_margem`), e o painel de vendas, que não depende dos custos, foi atualizado normalmente. Ferramentas como Airflow, Dagster e Prefect são, no núcleo, este laço, com agendamento, retentativas, paralelismo e uma interface por cima. Entender o laço é o que permite usar qualquer uma delas sem mágica."},
  {"h2": "Observar: o registro de execuções"},
  {"p": "A última propriedade é a que transforma \"o painel está estranho\" de um mistério em uma consulta. Cada execução grava **o que fez**: quando começou, quanto durou, quantas linhas leu, gravou e rejeitou, e se terminou bem. Com esse registro, a pergunta \"desde quando as vendas do site estão vindo pela metade?\" tem resposta em uma linha de SQL."},
  { code: `adopt ./extrair as E
adopt ./transformar as T
adopt ./carregar as C
adopt Arcane.Database as DB
adopt Arcane.Time as Tm

db := DB.memory()
C.preparar(db)
DB.execute(db, """CREATE TABLE execucoes (
    inicio TEXT, segundos REAL, lidas INTEGER, gravadas INTEGER,
    quarentena INTEGER, situacao TEXT, erro TEXT)""")

action executar(db, arquivos: Vault):
    inicio := Tm.monotonic()
    registro := {"inicio": "2026-03-04T06:00", "lidas": 0, "gravadas": 0,
                 "quarentena": 0, "situacao": "ok", "erro": ""}
    monitor:
        lojas := E.das_lojas(arquivos["lojas"])
        bruto := lojas + E.do_site(arquivos["site"])
        registro["lidas"] := len(bruto)
        r := T.transformar(bruto)
        registro["quarentena"] := len(r["quarentena"])
        registro["gravadas"] := C.carregar(db, r["boas"], r["quarentena"])
    handle Error as e:
        registro["situacao"] := "falhou"
        registro["erro"] := e.mensagem
    ensure:
        registro["segundos"] := round(Tm.monotonic() - inicio, 3)
        DB.insert(db, "execucoes", registro)

executar(db, {"lojas": "lojas-2026-03.csv", "site": "site-2026-03.json"})
executar(db, {"lojas": "lojas-2026-04.csv", "site": "site-2026-03.json"})

sql := "SELECT lidas, gravadas, quarentena, situacao, erro FROM execucoes"
cycle l in DB.query(db, sql, []):
    out l`, lang: 'df' },
  {"p": "O `ensure` garante que a execução é registrada **também quando falha**, que é justamente quando o registro mais importa. A segunda execução apontou para um arquivo que não existe, e o registro diz isso com clareza, em vez de deixar um buraco no histórico."},
  {"h2": "Testar o pipeline"},
  {"p": "Um pipeline que roda todo dia vai ser **mudado**: uma regra nova, uma fonte nova, uma correção. A cada mudança, a pergunta é a mesma — o que funcionava continua funcionando? Conferir a olho, rodando o pipeline e lendo a saída, não escala. Testes automáticos, sim, e cada etapa desta página foi escrita como uma ação que recebe dados e devolve dados justamente para que possa ser testada **sem arquivo, sem banco de verdade e sem rede**."},
  {"p": "Os testes usam dados pequenos, escritos à mão, cada um com exatamente o defeito que se quer conferir:"},
  { code: `adopt ../transformar as T
adopt ../carregar as C
adopt Arcane.Database as DB

action linha(id, valor):
    yield {"id": id, "dia": "2026-03-10", "canal": "loja",
           "valor": valor, "origem": "teste"}

crucible "transformar":
    trial "valor que não é número vai para a quarentena":
        r := T.transformar([linha("A", "10.5"), linha("B", "abc")])
        assert [l["id"] cycle l in r["boas"]] is ["A"]
        assert [l["id"] cycle l in r["quarentena"]] is ["B"]

    trial "valor negativo não passa":
        r := T.transformar([linha("A", "-3")])
        assert len(r["boas"]) is 0

    trial "a linha repetida é removida, e contada":
        r := T.transformar([linha("A", "1"), linha("A", "1")])
        assert len(r["boas"]) is 1 and r["repetidas"] is 1

crucible "carregar":
    trial "rodar duas vezes dá o mesmo resultado":
        db := DB.connect(":memory:")
        C.preparar(db)
        boas := T.transformar([linha("A", "10"), linha("B", "20")])["boas"]
        C.carregar(db, boas, [])
        C.carregar(db, boas, [])
        total := DB.query_one(db, "SELECT COUNT(*) AS n FROM vendas", [])
        assert total["n"] is 2`, lang: 'df', title: `tests/pipeline_test.df` },
  { code: `$ dataforge test tests/`, lang: 'bash' },
  {"p": "Três escolhas sustentam esses testes. **Cada teste confere um defeito**, e o nome do teste diz qual — quando um falhar, o nome já diz o que quebrou. **O banco é em memória** (`:memory:`): nasce vazio a cada teste, não deixa arquivo para trás e não depende de nenhum servidor. E **a idempotência é testada, e não prometida**: carregar duas vezes e contar é a forma mais curta de provar que um reprocessamento não duplica vendas."},
  {"p": "Com os testes no lugar, o `dataforge test` entra no CI (o capítulo \"Testes\" do livro), e uma mudança que estrague a quarentena ou a carga é recusada antes de chegar aos dados de verdade."},
  {"h2": "Resumo"},
  {"list": ["Um pipeline precisa **não errar em silêncio**: contrato, validade, idempotência, incrementalidade, rastreabilidade, observabilidade e orquestração.", "**Bronze** guarda o que chegou; **prata**, o que foi limpo e conferido; **ouro**, o que responde a uma pergunta.", "Extrair, transformar e carregar ficam **separados**; a transformação não toca em arquivo nem em banco.", "A **deriva de esquema** separa o que quebra do que é compatível; um tipo que muda quebra junções sem erro nenhum.", "Linha ruim vai para a **quarentena**, com o motivo; nunca é apagada.", "**Upsert** e **transação** tornam a carga idempotente e atômica.", "A **marca d'água** permite carga incremental; avance-a depois dos dados, e releia uma janela para pegar o dado atrasado.", "O **orquestrador** roda a ordem topológica e pula o que depende de uma falha; o **registro de execuções** responde ao \"desde quando?\".", "Cada etapa é uma ação que recebe e devolve dados, e por isso se testa sem arquivo nem banco de verdade; a idempotência se prova carregando duas vezes e contando."]},
  {"h2": "Exercícios"},
  {"list": ["Acrescente ao contrato uma regra que recuse lotes com menos de 80% do número de linhas do lote anterior, e explique que tipo de falha da fonte ela pega.", "Faça a transformação gravar, para cada linha em quarentena, o nome da regra que ela violou (use `r[\"conferencia\"][\"exemplos\"]`).", "Implemente a janela de segurança na carga incremental: releia sempre as últimas 24 horas antes da marca, e prove com um evento atrasado que nada se perde nem se duplica.", "Acrescente ao orquestrador uma política de **retentativa**: uma etapa que falha é tentada de novo até três vezes antes de ser dada como falha.", "Escreva a consulta SQL que, a partir da tabela `execucoes`, mostra o dia em que o número de linhas lidas caiu mais de 30% em relação ao dia anterior."]},
  {"callout": {"tipo": "dica", "titulo": "Esta página é um capítulo do livro", "texto": "O texto e os exemplos vêm do livro *DataForge: a linguagem de programação*, Parte V. Lá, cada programa foi executado durante a composição, e a saída impressa é a real."}},
];

const headings = [{ id: 'a-arquitetura-em-camadas', text: "A arquitetura em camadas", level: 2 as const }, { id: 'extrair', text: "Extrair", level: 2 as const }, { id: 'o-contrato-esquema-e-deriva', text: "O contrato: esquema e deriva", level: 2 as const }, { id: 'validar-regras-de-qualidade', text: "Validar: regras de qualidade", level: 2 as const }, { id: 'carregar-com-idempotencia', text: "Carregar com idempotência", level: 2 as const }, { id: 'carga-incremental-a-marca-dagua', text: "Carga incremental: a marca d'água", level: 2 as const }, { id: 'o-lago-camadas-em-arquivos', text: "O lago: camadas em arquivos", level: 2 as const }, { id: 'orquestrar-o-grafo-de-dependencias', text: "Orquestrar: o grafo de dependências", level: 2 as const }, { id: 'observar-o-registro-de-execucoes', text: "Observar: o registro de execuções", level: 2 as const }, { id: 'testar-o-pipeline', text: "Testar o pipeline", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Engenharia de dados"}
      description={"Um pipeline que não erra em silêncio: contrato, qualidade, idempotência, carga incremental, lago e orquestração."}
      href={"/docs/dados/pipeline-completo"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
