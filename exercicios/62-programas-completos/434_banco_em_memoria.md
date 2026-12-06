# 434 — Um banco de dados em memória

Escreva um banco de dados mínimo com tabelas, inserção,
seleção por condição, atualização e remoção — e confira o estado final.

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

```dataforge trecho de 434_banco_em_memoria.df
assert len(final) is 3
assert db.selecionar("usuarios", {"nome": "Ana Silva"})[0]["idade"] is 29
assert len(db.selecionar("usuarios", {"nome": "Carlos Lima"})) is 0
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 434_banco_em_memoria.df
```
