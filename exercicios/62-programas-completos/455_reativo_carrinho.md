# 455 — Arcane.Reativo — valores que avisam quando mudam

Um carrinho de compras: mexer no cupom recalcula o total, e o
total sozinho reescreve a linha do frete. Nenhuma dessas
ligacoes esta escrita em lugar nenhum — elas sao DESCOBERTAS
na execucao, olhando quem cada formula leu.

dataforge run exercicios/62-programas-completos/455_reativo_carrinho.df

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- constantes
- decisões
- funções anônimas
- laços
- módulos
- pipelines

Os módulos que ele adota: `Arcane.Reativo`.

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 455_reativo_carrinho.df
assert subtotal.ler() is 0
assert contas["subtotal"] is 1
assert contas["subtotal"] is 1
assert subtotal.ler() is 73.0
assert contas["subtotal"] is 2
assert contas["subtotal"] is 2
assert frete.ler() is 20.0
assert total.ler() is 93.0
assert frete.ler() is 15.0
assert contas["frete"] is antes + 1
assert frete.ler() is 0.0
assert contas["frete"] is antes
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 455_reativo_carrinho.df
```
