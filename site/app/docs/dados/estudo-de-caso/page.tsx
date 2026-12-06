// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_dados.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Análise de dados: um estudo de caso",
  description: "Do arquivo com defeitos ao relatório: limpeza registrada, exploração, curva ABC, RFM e recomendações.",
};

const blocos: Bloco[] = [
  {"p": "As outras páginas da documentação apresentam as ferramentas uma por vez. Esta junta todas num trabalho de verdade, do jeito que ele acontece: alguém entrega uma planilha e uma pergunta, os dados chegam com defeitos, e o resultado precisa virar uma decisão. O caso é o de uma pequena torrefação, a **Torra Fina**, que vende café, chá e acessórios pela internet para cidades de Pernambuco, e o roteiro segue as etapas que todo analista percorre:"},
  {"p": "Os exemplos desta página leem os arquivos `vendas.csv`, mostrados mais abaixo. O bloco a seguir os grava, e cada exemplo roda depois dele."},
  { code: `adopt Arcane.IO as ArquivosDaPagina
ArquivosDaPagina.write("vendas.csv", """pedido,data,cliente,cidade,categoria,produto,qtd,preco
1001,2026-01-02,C02,Recife,Chás,Chá verde 100g,3,19.90
1002,2026-01-05,C07,Petrolina,Acessórios,Prensa francesa,3,139.00
1003,2026-01-08,C06,Olinda,Acessórios,Moedor manual,1,189.00
1004,2026-01-10,C01,Recife,Acessórios,Filtro de papel,1,9.90
1005,2026-01-14,C05,Recife,Café,Café tradicional 500g,1,29.90
1006,2026-01-16,C07,Petrolina,Chás,Chá verde 100g,2,19.90
1007,2026-01-18,C04,Caruaru,Café,Café tradicional 500g,1,29.90
1008,2026-01-22,C01,Recife,Acessórios,Filtro de papel,1,9.90
1009,2026-01-24,C03,Olinda,Acessórios,Filtro de papel,3,9.90
1010,2026-01-27,C04,Caruaru,Acessórios,Prensa francesa,3,139.00
1011,2026-01-30,C09,Caruaru,cafe,Café tradicional 500g,2,29.90
1012,2026-02-02,C04,Caruaru,Acessórios,Prensa francesa,1,139.00
1013,2026-02-04,C07,Petrolina,Chás,Chá verde 100g,2,19.90
1014,2026-02-07,C03,Olinda,Café,Café especial 250g,3,42.00
1015,2026-02-09,C05,Recife,Café,Café tradicional 500g,2,29.90
1016,2026-02-13,C04,Caruaru,Acessórios,Filtro de papel,2,9.90
1017,2026-02-16,C07,Petrolina,Café,Café especial 250g,1,42.00
1018,2026-02-18,C01,,Café,Café em cápsulas,4,24.50
1019,2026-02-21,C03,Olinda,Café,Café em cápsulas,1,24.50
1020,2026-02-24,C07,Petrolina,Acessórios,Moedor manual,3,189.00
1021,2026-02-27,C03,Olinda,Acessórios,Filtro de papel,2,9.90
1022,2026-03-01,C03,Olinda,Chás,Chá de hibisco,3,17.50
1023,2026-03-04,C10,Recife,CAFÉ ,Filtro de papel,1,9.90
1024,2026-03-06,C06,Olinda,Café,Café tradicional 500g,3,29.90
1025,2026-03-09,C01,Recife,Acessórios,Moedor manual,2,189.00
1026,2026-03-11,C02,Recife,Acessórios,Prensa francesa,4,139.00
1026,2026-03-11,C02,Recife,Acessórios,Prensa francesa,4,139.00
1027,2026-03-15,C01,Recife,Café,Café em cápsulas,2,24.50
1028,2026-03-18,C05,Recife,Chás,Chá verde 100g,1,19.90
1029,2026-03-20,C11,Olinda,Chás,Chá de hibisco,1,17.50
1030,2026-03-22,C10,Recife,Acessórios,Prensa francesa,1,139.00
1031,2026-03-26,C03,Olinda,Café,Café especial 250g,1,
1032,2026-03-28,C03,Olinda,Café,Café tradicional 500g,2,29.90
1033,2026-03-31,C01,Recife,Café,Café em cápsulas,1,24.50
1034,2026-04-03,C09,Caruaru,Café,Café tradicional 500g,2,29.90
1035,2026-04-05,C01,Recife,Café,Café tradicional 500g,2,29.90
1036,2026-04-09,C05,Recife,Acessórios,Moedor manual,2,189.00
1037,2026-04-11,C01,Recife,Chás,Chá verde 100g,2,19.90
1038,2026-04-13,C03,Olinda,Acessórios,Moedor manual,1,189.00
1039,2026-04-16,C01,Recife,Café,Café em cápsulas,3,24.50
1040,2026-04-19,C01,Recife,Chás,Chá de hibisco,1,17.50
1041,2026-04-23,C08,Recife,Café,Café especial 250g,1,42.00
1042,2026-04-25,C03,Olinda,Chás,Chá de hibisco,-1,17.50
1043,2026-04-27,C02,Recife,Café,Café especial 250g,2,42.00
1044,2026-05-01,C07,Petrolina,Chás,Chá verde 100g,1,19.90
1045,2026-05-03,C09,Caruaru,Acessórios,Filtro de papel,2,9.90
1046,2026-05-05,C11,Olinda,Café,Café especial 250g,1,42.00
1047,2026-05-08,C01,Recife,Acessórios,Prensa francesa,3,139.00
1048,2026-05-11,C04,Caruaru,Acessórios,Prensa francesa,2,139.00
1049,2026-05-14,C07,Petrolina,Café,Café tradicional 500g,1,29.90
1050,2026-05-16,C06,Olinda,Acessórios,Moedor manual,2,189.00
1051,2026-05-19,C04,Caruaru,Café,Café especial 250g,1,42.00
1052,2026-05-23,C01,Recife,Café,Café especial 250g,1,42.00
1053,2026-05-26,C03,Olinda,Café,Café especial 250g,1,42.00
1054,2026-05-28,C01,Recife,Acessórios,Prensa francesa,4,139.00
1055,2026-05-31,C02,Recife,Café,Café em cápsulas,2,24.50
1056,2026-06-02,C10,Recife,Café,Café especial 250g,2,42.00
1057,2026-06-06,C12,Garanhuns,Chás,Chá de hibisco,3,17.50
1058,2026-06-08,C03,Olinda,Chás,Chá de hibisco,1,17.50
1059,2026-06-11,C09,Caruaru,Café,Café tradicional 500g,1,29.90
1060,2026-06-13,C02,Recife,Café,Café em cápsulas,3,24.50
1061,2026-06-17,C01,Recife,Café,Café especial 250g,1,42.00
1062,2026-06-18,C01,Recife,Café,Café tradicional 500g,2,29.90
1063,2026-06-22,C01,Recife,Acessórios,Filtro de papel,1,9.90
1064,2026-06-25,C02,Recife,Café,Café especial 250g,3,42.00
""")`, lang: 'df', title: `contexto desta página` },
  {"list": ["**Entender a pergunta** antes de abrir os dados.", "**Conhecer os dados**: o que cada coluna é, quantos faltam, que tipos.", "**Limpar**: duplicatas, grafias diferentes, ausências, valores impossíveis.", "**Enriquecer**: criar as colunas que a análise vai precisar.", "**Explorar**: uma variável por vez, depois duas a duas, depois no tempo.", "**Responder**: curva ABC, segmentação de clientes, tendências.", "**Comunicar**: um resumo que alguém que não viu o código entenda."]},
  {"p": "O código usa o Quadro (a página [Quadro](/docs/dados/quadro)), o `Arcane.Analytics` (a página [Estatística e probabilidade](/docs/matematica/estatistica)) e o `Arcane.Time`. Cada bloco é um programa completo que roda sozinho."},
  {"h2": "A pergunta"},
  {"p": "A dona da Torra Fina quer decidir três coisas para o segundo semestre: **em que produtos concentrar o estoque**, **que clientes merecem uma ação de relacionamento** e **se as vendas estão crescendo**. Escrever as perguntas antes de olhar os dados não é formalidade: é o que impede a análise de virar uma coleção de gráficos interessantes que não decidem nada. Cada seção a seguir responde a uma delas, ou prepara o terreno para isso."},
  {"h2": "Os dados"},
  {"p": "O arquivo é a exportação dos pedidos do primeiro semestre, uma linha por pedido. Ele vem como saiu do sistema da loja, com os defeitos de sempre:"},
  { code: `pedido,data,cliente,cidade,categoria,produto,qtd,preco
1001,2026-01-02,C02,Recife,Chás,Chá verde 100g,3,19.90
1002,2026-01-05,C07,Petrolina,Acessórios,Prensa francesa,3,139.00
1003,2026-01-08,C06,Olinda,Acessórios,Moedor manual,1,189.00
1004,2026-01-10,C01,Recife,Acessórios,Filtro de papel,1,9.90
1005,2026-01-14,C05,Recife,Café,Café tradicional 500g,1,29.90
1006,2026-01-16,C07,Petrolina,Chás,Chá verde 100g,2,19.90
1007,2026-01-18,C04,Caruaru,Café,Café tradicional 500g,1,29.90
1008,2026-01-22,C01,Recife,Acessórios,Filtro de papel,1,9.90
1009,2026-01-24,C03,Olinda,Acessórios,Filtro de papel,3,9.90
1010,2026-01-27,C04,Caruaru,Acessórios,Prensa francesa,3,139.00
1011,2026-01-30,C09,Caruaru,cafe,Café tradicional 500g,2,29.90
1012,2026-02-02,C04,Caruaru,Acessórios,Prensa francesa,1,139.00
1013,2026-02-04,C07,Petrolina,Chás,Chá verde 100g,2,19.90
1014,2026-02-07,C03,Olinda,Café,Café especial 250g,3,42.00
1015,2026-02-09,C05,Recife,Café,Café tradicional 500g,2,29.90
1016,2026-02-13,C04,Caruaru,Acessórios,Filtro de papel,2,9.90
1017,2026-02-16,C07,Petrolina,Café,Café especial 250g,1,42.00
1018,2026-02-18,C01,,Café,Café em cápsulas,4,24.50
1019,2026-02-21,C03,Olinda,Café,Café em cápsulas,1,24.50
1020,2026-02-24,C07,Petrolina,Acessórios,Moedor manual,3,189.00
1021,2026-02-27,C03,Olinda,Acessórios,Filtro de papel,2,9.90
1022,2026-03-01,C03,Olinda,Chás,Chá de hibisco,3,17.50
1023,2026-03-04,C10,Recife,CAFÉ ,Filtro de papel,1,9.90
1024,2026-03-06,C06,Olinda,Café,Café tradicional 500g,3,29.90
1025,2026-03-09,C01,Recife,Acessórios,Moedor manual,2,189.00
1026,2026-03-11,C02,Recife,Acessórios,Prensa francesa,4,139.00
1026,2026-03-11,C02,Recife,Acessórios,Prensa francesa,4,139.00
1027,2026-03-15,C01,Recife,Café,Café em cápsulas,2,24.50
1028,2026-03-18,C05,Recife,Chás,Chá verde 100g,1,19.90
1029,2026-03-20,C11,Olinda,Chás,Chá de hibisco,1,17.50
1030,2026-03-22,C10,Recife,Acessórios,Prensa francesa,1,139.00
1031,2026-03-26,C03,Olinda,Café,Café especial 250g,1,
1032,2026-03-28,C03,Olinda,Café,Café tradicional 500g,2,29.90
1033,2026-03-31,C01,Recife,Café,Café em cápsulas,1,24.50
1034,2026-04-03,C09,Caruaru,Café,Café tradicional 500g,2,29.90
1035,2026-04-05,C01,Recife,Café,Café tradicional 500g,2,29.90
1036,2026-04-09,C05,Recife,Acessórios,Moedor manual,2,189.00
1037,2026-04-11,C01,Recife,Chás,Chá verde 100g,2,19.90
1038,2026-04-13,C03,Olinda,Acessórios,Moedor manual,1,189.00
1039,2026-04-16,C01,Recife,Café,Café em cápsulas,3,24.50
1040,2026-04-19,C01,Recife,Chás,Chá de hibisco,1,17.50
1041,2026-04-23,C08,Recife,Café,Café especial 250g,1,42.00
1042,2026-04-25,C03,Olinda,Chás,Chá de hibisco,-1,17.50
1043,2026-04-27,C02,Recife,Café,Café especial 250g,2,42.00
1044,2026-05-01,C07,Petrolina,Chás,Chá verde 100g,1,19.90
1045,2026-05-03,C09,Caruaru,Acessórios,Filtro de papel,2,9.90
1046,2026-05-05,C11,Olinda,Café,Café especial 250g,1,42.00
1047,2026-05-08,C01,Recife,Acessórios,Prensa francesa,3,139.00
1048,2026-05-11,C04,Caruaru,Acessórios,Prensa francesa,2,139.00
1049,2026-05-14,C07,Petrolina,Café,Café tradicional 500g,1,29.90
1050,2026-05-16,C06,Olinda,Acessórios,Moedor manual,2,189.00
1051,2026-05-19,C04,Caruaru,Café,Café especial 250g,1,42.00
1052,2026-05-23,C01,Recife,Café,Café especial 250g,1,42.00
1053,2026-05-26,C03,Olinda,Café,Café especial 250g,1,42.00
1054,2026-05-28,C01,Recife,Acessórios,Prensa francesa,4,139.00
1055,2026-05-31,C02,Recife,Café,Café em cápsulas,2,24.50
1056,2026-06-02,C10,Recife,Café,Café especial 250g,2,42.00
1057,2026-06-06,C12,Garanhuns,Chás,Chá de hibisco,3,17.50
1058,2026-06-08,C03,Olinda,Chás,Chá de hibisco,1,17.50
1059,2026-06-11,C09,Caruaru,Café,Café tradicional 500g,1,29.90
1060,2026-06-13,C02,Recife,Café,Café em cápsulas,3,24.50
1061,2026-06-17,C01,Recife,Café,Café especial 250g,1,42.00
1062,2026-06-18,C01,Recife,Café,Café tradicional 500g,2,29.90
1063,2026-06-22,C01,Recife,Acessórios,Filtro de papel,1,9.90
1064,2026-06-25,C02,Recife,Café,Café especial 250g,3,42.00`, lang: 'text', title: `vendas.csv` },
  {"h2": "Conhecer os dados"},
  {"p": "O primeiro olhar não é uma média: é o **perfil** de cada coluna. Que tipo o Quadro inferiu, quantos valores faltam, quantos são distintos, qual o menor e o maior."},
  { code: `adopt Arcane.Quadro as Q

v := Q.de_csv("vendas.csv")
out v.forma()
out v.perfil()`, lang: 'df' },
  {"p": "O perfil já aponta quatro problemas, e é para isso que ele existe:"},
  {"list": ["**`pedido`** tem 65 linhas e só 64 valores distintos: há um pedido repetido, e o número do pedido deveria ser uma chave.", "**`categoria`** tem cinco valores distintos numa loja que vende três categorias.", "**`cidade`** e **`preco`** têm um valor ausente cada.", "**`qtd`** tem mínimo -1: uma quantidade negativa."]},
  {"p": "Cada um vira uma investigação curta:"},
  { code: `adopt Arcane.Quadro as Q

v := Q.de_csv("vendas.csv")
out "linhas repetidas:"
out v.duplicadas()
out v.contar_valores("categoria")
out "quantidade negativa:"
out v >> onde qtd smaller 0`, lang: 'df' },
  {"p": "A linha repetida é idêntica em todos os campos: uma exportação que duplicou o registro, e não dois pedidos. As categorias têm \"cafe\" sem acento e \"CAFÉ \" em maiúsculas com um espaço no fim, digitadas à mão. A quantidade -1 é uma **devolução**: não é erro, é outro tipo de evento, e misturá-la com as vendas distorceria as contas de quantidade média."},
  {"h2": "Limpar"},
  {"p": "Cada decisão de limpeza precisa ser **explícita, reproduzível e registrada**. Explícita: o código diz o que faz, sem planilha editada à mão. Reproduzível: rodar de novo dá o mesmo resultado. Registrada: o relatório final diz quantas linhas cada regra afetou."},
  { code: `adopt Arcane.Quadro as Q

v := Q.de_csv("vendas.csv")
antes := v.altura()

// 1. duplicatas exatas: fica a primeira
v := v.sem_duplicadas()
out $"duplicatas removidas: {antes - v.altura()}"

// 2. categorias: um nome canônico para cada grafia
canonico := {"cafe": "Café", "café": "Café",
             "acessórios": "Acessórios", "chás": "Chás"}
v := v.mapear("categoria", lambda c: canonico[c.strip().lower()])
out v.contar_valores("categoria")`, lang: 'df' },
  {"p": "A normalização das categorias passa por `strip` e `lower` **antes** de consultar o dicionário, e usa a indexação direta (`canonico[...]`) e não `??`: se aparecer uma grafia nova que o dicionário não conhece, o programa **para** com o nome da chave, em vez de deixar passar uma categoria errada. É melhor um erro que obriga a olhar o dado novo do que um relatório com uma quarta categoria fantasma."},
  {"p": "As ausências pedem uma decisão de negócio, não só técnica. Aqui as duas têm resposta segura nos próprios dados: o preço de um produto é o mesmo em todos os pedidos, e a cidade de um cliente é a mesma em todos os pedidos dele. Preencher com a média da coluna, que é o reflexo comum, seria errado nos dois casos."},
  { code: `adopt Arcane.Quadro as Q

v := Q.de_csv("vendas.csv").sem_duplicadas()

preco_de := {}
cidade_de := {}
cycle l in v.para_vaults():
    given l["preco"] isnt void:
        preco_de[l["produto"]] := l["preco"]
    given (l["cidade"] ?? "") isnt "":
        cidade_de[l["cliente"]] := l["cidade"]

out v >> onde preco is void
v := v.com("preco", lambda l: l["preco"] ?? preco_de[l["produto"]])
v := v.com("cidade", lambda l: cidade_de[l["cliente"]]
    given (l["cidade"] ?? "") is "" otherwise l["cidade"])
out v.nulos()`, lang: 'df' },
  {"p": "Um detalhe que custa tempo: numa coluna **numérica**, a célula vazia do CSV chega como `void`, e `??` a preenche. Numa coluna de **texto**, ela chega à ação como texto vazio, `\"\"`, e `??` não a vê, porque `\"\"` não é `void`. Por isso a cidade é testada com `(l[\"cidade\"] ?? \"\") is \"\"`, que cobre os dois casos."},
  {"h3": "A limpeza vira um módulo"},
  {"p": "Os passos acima serão repetidos em toda seção desta página, e numa análise real são repetidos a cada mês, quando chega o arquivo novo. Eles vão para um módulo, com uma ação que devolve o quadro limpo e o **registro** do que foi feito:"},
  { code: `adopt Arcane.Quadro as Q
adopt Arcane.Time as T

steady CANONICO := {"cafe": "Café", "café": "Café",
                    "acessórios": "Acessórios", "chás": "Chás"}

action carregar(caminho: String) -> Vault:
    v := Q.de_csv(caminho)
    registro := {"lidas": v.altura()}

    v := v.sem_duplicadas()
    registro["duplicadas"] := registro["lidas"] - v.altura()

    v := v.mapear("categoria", lambda c: CANONICO[c.strip().lower()])

    preco_de := {}
    cidade_de := {}
    cycle l in v.para_vaults():
        given l["preco"] isnt void:
            preco_de[l["produto"]] := l["preco"]
        given (l["cidade"] ?? "") isnt "":
            cidade_de[l["cliente"]] := l["cidade"]
    registro["preco_preenchido"] := (v >> onde preco is void).altura()
    v := v.com("preco", lambda l: l["preco"] ?? preco_de[l["produto"]])
    v := v.com("cidade", lambda l: cidade_de[l["cliente"]]
        given (l["cidade"] ?? "") is "" otherwise l["cidade"])

    // colunas derivadas
    v := v.com("receita", lambda l: round(l["qtd"] * l["preco"], 2))
    v := v.com("mes", lambda l: l["data"][:7])
    v := v.com("dia", lambda l: T.weekday_name(T.parse(l["data"])))

    devolucoes := v >> onde qtd smaller 0
    vendas := v >> onde qtd bigger 0
    registro["devolucoes"] := devolucoes.altura()
    registro["vendas"] := vendas.altura()
    yield {"vendas": vendas, "devolucoes": devolucoes, "registro": registro}

relay carregar`, lang: 'df', title: `limpeza.df` },
  { code: `adopt ./limpeza as L

dados := L.carregar("vendas.csv")
out dados["registro"]
out dados["vendas"].topo(3)`, lang: 'df' },
  {"p": "O registro responde, numa linha, a pergunta que todo leitor de um relatório deveria fazer: *o que você fez com os dados antes de me mostrar esses números?*"},
  {"h2": "Explorar uma variável por vez"},
  {"p": "Com os dados limpos, a primeira exploração é a distribuição da receita por pedido:"},
  { code: `adopt ./limpeza as L
adopt Arcane.Analytics as A

vendas := L.carregar("vendas.csv")["vendas"]
receita := vendas.coluna("receita")
out vendas.pegar("qtd", "preco", "receita").descrever()
out $"assimetria: {A.skewness(receita):.2f}"
out A.histogram(receita, 6, 30)`, lang: 'df' },
  {"p": "A receita por pedido é muito assimétrica: a mediana (49) é menos da metade da média (114,59), e o histograma mostra a massa de pedidos pequenos com uma cauda de pedidos grandes. É o formato típico de varejo, e ele já sugere uma hipótese: poucos produtos caros respondem por boa parte do faturamento. A curva ABC vai testá-la."},
  {"h2": "Explorar por grupos"},
  { code: `adopt ./limpeza as L

vendas := L.carregar("vendas.csv")["vendas"]
por_categoria := vendas
    >> agrupar categoria
    >> resumir {"receita": ["soma", "contagem", "media"]}
    >> ordenar receita_soma desc
out por_categoria

total := sum(vendas.coluna("receita"))
cycle l in por_categoria.para_vaults():
    out $"{l["categoria"]:<11} {l["receita_soma"] / total:6.1%} da receita"`, lang: 'df' },
  {"p": "O café é a categoria com mais pedidos (31 de 63), e os acessórios a que mais fatura: 71% da receita em um terço dos pedidos, com ticket médio quatro vezes maior. As duas leituras são verdadeiras ao mesmo tempo, e a decisão de estoque depende de qual delas importa mais para a loja: o café traz o cliente de volta todo mês; o moedor paga as contas."},
  {"p": "A tabela cruzada mostra a mesma divisão por cidade:"},
  { code: `adopt ./limpeza as L

vendas := L.carregar("vendas.csv")["vendas"]
out vendas.tabela_cruzada("cidade", "categoria")
out vendas.contar_valores("dia")`, lang: 'df' },
  {"h2": "Explorar no tempo"},
  { code: `adopt ./limpeza as L
adopt Arcane.Analytics as A

vendas := L.carregar("vendas.csv")["vendas"]
mensal := vendas >> agrupar mes >> resumir {"receita": "soma"}
    >> ordenar mes
mensal := mensal.variacao("receita", "variacao")
mensal := mensal.janela("receita", 3, "media", "media_3m")
out mensal
out $"tendência: {A.sparkline(mensal.coluna("receita"))}"
out vendas.pivotar("mes", "categoria", "receita", "soma")`, lang: 'df' },
  {"p": "A série mensal parece despencar em junho: -74%. Antes de levar esse número a alguém, uma pergunta: **o mês está completo?** O último pedido do arquivo é de 25 de junho, e junho tem também um único acessório vendido, contra uma média de mais de três por mês. A queda é, em parte, um artefato do corte da exportação e, em parte, a variação natural de uma categoria com poucas vendas e valores altos. Comparar meses incompletos é um dos erros mais comuns em relatórios de vendas, e a defesa é simples: compare só meses fechados, ou compare o mesmo número de dias."},
  {"p": "A média móvel de três meses (`media_3m`) suaviza a oscilação e mostra a tendência de fundo: estável, entre 1.100 e 1.500 por mês até maio. Com seis meses de dados, isso é o máximo que se pode afirmar."},
  {"h2": "A curva ABC"},
  {"p": "A curva ABC (ou análise de Pareto) ordena os produtos pela receita e acumula a participação. A classe **A** reúne os que fazem os primeiros 80% da receita; a **B**, até 95%; a **C**, o resto. É a ferramenta clássica para decidir onde concentrar estoque e atenção."},
  { code: `adopt ./limpeza as L

vendas := L.carregar("vendas.csv")["vendas"]
abc := vendas >> agrupar produto >> resumir {"receita": "soma"}
    >> ordenar receita desc
total := sum(abc.coluna("receita"))
abc := abc.acumulado("receita", "soma", "acumulada")
abc := abc.com("parte", lambda l: round(l["acumulada"] / total, 3))

action classe(l) -> String:
    given l["parte"] smaller_eq 0.80:
        yield "A"
    given l["parte"] smaller_eq 0.95:
        yield "B"
    yield "C"

abc := abc.com("classe", classe)
out abc
out abc >> agrupar classe
    >> resumir {"produto": "contagem", "receita": "soma"}`, lang: 'df' },
  {"p": "Três produtos de oito (a prensa francesa, o moedor manual e o café especial) fazem 80% da receita. A recomendação de estoque sai direto daqui: nunca deixar faltar os três da classe A, e manter estoque mínimo dos da classe C. O café especial ser classe A, sozinho entre os cafés, é a informação que a dona provavelmente não tinha."},
  {"h2": "Segmentar clientes: RFM"},
  {"p": "A segmentação **RFM** descreve cada cliente por três números: **recência** (há quantos dias foi a última compra), **frequência** (quantos pedidos) e **valor** (quanto gastou). Ela responde à segunda pergunta: quem merece uma ação de relacionamento."},
  { code: `adopt ./limpeza as L
adopt Arcane.Time as T

vendas := L.carregar("vendas.csv")["vendas"]
referencia := T.parse("2026-06-30")

rfm := vendas >> agrupar cliente
    >> resumir {"data": "maximo", "pedido": "distintos", "receita": "soma"}
rfm := rfm.renomear({"data_maximo": "ultima",
                     "pedido_distintos": "frequencia",
                     "receita_soma": "valor"})
rfm := rfm.com("recencia",
    lambda l: T.days_between(T.parse(l["ultima"]), referencia))

action segmento(l) -> String:
    given l["recencia"] bigger 60:
        yield "em risco"
    given l["frequencia"] bigger_eq 5:
        yield "fiel"
    yield "ocasional"

rfm := rfm.com("segmento", segmento)
out rfm >> ordenar valor desc
out rfm >> agrupar segmento
    >> resumir {"cliente": "contagem", "valor": "soma"}`, lang: 'df' },
  {"p": "As regras dos segmentos são deliberadamente simples e **escritas no código**, onde qualquer um pode lê-las e discordar: mais de 60 dias sem comprar é risco; cinco pedidos ou mais é fidelidade. Cinco clientes fiéis respondem por 76% da receita. Dois estão em risco: o C05, com 487 reais em quatro pedidos e 82 dias sem comprar, e o C08, que a tabela acima esconde nas duas linhas finais (o … avisa que elas existem). Os dois são a lista de ligações da semana, e o relatório final vai tirá-los dos dados, e não deste parágrafo."},
  {"h2": "Retenção: análise de coorte"},
  {"p": "A RFM descreve cada cliente hoje. A pergunta seguinte de qualquer negócio é sobre o tempo: **os clientes voltam?** Uma **coorte** é o grupo de clientes que fez a primeira compra no mesmo mês. Acompanhar cada coorte mês a mês mostra quantos continuam comprando — e separa um negócio que cresce trazendo gente nova de um que cresce porque quem chega fica."},
  { code: `adopt ./limpeza as L

vendas := L.carregar("vendas.csv")["vendas"]

// o mês da primeira compra de cada cliente: a coorte dele
primeiro := {}
compras := {}
cycle l in vendas:
    c := l["cliente"]
    primeiro[c] := min(primeiro[c] ?? l["mes"], l["mes"])
    compras[c] := (compras[c] ?? []) + [l["mes"]]

meses := sorted(unique([l["mes"] cycle l in vendas]))
coortes := sorted(unique(values(primeiro)))

cabeca := "".join([$"{m:>9}" cycle m in meses])
out $"coorte   clientes{cabeca}"
cycle coorte in coortes:
    membros := [c cycle c in keys(primeiro) given primeiro[c] is coorte]
    celulas := []
    cycle m in meses:
        given m smaller coorte:
            celulas.append($"{'-':>9}")
        otherwise:
            ativos := len([c cycle c in membros given m in compras[c]])
            pct := int(round(ativos / len(membros) * 100))
            celulas.append($"{pct:>8}%")
    out $"{coorte}  {len(membros):>7}{''.join(celulas)}"`, lang: 'df' },
  {"p": "Cada linha é uma coorte, e cada coluna, um mês do calendário. A primeira célula de cada linha é sempre 100% — é o mês em que aqueles clientes chegaram. O que interessa é o que vem depois: dos oito clientes de janeiro, a maior coorte, entre metade e quase nove em cada dez voltaram a comprar em cada um dos meses seguintes. É essa coorte que sustenta a receita do semestre."},
  {"p": "Com onze clientes, cada coorte tem poucas pessoas, e uma pessoa a mais ou a menos muda a porcentagem em dezenas de pontos. A leitura honesta é qualitativa: os clientes de janeiro voltam; das coortes de março em diante, ainda é cedo para dizer. Numa base de milhares de clientes, a mesma tabela vira a medida mais vigiada do negócio."},
  {"h2": "Relações entre variáveis"},
  { code: `adopt ./limpeza as L

vendas := L.carregar("vendas.csv")["vendas"]
out vendas.correlacao(["qtd", "preco", "receita"])`, lang: 'df' },
  {"p": "A receita se correlaciona muito mais com o preço (0,85) do que com a quantidade (0,54): o que faz um pedido ser grande é **o que** se compra, não **quanto**. Isso reforça a conclusão da curva ABC e sugere que promoções de \"leve mais\" terão efeito pequeno no faturamento, enquanto destacar os acessórios terá efeito grande."},
  {"h2": "Comunicar"},
  {"p": "A última etapa é a que mais se negligencia. Um relatório de análise não é a sequência de tabelas acima: é um texto curto, com os números que importam, as decisões que eles apoiam e os limites do que se pode afirmar. O programa abaixo o monta a partir dos dados, e grava a base limpa para quem quiser conferir. Os valores saem no formato brasileiro (`Tx.moeda`, `Tx.percentual`), porque é para um leitor brasileiro que o relatório é escrito, e **nenhum número do texto é digitado à mão**: um relatório que mistura números calculados com números copiados desatualiza na primeira vez que os dados mudam."},
  { code: `adopt ./limpeza as L
adopt Arcane.Text as Tx
adopt Arcane.Time as T

dados := L.carregar("vendas.csv")
vendas := dados["vendas"]
r := dados["registro"]
total := sum(vendas.coluna("receita"))
por_cat := vendas >> agrupar categoria >> resumir {"receita": "soma"}
    >> ordenar receita desc
lider := por_cat.linha(0)
mediana := vendas.descrever().linha(3)["mediana"]

// os clientes em risco saem dos dados, e não de um texto escrito à mão
referencia := T.parse("2026-06-30")
ultima := vendas >> agrupar cliente >> resumir {"data": "maximo"}
em_risco := [l["cliente"] cycle l in ultima.para_vaults()
             given T.days_between(T.parse(l["data"]), referencia) bigger 60]

out "TORRA FINA · ANÁLISE DO 1º SEMESTRE DE 2026"
out "=" * 44
out $"Base: {r["lidas"]} linhas lidas, " +
    $"{r["duplicadas"]} duplicada removida,"
out $"      {r["preco_preenchido"]} preço preenchido, " +
    $"{r["devolucoes"]} devolução separada."
out $"Receita: {Tx.moeda(total)} em {vendas.altura()} pedidos."
out $"Ticket mediano: {Tx.moeda(mediana)}."
parte := Tx.percentual(lider["receita"] / total, 0, no)
out $"{lider["categoria"]} lidera, com {parte} da receita."
out ""
out "Recomendações"
out "1. Estoque garantido da classe A: prensa, moedor e café especial."
nomes := ", ".join(em_risco)
out $"2. Ligar esta semana para os clientes em risco: {nomes}."
out "3. Reavaliar junho quando o mês fechar; o arquivo termina dia 25."

vendas.para_csv("vendas_limpas.csv")
out ""
out $"base limpa gravada: vendas_limpas.csv ({vendas.altura()} linhas)"`, lang: 'df' },
  {"p": "Repare no item 3: um bom relatório diz o que **não** sabe. A queda de junho só seria uma conclusão se o mês estivesse completo, e dizer isso protege a decisão (e quem fez a análise)."},
  {"h2": "Resumo"},
  {"list": ["Comece pela **pergunta** e pelo **perfil** das colunas, nunca pela média.", "Limpe com código, não à mão; transforme a limpeza num **módulo** que devolve os dados e o **registro** do que foi feito.", "Use o conhecimento do negócio para preencher ausências; a média da coluna raramente é a resposta certa.", "Em coluna de texto, a célula vazia chega como `\"\"`, e `??` não a preenche.", "Explore uma variável, depois grupos, depois o tempo; desconfie de períodos incompletos.", "**Curva ABC** decide estoque; **RFM** decide relacionamento.", "O produto final é um texto curto com números, decisões e limites.", "A análise de **coorte** agrupa os clientes pelo mês da primeira compra e mostra quantos voltam em cada mês seguinte: é a medida da retenção."]},
  {"h2": "Exercícios"},
  {"list": ["Acrescente ao módulo `limpeza.df` uma regra que recuse (com erro) preços fora da faixa de 1 a 1.000 reais, e teste-a com uma linha inventada.", "Calcule a receita por **dia da semana** e diga se vale a pena fazer uma promoção de terça-feira.", "Refaça a RFM dando uma nota de 1 a 3 para cada dimensão (pelos tercis) e defina segmentos pela soma das notas.", "Compare as receitas de janeiro a maio usando só os primeiros 25 dias de cada mês, e diga se a queda de junho continua lá.", "Grave o resultado da curva ABC num arquivo Excel com `Arcane.Excel` e uma aba por classe."]},
  {"callout": {"tipo": "dica", "titulo": "Esta página é um capítulo do livro", "texto": "O texto e os exemplos vêm do livro *DataForge: a linguagem de programação*, Parte V. Lá, cada programa foi executado durante a composição, e a saída impressa é a real."}},
];

