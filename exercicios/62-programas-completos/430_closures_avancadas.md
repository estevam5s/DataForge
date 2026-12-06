# 430 — Closures avançadas

Crie contadores e acumuladores que guardam estado, fabrique
potências, saudações e operações, envolva uma ação com um registrador,
monte um pipeline de etapas e um cache genérico.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- casamento de padrões
- decisões
- laços

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 430_closures_avancadas.df
assert outro() is 11 and outro() is 12
assert potencias_de_2(9) is 512 and potencias_de_3(3) is 27
assert op_soma(2, 3) is 5 and op_mult(4, 5) is 20
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 430_closures_avancadas.df
```
