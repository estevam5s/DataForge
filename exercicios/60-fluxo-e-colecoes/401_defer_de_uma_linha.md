# 401 — `defer` de uma linha

## A forma

```dataforge
origem := abrir("origem")
defer fechar(origem)
```

É a de Go e de Zig: o fechamento fica na linha de baixo de quem abriu,
e quem lê confere os dois de uma vez. Antes era obrigatório
`defer:` com bloco — e escrever sem os dois-pontos dava
`Expected COLON, got IDENTIFIER`, com nomes internos do lexer.

## O que o exercício prova

| Caso | Ordem |
|---|---|
| caminho feliz | abre, abre, trabalha, **fecha o último, fecha o primeiro** |
| a ação falha no meio | os dois `defer` rodam **antes** do erro chegar ao `handle` |
| `defer` dentro de um laço | roda no fim da **ação**, do último ao primeiro |

O terceiro é o que mais engana: o `defer` não roda no fim da volta. Ele
se registra na ação, e é por isso que fechar um arquivo por volta com
`defer` só fecha no fim — para fechar a cada volta, chame `fechar` no
fim do corpo do laço.
