# 407 — Plugins com `adopt(expr)`

`adopt(expr)` é o `adopt` em forma de **expressão**: o módulo é decidido
em execução, como o `import()` do JavaScript.

```dataforge trecho de 407_plugins_com_adopt_dinamico.df
plugin := adopt($"./plugins/{formato}")
yield plugin.formatar(linhas)
```

## O que ele garante

- **A mesma resolução do `adopt` estático**, a partir do arquivo que
  escreve a chamada — dentro de uma ação de outro módulo, é a pasta
  daquele módulo.
- **Carrega uma vez.** `adopt("./plugins/csv") is adopt("./plugins/csv")`
  é `yes`: o topo do plugin não roda duas vezes.
- **Um módulo que não existe é `ImportError`**, que um `handle` pega — o
  formato desconhecido vira uma mensagem, não um travamento.
- **Recusa o que não é texto**: `adopt(42)` diz que esperava um `String`.

## Cuidado

O caminho vem de um valor. Se esse valor vier **de fora** (um parâmetro
de rota, um campo de formulário), quem o controla escolhe que arquivo o
programa carrega — e um `.c` ou `.rs` é compilado e executado. Compare
com uma lista de formatos permitidos antes de chamar `adopt`.
