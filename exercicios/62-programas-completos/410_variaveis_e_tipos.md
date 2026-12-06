# 410 — Variáveis e tipos

Dê nomes a valores de cada tipo básico, declare constantes,
pergunte o tipo de cada um com 'typeof' e converta texto em número.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- constantes

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 410_variaveis_e_tipos.df
assert typeof versao is "Integer" and typeof pi is "Float"
assert typeof e_otima is "Boolean" and typeof nada is "Void"
assert numero + 1 is 43
assert frutas[-1] is "manga" and pessoa["cidade"] is "Recife"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 410_variaveis_e_tipos.df
```
