# 442 — Erros avançados

Use guard e validate para sair cedo, retry para tentar de
novo, defer para limpar na saída, propagate para repassar um erro, e
ensure em cada nível de um tratamento.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- erros próprios
- guardas
- limpeza na saída (defer)
- nova tentativa (retry)
- repassar erros
- tratamento de erros
- validação

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 442_erros_avancados.df
assert conferir_idade(25) is 25 and conferir_idade(-5) is void
assert pedido("caneta", 5, 2.5) is "5x caneta = R$ 12.50"
assert pedido("lápis", 0, 1.0) is void
assert tentativas is 3 and "todas as tentativas falharam" not in eventos
assert eventos.index("abriu") smaller eventos.index("usou")
assert eventos.index("usou") smaller eventos.index("fechou")
assert externa() is "externa pegou: erro profundo"
assert "tratado: nível 3 profundo demais" in eventos and "limpeza 3" in eventos
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 442_erros_avancados.df
```
