# Álgebra linear

Uma tabela de dados é uma **matriz**: cada linha é um registro, cada
coluna é uma medida. Um cliente descrito por idade, renda e número de
compras é um **vetor** de três números, e dois clientes parecidos são
dois vetores próximos. A regressão linear resolve um sistema de equações;
a análise de componentes principais procura as direções em que a nuvem de
pontos mais se espalha; o PageRank do Google é um vetor que uma matriz
não muda. Quase todo algoritmo de ciência de dados é, por dentro, álgebra
linear.

Este capítulo apresenta os vetores e as matrizes do jeito que eles
aparecem nos dados, as operações que o `Arcane.Math` e o
`Arcane.Analytics` já trazem, e escreve em DataForge os algoritmos que
toda biblioteca numérica implementa: a eliminação de Gauss, a inversa, os
mínimos quadrados e a potência iterada. Escrevê-los uma vez é o que
transforma "a biblioteca faz" em "eu sei o que a biblioteca faz".

## Vetores

Em DataForge, um vetor é simplesmente um `Cluster` de números. As
operações elementares são uma linha cada:

```dataforge
action soma(u: Cluster, v: Cluster) -> Cluster:
    yield [a + b cycle a, b in zip(u, v)]

action escala(k: Number, v: Cluster) -> Cluster:
    yield [k * a cycle a in v]

action produto_escalar(u: Cluster, v: Cluster) -> Number:
    yield sum([a * b cycle a, b in zip(u, v)])

action norma(v: Cluster) -> Float:
    yield sqrt(produto_escalar(v, v))

u := [3, 4]
v := [1, 2]
out soma(u, v), escala(2, v)
out produto_escalar(u, v), norma(u)
```

O **produto escalar** é a operação mais importante desta lista. Ele soma
os produtos coordenada a coordenada, e mede quanto dois vetores "apontam
para o mesmo lado". Dividido pelo produto das normas, ele dá o
**cosseno** do ângulo entre os vetores, a medida de semelhança mais usada
em sistemas de recomendação e em busca de texto:

```dataforge
adopt Arcane.Analytics as A

// avaliações de três clientes para quatro produtos (0 = não comprou)
ana := [5, 3, 0, 1]
bia := [4, 3, 0, 1]
caio := [0, 1, 5, 4]
out $"Ana e Bia:  {A.cosine_similarity(ana, bia):.3f}"
out $"Ana e Caio: {A.cosine_similarity(ana, caio):.3f}"
out $"distância euclidiana Ana-Bia:  {A.euclidean_distance(ana, bia):.3f}"
out $"distância de Manhattan Ana-Caio: {A.manhattan_distance(ana, caio)}"
```

Ana e Bia têm gostos quase idênticos (cosseno perto de 1); Ana e Caio,
quase opostos. Um sistema de recomendação simples sugere a Ana o que Bia
comprou e Ana ainda não. A distância euclidiana é a da régua; a de
Manhattan soma as diferenças em cada eixo, como um táxi que só anda por
quarteirões, e pesa menos uma diferença grande isolada.

## Matrizes

Uma matriz é uma lista de linhas, todas do mesmo tamanho. O
`Arcane.Math` traz construção, transposição, produto e determinante:

```dataforge
adopt Arcane.Math as M

A := M.matrix([[1, 2], [3, 4]])
B := M.matrix([[5, 6], [7, 8]])
out M.transpose(A)
out M.dot(A, B)
out M.determinant(A)
out M.identity(3)
out M.zeros(2, 3)
```

O **produto de matrizes** não é coordenada a coordenada: o elemento da
linha `i` e coluna `j` do resultado é o produto escalar da linha `i` da
primeira pela coluna `j` da segunda. Por isso `A · B` só existe quando o
número de colunas de `A` é igual ao de linhas de `B`, e por isso a ordem
importa: `A · B` em geral é diferente de `B · A`.

```dataforge
adopt Arcane.Math as M

A := [[1, 2], [3, 4]]
B := [[5, 6], [7, 8]]
out M.dot(A, B)
out M.dot(B, A)

// matriz vezes vetor: o vetor é uma matriz de uma coluna
out M.dot(A, [[1], [1]])
```

Escrever o produto à mão deixa a regra visível, e é um bom exercício de
compreensões aninhadas:

