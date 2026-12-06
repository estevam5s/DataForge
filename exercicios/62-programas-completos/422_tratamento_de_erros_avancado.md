# 422 — Tratamento de Erros Avançado

Valide entradas com erros próprios, trate falhas em
cascata, use ensure para liberar recursos e transforme exceções em
valores de retorno quando faz sentido.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- erros próprios
- laços
- tratamento de erros

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 422_tratamento_de_erros_avancado.df
assert preco bigger 0, "Preço deve ser positivo"
assert percentual bigger_eq 0, "Percentual não pode ser negativo"
assert percentual smaller_eq 100, "Percentual não pode exceder 100"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 422_tratamento_de_erros_avancado.df
```
