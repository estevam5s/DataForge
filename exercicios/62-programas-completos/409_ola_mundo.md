# 409 — Olá, mundo

O menor programa DataForge. 'out' escreve uma linha na
saída; um texto entre aspas é um valor do tipo String.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- o básico da linguagem

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 409_ola_mundo.df
assert typeof saudacao is "String"
assert len(saudacao) is 11
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 409_ola_mundo.df
```