const headings = [{ id: 'a-pergunta', text: "A pergunta", level: 2 as const }, { id: 'os-dados', text: "Os dados", level: 2 as const }, { id: 'conhecer-os-dados', text: "Conhecer os dados", level: 2 as const }, { id: 'limpar', text: "Limpar", level: 2 as const }, { id: 'a-limpeza-vira-um-modulo', text: "A limpeza vira um módulo", level: 3 as const }, { id: 'explorar-uma-variavel-por-vez', text: "Explorar uma variável por vez", level: 2 as const }, { id: 'explorar-por-grupos', text: "Explorar por grupos", level: 2 as const }, { id: 'explorar-no-tempo', text: "Explorar no tempo", level: 2 as const }, { id: 'a-curva-abc', text: "A curva ABC", level: 2 as const }, { id: 'segmentar-clientes-rfm', text: "Segmentar clientes: RFM", level: 2 as const }, { id: 'retencao-analise-de-coorte', text: "Retenção: análise de coorte", level: 2 as const }, { id: 'relacoes-entre-variaveis', text: "Relações entre variáveis", level: 2 as const }, { id: 'comunicar', text: "Comunicar", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Análise de dados: um estudo de caso"}
      description={"Do arquivo com defeitos ao relatório: limpeza registrada, exploração, curva ABC, RFM e recomendações."}
      href={"/docs/dados/estudo-de-caso"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
