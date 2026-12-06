# Cálculo numérico

O cálculo do caderno resolve as contas com símbolos: a derivada de `x²`
é `2x`, a integral de `cos x` é `sen x`. O computador, na maior parte das
vezes, não tem a fórmula; ele tem **pontos**. Uma série de vendas por dia,
as leituras de um sensor a cada segundo, uma função que só existe como
programa (o lucro de uma estratégia, o erro de um modelo). Calcular com
esses objetos exige outro conjunto de ferramentas: os **métodos
numéricos**, que trocam a resposta exata por uma aproximação tão boa
quanto se queira, com um erro que se sabe medir.

Este capítulo constrói, em DataForge puro, os métodos clássicos: achar a
raiz de uma equação, derivar e integrar numericamente, resolver equações
diferenciais e somar séries. Cada um vem com o que importa na prática:
**quanto erra, e por quê**. É também o capítulo em que as ações que
recebem ações (capítulo {{cap:16-funcional}}) mostram para que servem:
um método numérico é uma ação que recebe **a função** sobre a qual
trabalha.

## Funções como dados

Todos os métodos abaixo recebem uma função `f` e a chamam em pontos
escolhidos. Em DataForge, uma função pode ser uma `action` com nome ou um
`lambda`, e as duas formas se passam do mesmo jeito:

```dataforge
action quadrado_menos_dois(x: Float) -> Float:
    yield x * x - 2

action tabela(f, de: Float, ate: Float, passos: Integer):
    largura := (ate - de) / passos
    cycle i from 0 to passos:
        x := de + i * largura
        out $"  f({x:.2f}) = {f(x):8.4f}"

tabela(quadrado_menos_dois, 0.0, 2.0, 4)
tabela(lambda x: x ** 3 - x, -1.0, 1.0, 4)
```

A tabela já sugere onde a primeira função cruza o zero: entre 1,0 e 1,5,
porque o sinal troca ali. A raiz exata é √2, e os métodos da próxima
seção a encontram sem saber disso.

## Achar raízes

Resolver uma equação `g(x) = h(x)` é sempre achar a **raiz** de
`f(x) = g(x) - h(x)`, o ponto onde `f` vale zero. Que taxa de juros faz
um investimento valer tanto? Que preço iguala oferta e demanda? Em que
dia um estoque acaba? São todas perguntas de raiz.

### Bisseção

A bisseção é o método mais seguro que existe. Se `f(a)` e `f(b)` têm
sinais opostos, e `f` é contínua, há uma raiz entre `a` e `b`. Divide-se
o intervalo ao meio, fica-se com a metade onde o sinal ainda troca, e
repete-se. Cada volta corta o erro pela metade.

```dataforge
action bissecao(f, a: Float, b: Float, tolerancia := 1e-10) -> Vault:
    given f(a) * f(b) bigger 0:
        trigger "f(a) e f(b) precisam ter sinais opostos"
    voltas := 0
    persist b - a bigger tolerancia:
        meio := (a + b) / 2
        given f(a) * f(meio) smaller_eq 0:
            b := meio
        otherwise:
            a := meio
        voltas += 1
    yield {"raiz": (a + b) / 2, "voltas": voltas}

r := bissecao(lambda x: x * x - 2, 0.0, 2.0)
out $"raiz: {r["raiz"]:.12f} em {r["voltas"]} voltas"
out $"erro: {abs(r["raiz"] - sqrt(2)):.2e}"
```

O número de voltas é previsível antes de rodar: para levar um intervalo
de largura 2 a menos de `1e-10` é preciso dividi-lo por dois cerca de
`log2(2 / 1e-10)` vezes, ou seja, 35. A bisseção **nunca falha** quando
o sinal troca, e por isso é o método de quem precisa de garantia. Seu
defeito é a lentidão: um dígito correto a cada três voltas e pouco.

### Newton-Raphson

O método de Newton usa a **inclinação** da função. Em cada ponto, traça
a reta tangente e vê onde ela cruza o zero; esse cruzamento é o próximo
palpite:

    x_novo = x - f(x) / f'(x)

