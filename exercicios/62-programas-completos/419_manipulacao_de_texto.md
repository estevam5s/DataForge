# 419 — Manipulação de texto

Separe e junte palavras, conte ocorrências, monte uma tabela
alinhada em texto e cifre uma mensagem com a cifra de César.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- laços
- objetos (blueprints)

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 419_manipulacao_de_texto.df
assert palavras is ["DataForge", "Programming", "Language"]
assert msg is "Linguagem: DataForge v2.0"
assert cifrado is "gdwdirujh" and decifrado is mensagem
assert cifra_cesar("xyz", 3) is "abc"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 419_manipulacao_de_texto.df
```
