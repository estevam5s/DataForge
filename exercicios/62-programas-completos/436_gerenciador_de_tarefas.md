# 436 — Gerenciador de tarefas

Tarefas com prioridade, prazo e subtarefas; acompanhe o
progresso de cada uma e liste as pendentes por prioridade.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- casamento de padrões
- decisões
- laços
- membros estáticos
- objetos (blueprints)

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 436_gerenciador_de_tarefas.df
assert len(tm.concluidas()) bigger_eq 0
assert t1.progresso() is 50.0
assert prioridade_texto(1) isnt prioridade_texto(4)
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 436_gerenciador_de_tarefas.df
```
