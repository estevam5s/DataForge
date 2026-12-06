# 446 — Eventos e estados

Observe uma coleção, encadeie etapas de pipeline, monte um
barramento de eventos com ações registradas por nome, uma máquina de
estados de semáforo e uma agregação de vendas por produto.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- funções anônimas
- laços
- objetos (blueprints)
- observação de coleções
- pipelines

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 446_eventos_e_estados.df
assert vistos is [10, 20, 30]
assert quadrados_pares is [4, 16, 36, 64, 100]
assert barramento.historico is ["Ana entrou", "compra de R$ 49.9"]
assert semaforo.historico is ["vermelho", "verde", "amarelo", "vermelho"]
assert not recusado
assert por_produto is {"caneta": 130.0, "caderno": 225.0, "mochila": 100.0}
assert total is 455.0
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 446_eventos_e_estados.df
```
