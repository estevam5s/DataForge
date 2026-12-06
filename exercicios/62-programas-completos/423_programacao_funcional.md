# 423 — Programação funcional

Aplique funções a listas, componha funções, fabrique
multiplicadores, memorize Fibonacci, reduza com distill e gere
sequências aritméticas.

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

```dataforge trecho de 423_programacao_funcional.df
assert incrementar_e_triplicar(2) is 9 and triplicar_e_incrementar(2) is 7
assert dobrar(7) is 14 and decuplicar(7) is 70
assert soma is 45 and produto is 362880
assert gerar_sequencia(0, 5, 6) is [0, 5, 10, 15, 20, 25]
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 423_programacao_funcional.df
```
