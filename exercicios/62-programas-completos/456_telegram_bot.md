# 456 — Arcane.Telegram — um bot completo, testado sem token e sem rede

Este arquivo responde a uma pergunta concreta: da para escrever um
bot de Telegram de verdade em DataForge — comandos, botoes,
conversa com estado, midia, middleware e tratamento de erro — e
ainda ter teste automatizado dele?

Da, e o teste e a parte mais importante: um bot que so pode ser
testado conversando com ele no celular nao tem teste nenhum.

Para conversar com ele de verdade:
export TELEGRAM_TOKEN="123456:AAH..."   # do @BotFather
dataforge telegram run exercicios/62-programas-completos/456_telegram_bot.df

Sem o token ele roda os proprios testes e termina — que e o que faz
este arquivo entrar na suite junto com os outros.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- constantes
- decisões
- módulos
- pipelines

Os módulos que ele adota: `Arcane.Telegram`.

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 456_telegram_bot.df
assert "Ola, Ana" in t.ultima()
assert len(teclado["inline_keyboard"]) is 4
assert t.quantas("answerCallbackQuery") is 2
assert len(t.estado("carrinho")) is 2
assert "14.5" in t.ultima()
assert "R$ 6\\.5" in t.ultima()
assert "endereco" in t.ultima()
assert "numero" in t.ultima()
assert "referencia" in t.ultima()
assert "Pedido confirmado" in t.ultima()
assert t.estado("__conversa__") is void
assert t.estado("carrinho") is void
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 456_telegram_bot.df
```
