# 441 — Expressões regulares

Valide e-mails, ache datas, limpe espaços, mascare telefones,
separe por vários delimitadores e extraia números, palavras, tags e
pares chave=valor de um texto.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- laços

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 441_expressoes_regulares.df
assert datas is ["2026-01-15", "2026-01-16"]
assert limpo is "Olá mundo DataForge"
assert mascarado is "Ligue ****-**** ou ****-****"
assert partes is ["maçã", "banana", "caju", "manga"]
assert numeros is ["150", "25.99", "3898.50"]
assert validacao["ana@teste.com"] and not validacao["ruim@"]
assert tags is ["h1", "p", "b"]
assert chaves is ["nome", "versao", "idioma"] and valores[0] is "DataForge"
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 441_expressoes_regulares.df
```
