# 454 — Arcane.Estrutura — layout binario com nome, e o ponteiro

Ler um cabecalho de arquivo em DataForge ja era possivel com
'Arcane.Bytes': ele empacota por FORMATO. O que faltava era o
NOME — 'dados[3]' tres meses depois nao diz nada — e o
alinhamento, que e o que faz o mesmo registro ter 12 bytes de
um lado e 16 do outro.

dataforge run exercicios/62-programas-completos/454_estrutura_binaria.df

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- constantes
- funções anônimas
- laços
- módulos
- tratamento de erros

Os módulos que ele adota: `Arcane.Bytes`, `Arcane.Estrutura`.

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 454_estrutura_binaria.df
assert Cabecalho.tamanho is 8
assert Cabecalho.deslocamento("registros") is 6
assert Alinhado.deslocamento("b") is 4
assert Junto.deslocamento("b") is 1
assert Alinhado.tamanho is 8
assert Junto.tamanho is 5
assert lido["registros"] is QUANTOS
assert len(linhas) is QUANTOS
assert conferindo["quantidade"] is 7
assert conferindo["ativo"] is yes
assert p.cluster(4) is [100, 200, 300, 400]
assert p.mais(2).endereco() is 8
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 454_estrutura_binaria.df
```
