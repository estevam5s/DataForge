# 449 — Análise de um log de servidor

Um servidor escreveu um log de acesso. Extraia cada linha
com uma expressão regular, separe as linhas malformadas sem derrubar a
análise, e responda: quantas requisições por código de status, qual a
taxa de erro, quais os caminhos mais pedidos, e a média, a mediana e o
percentil 90 do tempo de resposta.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- constantes
- decisões
- erros próprios
- funções anônimas
- guardas
- laços
- tratamento de erros

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 449_analise_de_log.df
assert len(requisicoes) is 10 and len(rejeitadas) is 1
assert por_status[200] is 5 and por_status[201] is 2
assert round(taxa_de_erro, 2) is 0.1
assert ranking[0][0] is "/produtos" and ranking[0][1] is 3
assert median(tempos) is 115.0
assert lentas is ["/carrinho"]
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 449_analise_de_log.df
```
