# 451 — Aprendizado de máquina, do dado ao modelo salvo

Treinar é a parte fácil. O que separa um modelo útil de um
número bonito é dividir antes de olhar, medir no que não foi
visto, e desconfiar da acurácia.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- constantes
- decisões
- laços
- módulos

Os módulos que ele adota: `Arcane.Cortex`, `Arcane.IO`, `Arcane.OS`.

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 451_aprendizado.df
assert ML.prever(devolta, teste) is ML.prever(modelo, teste)
assert ML.prever_um(b, {"t": "excelente adorei"}) is "bom"
assert ML.prever_um(b, {"t": "horrivel quebrou"}) is "ruim"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 451_aprendizado.df
```
