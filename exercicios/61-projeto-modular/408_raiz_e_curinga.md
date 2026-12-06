# 408 — `@/` e `adopt * from`

## `@/` — a partir da raiz do projeto

`@/lib/precos` começa na pasta do `forge.toml` (sem `forge.toml`, na pasta
do programa principal), como o alias `@/` do TypeScript. Um arquivo fundo
em `src/a/b/` deixa de escrever `../../../lib/precos` — que quebra a cada
pasta movida — e continua valendo quando o programa é rodado de outro
diretório.

O nome pontuado também acha a raiz: `adopt lib.precos as P` procura na
pasta do arquivo, depois na raiz do projeto, depois no diretório atual.

## `adopt * from` — todo nome exportado, no escopo

```dataforge
adopt * from @/lib/precos/regras
adopt {_arredondar} from @/lib/precos/regras
```

O `*` nunca traz nome que começa com `_`, como o `import *` do Python —
quem precisa de um interno pede pelo nome. Use o `*` em teste e em script,
onde a origem de cada nome é óbvia; em código de projeto, o apelido
(`P.subtotal`) diz de onde cada nome veio.

## O módulo é o arquivo

`P.subtotal(item)` e o `subtotal(item)` trazido pelo `*` são **a mesma
ação**: o cache de módulos é pelo caminho real, não pelo texto do
`adopt`. Dois arquivos em pastas diferentes que pedem `./config` recebem,
cada um, o seu.
