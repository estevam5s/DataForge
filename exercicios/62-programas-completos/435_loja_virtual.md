# 435 — Loja virtual

Uma loja com produtos e estoque, carrinho, cupons de desconto
com valor mínimo e pedidos que baixam o estoque e emitem recibo.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- erros próprios
- laços
- membros estáticos
- objetos (blueprints)
- tratamento de erros

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 435_loja_virtual.df
assert c1.subtotal() is 17496 and pedido1.total() is 13996.8
assert c2.subtotal() is 11298 and pedido2.total() is 10168.2
assert recusou       // o cupom de 20% exige compra mínima de R$ 5000
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 435_loja_virtual.df
```