Perto da raiz, o número de dígitos corretos **dobra** a cada volta. Como
nem sempre se tem a derivada em fórmula, a versão abaixo a estima
numericamente (a próxima seção explica como):

```dataforge
action derivada(f, x: Float, h := 1e-6) -> Float:
    yield (f(x + h) - f(x - h)) / (2 * h)

action newton(f, x0: Float, tolerancia := 1e-12, maximo := 50) -> Vault:
    x := x0
    cycle volta from 1 to maximo:
        passo := f(x) / derivada(f, x)
        x := x - passo
        given abs(passo) smaller tolerancia:
            yield {"raiz": x, "voltas": volta}
    trigger $"não convergiu em {maximo} voltas"

r := newton(lambda x: x * x - 2, 1.0)
out $"raiz: {r["raiz"]:.12f} em {r["voltas"]} voltas"
```

Seis voltas contra trinta e cinco. O preço é a falta de garantia: com um
palpite inicial ruim, ou onde a derivada se anula, Newton pode divergir
ou andar em círculos. Por isso a ação tem um teto de voltas e **levanta
um erro** em vez de devolver um número que não é raiz. A prática
profissional combina os dois: bisseção para chegar perto com segurança,
Newton para terminar depressa.

### Uma aplicação: a taxa interna de retorno

A taxa interna de retorno (TIR) de um investimento é a taxa que zera o
valor presente dos fluxos de caixa. Não existe fórmula fechada para ela:
é uma raiz.

```dataforge
action valor_presente(fluxos: Cluster, taxa: Float) -> Float:
    total := 0.0
    cycle i, valor in enumerate(fluxos):
        total += valor / (1 + taxa) ** i
    yield total

action bissecao(f, a: Float, b: Float, tolerancia := 1e-10) -> Float:
    persist b - a bigger tolerancia:
        meio := (a + b) / 2
        given f(a) * f(meio) smaller_eq 0:
            b := meio
        otherwise:
            a := meio
    yield (a + b) / 2

// investe 1000 hoje, recebe 300 por ano durante 5 anos
fluxos := [-1000.0, 300.0, 300.0, 300.0, 300.0, 300.0]
tir := bissecao(lambda t: valor_presente(fluxos, t), 0.0, 1.0)
out $"TIR: {tir:.4%} ao ano"
out $"conferência: VP na TIR = {valor_presente(fluxos, tir):.8f}"
```

## Derivar numericamente

A derivada mede **quanto `f` muda quando `x` muda um pouquinho**. A
definição já é um algoritmo: escolha um `h` pequeno e calcule
`(f(x + h) - f(x)) / h`. Essa é a **diferença progressiva**. A
**diferença central**, `(f(x + h) - f(x - h)) / (2h)`, olha para os dois
lados e erra muito menos, pela mesma quantidade de contas.

```dataforge
adopt Arcane.Math as M

action progressiva(f, x: Float, h: Float) -> Float:
    yield (f(x + h) - f(x)) / h

action central(f, x: Float, h: Float) -> Float:
    yield (f(x + h) - f(x - h)) / (2 * h)

// a derivada de seno é cosseno: no ponto 1, vale cos(1)
exato := M.cos(1.0)
out "        h     erro progressiva   erro central"
cycle k from 1 to 12:
    h := 10.0 ** -k
    ep := abs(progressiva(M.sin, 1.0, h) - exato)
    ec := abs(central(M.sin, 1.0, h) - exato)
    out $"{h:9.0e}   {ep:16.2e}   {ec:12.2e}"
```

A tabela conta uma história que todo cientista de dados deveria conhecer.
Diminuir `h` melhora a aproximação **até certo ponto**, e depois piora.
Duas fontes de erro competem: o **erro de truncamento**, que cai com `h`
(proporcional a `h` na progressiva e a `h²` na central), e o **erro de
arredondamento**, que cresce quando `h` diminui, porque `f(x + h)` e
`f(x)` ficam quase iguais e a subtração entre eles perde dígitos (o
fenômeno do capítulo anterior). Na tabela, o melhor `h` da diferença
central fica perto de `1e-5` e o da progressiva perto de `1e-8`: a
progressiva precisa de um `h` menor porque o seu erro de truncamento cai
mais devagar.

