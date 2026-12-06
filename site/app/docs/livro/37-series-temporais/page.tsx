// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Séries temporais",
  description: "Muito dado de negócio chega em ordem:",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 37 · Parte V · Dados, matemática e ciência* — do livro [DataForge: a linguagem de programação](/docs/livro), página 530 do PDF."},
  {"p": "Muito dado de negócio chega **em ordem**: vendas por dia, acessos por hora, temperatura por minuto, saldo por mês. Nesses dados a posição de cada número importa tanto quanto o valor — a venda de sábado não é comparável à de segunda, e o que aconteceu ontem ajuda a prever amanhã. Uma sequência de medidas ordenadas no tempo se chama **série temporal**."},
  {"p": "Este capítulo mostra como olhar para uma série, como separar a **tendência** (para onde ela vai) da **sazonalidade** (o que se repete) e do **ruído** (o que sobra), e como fazer previsões simples — e, mais importante, como medir se elas prestam. Tudo com `Arcane.Analytics` e com as contas escritas à mão ao lado, para que nada seja mágico."},
  {"h2": "A série deste capítulo"},
  {"p": "Para que os números deste capítulo sejam os mesmos na sua máquina, a série é gerada por uma fórmula: oito semanas de vendas diárias, com um crescimento de 2 vendas por dia, um padrão que se repete toda semana e um ruído que parece aleatório, mas é sempre o mesmo. Na vida real a série viria de um arquivo ou de um banco, como nos capítulos {cap:22-arquivos-e-dados} e {cap:23-banco-de-dados}."},
  { code: `// Oito semanas de vendas diárias: tendência + padrão da semana + ruído.
// Determinística: o mesmo programa dá sempre a mesma série.
steady SEMANA := [-12, -6, 0, 4, 18, 30, -20]     // seg a dom

action vendas_do_dia(d):
    ruido := (d * 7919) % 11 - 5
    yield 100 + 2 * d + SEMANA[d % 7] + ruido

vendas := [vendas_do_dia(d) cycle d in range(56)]
relay vendas, SEMANA`, lang: 'df', title: `serie.df` },
  {"p": "Saber a fórmula é uma vantagem rara: dá para conferir se cada técnica recupera o que foi posto lá dentro. Com dados reais, a fórmula é justamente o que não se conhece."},
  {"h2": "Olhar antes de calcular"},
  {"p": "O primeiro passo com qualquer série é **olhar**. Um gráfico de barras em texto já mostra muito:"},
  { code: `adopt ./serie as S
adopt Arcane.Analytics as A

v := S.vendas
out $"{len(v)} dias, de {v[0]} a {v[-1]} vendas por dia"
out "primeira semana:", v[0:7]
out "última semana:  ", v[49:56]

action barra(valor, escala):
    yield "█" * int(valor / escala)

cycle d in range(14):
    out $"dia {d + 1:>2} {v[d]:>4} {barra(v[d], 6)}"`, lang: 'df' },
  {"p": "Dá para ver três coisas a olho: as vendas crescem de uma semana para a outra; dentro da semana há um desenho que se repete (sábado alto, domingo baixo); e nenhuma semana é igual à outra. São, respectivamente, a tendência, a sazonalidade e o ruído — e o resto do capítulo é medir cada uma."},
  {"h2": "Médias móveis: tirar o ruído da frente"},
  {"p": "Uma **média móvel** troca cada ponto pela média dele com os vizinhos anteriores. Com uma janela do tamanho do ciclo (7 dias), o padrão da semana se cancela e sobra a tendência:"},
  { code: `adopt ./serie as S
adopt Arcane.Analytics as A

v := S.vendas
mm := A.moving_average(v, 7)
out [round(x, 1) cycle x in mm[0:9]]

// a mesma conta, só com janelas CHEIAS
action media_movel(dados, janela):
    yield [sum(dados[i - janela + 1:i + 1]) / janela
           cycle i in range(janela - 1, len(dados))]

cheia := media_movel(v, 7)
out len(v), len(mm), len(cheia)
out [round(x, 1) cycle x in cheia[0:3]]
assert round(cheia[0], 4) is round(mm[6], 4)`, lang: 'df' },
  {"p": "`A.moving_average` devolve uma lista do **mesmo tamanho** da série: nas seis primeiras posições a janela ainda não está cheia, e a média é das que existem até ali (por isso o primeiro valor é o próprio 83). A versão escrita à mão só usa janelas cheias, e por isso tem 50 valores, e não 56. As duas concordam onde ambas existem — é o que o `assert` confere. Qual usar depende do uso: para desenhar, a lista do mesmo tamanho; para calcular, só as janelas cheias, porque as parciais mentem no começo."},
  {"h2": "Variação: quanto mudou"},
  {"p": "Muitas perguntas de negócio são sobre **mudança**, e não sobre nível: cresceu quanto em relação a ontem? E em relação à mesma época do período anterior?"},
  { code: `adopt ./serie as S
adopt Arcane.Analytics as A

v := S.vendas
// variação absoluta e percentual, dia a dia
dif := A.diff(v)
out "diferenças:", dif[0:7]
pct := [round((v[i] - v[i - 1]) / v[i - 1] * 100, 1) cycle i in range(1, 8)]
out "variação %:", pct

// semana contra a semana anterior: o padrão semanal se cancela
semanal := [v[i] - v[i - 7] cycle i in range(7, len(v))]
out "contra 7 dias antes:", semanal[0:7]
media := sum(semanal) / len(semanal)
out $"média do crescimento semanal: {media:.1f} vendas"`, lang: 'df' },
  {"p": "A diferença dia a dia oscila muito — de +18 a −49 — porque mistura o crescimento com o padrão da semana: o domingo sempre \"cai\". Comparar cada dia com o **mesmo dia da semana anterior** cancela o padrão, e o que sobra é o crescimento de verdade, em torno de 14 vendas por semana (2 por dia, vezes 7). É por isso que relatórios comparam \"contra a mesma semana do ano passado\" e não \"contra a semana passada\"."},
  {"h2": "Tendência"},
  {"p": "A tendência é a direção de longo prazo. `A.trend` dá a direção e a inclinação; a mesma conta sai de uma **regressão linear** do valor contra o número do dia, que também serve para projetar:"},
  { code: `adopt ./serie as S
adopt Arcane.Analytics as A

v := S.vendas
out A.trend(v)

// a mesma tendência, pela regressão linear sobre o número do dia
dias := [d cycle d in range(len(v))]
modelo := A.linear_regression(dias, v)
a := modelo["slope"]
b := modelo["intercept"]
out $"inclinação {a:.2f} por dia, começo {b:.1f}"
out $"previsão para o dia 60: {A.predict_linear(modelo, 60):.0f}"

// o que sobra depois de tirar a tendência
residuo := [v[d] - (b + a * d) cycle d in dias]
out "resíduo da 1ª semana:", [round(r, 1) cycle r in residuo[0:7]]`, lang: 'df' },
  {"p": "A inclinação encontrada (2,01 por dia) recupera os 2 da fórmula. O **resíduo** — o que sobra depois de tirar a reta — mostra o padrão da semana quase puro: negativo no começo da semana, alto na sexta e no sábado, baixo no domingo."},
  {"p": "Projetar uma reta para o futuro é a previsão mais simples que existe, e também a mais perigosa: ela supõe que o crescimento continua igual para sempre. Para alguns dias à frente costuma servir; para um ano, quase nunca."},
  {"h2": "Sazonalidade e autocorrelação"},
  {"p": "O padrão que se repete a cada ciclo é a **sazonalidade**. `A.seasonality` calcula a média de cada posição do ciclo e mede a **força** do padrão: a fração da variação da série que ele explica, entre 0 e 1. Uma tendência forte esconde o padrão, e por isso a medida é feita no resíduo:"},
  { code: `adopt ./serie as S
adopt Arcane.Analytics as A

v := S.vendas
dias := [d cycle d in range(len(v))]
modelo := A.linear_regression(dias, v)
a := modelo["slope"]
b := modelo["intercept"]
residuo := [v[d] - (b + a * d) cycle d in dias]

direto := A.seasonality(v, 7)
limpo := A.seasonality(residuo, 7)
out $"força do padrão na série: {direto['strength']:.2f}"
out $"força do padrão no resíduo: {limpo['strength']:.2f}"

nomes := ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]
cycle i in range(7):
    achado := limpo["pattern"][i]
    out $"  {nomes[i]}  {achado:+6.1f}   (verdadeiro: {S.SEMANA[i]:+d})"

cycle defasagem in [1, 7, 14]:
    r := A.autocorrelation(v, defasagem)
    out $"autocorrelação com {defasagem:>2} dia(s): {r:.2f}"`, lang: 'df' },
  {"p": "Na série inteira o padrão explica só 23% da variação — a tendência domina, e a função nem o considera detectado. No resíduo, explica 96%, e o efeito de cada dia fica a poucas unidades do valor posto na fórmula. A diferença que sobra é o ruído: com oito semanas, cada dia da semana tem só oito medidas."},
  {"p": "A **autocorrelação** mede o quanto a série se parece com ela mesma deslocada no tempo. Com um dia de defasagem ela é alta, porque a tendência faz dias vizinhos parecidos. Com sete dias ela continua alta — o mesmo dia da semana anterior se parece com hoje —, e com quatorze cai, porque a tendência já afastou os dois. Uma autocorrelação alta numa defasagem é a pista de que existe um ciclo daquele tamanho."},
  {"h2": "Prever, e medir se a previsão presta"},
  {"p": "Uma previsão só tem valor se o erro dela for medido em dados que ela **não viu**. Numa série, isso tem uma regra que não se discute: o teste é o **futuro**. Separar aleatoriamente, como no capítulo {cap:36-aprendizado-de-maquina}, deixaria o modelo \"ver\" dias depois dos que ele tenta prever, e o erro medido seria uma mentira otimista."},
  {"p": "O programa abaixo treina com as sete primeiras semanas e testa na oitava, comparando cinco formas de prever:"},
  { code: `adopt ./serie as S
adopt Arcane.Analytics as A

v := S.vendas
// o teste é o FUTURO: as últimas 7 observações; nunca embaralhe uma série
treino := v[0:49]
teste := v[49:56]

action erro_medio(previsto, real):
    erros := [abs(previsto[i] - real[i]) cycle i in range(len(real))]
    yield sum(erros) / len(real)

action erro_percentual(previsto, real):
    erros := [abs(previsto[i] - real[i]) / real[i]
              cycle i in range(len(real))]
    yield sum(erros) / len(real) * 100

ultimo := treino[-1]
semana_passada := treino[42:49]
crescimento := (sum(treino[42:49]) - sum(treino[35:42])) / 7
suave := A.exponential_smoothing(treino, 0.3)[-1]

previsoes := {
    "ingênua (repete o último dia)": [ultimo] * 7,
    "média da última semana": [sum(semana_passada) / 7] * 7,
    "sazonal (mesmo dia, semana passada)": semana_passada,
    "sazonal + crescimento": [x + crescimento cycle x in semana_passada],
    "suavização exponencial": [suave] * 7,
}
cycle nome, p in previsoes:
    em := erro_medio(p, teste)
    ep := erro_percentual(p, teste)
    out $"{nome:<36} erro médio {em:5.1f}   {ep:5.1f}%"`, lang: 'df' },
  {"p": "As duas medidas de erro respondem perguntas diferentes. O **erro médio absoluto** está na unidade do dado: \"erramos, em média, 5,6 vendas por dia\". O **erro percentual** permite comparar séries de tamanhos diferentes: \"erramos 2,8%\"."},
  {"p": "O resultado ensina mais que a técnica:"},
  {"list": ["A previsão **ingênua** (repetir o último dia) erra feio, porque o último dia de treino é um domingo, o dia mais fraco.", "A **média da semana** e a **suavização exponencial** acertam o nível, mas ignoram o padrão da semana: prevêem a mesma coisa para o sábado e para o domingo.", "A **sazonal** (repetir o mesmo dia da semana anterior) acerta o desenho, mas fica uma semana atrasada no crescimento.", "**Sazonal mais crescimento** junta as duas coisas que a série tem, e erra um quinto da ingênua."]},
  {"p": "Antes de qualquer modelo sofisticado, compare com essas previsões simples. Um modelo que não ganha da sazonal ingênua não vale o trabalho de mantê-lo — e é surpreendentemente comum que não ganhe."},
  {"h2": "Resumo"},
  {"list": ["Uma série temporal é uma sequência de medidas em ordem; a ordem faz parte do dado.", "Toda série se lê como tendência, sazonalidade e ruído; olhe antes de calcular.", "A média móvel com janela do tamanho do ciclo cancela o padrão e mostra a tendência; `A.moving_average` mantém o tamanho e usa janelas parciais no começo.", "Compare com o mesmo ponto do ciclo anterior para medir crescimento sem o padrão.", "A sazonalidade se mede no resíduo, depois de tirar a tendência; a força é a fração da variação que o padrão explica.", "O teste de uma previsão é sempre o futuro; meça o erro em unidades (erro médio) e em percentual, e compare com as previsões ingênuas."]},
  {"h2": "Para revisar"},
  {"list": ["Por que uma média móvel de 7 dias mostra a tendência de uma série com padrão semanal?", "Por que comparar com \"a mesma semana do período anterior\" é melhor que comparar com \"a semana anterior\"?", "Por que a força da sazonalidade na série inteira era baixa, e no resíduo era alta?", "Por que não se separa treino e teste aleatoriamente numa série temporal?", "Em que situação a previsão ingênua seria a melhor das cinco?"]},
  {"h2": "Exercícios"},
  {"list": ["Mude a fórmula da série para que o padrão seja mensal (período 30) e confirme que `A.seasonality(residuo, 30)` o encontra.", "Escreva uma ação `media_movel_centrada(dados, janela)` que use os vizinhos dos dois lados, e compare com a média móvel comum.", "Acrescente às previsões uma \"sazonal + tendência da regressão\", que soma ao valor da semana anterior a inclinação da reta vezes 7, e compare o erro com a \"sazonal + crescimento\".", "Faça a validação andando: para cada uma das últimas três semanas, treine com tudo que vem antes dela e teste nela, e mostre o erro médio das três rodadas.", "Leia uma série de um CSV (com `IO.read_csv`) de datas e valores, e produza o relatório deste capítulo para ela."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 6 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 36", "desc": "Aprendizado de máquina", "href": "/docs/dados/aprendizado-de-maquina"}, {"title": "Capítulo 38 →", "desc": "Modelando dados com classes", "href": "/docs/livro/38-dados-com-classes"}]},
];

const headings = [{ id: 'a-serie-deste-capitulo', text: "A série deste capítulo", level: 2 as const }, { id: 'olhar-antes-de-calcular', text: "Olhar antes de calcular", level: 2 as const }, { id: 'medias-moveis-tirar-o-ruido-da-frente', text: "Médias móveis: tirar o ruído da frente", level: 2 as const }, { id: 'variacao-quanto-mudou', text: "Variação: quanto mudou", level: 2 as const }, { id: 'tendencia', text: "Tendência", level: 2 as const }, { id: 'sazonalidade-e-autocorrelacao', text: "Sazonalidade e autocorrelação", level: 2 as const }, { id: 'prever-e-medir-se-a-previsao-presta', text: "Prever, e medir se a previsão presta", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Séries temporais"}
      description={"Muito dado de negócio chega em ordem:"}
      href={"/docs/livro/37-series-temporais"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
