# 445 — Coleções e tipos

Use as funções e os métodos de lista e de vault (pegar
partes, fatiar, girar, intercalar, escolher e omitir chaves, mesclar,
contar frequências) e os testes de tipo, conferindo cada resultado.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- o básico da linguagem

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 445_colecoes_e_tipos.df
assert take(nums, 3) is [1, 2, 3] and drop(nums, 7) is [8, 9, 10]
assert chunk(nums, 3)[-1] is [10]
assert frutas.slice(1, 3) is ["banana", "caju"] and frutas.index_of("manga") is 3
assert unique(dados) is [3, 1, 4, 5, 9, 2, 6]
assert rotate(letras, 2) is ["c", "d", "e", "a", "b"]
assert interleave([2, 4, 6], [1, 3, 5]) is [2, 1, 4, 3, 6, 5]
assert omit(pessoa, ["idade", "cargo"]) is {"nome": "Ana", "cidade": "Recife"}
assert mesclado is {"tema": "claro", "idioma": "pt", "fonte": 16}
assert frequencies(votos)["azul"] is 3
assert coalesce(void, void, 42) is 42 and default_val("x", "y") is "x"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 445_colecoes_e_tipos.df
```
