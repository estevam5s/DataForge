# 427 — Processamento de dados

Calcule a receita de cada venda, agrupe por produto, ache as
maiores, calcule média, mediana e desvio, e projete os próximos meses
com crescimento de 5% ao mês.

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

```dataforge trecho de 427_processamento_de_dados.df
assert sum(receitas) is 306250 and max(receitas) is 77000
assert len(grandes_vendas) bigger 0
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 427_processamento_de_dados.df
```
