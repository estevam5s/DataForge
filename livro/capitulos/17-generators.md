# Sequências preguiçosas

Uma lista guarda todos os seus itens na memória, de uma vez. Isso é
ótimo para cem itens, aceitável para um milhão, e impossível para uma
quantidade infinita. Muitos problemas, porém, são naturalmente
sequências longas ou sem fim: os números naturais, as linhas de um
arquivo de vinte gigabytes, os eventos que chegam de um sensor. Para
eles, o DataForge oferece as **sequências preguiçosas**: valores que
produzem os seus itens **um a um, quando alguém pede**, e não antes.
Uma ação que produz uma sequência assim se chama **generator**.

## `stream action` e `emit`

Um generator é declarado com `stream action`, e produz cada item com
`emit`:

```dataforge
stream action contar_ate(limite):
    i := 1
    persist i smaller_eq limite:
        emit i
        i += 1

out contar_ate(5).to_cluster()
cycle n in contar_ate(3):
    out "item", n
```

A diferença para uma ação comum é decisiva: chamar `contar_ate(5)` **não
executa o corpo**. Devolve uma sequência (um `Stream`) pronta para
produzir itens. O corpo só roda quando alguém pede um item, e roda só até
o próximo `emit`, onde **pausa**, guardando o ponto em que estava. Pedir
o próximo item retoma dali.

Para ver isso acontecer, um generator que avisa quando trabalha:

```dataforge
stream action produzir():
    out "  (produzindo o 1)"
    emit 1
    out "  (produzindo o 2)"
    emit 2
    out "  (produzindo o 3)"
    emit 3

s := produzir()
out "o generator foi criado, e nada foi produzido ainda"
out "pedi:", s.next()
out "pedi:", s.next()
out "fim do exemplo"
```

O terceiro item nunca foi produzido, porque ninguém o pediu. Essa é a
**preguiça** (*lazy evaluation*): o trabalho só é feito quando o
resultado é necessário.

> **`emit` produz e continua; `yield` devolve e encerra.** Num `stream
> action`, um `yield` encerra a produção: nenhum item depois dele é
> emitido. Confundir os dois é o erro mais comum com generators.

## Sequências infinitas

Como nada é produzido antes da hora, um generator pode ser **infinito**.
`persist yes:` com `emit` dentro é perfeitamente legítimo:

```dataforge
stream action naturais():
    n := 0
    persist yes:
        emit n
        n += 1

stream action fibonacci():
    a, b := 0, 1
    persist yes:
        emit a
        a, b := b, a + b

out naturais().take(10)
out fibonacci().take(15)
```

`take(n)` pede os `n` primeiros itens e para. O que **não** se pode
fazer com uma sequência infinita é pedir todos: `to_cluster()` e
`count()` tentariam produzir para sempre. Toda sequência infinita
precisa, em algum ponto, de um `take`, de um `first`, ou de um `halt`
dentro do laço que a percorre.

```dataforge
stream action naturais():
    n := 0
    persist yes:
        emit n
        n += 1

cycle n in naturais():
    given n * n bigger 200:
        out "o primeiro quadrado acima de 200 é de", n
        halt
```

## Transformar sem materializar

Um `Stream` tem métodos que devolvem **outro stream**, sem produzir nada:
`map`, `filter`, `skip` e `enumerate`. Eles se encadeiam, e a cadeia
inteira continua preguiçosa, inclusive sobre uma fonte infinita. Só
`take`, `to_cluster`, `first`, `count` e `reduce` produzem itens de fato.

```dataforge
stream action naturais():
    n := 1
    persist yes:
        emit n
        n += 1

quadrados_pares := naturais()
    .map(lambda n: n * n)
    .filter(lambda q: q % 2 is 0)
out quadrados_pares.take(5)
out naturais().skip(100).take(3)
out naturais().enumerate().take(3)
```

Uma linha que começa com `.` continua a cadeia de métodos da anterior,
o que permite escrever cada etapa na sua linha.

| Método | Devolve |
|---|---|
| `next()` | o próximo item, ou `void` se acabou |
| `take(n)` | uma lista com os próximos `n` itens |
| `first()` | o primeiro item, ou `void` |
| `to_cluster()` | todos os itens, numa lista |
| `count()` | quantos itens há |
| `reduce(f, inicial)` | os itens combinados num valor |
| `map(f)`, `filter(f)` | outro stream, preguiçoso |
| `skip(n)` | outro stream, sem os `n` primeiros |
| `enumerate()` | outro stream, de pares `[posição, item]` |
| `reset()` | reinicia a produção do começo |

`to_cluster`, `count` e `reduce` consideram a sequência **inteira**,
desde o começo; `next` e `take` avançam a partir de onde a produção
parou.

```dataforge
stream action tres():
    emit "a"
    emit "b"
    emit "c"

g := tres()
out g.next(), g.next()
out g.to_cluster()
g.reset()
out g.next()
out tres().count(), tres().first()
```

Os pipelines do capítulo {{cap:16-funcional}} também aceitam um stream como fonte, e
produzem uma lista:

```dataforge
stream action ate(n):
    i := 1
    persist i smaller_eq n:
        emit i
        i += 1

out ate(6) >> sift x: x % 2 is 0 >> morph x: x * 100
```

