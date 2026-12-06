# 412 — Laços

Conte com cycle from..to (com e sem step), percorra uma
lista, pare com halt, pule com skip, faça uma contagem regressiva com
persist e escreva o FizzBuzz, guardando os resultados para conferir.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- decisões
- laços

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 412_lacos.df
assert contados is [1, 2, 3, 4, 5]
assert pares is [2, 4, 6, 8, 10]
assert achado is 6
assert impares is [1, 3, 5, 7, 9]
assert regressiva is [5, 4, 3, 2, 1]
assert fizzbuzz[14] is "FizzBuzz" and fizzbuzz[2] is "Fizz" and fizzbuzz[4] is "Buzz"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 412_lacos.df
```
