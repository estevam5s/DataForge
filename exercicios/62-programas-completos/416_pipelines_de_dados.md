# 416 — Pipelines de dados

Filtre com sift, transforme com morph e encadeie os dois
com >>; use as embutidas de coleção (sum, min, max, sorted, unique,
flatten) sobre números, palavras e notas de uma turma.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- pipelines

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 416_pipelines_de_dados.df
assert pares is [2, 4, 6, 8, 10] and pares_dobrados is [4, 8, 12, 16, 20]
assert quadrados[-1] is 100
assert longas is ["mundo", "dataforge", "ótima"]
assert sum(dados) is 510 and altos is [67, 89, 56, 78, 91]
assert len(aprovados) is 7 and destaque is [92, 95, 91, 97]
assert max(com_bonus) is 100
assert sorted(unique(itens)) is [1, 2, 3, 4, 5, 6, 9]
assert flatten(aninhada) is [1, 2, 3, 4, 5, 6]
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 416_pipelines_de_dados.df
```
