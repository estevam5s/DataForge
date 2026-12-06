# 443 — Programação funcional avançada

Componha funções (compose e pipe_fn), negue um predicado,
teste todos/algum, achate com flat_map, acumule com scan, procure o
primeiro e o último, memorize uma ação cara, rode uma só vez (once) e
observe um valor no meio de um pipeline (tap).

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- funções anônimas
- pipelines

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 443_funcional_avancado.df
assert composta(3) is 49 and encanada(3) is 49
assert e_impar(3) and not e_impar(4)
assert every(e_par, [2, 4, 6]) and not every(e_par, [2, 3, 6])
assert achatado is [1, 10, 2, 20, 3, 30]
assert corrida[-1] is 15
assert primeiro is 12 and ultimo is 20
assert resultados is [125, 125, 27, 125] and chamadas["n"] is 2
assert respostas is ["iniciado #1", "iniciado #1", "iniciado #1"]
assert devolvido is 42 and vistos is [42]
assert len(reforcadas) is 7
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 443_funcional_avancado.df
```
