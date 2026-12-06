# 437 — Calculadora científica

Uma calculadora com primos, Collatz, conversões de
temperatura e de ângulo, estatística, triângulo de Pascal e Fibonacci.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- laços

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 437_calculadora_cientifica.df
assert len(seq27) is 112
assert celsius_para_fahrenheit(100) is 212.0 and fahrenheit_para_celsius(32) is 0.0
assert fibonacci_ate(100)[-1] is 89
assert tri[7] is [1, 7, 21, 35, 35, 21, 7, 1]
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 437_calculadora_cientifica.df
```
