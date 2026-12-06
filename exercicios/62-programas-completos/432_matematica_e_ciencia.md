# 432 — Matemática e ciência

Ache primos, a sequência de Collatz, o triângulo de Pascal,
estatísticas de uma amostra, conversões de base, a série harmônica e a
aproximação de π pela série de Leibniz.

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

```dataforge trecho de 432_matematica_e_ciencia.df
assert len(primos) is 25 and primos[-1] is 97
assert len(collatz(27)) is 112
assert tri[7] is [1, 7, 21, 35, 35, 21, 7, 1]
assert stats["mediana"] is 45 and str(stats["moda"]) is "45"
assert dec_para_bin(42) is "101010" and dec_para_hex(255) is "FF"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 432_matematica_e_ciencia.df
```
