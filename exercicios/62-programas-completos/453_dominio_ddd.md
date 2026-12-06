# 453 — Arcane.Dominio — DDD com as distincoes COBRADAS

Um blueprint chamado 'Pedido' com um comentario "// agregado"
nao impede ninguem de mexer nos itens por fora. O valor das
distincoes de DDD esta em serem cobradas, e nao nomeadas.

dataforge run exercicios/62-programas-completos/453_dominio_ddd.df

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- constantes
- erros próprios
- funções anônimas
- módulos
- tratamento de erros

Os módulos que ele adota: `Arcane.Dominio`.

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 453_dominio_ddd.df
assert dez.quantia is 10
assert vinte.quantia is 20
assert recusou
assert ana is ana_maria
assert ana isnt homonima
assert por_fora
assert pedido.ler("total") is 0
assert pedido.ler("total") is 50
assert pedido.versao() is 2
assert pedido.ler("total") is 50
assert pedido.versao() is 2
assert vale_frete.por_que_nao(pedido) is "o pedido passa de R$ 100"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 453_dominio_ddd.df
```
