# 433 — Jogos e simulações

Simule o Jogo da Vida de Conway com um planador, lance um
dado mil vezes, jogue pedra-papel-tesoura e resolva um labirinto com
retrocesso. Os sorteios usam semente fixa: a mesma execução dá sempre
o mesmo resultado, e por isso ele pode ser conferido no fim.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- laços
- módulos

Os módulos que ele adota: `Arcane.Math`.

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 433_jogos_e_simulacoes.df
assert vivas is 5
assert sum(values(freq)) is 1000
assert vitorias + derrotas + empates is 10
assert resolvido and labirinto[4][4] is 3
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 433_jogos_e_simulacoes.df
```
