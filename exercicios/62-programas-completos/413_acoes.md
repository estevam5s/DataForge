# 413 — Ações

Declare ações com e sem retorno, com parâmetro padrão,
recursivas e passadas como valor, e confira cada resultado.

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

```dataforge trecho de 413_acoes.df
assert resultado is 30
assert potencia(3) is 9 and potencia(2, 8) is 256
assert fatorial(10) is 3628800
assert aplicar(dobro, 5) is 10 and aplicar(quadrado, 5) is 25
assert fibonacci(20) is 6765
assert contas(15, 4)["divisao"] is 3.75
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 413_acoes.df
```
