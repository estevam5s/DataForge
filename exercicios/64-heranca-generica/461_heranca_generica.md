# Exercício 461 — Herdar de um blueprint genérico

## Enunciado

Especialize um blueprint genérico por herança, mantendo o parâmetro de tipo, e
confira que o campo herdado continua tipado.

## Conceitos

`blueprint Rotulada<T> extends Caixa<T>` herda a caixa **com** o parâmetro. A
filha declara o próprio `T` e o repassa à mãe; uma anotação como
`n: Rotulada<Integer>` amarra o `T`, e a partir dela o campo herdado
`guardado: T` só aceita inteiro — na execução e no `check`.

```dataforge
blueprint Caixa<T>:
    guardado: T

blueprint Rotulada<T> extends Caixa<T>:
    rotulo: String := ""
```

## O que observar

- A quantidade de argumentos é conferida contra a mãe: `extends Caixa<T, T>`
  é recusado na leitura, com a mesma mensagem de uma anotação errada.
- A herança atravessa camadas: `Etiquetada<T> extends Rotulada<T>` continua
  repassando o mesmo parâmetro.

## Armadilhas

- O parâmetro é ligado pelo **nome**. `Filha<U> extends Caixa<U>` é aceito,
  mas a conferência do campo herdado cala quando os nomes da filha e da mãe
  diferem — ela não adivinha a tradução.

## Relacionados

- [Genéricos](../11-tipos-e-checagem/) e a seção de genéricos da referência.
