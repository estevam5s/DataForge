# 421 — Recursão e algoritmos

Escreva Fibonacci (recursivo e iterativo), fatorial, Torres
de Hanói, busca binária, ordenação por bolha e quick sort, MDC e MMC.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- laços
- pipelines

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 421_recursao_e_algoritmos.df
assert fibonacci(10) is 55 and fib_iterativo(30) is 832040
assert fatorial(6) is 720
assert busca_binaria(lista_ordenada, 23) is 5 and busca_binaria(lista_ordenada, 7) is -1
assert quick_sort([38, 27, 43, 3, 9, 82, 10]) is [3, 9, 10, 27, 38, 43, 82]
assert mdc(48, 18) is 6 and mmc(15, 20) is 60
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 421_recursao_e_algoritmos.df
```
