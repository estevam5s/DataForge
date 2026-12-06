// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_dados.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Estatística e probabilidade",
  description: "Centro, dispersão, correlação, probabilidade por simulação, intervalos de confiança, bootstrap e testes A/B.",
};

const blocos: Bloco[] = [
  {"p": "Estatística é a disciplina de **tirar conclusões de dados que têm variação**. Duas lojas venderam médias diferentes no mês: a diferença é real, ou é o acaso de um mês? Um anúncio novo converteu 4,1% contra 3,8% do antigo: vale trocar? O tempo de resposta de um serviço tem média de 200 ms: isso basta para dizer que ele é rápido? Nenhuma dessas perguntas se responde com uma conta só; todas exigem entender **o tamanho do acaso**."},
  {"p": "Esta página percorre o caminho que um analista percorre: descrever os dados (centro, dispersão e forma), medir a relação entre duas variáveis, entender a probabilidade por simulação e, por fim, inferir: intervalos de confiança e testes de hipótese. O módulo `Arcane.Analytics` traz as funções prontas, e cada uma é apresentada ao lado da conta que ela faz, para que o número não seja uma caixa-preta."},
  {"h2": "População e amostra"},
  {"p": "A **população** é o conjunto inteiro sobre o qual se quer concluir: todos os clientes, todas as transações do ano, todas as peças que a fábrica vai produzir. A **amostra** é a parte que se tem nas mãos. Quase toda conta de estatística existe em duas versões, uma para cada caso, e a diferença mais visível está na variância: dividir por `n` descreve a amostra como se ela fosse a população inteira; dividir por `n - 1` estima a variância da população a partir da amostra, corrigindo o fato de que a média da amostra está, por construção, mais perto dos seus próprios pontos do que a média verdadeira."},
  { code: `adopt Arcane.Analytics as A

x := [2, 4, 4, 4, 5, 5, 7, 9]
media := A.mean(x)
soma_quadrados := sum([(v - media) ** 2 cycle v in x])
out $"populacional (÷ n):   {soma_quadrados / len(x)}"
out $"amostral (÷ n - 1):   {soma_quadrados / (len(x) - 1):.4f}"
out $"A.variance:           {A.variance(x):.4f}"
out $"desvio padrão:        {A.stdev(x):.4f}"`, lang: 'df' },
  {"p": "As funções `variance` e `stdev`, tanto as embutidas quanto as do `Arcane.Analytics` e do `Arcane.Math`, usam a versão **amostral**, que é a resposta certa para a pergunta mais comum (o que estes dados dizem sobre o resto?)."},
  {"h2": "Tendência central"},
  {"p": "Média, mediana e moda respondem \"qual é o valor típico?\" de três formas diferentes, e a escolha entre elas não é questão de gosto:"},
  { code: `adopt Arcane.Analytics as A

// salários de uma equipe, em milhares de reais
// e a mesma equipe depois de contratar a diretora
equipe := [4.2, 4.5, 4.8, 5.0, 5.1, 5.5, 6.0]
com_diretora := equipe + [48.0]

out $"antes:  média {A.mean(equipe):.2f}  mediana {A.median(equipe):.2f}"
d := com_diretora
out $"depois: média {A.mean(d):.2f}  mediana {A.median(d):.2f}"
out $"moda dos tamanhos de calçado: {A.mode([38, 39, 39, 40, 41, 39, 42])}"`, lang: 'df' },
  {"p": "Uma pessoa a mais **dobrou** a média, e a mediana quase não se mexeu. A **média** usa todos os valores e por isso é sensível a extremos; a **mediana** é o valor do meio e ignora o quanto os extremos são extremos. Para renda, preço de imóvel, tempo de resposta e qualquer medida com cauda longa, a mediana descreve melhor o \"típico\". A **moda**, o valor mais frequente, é a única das três que faz sentido para categorias (o tamanho de calçado mais vendido, a cidade com mais clientes)."},
  {"h2": "Dispersão"},
  {"p": "Saber o centro não basta: duas turmas com média 7 podem ser uma de notas todas entre 6 e 8 e outra de zeros e dez. As medidas de dispersão dizem o quanto os valores se espalham."},
  { code: `adopt Arcane.Analytics as A

tempos := [120, 135, 128, 140, 132, 125, 138, 410, 130, 127]
q := A.quartiles(tempos)
out $"amplitude:          {max(tempos) - min(tempos)} ms"
out $"desvio padrão:      {A.stdev(tempos):.1f} ms"
out $"quartis:            {q}"
out $"intervalo interquartil: {A.iqr(tempos)} ms"
out $"percentil 90:       {A.percentile(tempos, 90):.1f} ms"
out $"coef. de variação:  {A.stdev(tempos) / A.mean(tempos):.1%}"`, lang: 'df' },
  {"p": "O **desvio padrão** está na mesma unidade dos dados e é a medida de dispersão padrão das contas. Como a média, ele é sensível a extremos: um único tempo de 410 ms o multiplica por quase catorze (sem ele, o desvio seria de 6,4 ms). O **intervalo interquartil** (Q3 menos Q1) mede a largura da metade central dos dados e ignora as caudas, por isso é a medida robusta. Os **percentis** são a linguagem do desempenho: o P90 diz que 90% das requisições foram mais rápidas que ele, e é ele (e não a média) que um acordo de nível de serviço costuma fixar. O **coeficiente de variação** (desvio dividido pela média) compara dispersões de grandezas diferentes."},
  {"p": "Os quartis do `Arcane.Analytics` são calculados por **interpolação linear** entre os pontos vizinhos, o mesmo método da mediana, do `percentile` e do `descrever` do Quadro: as quatro respostas concordam entre si."},
  {"h3": "Variância sem perder dígitos"},
  {"p": "O a página [Matemática no computador](/docs/matematica/numeros) mostrou que somar números de ordens de grandeza muito diferentes perde precisão. A fórmula \"de livro\" da variância, `média dos quadrados menos o quadrado da média`, cai nessa armadilha quando os dados estão longe do zero: subtrai dois números enormes e quase iguais. O **algoritmo de Welford** atualiza a média e a soma dos quadrados um valor por vez, sem nunca formar esses números enormes, e serve também para dados que chegam em fluxo, sem guardar a lista inteira:"},
  { code: `adopt Arcane.Analytics as A

// medições em torno de um bilhão, com variação de poucas unidades
dados := [1e9 + 4.0, 1e9 + 7.0, 1e9 + 13.0, 1e9 + 16.0]

n := len(dados)
soma := sum(dados)
soma_q := sum([v * v cycle v in dados])
ingenua := (soma_q - soma * soma / n) / (n - 1)

media := 0.0
m2 := 0.0
contagem := 0
cycle v in dados:
    contagem += 1
    delta := v - media
    media += delta / contagem
    m2 += delta * (v - media)
welford := m2 / (contagem - 1)

out $"fórmula ingênua: {ingenua}"
out $"Welford:         {welford}"
out $"A.variance:      {A.variance(dados)}"`, lang: 'df' },
  {"p": "A resposta certa é 30. A fórmula ingênua devolve **zero**, sem nenhum aviso: os quadrados de números da ordem de um bilhão já não guardam as unidades; Welford acerta."},
  {"h2": "Forma: assimetria, curtose e histograma"},
  {"p": "Duas distribuições podem ter a mesma média e o mesmo desvio e formas completamente diferentes. A **assimetria** mede para que lado fica a cauda mais longa (positiva: cauda à direita, como em renda); a **curtose** mede o peso das caudas em relação a uma distribuição normal."},
  { code: `adopt Arcane.Analytics as A

simetrico := [1, 2, 3, 4, 5, 6, 7, 8, 9]
renda := [1.5, 1.8, 2.0, 2.2, 2.5, 3.0, 3.5, 5.0, 9.0, 22.0]
out $"assimetria simétrico: {A.skewness(simetrico):.3f}"
out $"assimetria renda:     {A.skewness(renda):.3f}"
out $"curtose renda:        {A.kurtosis(renda):.3f}"
out A.histogram(renda, 5, 30)`, lang: 'df' },
  {"p": "A assimetria é a ajustada para amostra (a mesma fórmula da função `DISTORÇÃO` das planilhas); a curtose é a **curtose em excesso**, em que a normal vale zero. O histograma no terminal é a forma mais rápida de olhar uma coluna: antes de calcular qualquer média, desenhe."},
  {"h2": "Valores atípicos"},
  {"p": "Um valor atípico (*outlier*) pode ser um erro de digitação, uma fraude, uma falha de sensor ou o dado mais interessante da tabela. Há duas regras clássicas para achá-los, e cada uma tem o seu ponto cego:"},
  { code: `adopt Arcane.Analytics as A

leituras := [21.3, 21.8, 22.1, 21.9, 22.4, 21.7, 58.0, 22.0, 21.6, 22.2]
out $"regra do IQR: {A.outliers(leituras)}"

z := A.zscore(leituras)
out $"escores z: {z}"
altos := [v cycle v, zz in zip(leituras, z) given abs(zz) bigger 2]
out $"regra do z (|z| > 2): {altos}"`, lang: 'df' },
  {"p": "O **escore z** diz a quantos desvios padrão um valor está da média. A regra \"|z| maior que 3\" (ou 2, em amostras pequenas) é popular e tem um defeito: o próprio atípico infla o desvio padrão, e com isso diminui o seu escore, mascarando-se. A saída mostra isso acontecendo: o 58 tem escore 2,9989, e com o limite usual de 3 ele passaria despercebido, embora esteja a mais de 35 graus de todas as outras leituras. A **regra do IQR** usa os quartis, que o atípico não afeta, e é a mais confiável. Depois de achar, nunca apague calado: investigue, registre a decisão e, se remover, diga quantos."},
  {"h2": "Relação entre duas variáveis"},
  {"p": "A **covariância** diz se duas variáveis sobem juntas; a **correlação de Pearson** é a covariância padronizada para ficar entre -1 e 1, e por isso comparável entre pares de variáveis diferentes."},
  { code: `adopt Arcane.Analytics as A

temperatura := [18, 21, 24, 27, 30, 33]
sorvetes := [120, 150, 190, 240, 280, 330]
casacos := [80, 65, 50, 30, 22, 15]

out $"covariância temp × sorvete: {A.covariance(temperatura, sorvetes):.1f}"
r := A.correlation(temperatura, sorvetes)
out $"correlação temp × sorvete:  {r:.3f}"
out $"correlação temp × casaco:   {A.correlation(temperatura, casacos):.3f}"
tabela := {"temp": temperatura, "sorvete": sorvetes, "casaco": casacos}
cycle nome, linha in A.correlation_matrix(tabela):
    out $"{nome:>8}: {linha}"`, lang: 'df' },
  {"p": "Três avisos acompanham toda correlação:"},
  {"list": ["**Correlação não é causalidade.** Sorvetes e casacos têm correlação fortemente negativa entre si, e nenhum causa o outro: os dois seguem a temperatura, uma terceira variável.", "**Pearson mede relação linear.** Uma relação em U perfeita pode ter correlação zero.", "**Um único ponto pode criá-la ou destruí-la.** Sempre olhe o gráfico."]},
  {"p": "O último aviso é fácil de demonstrar:"},
  { code: `adopt Arcane.Analytics as A

x := [1, 2, 3, 4, 5, 6, 7, 8]
y := [5, 3, 6, 2, 5, 4, 3, 5]
out $"sem o ponto extremo: {A.correlation(x, y):.3f}"
out $"com (30, 40):        {A.correlation(x + [30], y + [40]):.3f}"

u := [-3, -2, -1, 0, 1, 2, 3]
out $"relação em U, y = x²: {A.correlation(u, [v * v cycle v in u]):.3f}"`, lang: 'df' },
  {"h2": "Probabilidade por simulação"},
  {"p": "Probabilidade é a linguagem do acaso, e o computador permite aprendê-la **experimentando**: em vez de deduzir a chance de um evento, sorteia-se o experimento mil vezes e conta-se. A semente fixa torna o sorteio reproduzível."},
  {"h3": "A lei dos grandes números"},
  {"p": "A frequência relativa de um evento se aproxima da sua probabilidade quando o número de repetições cresce:"},
  { code: `adopt Arcane.Math as M

M.random.seed(7)
seis := 0
cycle lancamento from 1 to 60000:
    given randint(1, 6) is 6:
        seis += 1
    given lancamento in [60, 600, 6000, 60000]:
        f := seis / lancamento
        out $"{lancamento:>6} lançamentos: frequência de 6 = {f:.4f}"
out $"probabilidade teórica:        {1 / 6:.4f}"`, lang: 'df' },
  {"h3": "A distribuição binomial"},
  {"p": "Quantas caras em dez moedas? Quantos clientes, de vinte que entram, compram, se cada um compra com chance de 30%? A distribuição **binomial** responde com uma fórmula que usa as combinações a página [Matemática no computador](/docs/matematica/numeros): `P(k) = C(n, k) · p^k · (1 - p)^(n - k)`."},
  { code: `adopt Arcane.Math as M

action binomial(n: Integer, k: Integer, p: Float) -> Float:
    yield M.comb(n, k) * p ** k * (1 - p) ** (n - k)

n := 20
p := 0.3
cycle k from 0 to 12:
    prob := binomial(n, k, p)
    barra := "█" * int(prob * 150)
    out $"{k:2d} compras: {prob:.4f} {barra}"
cauda := sum([binomial(n, k, p) cycle k in range(11, n + 1)])
out $"mais de 10 compras: {cauda:.4f}"`, lang: 'df' },
  {"h3": "A normal e a regra 68-95-99,7"},
  {"p": "A distribuição **normal** (a curva em sino) descreve medidas que são a soma de muitos efeitos pequenos e independentes: altura, erro de medição, peso de um produto embalado. Num conjunto normal, cerca de 68% dos valores ficam a um desvio padrão da média, 95% a dois e 99,7% a três:"},
  { code: `adopt Arcane.Math as M

M.random.seed(11)
amostra := [M.random.gauss(500.0, 10.0) cycle i in range(20000)]
cycle k in [1, 2, 3]:
    perto := [v cycle v in amostra given abs(v - 500.0) smaller_eq k * 10.0]
    dentro := len(perto)
    out $"a {k} desvio(s): {dentro / len(amostra):.2%}"`, lang: 'df' },
  {"h3": "O teorema central do limite"},
  {"p": "Este é o resultado que sustenta quase toda a estatística inferencial: **a média de uma amostra** tem distribuição aproximadamente normal, **qualquer que seja** a distribuição dos dados, desde que a amostra não seja pequena demais. E o desvio dessa média é o desvio dos dados dividido pela raiz do tamanho da amostra (o **erro padrão**)."},
  { code: `adopt Arcane.Math as M
adopt Arcane.Analytics as A

M.random.seed(3)
// dados muito assimétricos: o tempo até o próximo cliente (exponencial)
action sorteio_exponencial() -> Float:
    yield -M.log(1.0 - random()) * 5.0

cycle tamanho in [1, 5, 30]:
    medias := []
    cycle r from 1 to 3000:
        amostra := [sorteio_exponencial() cycle i in range(tamanho)]
        medias.append(A.mean(amostra))
    m := A.mean(medias)
    d := A.stdev(medias)
    a := A.skewness(medias)
    out $"n={tamanho:2d}: média {m:.2f}  desvio {d:.2f}  assimetria {a:.2f}"
out $"desvio esperado para n=30: {5.0 / M.sqrt(30):.2f}"`, lang: 'df' },
  {"p": "Com amostras de um, a assimetria é a da exponencial (perto de 2). Com trinta, ela cai para menos de um quarto, e o desvio das médias cai para o previsto por `σ / √n`. É por isso que, nos intervalos de confiança da próxima seção, a normal aparece mesmo quando os dados não são normais."},
  {"h2": "Inferência: intervalos de confiança"},
  {"p": "Uma média calculada numa amostra é uma **estimativa**, e toda estimativa deveria vir com a sua incerteza. O **intervalo de confiança de 95%** para a média é, para amostras não muito pequenas, `média ± 1,96 × erro padrão`. A interpretação correta é sobre o **método**: se repetíssemos a amostragem muitas vezes, 95% dos intervalos construídos assim conteriam a média verdadeira."},
  { code: `adopt Arcane.Analytics as A
adopt Arcane.Math as M

// valor de 40 pedidos sorteados do mês
pedidos := [87.0, 120.5, 64.9, 210.0, 99.9, 45.0, 150.0, 78.4, 132.1, 99.0,
            58.7, 175.3, 88.8, 101.2, 69.9, 240.0, 92.5, 110.0, 84.0, 77.7,
            130.0, 66.6, 95.5, 189.9, 72.3, 105.0, 81.1, 119.9, 59.9, 140.0,
            93.3, 88.0, 76.5, 160.0, 99.0, 71.2, 115.8, 83.4, 97.6, 125.0]
n := len(pedidos)
media := A.mean(pedidos)
erro_padrao := A.stdev(pedidos) / M.sqrt(n)
out $"ticket médio: R$ {media:.2f}"
baixo := media - 1.96 * erro_padrao
alto := media + 1.96 * erro_padrao
out $"IC 95%: R$ {baixo:.2f} a R$ {alto:.2f}"`, lang: 'df' },
  {"h3": "Bootstrap"},
  {"p": "E quando a estatística não é a média (a mediana, um percentil, uma razão) e não há fórmula de erro padrão à mão? O **bootstrap** reamostra os próprios dados, com reposição, milhares de vezes, calcula a estatística em cada reamostra e usa a dispersão desses resultados como medida de incerteza:"},
  { code: `adopt Arcane.Analytics as A
adopt Arcane.Math as M

pedidos := [87.0, 120.5, 64.9, 210.0, 99.9, 45.0, 150.0, 78.4, 132.1, 99.0,
            58.7, 175.3, 88.8, 101.2, 69.9, 240.0, 92.5, 110.0, 84.0, 77.7]

M.random.seed(5)
medianas := []
cycle r from 1 to 2000:
    reamostra := [choice(pedidos) cycle i in range(len(pedidos))]
    medianas.append(A.median(reamostra))
out $"mediana: R$ {A.median(pedidos):.2f}"
baixo := A.percentile(medianas, 2.5)
alto := A.percentile(medianas, 97.5)
out $"IC 95% (bootstrap): R$ {baixo:.2f} a R$ {alto:.2f}"`, lang: 'df' },
  {"p": "O intervalo é simplesmente o percentil 2,5 e o 97,5 das medianas reamostradas. É um método de força bruta, que só se tornou prático com computadores, e funciona para quase qualquer estatística."},
  {"h2": "Testes de hipótese: o teste A/B"},
  {"p": "Um site testou duas versões da página de checkout. A versão A teve 120 conversões em 2400 visitas (5,0%); a B, 156 em 2400 (6,5%). A diferença é real, ou B só teve sorte?"},
  {"p": "O **teste de hipótese** formaliza a pergunta. A **hipótese nula** diz que as versões são iguais e a diferença é acaso. O **valor-p** é a probabilidade de ver uma diferença pelo menos tão grande quanto a observada **se a hipótese nula fosse verdadeira**. Um valor-p pequeno (abaixo de 5%, por convenção) diz que os dados são improváveis sob a nula, e a rejeitamos."},
  {"p": "O **teste de permutação** calcula o valor-p sem fórmula nenhuma: se as versões são iguais, os rótulos \"A\" e \"B\" não importam, e embaralhá-los deve produzir diferenças tão grandes quanto a observada com frequência."},
  { code: `adopt Arcane.Math as M

conv_a := 120
conv_b := 156
visitas := 2400
observada := (conv_b - conv_a) / visitas

// todas as visitas numa lista só: 1 = converteu, 0 = não
convertidas := conv_a + conv_b
todas := [1] * convertidas + [0] * (2 * visitas - convertidas)

M.random.seed(42)
extremas := 0
rodadas := 2000
cycle r from 1 to rodadas:
    shuffle(todas)
    a := sum(todas[:visitas])
    b := sum(todas[visitas:])
    given (b - a) / visitas bigger_eq observada:
        extremas += 1
p := extremas / rodadas
out $"diferença observada: {observada:.2%}"
out $"valor-p (permutação): {p:.4f}"
given p smaller 0.05:
    out "B é melhor (p < 0,05)"
otherwise:
    out "não dá para concluir"`, lang: 'df' },
  {"p": "Três cuidados que separam um teste A/B honesto de um enganoso:"},
  {"list": ["**Decida o tamanho da amostra antes.** Olhar o resultado todo dia e parar quando der \"significativo\" infla muito a taxa de falsos positivos.", "**Significativo não é importante.** Com milhões de visitas, uma diferença de 0,01% dá valor-p minúsculo e não paga o custo da mudança. Reporte o **tamanho do efeito** com intervalo de confiança.", "**Um teste, uma pergunta.** Testar vinte métricas e celebrar a que deu p < 0,05 é encontrar o acaso: em média, uma em vinte dará."]},
  {"h2": "Regressão linear simples"},
  {"p": "A regressão linear ajusta a reta `y = a + b·x` que melhor descreve a relação, pelos mínimos quadrados a página [Álgebra linear](/docs/matematica/algebra-linear). O **R²** diz que fração da variação de `y` a reta explica:"},
  { code: `adopt Arcane.Analytics as A

investimento := [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0]
vendas := [12.1, 15.8, 19.2, 24.5, 26.1, 31.0, 33.8, 38.9]

modelo := A.linear_regression(investimento, vendas)
out modelo
out $"R²: {A.r_squared(investimento, vendas):.4f}"
out $"previsão para 10: {A.predict_linear(modelo, 10.0):.2f}"
out A.scatter_plot(investimento, vendas, 30, 10)`, lang: 'df' },
  {"p": "O coeficiente angular diz que cada unidade de investimento a mais está associada a cerca de 3,7 unidades de venda; o R² perto de 1 diz que a reta descreve bem estes dados. A palavra \"associada\" é deliberada: a regressão, como a correlação, não prova causa, e prever fora da faixa observada (investir 100) é extrapolar uma reta para onde ninguém sabe se ela continua reta."},
  {"h2": "Resumo"},
  {"list": ["Variância e desvio padrão **amostrais** (÷ n - 1) são o padrão das funções da linguagem.", "Média é sensível a extremos; **mediana** e **IQR** são robustos.", "Percentis (P90, P99) descrevem desempenho melhor que a média.", "**Welford** calcula a variância sem perder precisão, em fluxo.", "Atípicos: a regra do **IQR** é mais confiável que o escore z.", "Correlação não é causa, mede só relação linear, e um ponto a altera.", "Simulação com semente fixa ensina probabilidade e calcula o que não tem fórmula: lei dos grandes números, binomial, normal, TCL.", "Toda estimativa merece um **intervalo de confiança**; o **bootstrap** serve para qualquer estatística.", "O valor-p mede quão improvável é o dado sob a hipótese nula; o **teste de permutação** o calcula embaralhando rótulos."]},
  {"h2": "Exercícios"},
  {"list": ["Calcule média, mediana, desvio, IQR e P95 dos tempos de resposta de um serviço (invente 30 valores com dois atípicos) e escreva, em uma frase, qual número você colocaria num relatório para a diretoria.", "Implemente Welford como uma ação que recebe um gerador (`stream action`) e devolve média e variância sem guardar os valores.", "Simule mil grupos de 23 pessoas com aniversários sorteados e estime a chance de duas fazerem aniversário no mesmo dia. Compare com 50,7%.", "Use o bootstrap para construir um intervalo de 95% para o **P90** dos pedidos desta página.", "Refaça o teste A/B com 132 conversões em B. O que muda no valor-p, e o que você recomendaria?"]},
  {"callout": {"tipo": "dica", "titulo": "Esta página é um capítulo do livro", "texto": "O texto e os exemplos vêm do livro *DataForge: a linguagem de programação*, Parte V. Lá, cada programa foi executado durante a composição, e a saída impressa é a real."}},
];

