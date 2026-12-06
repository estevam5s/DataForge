# 425 — Padrões de projeto

Implemente seis padrões clássicos — configuração única,
construtor fluente de consultas, observador de eventos, estratégia de
ordenação, fábrica de veículos e iterador de intervalo.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- casamento de padrões
- decisões
- erros próprios
- laços
- membros estáticos
- objetos (blueprints)

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 425_padroes_de_projeto.df
assert sql is "SELECT nome, email FROM usuarios WHERE idade > 18 ORDER BY nome LIMIT 10"
assert r.soma() is 5050 and len(r.to_list()) is 100
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 425_padroes_de_projeto.df
```