```dataforge
action multiplicar(A: Cluster, B: Cluster) -> Cluster:
    given len(A[0]) isnt len(B):
        trigger $"dimensões incompatíveis: {len(A)}x{len(A[0])} " +
            $"por {len(B)}x{len(B[0])}"
    colunas := [[linha[j] cycle linha in B] cycle j in range(len(B[0]))]
    yield [[sum([a * b cycle a, b in zip(linha, col)]) cycle col in colunas]
           cycle linha in A]

out multiplicar([[1, 2], [3, 4]], [[5, 6], [7, 8]])
out multiplicar([[1, 2, 3]], [[1], [0], [2]])
```

## Uma matriz é uma transformação

Multiplicar um vetor por uma matriz **transforma** o vetor: gira,
estica, espelha, projeta. A matriz de rotação por um ângulo θ, por
exemplo, gira qualquer ponto do plano em torno da origem:

```dataforge
adopt Arcane.Math as M

action rotacao(graus: Float) -> Cluster:
    t := M.radians(graus)
    yield [[M.cos(t), -M.sin(t)], [M.sin(t), M.cos(t)]]

action aplicar(m: Cluster, p: Cluster) -> Cluster:
    r := M.dot(m, [[p[0]], [p[1]]])
    yield [round(r[0][0], 6), round(r[1][0], 6)]

out aplicar(rotacao(90), [1, 0])
out aplicar(rotacao(45), [1, 1])
out M.determinant(rotacao(30))
```

O **determinante** tem um sentido geométrico: é o fator pelo qual a
transformação multiplica as áreas. Uma rotação não muda área
(determinante 1). Uma matriz de determinante **zero** achata o plano numa
reta, e por isso não tem volta: informação foi perdida, e a matriz não
tem inversa. Em dados, determinante zero (ou quase zero) quer dizer que
uma coluna é combinação das outras: `preco_total` ao lado de `preco` e
`quantidade`, por exemplo.

## Sistemas de equações: a eliminação de Gauss

Um sistema linear é um conjunto de equações em que as incógnitas
aparecem multiplicadas por números e somadas:

    2x +  y -  z =   8
   -3x -  y + 2z = -11
   -2x +  y + 2z =  -3

Em forma de matriz, `A · x = b`. A **eliminação de Gauss** resolve
qualquer sistema assim em dois movimentos: primeiro zera tudo abaixo da
diagonal, combinando linhas; depois resolve de baixo para cima, uma
incógnita por vez. O **pivotamento parcial** (trocar linhas para usar o
maior pivô disponível) é o detalhe que separa a versão de livro da versão
que funciona com números reais: dividir por um pivô pequeno amplifica o
erro de arredondamento.

```dataforge
action resolver(A: Cluster, b: Cluster) -> Cluster:
    n := len(A)
    // a matriz aumentada [A | b], copiada para não mexer na original
    m := [[float(v) cycle v in A[i]] + [float(b[i])] cycle i in range(n)]
    cycle col from 0 to n - 1:
        // pivotamento parcial: a linha com o maior valor absoluto na coluna
        melhor := col
        cycle i from col + 1 to n - 1:
            given abs(m[i][col]) bigger abs(m[melhor][col]):
                melhor := i
        given abs(m[melhor][col]) smaller 1e-12:
            trigger "o sistema não tem solução única (matriz singular)"
        troca := m[col]
        m[col] := m[melhor]
        m[melhor] := troca
        cycle i from col + 1 to n - 1:
            fator := m[i][col] / m[col][col]
            cycle j from col to n:
                m[i][j] -= fator * m[col][j]
    // substituição de trás para a frente
    x := [0.0] * n
    cycle i from n - 1 to 0 step -1:
        s := sum([m[i][j] * x[j] cycle j in range(i + 1, n)])
        x[i] := (m[i][n] - s) / m[i][i]
    yield [round(v, 10) cycle v in x]

A := [[2, 1, -1], [-3, -1, 2], [-2, 1, 2]]
b := [8, -11, -3]
x := resolver(A, b)
out $"x = {x}"

// conferência: A · x precisa dar b
out [sum([A[i][j] * x[j] cycle j in range(3)]) cycle i in range(3)]
```

A conferência da última linha é um hábito que vale para todo método
numérico: **substituir a resposta na pergunta**. Ela custa uma linha e
pega a maior parte dos erros de implementação.

Um sistema sem solução única é recusado com uma mensagem que diz por
quê:

