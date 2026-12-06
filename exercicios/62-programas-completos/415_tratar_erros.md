# 415 — Tratar erros

Capture um erro com monitor/handle, garanta a limpeza com
ensure, levante erros próprios com trigger, aninhe tratamentos e trate
o erro de cada volta de um laço sem interromper as outras.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- erros próprios
- laços
- tratamento de erros

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 415_tratar_erros.df
assert registro[0] is "capturou a divisão" and registro[1] is "limpeza"
assert "idade negativa" in registro
assert "dentro: erro de dentro" in registro and "fora continua" in registro
assert "fora não deveria capturar" not in registro
assert resultados[2] is void and resultados[0] is 10.0 and len(resultados) is 5
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 415_tratar_erros.df
```
