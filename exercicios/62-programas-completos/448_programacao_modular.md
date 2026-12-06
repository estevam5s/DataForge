# 448 — Programação modular

Use um módulo da biblioteca (Arcane.Math), um módulo seu
(./textos_util, com relay) e composição de objetos (um repositório que
recebe um registrador), e confira o que cada peça fez.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- laços
- módulos
- objetos (blueprints)

Os módulos que ele adota: `./textos_util`, `Arcane.Math`.

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 448_programacao_modular.df
assert M.factorial(10) is 3628800 and M.is_prime(17)
assert T.e_palindromo("arara") and not T.e_palindromo("olá")
assert T.encurtar("Olá, mundo DataForge!", 10) is "Olá, mundo..."
assert T.e_email("ana@teste.com") and not T.e_email("ana@teste")
assert ana["nome"] is "Ana" and ninguem is void
assert len(log.linhas) is 4 and log.linhas[0] is "[BANCO] guardou usuario:1"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 448_programacao_modular.df
```
