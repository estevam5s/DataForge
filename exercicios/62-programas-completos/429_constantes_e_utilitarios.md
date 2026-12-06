# 429 — Constantes e utilitários

Declare constantes, apague nomes, congele e descongele uma
lista, converta valores entre tipos, use coalescência e inspecione
valores com inspect.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- constantes
- inspeção
- laços
- tratamento de erros

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 429_constantes_e_utilitarios.df
assert NOME_APP is "DataForge" and MAX_USUARIOS is 1000
assert thaw(congelada) is [1, 2, 3, 4, 5]
assert (b ?? "padrão") is "padrão"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 429_constantes_e_utilitarios.df
```