## Por que preguiça importa

Três situações em que generators fazem diferença real.

**Memória.** Um arquivo de log com cem milhões de linhas não cabe numa
lista. Um generator que emite uma linha por vez processa o arquivo com a
memória de uma linha.

**Trabalho que pode não ser necessário.** Procurar o primeiro item que
satisfaz uma condição numa sequência cara de produzir (por exemplo,
páginas de uma API) só produz itens até achar.

**Separar produção de consumo.** O generator sabe **como** produzir os
itens (ler um arquivo, paginar uma API, calcular uma sequência); quem
consome sabe **o que** fazer com eles. Os dois podem ser escritos,
testados e reutilizados separadamente.

Um exemplo que junta as três: um generator que simula a paginação de uma
API, devolvendo páginas de cinco itens, e um consumidor que procura o
primeiro cliente com dívida:

```dataforge
stream action clientes_paginados():
    pagina := 1
    persist pagina smaller_eq 4:
        out $"  (buscando a página {pagina})"
        cycle i from 1 to 5:
            numero := (pagina - 1) * 5 + i
            emit {"id": numero, "divida": numero * 37 % 100 bigger 85}
        pagina += 1

cycle cliente in clientes_paginados():
    given cliente["divida"]:
        out "primeiro cliente com dívida:", cliente["id"]
        halt
```

O cliente procurado estava na segunda página, e as páginas três e quatro
nunca foram buscadas.

## Generators como pipelines de processamento

Generators se compõem: um pode consumir outro, formando uma linha de
montagem em que cada estágio transforma o fluxo do anterior, e nenhum
estágio materializa a sequência inteira.

```dataforge
stream action ler_linhas(texto):
    cycle linha in texto.lines():
        emit linha

stream action sem_comentarios(linhas):
    cycle l in linhas:
        given l.strip() isnt "" and not l.strip().startswith("#"):
            emit l.strip()

stream action como_pares(linhas):
    cycle l in linhas:
        chave, valor := l.split("=")
        emit [chave.strip(), valor.strip()]

config := """
# configuração do servidor
porta = 8080

host = 0.0.0.0
# modo de depuração
debug = no
"""

pares := como_pares(sem_comentarios(ler_linhas(config)))
cycle chave, valor in pares.to_cluster():
    out $"{chave:<6} -> {valor}"
```

Cada estágio é pequeno, testável sozinho, e não sabe nada dos outros.

## Na prática: processar dados sem guardá-los

Um generator produz os valores sob demanda, e por isso permite processar
fluxos maiores do que a memória, ou infinitos. O exemplo simula as
leituras de um sensor de temperatura e calcula, em fluxo, a média móvel
das últimas cinco leituras, emitindo um alerta quando ela passa de um
limite:

```dataforge
adopt Arcane.Math as M

stream action leituras(semente: Integer):
    M.random.seed(semente)
    temperatura := 22.0
    persist yes:
        temperatura += M.random.gauss(0.15, 0.6)
        emit round(temperatura, 2)

stream action media_movel(fonte, janela: Integer):
    ultimas := []
    cycle valor in fonte:
        ultimas.append(valor)
        given len(ultimas) bigger janela:
            ultimas.pop(0)
        emit round(sum(ultimas) / len(ultimas), 2)

passo := 0
cycle m in media_movel(leituras(4), 5):
    passo += 1
    given m bigger 25.0:
        out $"alerta na leitura {passo}: média móvel {m}"
        halt
    given passo % 10 is 0:
        out $"leitura {passo}: média móvel {m}"
```

`leituras` nunca termina: é um `persist yes` que emite para sempre. Quem
decide quanto consumir é o laço de fora, que para no primeiro alerta. Em
nenhum momento existe uma lista com todas as leituras; `media_movel`
guarda só as cinco últimas. É o mesmo desenho de um programa que lê um
arquivo de log de dez gigabytes, linha a linha, com memória constante.

## Resumo

- `stream action` declara um generator; `emit` produz um item e pausa.
- Chamar um generator não executa nada: devolve um `Stream`, que produz
  sob demanda.
- Sequências podem ser infinitas; `take`, `first` e `halt` as limitam.
- `map`, `filter`, `skip` e `enumerate` devolvem streams, preguiçosos;
  `take`, `to_cluster`, `count` e `reduce` produzem os itens.
- Generators economizam memória, evitam trabalho desnecessário e separam
  quem produz de quem consome.

## Para revisar

1. Qual a diferença entre `yield` e `emit`?
2. Por que um generator infinito não trava o programa?
3. Como processar um arquivo maior que a memória?

## Exercícios

1. Escreva um generator `primos()` infinito e imprima os 20 primeiros.
2. Escreva `pares_de(lista)` que emita cada par de itens vizinhos:
   `[1, 2, 3]` produz `[1, 2]` e `[2, 3]`.
3. Escreva um generator que emita as datas de todos os dias de um mês,
   como texto.
4. Componha três generators: um que emita números de 1 a 100, um que
   mantenha os múltiplos de 7, e um que os converta em texto.
5. Explique por que `naturais().to_cluster()` nunca termina, e por que
   `naturais().map(f).take(5)` termina.
