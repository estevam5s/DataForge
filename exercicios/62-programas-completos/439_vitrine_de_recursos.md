# 439 — Uma vitrine de recursos

Um programa que passa por quase toda a linguagem — tipos,
decisões, laços, ações com padrão, closures, blueprints com herança e
traits, pipelines, texto, coleções e uma lista de compras — e confere
os resultados no fim. Repare no total da lista: dinheiro sai sempre
formatado (:.2f), porque 3 × 4,79 em Float é 14,370000000000001.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- casamento de padrões
- constantes
- decisões
- herança
- laços
- objetos (blueprints)
- pipelines
- traits
- tratamento de erros

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 439_vitrine_de_recursos.df
assert fatorial(6) is 720
assert resultado is 90
assert longas is ["hello", "WORLD", "DataForge"]
assert round(lista_mercado.total, 2) is 54.75
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 439_vitrine_de_recursos.df
```
