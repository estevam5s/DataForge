# 444 — Matemática e estatística

Use as funções matemáticas embutidas (raízes, logaritmos,
trigonometria, combinatória, limites), analise as notas de uma turma
e calcule o movimento de um projétil.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- decisões
- laços

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 444_matematica_e_estatistica.df
assert cbrt(27) is 3.0 and log2(1024) is 10.0
assert factorial(10) is 3628800 and gcd(48, 18) is 6 and lcm(12, 8) is 24
assert comb(10, 3) is 120 and perm(5, 3) is 60
assert clamp(15, 0, 10) is 10 and lerp(0, 100, 0.75) is 75.0
assert median(notas) is 86.5
assert conceitos is {"A": 4, "B": 3, "C": 2, "D": 1, "F": 0}
assert round(alcance, 1) is 254.8
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 444_matematica_e_estatistica.df
```