```dataforge encerra=1
action resolver(A: Cluster, b: Cluster) -> Cluster:
    n := len(A)
    m := [[float(v) cycle v in A[i]] + [float(b[i])] cycle i in range(n)]
    cycle col from 0 to n - 1:
        melhor := col
        cycle i from col + 1 to n - 1:
            given abs(m[i][col]) bigger abs(m[melhor][col]):
                melhor := i
        given abs(m[melhor][col]) smaller 1e-12:
            trigger "o sistema não tem solução única (matriz singular)"
        troca := m[col]
        m[col] := m[melhor]
        m[melhor] := troca
        cycle i from col + 1 to n - 1:
            fator := m[i][col] / m[col][col]
            cycle j from col to n:
                m[i][j] -= fator * m[col][j]
    yield m

// a segunda equação é o dobro da primeira
out resolver([[1, 2], [2, 4]], [3, 6])
```

### A inversa

A inversa de `A` é a matriz `A⁻¹` tal que `A · A⁻¹` é a identidade. Ela
se calcula pela mesma eliminação, aplicada a `[A | I]` até o lado
esquerdo virar a identidade (o método de Gauss-Jordan). Na prática,
**raramente se calcula a inversa**: para resolver `A · x = b` a
eliminação direta é mais rápida e mais precisa. A inversa serve quando se
quer a matriz em si, por exemplo para ler o efeito de cada entrada sobre
cada saída num modelo de insumo-produto.

```dataforge
adopt Arcane.Math as M

action inversa(A: Cluster) -> Cluster:
    n := len(A)
    identidade := [[1.0 given j is i otherwise 0.0 cycle j in range(n)]
                   cycle i in range(n)]
    m := [[float(v) cycle v in A[i]] + identidade[i] cycle i in range(n)]
    cycle col from 0 to n - 1:
        melhor := col
        cycle i from col + 1 to n - 1:
            given abs(m[i][col]) bigger abs(m[melhor][col]):
                melhor := i
        troca := m[col]
        m[col] := m[melhor]
        m[melhor] := troca
        piv := m[col][col]
        m[col] := [v / piv cycle v in m[col]]
        cycle i from 0 to n - 1:
            given i isnt col:
                fator := m[i][col]
                m[i] := [a - fator * b cycle a, b in zip(m[i], m[col])]
    yield [[round(v, 10) cycle v in linha[n:]] cycle linha in m]

A := [[4, 7], [2, 6]]
Ai := inversa(A)
out Ai
out [[round(v, 10) + 0.0 cycle v in linha] cycle linha in M.dot(A, Ai)]
```

## Mínimos quadrados: ajustar uma reta

Com mais equações que incógnitas, um sistema em geral não tem solução:
os dados medidos têm ruído, e nenhuma reta passa exatamente por todos os
pontos. O método dos **mínimos quadrados** escolhe a reta que minimiza a
soma dos quadrados das distâncias verticais. A solução sai de um sistema
pequeno, as **equações normais**: `(Aᵀ A) β = Aᵀ y`, em que cada linha de
`A` é `[1, x]`.

```dataforge
adopt Arcane.Math as M
adopt Arcane.Analytics as An

action resolver2(A: Cluster, b: Cluster) -> Cluster:
    // sistema 2x2 pela regra de Cramer
    det := A[0][0] * A[1][1] - A[0][1] * A[1][0]
    yield [(b[0] * A[1][1] - A[0][1] * b[1]) / det,
           (A[0][0] * b[1] - b[0] * A[1][0]) / det]

// anos de experiência e salário (milhares de reais)
xs := [1.0, 2.0, 3.0, 5.0, 7.0, 10.0]
ys := [3.1, 3.9, 5.2, 6.8, 9.1, 12.4]

X := [[1.0, x] cycle x in xs]
Xt := M.transpose(X)
XtX := M.dot(Xt, X)
Xty := [linha[0] cycle linha in M.dot(Xt, [[y] cycle y in ys])]
beta := resolver2(XtX, Xty)
out $"salário ≈ {beta[0]:.3f} + {beta[1]:.3f} × anos"

// a mesma reta, pela biblioteca
out An.linear_regression(xs, ys)
out $"previsão para 8 anos: {beta[0] + beta[1] * 8:.2f} mil"
```

As duas respostas coincidem nas casas que a biblioteca mostra. A forma
matricial tem uma vantagem: ela se estende sem mudança para **várias
variáveis** (basta acrescentar colunas a `X`), que é a regressão linear
múltipla do capítulo {{cap:36-aprendizado-de-maquina}}.

## Potência iterada: o vetor que a matriz não muda

Alguns vetores especiais não mudam de direção quando multiplicados por
uma matriz: só são esticados. São os **autovetores**, e o fator de
estiramento é o **autovalor**. Eles aparecem em toda parte: as direções
principais de uma nuvem de pontos (PCA), o estado de equilíbrio de um
processo, a importância de cada página num grafo de links.

