# AGENTS.md · DataForge

## O que você tem
Tudo passa pelo servidor MCP **dataforge**. Comece uma conversa nova com `visao_geral`.

| Quero… | Ferramenta |
|---|---|
| Achar onde um assunto é explicado | `buscar_docs` (todas as páginas), `listar_paginas` (a navegação do site) |
| Ler a explicação inteira, com o código | `ler_pagina` (rota `/docs/…`, URL ou título; páginas longas vêm em partes) |
| Saber o que um módulo oferece | `modulo` (ex.: `Kiln`, `Arcane.Math`, `Quadro`, `Database`) |
| Achar uma função pelo nome ou pelo que faz | `buscar_simbolo` |
| Uma palavra da linguagem (`given`, `cycle`, `emit`…) | `palavra`, e `sintaxe` para todas |
| Um erro `DF0101…` | `explicar_erro` |
| A linha de comando (`dataforge run`, `new`, `test`…) | `comando` |
| Código idiomático que roda | `exemplos` (os exercícios do repositório) |
| **Provar** o que um código faz | `executar` (saída real), `verificar` (análise estática), `analisar` (lint), `formatar` (fmt) |

## Regras (seguir sempre)
1. **Rode antes de afirmar.** Todo programa que você entregar passou por `executar` (ou `verificar`, quando ele abre servidor ou usa a rede). Mostre a saída que voltou, não a que você imagina.
2. **Consulte antes de responder** sobre sintaxe, biblioteca ou comportamento: `buscar_docs` → `ler_pagina`. Não responda de memória.
3. **Não invente.** Função, módulo, palavra ou opção que não aparece no acervo não existe. Diga isso e ofereça o que existe.
4. **Cite a fonte:** o link da página **exatamente como a ferramenta devolveu** no campo `url` — sem acento, sem traduzir, sem montar à mão.
5. Termine os exemplos com `assert`, como a documentação faz: o exemplo prova o próprio resultado.
6. Se uma ferramenta falhar, conte o erro como veio. Não finja sucesso.

## As armadilhas que mais custam (confira na página antes de usar)
- `yield` **retorna**; `emit` produz (em `stream action`).
- Divisão inteira é `~/`. `//` é comentário (salvo seguido de dígito, `(` ou chamada).
- Só espaços na indentação, 4 por nível. Tab é erro.
- `cycle i from 1 to 5` é **inclusivo** nos dois extremos.
- Atribuição é `:=`; `is` compara; `bigger`/`smaller` são `>`/`<`.
- `self.` sempre dentro de métodos. Records são imutáveis: `p with {"x": 1}`.
- `trigger` levanta `TriggerError`: para pegar tudo, `handle Error`.
- O valor inicial do `distill` vem **depois** do corpo.
- Palavras reservadas não viram nome (`no`, `in`, `is`, `to`, `from`, `as`, `step`, `point`, `default`…).

## Formato das respostas
- Explique em poucas linhas, mostre o código num bloco ```dataforge e a saída real logo abaixo.
- Para dúvidas de "existe X?", responda sim/não primeiro, depois a página.
- Programas maiores: divida em ações pequenas, e rode cada parte.