const headings = [{ id: 'populacao-e-amostra', text: "População e amostra", level: 2 as const }, { id: 'tendencia-central', text: "Tendência central", level: 2 as const }, { id: 'dispersao', text: "Dispersão", level: 2 as const }, { id: 'variancia-sem-perder-digitos', text: "Variância sem perder dígitos", level: 3 as const }, { id: 'forma-assimetria-curtose-e-histograma', text: "Forma: assimetria, curtose e histograma", level: 2 as const }, { id: 'valores-atipicos', text: "Valores atípicos", level: 2 as const }, { id: 'relacao-entre-duas-variaveis', text: "Relação entre duas variáveis", level: 2 as const }, { id: 'probabilidade-por-simulacao', text: "Probabilidade por simulação", level: 2 as const }, { id: 'a-lei-dos-grandes-numeros', text: "A lei dos grandes números", level: 3 as const }, { id: 'a-distribuicao-binomial', text: "A distribuição binomial", level: 3 as const }, { id: 'a-normal-e-a-regra-68-95-997', text: "A normal e a regra 68-95-99,7", level: 3 as const }, { id: 'o-teorema-central-do-limite', text: "O teorema central do limite", level: 3 as const }, { id: 'inferencia-intervalos-de-confianca', text: "Inferência: intervalos de confiança", level: 2 as const }, { id: 'bootstrap', text: "Bootstrap", level: 3 as const }, { id: 'testes-de-hipotese-o-teste-ab', text: "Testes de hipótese: o teste A/B", level: 2 as const }, { id: 'regressao-linear-simples', text: "Regressão linear simples", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Estatística e probabilidade"}
      description={"Centro, dispersão, correlação, probabilidade por simulação, intervalos de confiança, bootstrap e testes A/B."}
      href={"/docs/matematica/estatistica"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