O método mais simples para achar o autovetor dominante é a **potência
iterada**: multiplique um vetor qualquer pela matriz, normalize, e
repita. Um exemplo de dados é uma **cadeia de Markov**: clientes que
mudam de plano de um mês para o outro com probabilidades fixas.

```dataforge
// a chance de ir de cada plano (linha) para cada plano (coluna) num mês
// colunas: básico, pro, cancelou
transicao := [[0.80, 0.15, 0.05],
              [0.10, 0.85, 0.05],
              [0.30, 0.00, 0.70]]

action passo(estado: Cluster, t: Cluster) -> Cluster:
    yield [sum([estado[i] * t[i][j] cycle i in range(3)])
           cycle j in range(3)]

estado := [1.0, 0.0, 0.0]          // todos começam no básico
cycle mes from 1 to 60:
    estado := passo(estado, transicao)
    given mes in [1, 3, 12, 60]:
        b, p, c := estado
        out $"mês {mes:2d}: básico {b:.3f}  pro {p:.3f}  cancelou {c:.3f}"
```

Depois de alguns meses a distribuição para de mudar: chegou ao **estado
estacionário**, o autovetor da matriz de transição com autovalor 1. A
partir dele se responde a pergunta de negócio: no longo prazo, que
fração da base estará no plano pro? O mesmo cálculo, numa matriz de links
entre páginas, é o PageRank.

## Condicionamento: quando a matriz engana

Algumas matrizes são **mal condicionadas**: uma mudança minúscula na
entrada provoca uma mudança enorme na saída. O exemplo clássico é a
matriz de Hilbert, cujos elementos são `1 / (i + j + 1)`:

```dataforge
adopt Arcane.Math as M

action hilbert(n: Integer) -> Cluster:
    yield [[1.0 / (i + j + 1) cycle j in range(n)] cycle i in range(n)]

cycle n in [2, 4, 6, 8]:
    out $"n={n}: determinante {M.determinant(hilbert(n)):.3e}"
```

O determinante cai para perto de zero muito depressa: a matriz está
"quase achatada". E a última linha tem um sinal **negativo**, que é ele
próprio um erro: calculado com frações exatas, o determinante da matriz
de Hilbert 8×8 é positivo, cerca de 2,7 × 10⁻³³. Com números tão
pequenos, o arredondamento de cada passo da eliminação já é maior que o
próprio resultado. Resolver um sistema com uma matriz assim amplifica o
erro de arredondamento por fatores de milhões. Em dados, a causa mais comum é a
**multicolinearidade**: duas colunas quase iguais (altura em metros e em
centímetros, faturamento e imposto). O sintoma é um modelo cujos
coeficientes mudam de sinal quando se acrescenta uma linha aos dados. A
cura não é numérica: é tirar a coluna redundante.

## Resumo

- Vetor é um `Cluster` de números; matriz é uma lista de linhas.
- O **produto escalar** mede alinhamento; o **cosseno** é a semelhança
  dos sistemas de recomendação.
- O produto de matrizes é linha-por-coluna, e a ordem importa.
- O **determinante** é o fator de área; zero quer dizer que não há
  inversa, e em dados, colunas redundantes.
- A **eliminação de Gauss com pivotamento** resolve sistemas; confira
  sempre substituindo a resposta.
- **Mínimos quadrados** ajustam um modelo a dados com ruído, pelas
  equações normais.
- A **potência iterada** acha o estado estacionário de um processo.
- Matriz **mal condicionada** amplifica erros; em dados, é colinearidade.

## Exercícios

1. Escreva `cosseno(u, v)` com `produto_escalar` e `norma` e compare com
   `A.cosine_similarity`.
2. Resolva com `resolver` o problema: três produtos custam, juntos,
   R$ 60; o primeiro custa o dobro do segundo; o terceiro custa R$ 5 a
   mais que o segundo. Quanto custa cada um?
3. Ajuste por mínimos quadrados uma **parábola** `y = a + bx + cx²`
   (acrescente a coluna `x²` a `X`) aos dados `x = [0, 1, 2, 3, 4]`,
   `y = [1, 2, 5, 10, 17]`. Que valores saem para `a`, `b` e `c`?
4. Na cadeia de Markov, mude a probabilidade de cancelar a partir do pro
   de 5% para 2% e meça a diferença no estado estacionário.
5. Mostre que `inversa(inversa(A))` devolve `A` para uma matriz 3x3 de
   sua escolha.
