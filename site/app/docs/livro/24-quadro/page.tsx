// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Tabelas de dados: o Quadro",
  description: "Uma lista de vaults representa bem uma tabela pequena, mas análise de dados pede mais:",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 24 · Parte IV · A biblioteca e as aplicações* — do livro [DataForge: a linguagem de programação](/docs/livro), página 335 do PDF."},
  {"p": "Uma lista de vaults representa bem uma tabela pequena, mas análise de dados pede mais: limpar valores ausentes, converter colunas, agrupar, calcular médias móveis, juntar duas tabelas, descobrir valores fora da curva. O módulo `Arcane.Quadro` traz uma **tabela de dados** (o que em outras linguagens se chama *data frame*) com essas operações, e integrada aos verbos de tabela do pipeline. Este capítulo percorre o ciclo de uma análise: carregar, inspecionar, limpar, transformar, resumir e exportar."},
  {"p": "Os exemplos deste capítulo leem os arquivos `clientes.csv`, mostrados mais abaixo. O bloco a seguir os grava, e cada exemplo roda depois dele."},
  { code: `adopt Arcane.IO as ArquivosDaPagina
ArquivosDaPagina.write("clientes.csv", """nome,idade,cidade,renda
Ana,31,Recife,4200.50
Bruno,,Olinda,3100
Carla,45,Recife,
Diego,28,Caruaru,2800
Elisa,52,Recife,9900
""")`, lang: 'df', title: `contexto desta página` },
  {"h2": "Criando um quadro"},
  {"p": "Um quadro pode nascer de uma lista de vaults, de colunas, de um CSV ou de um JSON. As linhas são vaults; por dentro, os dados são guardados por coluna, o que torna rápidas as operações sobre uma coluna inteira."},
  { code: `adopt Arcane.Quadro as Q

vendas := Q.de_vaults([
    {"data": "2026-01-03", "loja": "Centro", "produto": "café", "qtd": 2,
     "valor": 37.8},
    {"data": "2026-01-03", "loja": "Praia", "produto": "pão", "qtd": 12,
     "valor": 9.0},
    {"data": "2026-01-04", "loja": "Centro", "produto": "café", "qtd": 1,
     "valor": 18.9},
    {"data": "2026-01-04", "loja": "Centro", "produto": "suco", "qtd": 3,
     "valor": 22.5},
    {"data": "2026-01-05", "loja": "Praia", "produto": "café", "qtd": 4,
     "valor": 75.6},
])
out vendas
out vendas.forma()
out vendas.colunas()`, lang: 'df' },
  {"p": "Um quadro se imprime como uma tabela alinhada, com o tamanho no rodapé. `Q.de_colunas` recebe um vault de colunas, e `Q.de_csv` lê um arquivo já **inferindo os tipos** de cada coluna, ao contrário do `read_csv` do [capítulo 22, “Arquivos, CSV, JSON e datas”](/docs/livro/22-arquivos-e-dados), que devolve tudo como texto:"},
  { code: `nome,idade,cidade,renda
Ana,31,Recife,4200.50
Bruno,,Olinda,3100
Carla,45,Recife,
Diego,28,Caruaru,2800
Elisa,52,Recife,9900`, lang: 'text', title: `clientes.csv` },
  { code: `adopt Arcane.Quadro as Q

clientes := Q.de_csv("clientes.csv")
out clientes
out clientes.coluna("idade")`, lang: 'df' },
  {"p": "As células vazias do CSV viraram `void`. No quadro, a ausência tem **um nome só**: `void`, o texto vazio e o \"não é um número\" dos cálculos científicos (NaN) são tratados igualmente como ausência. Separar os três é de onde vem metade dos defeitos de limpeza de dados."},
  {"h2": "Inspecionar"},
  {"p": "Antes de analisar, olhe os dados. `descrever` resume cada coluna numérica (contagem, ausentes, média, desvio, quartis), e `nulos` conta as ausências:"},
  { code: `adopt Arcane.Quadro as Q

clientes := Q.de_csv("clientes.csv")
out clientes.descrever()
out clientes.nulos()
out clientes.contar_valores("cidade")
out clientes.topo(2)`, lang: 'df' },
  {"h2": "Selecionar e filtrar"},
  {"p": "Os verbos de tabela do [capítulo 16, “Pipelines e programação funcional”](/docs/livro/16-funcional) funcionam sobre quadros, e devolvem sempre um quadro **novo**: o original nunca é modificado, o que permite reexecutar qualquer etapa de uma análise sem efeitos colaterais."},
  { code: `adopt Arcane.Quadro as Q

clientes := Q.de_csv("clientes.csv")

out clientes >> onde cidade is "Recife" >> pegar nome, renda
out clientes
    >> onde idade bigger 30
    >> ordenar idade desc
    >> pegar nome, idade
out clientes >> sem renda, cidade`, lang: 'df' },
  {"p": "Dentro de um `onde`, os nomes soltos são colunas. Um nome que não é coluna continua sendo lido do escopo, o que permite comparar com uma variável:"},
  { code: `adopt Arcane.Quadro as Q

clientes := Q.de_csv("clientes.csv")
limite := 4000
out clientes >> onde renda bigger limite >> pegar nome, renda`, lang: 'df' },
  {"p": "Repare que a Carla, cuja renda é ausente, não apareceu, e o filtro não falhou. Comparar uma ausência com um número não é verdadeiro nem falso: é desconhecido. É a **lógica de três valores** do SQL, e é a escolha certa para dados reais, que quase sempre têm buracos."},
  {"h2": "Limpar"},
  {"p": "`preencher` substitui ausências, por um valor fixo ou por uma estratégia, coluna a coluna. `sem_nulos` descarta as linhas incompletas:"},
  { code: `adopt Arcane.Quadro as Q

clientes := Q.de_csv("clientes.csv")
completo := clientes.preencher({"idade": "mediana", "renda": 0})
out completo >> pegar nome, idade, renda
out len(clientes.sem_nulos()), "linhas sem nenhuma ausência"`, lang: 'df' },
  {"p": "`converter` muda o tipo de colunas, e transforma em ausência o que não converte, em vez de parar na primeira célula ruim de um arquivo de um milhão de linhas:"},
  { code: `adopt Arcane.Quadro as Q

bruto := Q.de_vaults([
    {"codigo": "10", "preco": "4.50"},
    {"codigo": "x7", "preco": "3"},
])
limpo := bruto.converter({"codigo": "Integer", "preco": "Float"})
out limpo`, lang: 'df' },
  {"h2": "Transformar"},
  {"p": "`com` cria uma coluna nova (ou substitui uma existente) a partir de uma ação que recebe cada linha; `mapear` aplica uma ação aos valores de uma coluna; `renomear` troca nomes:"},
  { code: `adopt Arcane.Quadro as Q

vendas := Q.de_vaults([
    {"produto": "café", "qtd": 2, "preco": 18.9},
    {"produto": "pão", "qtd": 12, "preco": 0.75},
    {"produto": "suco", "qtd": 3, "preco": 7.5},
])
v2 := vendas
    .com("total", lambda l: l["qtd"] * l["preco"])
    .mapear("produto", lambda p: p.upper())
    .renomear({"qtd": "quantidade"})
out v2`, lang: 'df' },
  {"p": "As operações de **janela** calculam sobre as linhas vizinhas, e são o coração de análises de séries temporais:"},
  { code: `adopt Arcane.Quadro as Q

diario := Q.de_colunas({
    "dia": [1, 2, 3, 4, 5, 6],
    "vendas": [100, 120, 90, 150, 170, 130],
})
r := diario
    .acumulado("vendas", "soma", "acumulado")
    .janela("vendas", 3, "media", "media_3d")
    .ranquear("vendas", "posicao")
out r`, lang: 'df' },
  {"h2": "Agrupar e resumir"},
  {"p": "O padrão mais comum de análise é dividir os dados em grupos e resumir cada um. `agrupar` seguido de `resumir` faz isso, com as agregações: `soma`, `media`, `mediana`, `minimo`, `maximo`, `contagem`, `distintos`, `desvio`, `primeiro`, `ultimo` e `lista`."},
  { code: `adopt Arcane.Quadro as Q

vendas := Q.de_vaults([
    {"loja": "Centro", "produto": "café", "valor": 37.8},
    {"loja": "Praia", "produto": "pão", "valor": 9.0},
    {"loja": "Centro", "produto": "café", "valor": 18.9},
    {"loja": "Centro", "produto": "suco", "valor": 22.5},
    {"loja": "Praia", "produto": "café", "valor": 75.6},
])

out vendas >> agrupar loja >> resumir {"valor": "soma"}
out vendas
    >> agrupar loja, produto
    >> resumir {"valor": ["soma", "contagem"]}
    >> ordenar valor_soma desc`, lang: 'df' },
  {"p": "Para comparar duas dimensões lado a lado, `pivotar` monta a **tabela dinâmica**, como a de uma planilha: os valores de uma coluna viram colunas."},
  { code: `adopt Arcane.Quadro as Q

vendas := Q.de_vaults([
    {"loja": "Centro", "produto": "café", "valor": 37.8},
    {"loja": "Praia", "produto": "pão", "valor": 9.0},
    {"loja": "Centro", "produto": "café", "valor": 18.9},
    {"loja": "Centro", "produto": "suco", "valor": 22.5},
    {"loja": "Praia", "produto": "café", "valor": 75.6},
])
out vendas.pivotar("loja", "produto", "valor", "soma")`, lang: 'df' },
  {"h2": "Juntar quadros"},
  {"p": "Duas tabelas que compartilham uma coluna-chave se juntam com `juntar`, nos quatro modos do `JOIN` do SQL: `\"dentro\"` (só o que casa nos dois lados), `\"esquerda\"`, `\"direita\"` e `\"fora\"` (tudo dos dois lados):"},
  { code: `adopt Arcane.Quadro as Q

pedidos := Q.de_vaults([
    {"pedido": 1, "cliente_id": 10, "total": 120.0},
    {"pedido": 2, "cliente_id": 20, "total": 45.5},
    {"pedido": 3, "cliente_id": 99, "total": 80.0},
])
clientes := Q.de_vaults([
    {"cliente_id": 10, "nome": "Ana"},
    {"cliente_id": 20, "nome": "Bruno"},
])
out pedidos.juntar(clientes, "cliente_id")
out pedidos.juntar(clientes, "cliente_id", "esquerda")`, lang: 'df' },
  {"p": "O pedido 3 aponta para um cliente que não existe: some na junção de dentro, e aparece com `void` na da esquerda. Comparar as duas contagens é uma forma rápida de achar dados órfãos."},
  {"h2": "Estatística"},
  {"p": "O quadro responde perguntas estatísticas comuns. `correlacao` mede o quanto duas colunas variam juntas (de -1 a 1), e `fora_da_curva` aponta as linhas cujos valores fogem do padrão pela regra do intervalo interquartil:"},
  { code: `adopt Arcane.Quadro as Q

dados := Q.de_colunas({
    "anuncio": [10, 20, 30, 40, 50, 60],
    "vendas": [105, 190, 310, 395, 520, 580],
    "devolucoes": [5, 4, 6, 5, 40, 6],
})
out dados.correlacao(["anuncio", "vendas"])
out dados.fora_da_curva("devolucoes")`, lang: 'df' },
  {"p": "Correlação perto de 1 indica que anúncio e vendas crescem juntos, o que **não** prova que um causa o outro; um quinto dia com 40 devoluções é o tipo de anomalia que merece investigação antes de qualquer conclusão."},
  {"h2": "Exportar"},
  { code: `adopt Arcane.Quadro as Q
adopt Arcane.IO as IO

resumo := Q.de_vaults([
    {"loja": "Centro", "total": 79.2},
    {"loja": "Praia", "total": 84.6},
])
resumo.para_csv("resumo.csv")
out IO.read("resumo.csv")
out resumo.para_json()
out resumo.para_vaults()`, lang: 'df' },
  {"p": "O módulo `Arcane.Excel` grava e lê planilhas `.xlsx` (com tipos, várias abas e formatação), e o framework Vitrine ([capítulo 27, “Painéis de dados com a Vitrine”](/docs/livro/27-vitrine)) desenha quadros como tabelas e gráficos interativos."},
  {"h2": "Uma análise completa"},
  {"p": "Juntando tudo: um quadro de vendas é carregado, limpo, enriquecido, resumido por loja e por mês, e o melhor produto de cada loja é identificado."},
  { code: `adopt Arcane.Quadro as Q

vendas := Q.de_vaults([
    {"data": "2026-01-03", "loja": "Centro", "produto": "café", "qtd": 2,
     "preco": 18.9},
    {"data": "2026-01-15", "loja": "Centro", "produto": "suco",
     "qtd": void, "preco": 7.5},
    {"data": "2026-01-20", "loja": "Praia", "produto": "café", "qtd": 4,
     "preco": 18.9},
    {"data": "2026-02-02", "loja": "Praia", "produto": "pão", "qtd": 30,
     "preco": 0.75},
    {"data": "2026-02-10", "loja": "Centro", "produto": "café", "qtd": 5,
     "preco": 18.9},
    {"data": "2026-02-11", "loja": "Centro", "produto": "suco", "qtd": 6,
     "preco": 7.5},
])

tratadas := vendas
    .preencher({"qtd": 0})
    .com("mes", lambda l: l["data"][0:7])
    .com("receita", lambda l: l["qtd"] * l["preco"])

out "Receita por loja e mês:"
out tratadas
    >> agrupar loja, mes
    >> resumir {"receita": "soma"}
    >> ordenar loja

out "Produto mais vendido de cada loja:"
por_produto := tratadas
    >> agrupar loja, produto
    >> resumir {"receita": "soma"}
cycle qual in ["Centro", "Praia"]:
    melhor := por_produto >> onde loja is qual >> ordenar receita desc
    out qual, "->", melhor.linha(0)["produto"]`, lang: 'df' },
  {"p": "Com uma única agregação, a coluna resumida mantém o nome (`receita`); com várias, como no exemplo anterior, cada uma ganha o sufixo da agregação (`valor_soma`, `valor_contagem`)."},
  {"h3": "A armadilha do onde"},
  {"p": "Repare que a variável do laço se chama `qual`, e não `loja`. Dentro de um `onde`, um nome que é coluna **sempre** significa a coluna. Se a variável tivesse o mesmo nome da coluna, `onde loja is loja` compararia a coluna com ela mesma, seria verdadeiro em todas as linhas, e o filtro não filtraria nada, sem nenhum erro:"},
  { code: `adopt Arcane.Quadro as Q

q := Q.de_vaults([{"loja": "Centro"}, {"loja": "Praia"},
                  {"loja": "Centro"}])
loja := "Praia"
out len(q >> onde loja is loja), "linhas: a variável foi ignorada"
qual := "Praia"
out len(q >> onde loja is qual), "linha: agora sim"`, lang: 'df' },
  {"p": "Essa é a armadilha mais comum dos verbos de tabela. Use nomes de variável que não coincidam com colunas."},
  {"h2": "Na prática: do quadro ao gráfico no terminal"},
  {"p": "Uma tabela de números esconde o que um gráfico mostra num relance. O `Arcane.Analytics` desenha gráficos de barras e linhas em texto, que funcionam no terminal, num log ou num e-mail, e combinam com o Quadro:"},
  { code: `adopt Arcane.Quadro as Q
adopt Arcane.Analytics as A

vendas := Q.de_vaults([
    {"mes": "jan", "loja": "Centro", "valor": 12400.0},
    {"mes": "jan", "loja": "Praia", "valor": 8300.0},
    {"mes": "fev", "loja": "Centro", "valor": 11800.0},
    {"mes": "fev", "loja": "Praia", "valor": 9900.0},
    {"mes": "mar", "loja": "Centro", "valor": 13900.0},
    {"mes": "mar", "loja": "Praia", "valor": 12100.0},
])

por_loja := vendas >> agrupar loja >> resumir {"valor": "soma"}
out A.bar_chart(por_loja.coluna("valor"), por_loja.coluna("loja"), 30)

praia := vendas >> onde loja is "Praia"
out $"Praia, mês a mês: {A.sparkline(praia.coluna("valor"))}"
com_var := praia.variacao("valor", "crescimento")
out com_var.pegar("mes", "valor", "crescimento")`, lang: 'df' },
  {"p": "O gráfico de barras mostra que o Centro vende mais; a linha em miniatura (*sparkline*) e a coluna de variação mostram que a Praia cresce mais depressa. Duas leituras diferentes dos mesmos dados, e as duas importam: quem decide onde abrir a próxima loja precisa das duas."},
  {"h2": "Resumo"},
  {"list": ["`Q.de_vaults`, `de_colunas`, `de_csv` (que infere tipos) e `de_json` criam quadros; a ausência é sempre `void`.", "`descrever`, `nulos`, `contar_valores` e `topo` inspecionam.", "`onde`, `pegar`, `sem`, `ordenar` filtram e selecionam; comparar com ausência não deixa a linha passar.", "`preencher`, `sem_nulos` e `converter` limpam; `com`, `mapear`, `acumulado`, `janela` e `ranquear` transformam.", "`agrupar` + `resumir`, `pivotar` e `juntar` resumem e combinam.", "No `onde`, um nome de coluna vence a variável de mesmo nome."]},
  {"h2": "Para revisar"},
  {"list": ["Que leitura o gráfico de barras dá, e que leitura a variação dá?", "Por que um gráfico em texto é útil num servidor?", "Qual a diferença entre `agrupar` + `resumir` e `pivotar`?"]},
  {"h2": "Exercícios"},
  {"list": ["Carregue um CSV de notas de alunos, preencha as ausências com a mediana da coluna, e calcule a média por turma.", "Crie uma coluna `faixa` (\"jovem\", \"adulto\", \"sênior\") a partir da idade e conte quantos clientes há em cada faixa.", "Calcule a média móvel de 7 dias de uma série de vendas diárias.", "Junte uma tabela de pedidos com uma de produtos e calcule a receita por categoria.", "Encontre os valores fora da curva de uma coluna e explique por que eles devem ser investigados antes de removidos."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 17 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 23", "desc": "Banco de dados", "href": "/docs/livro/23-banco-de-dados"}, {"title": "Capítulo 25 →", "desc": "Concorrência e paralelismo", "href": "/docs/livro/25-concorrencia"}]},
];

const headings = [{ id: 'criando-um-quadro', text: "Criando um quadro", level: 2 as const }, { id: 'inspecionar', text: "Inspecionar", level: 2 as const }, { id: 'selecionar-e-filtrar', text: "Selecionar e filtrar", level: 2 as const }, { id: 'limpar', text: "Limpar", level: 2 as const }, { id: 'transformar', text: "Transformar", level: 2 as const }, { id: 'agrupar-e-resumir', text: "Agrupar e resumir", level: 2 as const }, { id: 'juntar-quadros', text: "Juntar quadros", level: 2 as const }, { id: 'estatistica', text: "Estatística", level: 2 as const }, { id: 'exportar', text: "Exportar", level: 2 as const }, { id: 'uma-analise-completa', text: "Uma análise completa", level: 2 as const }, { id: 'a-armadilha-do-onde', text: "A armadilha do onde", level: 3 as const }, { id: 'na-pratica-do-quadro-ao-grafico-no-terminal', text: "Na prática: do quadro ao gráfico no terminal", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Tabelas de dados: o Quadro"}
      description={"Uma lista de vaults representa bem uma tabela pequena, mas análise de dados pede mais:"}
      href={"/docs/livro/24-quadro"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