### Derivada de dados

Com dados medidos, não se escolhe `h`: o espaçamento é o das medições. A
derivada vira **taxa de variação** entre pontos vizinhos, e a diferença
central continua sendo a melhor escolha no meio da série:

```dataforge
// distância percorrida (metros) a cada segundo
posicao := [0.0, 4.9, 19.6, 44.1, 78.4, 122.5]

velocidade := []
cycle i from 1 to len(posicao) - 2:
    velocidade.append(round((posicao[i + 1] - posicao[i - 1]) / 2, 2))
out $"velocidade (m/s): {velocidade}"

aceleracao := []
cycle i from 1 to len(velocidade) - 1:
    aceleracao.append(round(velocidade[i] - velocidade[i - 1], 2))
out $"aceleração (m/s²): {aceleracao}"
```

Os dados são de um objeto em queda livre, e a aceleração calculada
recupera os 9,8 m/s² da gravidade sem que a fórmula tenha sido escrita.

## Integrar numericamente

A integral de `f` entre `a` e `b` é a **área sob a curva**. Os métodos
numéricos a calculam dividindo o intervalo em fatias e somando a área de
cada uma, aproximada por uma figura simples.

- **Retângulos** usam a altura no meio da fatia.
- **Trapézios** ligam os dois extremos da fatia por uma reta.
- **Simpson** liga três pontos por uma parábola, e por isso acerta
  exatamente qualquer polinômio de grau até três.

```dataforge
adopt Arcane.Math as M

action retangulos(f, a: Float, b: Float, n: Integer) -> Float:
    h := (b - a) / n
    yield h * sum([f(a + (i + 0.5) * h) cycle i in range(n)])

action trapezios(f, a: Float, b: Float, n: Integer) -> Float:
    h := (b - a) / n
    meio := sum([f(a + i * h) cycle i in range(1, n)])
    yield h * ((f(a) + f(b)) / 2 + meio)

action simpson(f, a: Float, b: Float, n: Integer) -> Float:
    given n % 2 isnt 0:
        trigger "Simpson precisa de um número par de fatias"
    h := (b - a) / n
    total := f(a) + f(b)
    cycle i from 1 to n - 1:
        peso := 4 given i % 2 is 1 otherwise 2
        total += peso * f(a + i * h)
    yield total * h / 3

// a integral de seno entre 0 e pi vale exatamente 2
out "   n    retângulos      trapézios        Simpson"
cycle n in [4, 16, 64]:
    er := abs(retangulos(M.sin, 0.0, M.PI, n) - 2)
    et := abs(trapezios(M.sin, 0.0, M.PI, n) - 2)
    es := abs(simpson(M.sin, 0.0, M.PI, n) - 2)
    out $"{n:4d}   {er:11.2e}   {et:12.2e}   {es:12.2e}"
```

Multiplicar o número de fatias por quatro divide o erro dos retângulos e
dos trapézios por dezesseis (eles erram na ordem de `h²`) e o de Simpson
por duzentos e cinquenta e seis (ordem `h⁴`). Com 64 fatias, Simpson já
está perto do limite do próprio `Float`.

### Integrar dados: a regra do trapézio sobre medições

Assim como na derivada, dados medidos se integram com o espaçamento que
têm. A energia consumida é a integral da potência no tempo:

```dataforge
// potência (kW) medida de hora em hora durante um turno
potencia := [12.0, 15.5, 18.2, 22.0, 21.4, 17.8, 14.1, 11.0]
energia := 0.0
cycle i from 1 to len(potencia) - 1:
    energia += (potencia[i - 1] + potencia[i]) / 2 * 1.0
out $"energia no turno: {energia:.1f} kWh"
```

### Monte Carlo

