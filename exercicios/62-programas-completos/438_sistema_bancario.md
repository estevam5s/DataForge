# 438 — Sistema bancário

Um banco com contas corrente e poupança, depósitos, saques
com limite, transferências entre contas, extrato e relatório geral.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- laços
- objetos (blueprints)

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 438_sistema_bancario.df
assert len(contas) is 4
assert total is 7700.0
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 438_sistema_bancario.df
```
