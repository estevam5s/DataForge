# 406 — Fachada com `relay {…} from`

Uma biblioteca de verdade tem arquivos internos e uma **API**. A fachada é
o arquivo que diz qual é a API: `lib/precos/main.df` tem uma linha só.

```dataforge trecho de lib/precos/main.df
relay {Item, subtotal, com_imposto as total_com_imposto, IMPOSTO} from ./regras
```

| Forma | Faz |
|---|---|
| `relay from ./m` | re-exporta **tudo** o que `m` exporta |
| `relay {a, b} from ./m` | re-exporta **só** `a` e `b` |
| `relay {a as b} from ./m` | re-exporta `a` com o nome `b` |

## Por que uma fachada

- **Quem usa importa um lugar só** (`adopt ./lib/precos as Precos`) e não
  sabe — nem precisa saber — que existe um `regras.df` lá dentro.
- **O interno fica interno.** `_arredondar` é exportado por `regras.df`
  (os arquivos de dentro conversam), mas não está na lista da fachada: do
  lado de fora, `"_arredondar" in Precos` é `no`.
- **Renomear não quebra ninguém.** A fachada escolhe o nome de fora
  (`total_com_imposto`); o arquivo de dentro pode mudar o dele.

O `check` lê a fachada até o arquivo de dentro: `Precos.subtotall(x)` é
acusado com sugestão, e um `relay {naoTem} from` é recusado antes de rodar.
