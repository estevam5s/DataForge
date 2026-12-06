# 411 — Decisões

Classifique uma idade em faixas com given/orif/otherwise,
combine condições com and/not, escolha pelo valor com match e dê uma
nota a uma pontuação, guardando cada resposta para conferir no fim.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- casamento de padrões
- decisões

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 411_decisoes.df
assert faixa is "adulto"
assert acesso is "comum"
assert mensagem is "Começo da semana de trabalho!"
assert conceito is "B+"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 411_decisoes.df
```
