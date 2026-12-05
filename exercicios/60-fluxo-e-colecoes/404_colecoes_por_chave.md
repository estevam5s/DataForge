# 404 — Coleções por chave

| Método | Devolve | Em vez de |
|---|---|---|
| `xs.max_by(f)` · `xs.min_by(f)` | o **item** do extremo | `xs.map(f).max()`, que perde de quem era |
| `xs.count_by(f)` | `{chave: quantos}` | `group_by` e depois `len` de cada grupo |
| `xs.distinct_by(f)` | o primeiro item de cada chave | um vault auxiliar escrito à mão |
| `xs.index_by(f)` | `{chave: item}` | varrer a lista a cada busca |

## Três decisões

- **No empate fica o primeiro.** É a resposta do `min`/`max` de sempre,
  e não muda com a ordem em que o empate aparece depois.
- **`index_by` recusa chave repetida.** Ficar com o último seria um
  índice que perde um item calado — o relatório que sai com uma linha a
  menos. Para vários itens por chave, `group_by`.
- **Coleção vazia é `EmptyCollectionError`**, e não `void`: devolver
  `void` faria o erro aparecer longe, no `.loja` da linha seguinte.
