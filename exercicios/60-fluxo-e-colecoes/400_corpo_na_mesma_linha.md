# 400 — O corpo na mesma linha do `:`

## O que ele resolve

Uma ação de uma linha, uma guarda curta, um laço de uma instrução: antes
todos exigiam abrir um bloco recuado, e escrever na mesma linha dava
`Era esperado indented block`.

```dataforge
action dobro(x): yield x * 2

n := -3
given n smaller 0: out "negativo"
orif n is 0: out "zero"
otherwise: out "positivo"
```

## A regra

Depois de qualquer `:` que abre bloco — `given`, `orif`, `otherwise`,
`cycle`, `persist`, `perform`, `action`, `monitor`, `handle`, `ensure`,
`defer` — pode vir **uma** instrução na mesma linha.

| Escrito | Vira |
|---|---|
| `given ok: out 1` | o mesmo `GivenBlock` de um bloco com `out 1` |
| `given ok: out 1` seguido de linha recuada | **erro**: a primeira instrução está dentro ou fora? |

O segundo caso é recusado de propósito, com a dica de mover a primeira
instrução para a linha de baixo. Ambíguo não é escolha da linguagem.

## Por que não muda mais nada

O parser produz a **mesma árvore** de um bloco com uma instrução — o
exercício prova comparando o HIR das duas formas, sem as posições. Por
isso interpretador, compilador de fechamentos, analisador e formatador
não precisaram saber que a forma existe.
