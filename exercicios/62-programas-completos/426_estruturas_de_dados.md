# 426 — Estruturas de dados

Escreva à mão uma lista encadeada, uma pilha (e use-a para
conferir parênteses), uma fila, uma tabela de espalhamento e uma árvore
binária de busca.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- erros próprios
- laços
- objetos (blueprints)

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 426_estruturas_de_dados.df
assert lista.to_list() is [10, 20, 30, 40, 50] and lista.tamanho is 5
assert verificar_parenteses("(())()") and not verificar_parenteses("(()")
assert mapa.get_val("nome") is "DataForge" and mapa.get_val("xyz") is void
assert arvore.listar_ordenado() is sorted(valores)
assert arvore.buscar(40) and arvore.buscar(99) is void
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 426_estruturas_de_dados.df
```