Há uma terceira forma de integrar, que parece trapaça e é uma das ideias
mais poderosas da computação científica: **sortear pontos**. A fração de
pontos aleatórios de um quadrado que cai dentro de um círculo inscrito
estima a razão entre as áreas, que é π/4.

```dataforge
adopt Arcane.Math as M

M.random.seed(16)
cycle n in [100, 10000, 1000000]:
    dentro := 0
    cycle i from 1 to n:
        x := random()
        y := random()
        given x * x + y * y smaller_eq 1.0:
            dentro += 1
    estimativa := 4.0 * dentro / n
    erro := abs(estimativa - M.PI)
    out $"{n:>9} pontos: pi ≈ {estimativa:.5f}   erro {erro:.5f}"
```

O erro de Monte Carlo cai com a **raiz quadrada** do número de pontos:
cem vezes mais pontos dão só dez vezes menos erro. Em uma dimensão isso
perde feio para Simpson. A vantagem aparece em **muitas dimensões**:
integrar numa grade de dez dimensões com dez pontos por eixo exige dez
bilhões de avaliações, e Monte Carlo continua precisando das mesmas mil
ou um milhão. É por isso que ele domina finanças (precificação de
opções), física e estatística bayesiana. A semente fixa
(`M.random.seed`) torna o sorteio reproduzível: quem rodar este
programa vê exatamente estes números.

## Equações diferenciais

Uma equação diferencial descreve **como algo muda** em vez de dizer
quanto ele vale. O café esfria numa velocidade proporcional à diferença
entre a temperatura dele e a da sala (lei de resfriamento de Newton):

    dT/dt = -k (T - T_sala)

Resolver numericamente é dar pequenos passos no tempo, usando a taxa de
mudança para prever o próximo valor.

### O método de Euler

Euler é o passo mais simples: o próximo valor é o atual mais a taxa vezes
o tamanho do passo.

### Runge-Kutta de quarta ordem

O RK4 avalia a taxa em quatro pontos dentro do passo e faz uma média
ponderada. Custa quatro vezes mais contas por passo, e erra muito menos.

```dataforge
adopt Arcane.Math as M

k := 0.1
sala := 22.0
action taxa(t: Float, temp: Float) -> Float:
    yield -k * (temp - sala)

action euler(f, y0: Float, h: Float, passos: Integer) -> Float:
    y := y0
    t := 0.0
    cycle i from 1 to passos:
        y := y + h * f(t, y)
        t += h
    yield y

action rk4(f, y0: Float, h: Float, passos: Integer) -> Float:
    y := y0
    t := 0.0
    cycle i from 1 to passos:
        k1 := f(t, y)
        k2 := f(t + h / 2, y + h * k1 / 2)
        k3 := f(t + h / 2, y + h * k2 / 2)
        k4 := f(t + h, y + h * k3)
        y := y + h * (k1 + 2 * k2 + 2 * k3 + k4) / 6
        t += h
    yield y

// temperatura do café depois de 10 minutos, partindo de 90 graus
exato := sala + (90.0 - sala) * M.exp(-k * 10)
out $"exato:  {exato:.6f}"
cycle h in [2.0, 1.0, 0.5]:
    passos := int(10 / h)
    e := euler(taxa, 90.0, h, passos)
    r := rk4(taxa, 90.0, h, passos)
    out $"h={h}  Euler {e:.6f} (erro {abs(e - exato):.1e})"
    out $"       RK4   {r:.6f} (erro {abs(r - exato):.1e})"
```

Esta equação tem solução exata, e por isso dá para medir o erro. O
interesse dos métodos numéricos está nas equações que **não** têm: um
modelo de epidemia, a trajetória de um projétil com resistência do ar, a
dinâmica de estoque com reposição. O código é o mesmo; só muda `taxa`.

### Sistemas: um modelo de epidemia

O modelo SIR divide uma população em suscetíveis, infectados e
recuperados, e descreve como as pessoas passam de um grupo ao outro. São
três equações acopladas, resolvidas juntas, passo a passo:

