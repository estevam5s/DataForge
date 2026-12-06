# 418 — Matemática

Use as constantes e as funções matemáticas embutidas,
sorteie com semente fixa (o mesmo resultado a cada execução), ache os
primos até 50 e gere a sequência de Fibonacci.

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

```dataforge trecho de 418_matematica.df
assert sqrt(144) is 12.0 and pow(2, 10) is 1024 and abs(-42) is 42
assert floor(3.7) is 3 and ceil(3.2) is 4
assert len(sorteados) is 5 and cor in cores
assert [randint(1, 100) cycle i in range(5)] is sorteados
assert len(primos) is 15 and primos[-1] is 47
assert fib[-1] is 377 and len(fib) is 15
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 418_matematica.df
```
