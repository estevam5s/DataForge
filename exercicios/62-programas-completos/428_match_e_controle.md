# 428 — Match e controle de fluxo

Use match para uma calculadora, um conversor de unidades e os
dias da semana; classifique o IMC com faixas; percorra uma máquina de
estados; e adivinhe um número com perform … persist.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- casamento de padrões
- decisões
- erros próprios
- laços
- nova tentativa (retry)
- objetos (blueprints)

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 428_match_e_controle.df
assert calcular("**", 10, 3) is 1000 and calcular("%", 10, 3) is 1
assert converter(1, "km", "m") is 1000 and round(converter(1, "mi", "km"), 2) is 1.61
assert dia_da_semana(6) is "Sábado"
assert classificar_imc(80, 1.65)["categoria"] is "Sobrepeso"
assert palpite is secreto
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 428_match_e_controle.df
```
