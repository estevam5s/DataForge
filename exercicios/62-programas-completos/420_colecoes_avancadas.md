# 420 — Coleções avançadas

Combine listas com zip e enumerate, use uma lista como pilha
e como fila, conte frequências e monte uma matriz identidade.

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

```dataforge trecho de 420_colecoes_avancadas.df
assert combinado[0][0] is "Ana" and combinado[0][1] is 25
assert frequencia(dados)["4"] is 4
assert m[1][1] is 1 and m[0][1] is 0
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 420_colecoes_avancadas.df
```
