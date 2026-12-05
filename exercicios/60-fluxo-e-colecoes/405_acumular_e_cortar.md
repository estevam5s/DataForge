# 405 — Acumular e cortar

## `scan`

O `reduce` que devolve **todos** os acumulados pelo caminho — o saldo
depois de cada lançamento, e não só o final. Com valor inicial, ele é o
primeiro item; sem, o primeiro item da lista é o ponto de partida. Sobre
uma lista vazia sem inicial devolve `[]` (antes estourava um
`StopIteration` do Python).

`scan` e `flat_map` já existiam como funções globais; os métodos
**delegam** a elas, e a regra mora num lugar só.

## `take_while` e `drop_while`

Cortam no **primeiro** item que falha a condição. Não são `filter`: um
positivo que aparece depois do corte não volta.

## A compreensão sobre um vault

```dataforge
caros := {nome: valor cycle nome, valor in precos given valor bigger 7}
```

Com dois nomes, a compreensão percorre os **pares** — como o laço
`cycle k, v in vault` já fazia. Antes ela percorria só as chaves e
morria com `Cannot unpack 1 value(s) into 2 name(s)`: a mesma frase
funcionava como instrução e falhava entre chaves.
