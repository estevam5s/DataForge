// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Painéis de dados com a Vitrine",
  description: "Um relatório que só o programador consegue rodar serve a uma pessoa.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 27 · Parte IV · A biblioteca e as aplicações* — do livro [DataForge: a linguagem de programação](/docs/livro), página 387 do PDF."},
  {"p": "Um relatório que só o programador consegue rodar serve a uma pessoa. Um **painel** (*dashboard*) no navegador, com filtros, gráficos e tabelas, serve a uma empresa inteira. Construir um painel com HTML, CSS e JavaScript exige três linguagens e muito código. A **Vitrine** permite escrever o painel inteiro em DataForge, sem uma linha de HTML: cada componente é uma chamada de ação, e a Vitrine desenha a página."},
  {"p": "As imagens deste capítulo são capturas das páginas reais que os programas acima delas desenharam, feitas durante a composição do livro."},
  {"h2": "O modelo: o programa roda de novo a cada interação"},
  {"p": "A ideia central da Vitrine é simples e diferente da maioria dos frameworks web. A página é uma **ação**. Cada vez que o usuário interage (escolhe uma opção, clica num botão, digita num campo), a ação **inteira roda de novo**, de cima para baixo, e a página é redesenhada. Os componentes de entrada **devolvem** o valor atual:"},
  { code: `adopt Arcane.Vitrine as V
adopt Arcane.IO as IO

action pagina():
    V.tema("claro")
    V.titulo("Olá, Vitrine")
    nome := V.entrada("Seu nome", "mundo")
    vezes := V.numero("Quantas vezes", 2)
    V.texto(("Olá, " + nome + "! ") * vezes)

t := V.testar(pagina)
out t.texto()
t.digitar("Seu nome", "Ana")
out t.texto()
IO.write("ola.html", t.html())`, lang: 'df' },
  {"p": "Não há \"quando o campo mudar, atualize o texto\": o texto simplesmente usa o valor de `nome`, e quando `nome` muda, a página inteira é recalculada. Esse modelo elimina a maior fonte de defeitos de interfaces, a dessincronização entre o que a tela mostra e o estado do programa."},
  {"h3": "Testar sem navegador: a Sonda"},
  {"p": "`V.testar(pagina)` devolve uma **sonda**: ela roda a página sem servidor e sem navegador, e permite interagir (`digitar`, `clicar`, `selecionar`, `marcar`, `abrir_aba`) e perguntar (`texto`, `metrica`, `valor`, `existe`, `html`). É assim que os exemplos deste capítulo rodam, e é assim que um painel se testa, com a suíte do [capítulo 20, “Testes”](/docs/livro/20-testes)."},
  {"h3": "Ligar de verdade"},
  {"p": "Para abrir o painel no navegador, a página vira uma aplicação:"},
  { code: `adopt Arcane.Vitrine as V

action painel():
    V.titulo("Meu painel")

V.rodar(painel)              # abre em http://127.0.0.1:8501`, lang: 'text' },
  {"p": "Ou, pela linha de comando, `dataforge vitrine run painel.df`, e `dataforge vitrine dev painel.df` recarrega a página sozinho a cada vez que o arquivo é salvo."},
  {"h2": "Componentes de texto e métricas"},
  { code: `adopt Arcane.Vitrine as V
adopt Arcane.IO as IO

action pagina():
    V.tema("claro")
    V.titulo("Resumo do mês")
    V.subtitulo("Dezembro de 2026")
    V.texto("Os números abaixo comparam com o mês anterior.")
    colunas := V.colunas(3)
    colunas[0].metrica("Receita", "R$ 48.200", "+12%")
    colunas[1].metrica("Pedidos", "1.284", "+3%")
    colunas[2].metrica("Cancelamentos", "31", "-8%")
    V.sucesso("Meta do mês atingida.")
    V.aviso("Estoque de café abaixo do mínimo.")

t := V.testar(pagina)
out t.metrica("Receita"), t.metrica("Pedidos")
IO.write("metricas.html", t.html())`, lang: 'df' },
  {"p": "`V.colunas(3)` divide a largura em três áreas, e cada área tem os mesmos componentes que a página (`colunas[0].metrica(...)`). `V.colunas([2, 1])` divide em proporções. `metrica` mostra um número com a variação. A variação pode ser um número (`12`, mostrado como \"12%\") ou um texto (`\"+4 p.p.\"`), e o sinal decide a cor e a seta; a seta vem acompanhada do texto \"aumento de\" para leitores de tela."},
  {"h2": "Entradas"},
  {"p": "Cada componente de entrada desenha um controle e **devolve o valor atual**:"},
  {"table": {"head": ["Componente", "Devolve"], "rows": [["`V.entrada(rótulo, padrão)`", "texto"], ["`V.numero(rótulo, padrão)`", "número"], ["`V.escolha(rótulo, opções)`", "a opção escolhida"], ["`V.escolhas(rótulo, opções)`", "a lista das escolhidas"], ["`V.caixa(rótulo)`", "`yes` ou `no`"], ["`V.deslizante(rótulo, mín, máx, valor)`", "número"], ["`V.data(rótulo)`, `V.periodo(rótulo)`", "data, ou par de datas"], ["`V.botao(rótulo)`", "`yes` na execução em que foi clicado"], ["`V.arquivo(rótulo)`", "o arquivo enviado"]]}},
  {"h2": "Gráficos"},
  {"p": "A Vitrine desenha mais de vinte tipos de gráfico em SVG, no servidor, sem nenhuma biblioteca externa. Todos recebem uma lista de vaults e os nomes das colunas:"},
  { code: `adopt Arcane.Vitrine as V
adopt Arcane.IO as IO

meses := [
    {"mes": "Jul", "receita": 31, "custo": 22},
    {"mes": "Ago", "receita": 35, "custo": 24},
    {"mes": "Set", "receita": 33, "custo": 25},
    {"mes": "Out", "receita": 41, "custo": 27},
    {"mes": "Nov", "receita": 44, "custo": 28},
    {"mes": "Dez", "receita": 48, "custo": 30},
]
canais := [
    {"canal": "Loja", "vendas": 52},
    {"canal": "Site", "vendas": 31},
    {"canal": "App", "vendas": 17},
]

action pagina():
    V.tema("claro")
    colunas := V.colunas([3, 2])
    colunas[0].grafico_barras(meses, x := "mes", y := "receita",
                              titulo := "Receita (mil R$)")
    colunas[1].grafico_rosca(canais, rotulo := "canal", valor := "vendas",
                             titulo := "Vendas por canal")
    V.grafico_linha(meses, x := "mes", y := ["receita", "custo"],
                    titulo := "Receita e custo")

t := V.testar(pagina)
out t.quantos("grafico"), "gráficos"
IO.write("graficos.html", t.html())`, lang: 'df' },
  {"p": "Alguns cuidados de visualização que a Vitrine aplica sozinha: a barra começa sempre no zero (cortar o eixo faz uma diferença de 3% parecer o dobro), a linha não (forçar o zero achataria uma variação pequena), e um valor ausente numa série vira um **vão** no gráfico, e não um zero que simularia uma queda."},
  {"p": "`V.tipos_de_grafico()` lista todos: barras horizontais e empilhadas, área, dispersão, bolhas, histograma, caixa, cascata, funil, pareto, radar, mapa de calor, treemap, sankey, gantt, velas, medidor e outros."},
  {"h2": "Tabelas e grades"},
  {"p": "`V.tabela(dados)` mostra uma tabela simples. `V.grade(dados)` mostra uma tabela de verdade para listagens grandes: ordena, filtra e **pagina no servidor**, de modo que cem mil linhas não travam o navegador."},
  {"h2": "Estado: o que sobrevive entre interações"},
  {"p": "Como a página roda de novo a cada interação, uma variável comum começa do zero toda vez. O que precisa **sobreviver** fica em `V.estado`, que pertence à sessão do usuário:"},
  { code: `adopt Arcane.Vitrine as V

action contador():
    V.estado.padrao("cliques", 0)
    given V.botao("Somar"):
        V.estado.somar("cliques")
    given V.botao("Zerar"):
        V.estado["cliques"] := 0
    V.metrica("Cliques", V.estado["cliques"])

t := V.testar(contador)
out t.metrica("Cliques")
t.clicar("Somar")
t.clicar("Somar")
out t.metrica("Cliques")
t.rodar()
out t.metrica("Cliques"), "(rodar de novo sem clicar não soma)"
t.clicar("Zerar")
out t.metrica("Cliques")`, lang: 'df' },
  {"p": "`V.estado.padrao` define o valor só na primeira vez; `somar` incrementa de forma segura. Cada usuário tem o seu estado. A sessão pode morar na memória do processo (o padrão), num arquivo ou num banco SQLite, para sobreviver a um reinício do servidor."},
  {"h3": "Cache: não recalcular o que não mudou"},
  {"p": "Rodar a página inteira a cada clique é barato quando a página é barata. Quando ela lê um banco ou um arquivo grande, `mark @V.cache` guarda o resultado de uma ação para os mesmos argumentos:"},
  { code: `adopt Arcane.Vitrine as V

leituras := {"n": 0}

mark @V.cache
action carregar_vendas(ano):
    leituras["n"] := leituras["n"] + 1
    yield [{"mes": "Jan", "total": 10}, {"mes": "Fev", "total": 14}]

action pagina():
    V.tabela(carregar_vendas(2026))
    V.botao("Atualizar")

t := V.testar(pagina)
t.clicar("Atualizar")
t.clicar("Atualizar")
out "a carga rodou", leituras["n"], "vez(es) em três execuções da página"`, lang: 'df' },
  {"h2": "Um painel completo"},
  {"p": "Juntando entradas, estado, métricas, gráficos e abas, um painel de vendas com filtro por loja:"},
  { code: `adopt Arcane.Vitrine as V
adopt Arcane.IO as IO

vendas := [
    {"mes": "Out", "loja": "Centro", "receita": 120, "pedidos": 40},
    {"mes": "Out", "loja": "Praia", "receita": 80, "pedidos": 31},
    {"mes": "Nov", "loja": "Centro", "receita": 140, "pedidos": 44},
    {"mes": "Nov", "loja": "Praia", "receita": 95, "pedidos": 35},
    {"mes": "Dez", "loja": "Centro", "receita": 175, "pedidos": 52},
    {"mes": "Dez", "loja": "Praia", "receita": 130, "pedidos": 47},
]

action painel():
    V.tema("claro")
    V.titulo("Vendas do trimestre")
    loja := V.escolha("Loja", ["Todas", "Centro", "Praia"])
    dados := vendas
    given loja isnt "Todas":
        dados := vendas >> sift v: v["loja"] is loja

    receita := sum([v["receita"] cycle v in dados])
    pedidos := sum([v["pedidos"] cycle v in dados])
    c := V.colunas(3)
    c[0].metrica("Receita (mil R$)", receita)
    c[1].metrica("Pedidos", pedidos)
    c[2].metrica("Ticket médio (R$)", round(receita * 1000 / pedidos, 2))

    por_mes := {}
    cycle v in dados:
        por_mes[v["mes"]] := (por_mes[v["mes"]] ?? 0) + v["receita"]
    serie := [{"mes": m, "receita": r} cycle m, r in por_mes]

    abas := V.abas(["Gráfico", "Dados"])
    abas[0].grafico_barras(serie, x := "mes", y := "receita",
                           titulo := "Receita por mês")
    abas[1].tabela(dados)

t := V.testar(painel)
out "Todas:", t.metrica("Receita (mil R$)")
t.selecionar("Loja", "Centro")
out "Centro:", t.metrica("Receita (mil R$)")
out "Ticket no Centro:", t.metrica("Ticket médio (R$)")
IO.write("painel.html", t.html())`, lang: 'df' },
  {"p": "Cerca de quarenta linhas, nenhuma de HTML, e o painel tem filtro, métricas calculadas, gráfico e tabela, e foi testado sem abrir o navegador."},
  {"h2": "Mais do que painéis"},
  {"p": "A Vitrine é um framework de aplicações de dados, e não só de gráficos:"},
  {"list": ["**várias páginas**, com menu e navegação (`V.pagina`, `V.navegar`);", "**formulários** com validação de campos e mensagens de erro acessíveis;", "**autenticação** (`V.exigir_login`, `V.exigir_permissao`);", "**chat** e componentes de conversa, para interfaces com modelos de linguagem;", "**atualização periódica** (`V.atualizar_a_cada(segundos)`) para painéis de monitoramento;", "**exportação** para CSV, Excel, JSON e SVG;", "seis **temas** prontos e três densidades."]},
  {"p": "E dois irmãos usam o mesmo modelo de \"a tela roda de novo\": a **Bigorna**, para aplicações de mesa (janelas nativas, com menus e atalhos), e a **Brasa**, para aplicativos de celular. Um app Brasa chega ao celular de dois jeitos: como PWA, que o navegador instala na tela inicial (`dataforge mobile pwa`), ou como **APK**, a casca nativa que abre o app publicado em tela cheia (`dataforge mobile apk --url=https://…`). O APK é montado com as ferramentas do SDK do Android, sem o Gradle, e sai assinado. Nos dois casos o programa DataForge roda no **servidor** — o celular mostra o que ele desenha. Uma regra de negócio escrita num módulo sem interface pode ser usada pelos três."},
  {"h2": "Na prática: testar um painel como se testa uma função"},
  {"p": "Um painel também é código, e quebra como código. A Sonda da Vitrine permite escrever testes que interagem com ele e conferem o que aparece, sem navegador. O painel abaixo filtra pedidos por status, e o teste confere a métrica antes e depois de mudar o filtro:"},
  { code: `adopt Arcane.Vitrine as V

pedidos := [
    {"id": 1, "status": "pago", "valor": 120.0},
    {"id": 2, "status": "pendente", "valor": 80.0},
    {"id": 3, "status": "pago", "valor": 200.0},
    {"id": 4, "status": "cancelado", "valor": 50.0},
]

action painel():
    V.titulo("Pedidos")
    opcoes := ["todos", "pago", "pendente", "cancelado"]
    status := V.escolha("Status", opcoes)
    visiveis := pedidos
    given status isnt "todos":
        visiveis := [p cycle p in pedidos given p["status"] is status]
    V.metrica("Pedidos", len(visiveis))
    V.metrica("Valor", sum([p["valor"] cycle p in visiveis]))

t := V.testar(painel)
out t.metrica("Pedidos"), t.metrica("Valor")
t.selecionar("Status", "pago")
out t.metrica("Pedidos"), t.metrica("Valor")
assert str(t.metrica("Pedidos")) is "2"
assert str(t.metrica("Valor")) is "320"
out "o filtro funciona"`, lang: 'df' },
  {"p": "O teste não sabe nada de HTML: ele seleciona um valor pelo rótulo do campo e lê a métrica pelo nome, como uma pessoa faria olhando a tela, e a compara **como ela aparece** (o valor 320,0 é mostrado como \"320\"). Por isso ele sobrevive a mudanças de aparência e só quebra quando o **comportamento** muda, que é exatamente quando um teste deve quebrar."},
  {"h2": "Resumo"},
  {"list": ["Uma página é uma ação que roda de novo a cada interação; entradas devolvem o valor atual.", "`V.testar` cria uma sonda que interage e pergunta sem navegador; `V.rodar` ou `dataforge vitrine run` abre no navegador.", "`V.colunas`, `V.abas` e `V.cartao` organizam a página; `metrica`, `tabela`, `grade` e `grafico_*` mostram dados.", "`V.estado` guarda o que sobrevive entre interações; `mark @V.cache` evita recalcular o que não mudou."]},
  {"h2": "Para revisar"},
  {"list": ["Por que o teste do painel não depende do HTML?", "Como a Vitrine sabe o que redesenhar quando um filtro muda?", "Que vantagem há em testar um painel com a Sonda em vez de abrir o navegador?"]},
  {"h2": "Exercícios"},
  {"list": ["Faça uma página que converta temperaturas de Celsius para Fahrenheit com um deslizante.", "Faça um painel que leia um CSV de vendas e mostre um gráfico de barras por produto, com um filtro de mês.", "Escreva um teste com a sonda para o painel do exercício 2, conferindo a métrica de total para dois filtros diferentes.", "Faça uma lista de tarefas com `V.estado`: uma entrada, um botão \"Adicionar\" e uma tabela das tarefas.", "Acrescente `mark @V.cache` à leitura do CSV do exercício 2 e confirme, com um contador, que o arquivo é lido uma vez só."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 7 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 26", "desc": "Web com o Kiln", "href": "/docs/livro/26-kiln"}, {"title": "Capítulo 28 →", "desc": "Conversando com outras linguagens", "href": "/docs/livro/28-interop"}]},
];

const headings = [{ id: 'o-modelo-o-programa-roda-de-novo-a-cada-interacao', text: "O modelo: o programa roda de novo a cada interação", level: 2 as const }, { id: 'testar-sem-navegador-a-sonda', text: "Testar sem navegador: a Sonda", level: 3 as const }, { id: 'ligar-de-verdade', text: "Ligar de verdade", level: 3 as const }, { id: 'componentes-de-texto-e-metricas', text: "Componentes de texto e métricas", level: 2 as const }, { id: 'entradas', text: "Entradas", level: 2 as const }, { id: 'graficos', text: "Gráficos", level: 2 as const }, { id: 'tabelas-e-grades', text: "Tabelas e grades", level: 2 as const }, { id: 'estado-o-que-sobrevive-entre-interacoes', text: "Estado: o que sobrevive entre interações", level: 2 as const }, { id: 'cache-nao-recalcular-o-que-nao-mudou', text: "Cache: não recalcular o que não mudou", level: 3 as const }, { id: 'um-painel-completo', text: "Um painel completo", level: 2 as const }, { id: 'mais-do-que-paineis', text: "Mais do que painéis", level: 2 as const }, { id: 'na-pratica-testar-um-painel-como-se-testa-uma-funcao', text: "Na prática: testar um painel como se testa uma função", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Painéis de dados com a Vitrine"}
      description={"Um relatório que só o programador consegue rodar serve a uma pessoa."}
      href={"/docs/livro/27-vitrine"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
