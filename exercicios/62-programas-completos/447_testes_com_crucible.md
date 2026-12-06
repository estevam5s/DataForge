# 447 — Testes com o Crucible

Escreva suítes de teste com as palavras da linguagem
(crucible, trial, expect) para funções de texto, de matemática, de
coleções e de validação de tipos, e rode todas com Crucible.run().
O run() DEVOLVE o resumo, e não imprime nem encerra: quem decide o que
fazer com uma falha é o programa (aqui, um 'assert'). Para o relatório
pronto e o código de saída do CI, use 'dataforge test' ou
'dataforge crucible' sobre este arquivo.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- módulos

Os módulos que ele adota: `Arcane.Crucible`.

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 447_testes_com_crucible.df
assert resultado["verde"], "alguma suíte falhou"
assert resultado["total"] is 8 and resultado["falhou"] is 0
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 447_testes_com_crucible.df
```
