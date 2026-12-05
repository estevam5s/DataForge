# 402 — Laço com rótulo

## O problema

Sair de dois laços de uma vez exigia uma variável-bandeira:

```dataforge
achou := no
cycle linha in matriz:
    cycle v in linha:
        given v bigger 8:
            achou := yes
            halt
    given achou:
        halt
```

## A forma

```dataforge
cycle linha in matriz as linhas:
    cycle v in linha:
        given v bigger 8: halt linhas
```

`as nome` vem antes do `:` em `cycle … in`, `cycle … from … to`,
`persist` e `perform`. `halt nome` sai do laço nomeado; `skip nome` vai
para a próxima volta dele.

## O que o `check` cobra

| Escrito | Diagnóstico |
|---|---|
| `halt linha` sem laço `linha` em volta | erro `rotulo-desconhecido`, com "você quis dizer 'linhas'?" |
| dois laços aninhados com o mesmo rótulo | aviso `rotulo-repetido` — o de dentro venceria |
| `halt` numa ação declarada dentro de um laço | erro: um salto não atravessa a ação |

## Como funciona por dentro

`halt fora` levanta um sinal que **não** é o `halt` comum. Os laços de
dentro só capturam o comum, então o rotulado passa por eles até o laço
nomeado, que o converte num `halt` normal — e ele já sabe tratar. Os
treze pontos do interpretador que tratam `halt` não mudaram.
