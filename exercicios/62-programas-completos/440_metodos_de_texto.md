# 440 — Métodos de texto

Use as funções e os métodos de texto da linguagem para
aparar, mudar a caixa, alinhar, procurar, trocar, testar o conteúdo,
separar e juntar — e confira cada resultado.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- o básico da linguagem

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 440_metodos_de_texto.df
assert strip(texto) is "Olá, mundo DataForge!"
assert title(nome) is "Linguagem Dataforge"
assert center(palavra, 9, "-") is "--forja--" and zfill("42", 6) is "000042"
assert find(frase, "rato") is 2 and count_str(frase, "ro") is 3
assert removeprefix("TesteUnitario", "Teste") is "Unitario"
assert reverse_str("abc") is "cba" and repeat("na", 2) is "nana"
assert partes is ["maçã", "banana", "caju", "manga"]
assert join("-", ["a", "b"]) is "a-b"
assert saudacao.length() is 10 and saudacao.substring(0, 3) is "olá"
assert char(65) is "A" and ord("A") is 65
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 440_metodos_de_texto.df
```
