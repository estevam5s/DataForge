# 417 — Demonstração completa

Um catálogo de produtos que usa trait e blueprint, regra
de negócio com erro próprio, análise de vendas com pipeline, um
algoritmo de ordenação escrito à mão, texto, o triângulo de Pascal e
uma ação que fabrica ações — e confira cada resultado.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- erros próprios
- funções anônimas
- laços
- objetos (blueprints)
- pipelines
- traits
- tratamento de erros

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 417_demonstracao_completa.df
assert notebook.preco is 899.99
assert disponiveis is ["Notebook Forja", "DataFone"]
assert vendido is [1799.98, 3499.95]
assert falhou is "estoque insuficiente de ArcaneTab"
assert notebook.estoque is 48 and celular.estoque is 95
assert len(bons_meses) is 6
assert ordenada is [11, 12, 22, 25, 34, 64, 90]
assert desordenada[0] is 64
assert pascal(6)[5] is [1, 5, 10, 10, 5, 1]
assert dobro(5) is 10 and triplo(5) is 15
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 417_demonstracao_completa.df
```