```dataforge
beta := 0.3      // contágios por infectado por dia
gama := 0.1      // fração de infectados que se recupera por dia
s := 0.99
i := 0.01
r := 0.0
h := 0.1
pico := 0.0
dia_do_pico := 0.0
cycle passo from 1 to 1600:
    novos := beta * s * i
    curados := gama * i
    s := s - h * novos
    i := i + h * (novos - curados)
    r := r + h * curados
    given i bigger pico:
        pico := i
        dia_do_pico := passo * h
out $"pico de {pico:.1%} da população infectada, no dia {dia_do_pico:.0f}"
out $"ao fim de 160 dias: {r:.1%} já passaram pela doença"
out $"conferência: s + i + r = {s + i + r:.6f}"
```

A última linha é uma verificação que vale para qualquer simulação: uma
grandeza que o modelo **conserva** (aqui, o total da população) tem de
continuar constante. Se ela derivar, o passo `h` está grande demais.

## Séries e convergência

Muitas funções são calculadas, por dentro das bibliotecas, como **somas
infinitas** truncadas. A exponencial é a série de Taylor
`1 + x + x²/2! + x³/3! + …`, e somar até o termo ficar desprezível dá a
precisão toda do `Float`:

```dataforge
adopt Arcane.Math as M

action exp_por_serie(x: Float) -> Vault:
    termo := 1.0
    total := 1.0
    n := 0
    persist abs(termo) bigger 1e-17 * abs(total):
        n += 1
        termo := termo * x / n
        total += termo
    yield {"valor": total, "termos": n}

r := exp_por_serie(1.0)
out $"e ≈ {r["valor"]:.15f} com {r["termos"]} termos"
out $"M.E = {M.E:.15f}"
```

Nem toda série converge depressa. A de Leibniz para π,
`4 × (1 - 1/3 + 1/5 - 1/7 + …)`, é famosa por ser **lenta**:

```dataforge
adopt Arcane.Math as M

cycle termos in [10, 1000, 100000]:
    soma := 0.0
    sinal := 1.0
    cycle k from 0 to termos - 1:
        soma += sinal / (2 * k + 1)
        sinal := -sinal
    estimativa := 4 * soma
    erro := abs(estimativa - M.PI)
    out $"{termos:>7} termos: {estimativa:.8f}  erro {erro:.1e}"
```

Cem mil termos para cinco casas decimais. A lição se aplica a todo laço
iterativo de ciência de dados (o treino de um modelo, o algoritmo de
k-médias, a otimização de uma função de perda): **medir a velocidade de
convergência** é tão importante quanto saber que se converge.

## Resumo

- Métodos numéricos trocam a resposta exata por uma aproximação com erro
  conhecido, e recebem a função como argumento.
- **Bisseção** é segura e lenta; **Newton** é rápido e pode divergir. Um
  teto de voltas, com erro quando estoura, é obrigatório.
- A derivada numérica tem um `h` ótimo: pequeno demais faz o
  arredondamento dominar. Prefira a **diferença central**.
- **Simpson** erra na ordem de `h⁴`; trapézio e retângulo, de `h²`.
  **Monte Carlo** erra na ordem de `1/√n`, mas não piora com a dimensão.
- **Euler** é o passo mais simples; **RK4** é o padrão da prática.
  Confira uma grandeza conservada para validar uma simulação.
- Meça a convergência de toda série e de todo laço iterativo.

## Exercícios

1. Use a bisseção para descobrir em que mês um capital de R$ 1.000 a 1%
   ao mês passa de R$ 2.000. Confira com o logaritmo.
2. Implemente o método da secante, que é Newton sem derivada: usa os
   dois últimos pontos para traçar a reta. Compare o número de voltas.
3. Integre `e^(-x²)` entre -3 e 3 com Simpson e compare com √π.
4. Estime por Monte Carlo o volume de uma esfera de raio 1 (sorteie
   pontos num cubo) e compare com `4/3 π`.
5. Acrescente ao modelo SIR uma vacinação diária de 0,5% dos suscetíveis
   e meça quanto o pico cai.
