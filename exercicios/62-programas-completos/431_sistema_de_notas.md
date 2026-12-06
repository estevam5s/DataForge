# 431 — Sistema de notas

Um sistema de notas com alunos, disciplinas, notas e faltas;
calcule a média e a situação de cada disciplina e monte o ranking da
turma.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- erros próprios
- laços
- objetos (blueprints)

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 431_sistema_de_notas.df
assert ranking[0]["nome"] is "Ana Costa" and ranking[0]["media"] is 9.17
assert len(ranking) is 3
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 431_sistema_de_notas.df
```
