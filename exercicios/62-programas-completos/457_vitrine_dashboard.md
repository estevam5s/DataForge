# 457 — Vitrine — um painel de vendas completo

O programa roda de cima para baixo e vira uma página web. A cada
clique ele roda DE NOVO, inteiro, e o estado da sessão sobrevive —
é o que permite escrever sem callback e sem pensar em qual pedaço
da tela atualizar.

Para ver no navegador:
dataforge vitrine dev exercicios/62-programas-completos/457_vitrine_dashboard.df

ou, sem o comando do framework (o '--' separa o que e do programa
do que e do 'dataforge'):
dataforge run exercicios/62-programas-completos/457_vitrine_dashboard.df -- --servir

Sem esse argumento, ele roda os proprios testes e termina, que e o
que faz este arquivo entrar na suite.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- constantes
- decisões
- laços
- módulos
- pipelines

Os módulos que ele adota: `Arcane.Vitrine`.

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 457_vitrine_dashboard.df
assert t.existe("titulo")
assert t.quantos("metrica") is 4
assert "Dashboard de Vendas" in t.texto()
assert t.quantos("grafico") is 4
assert "<svg" in t.html()
assert "<path" in t.html()
assert t.metrica("Receita") is not antes
assert t.quantos("frame") is 1
assert t.quantos("frame") is 0
assert len(escondidas) is 2
assert not t.falhou()
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 457_vitrine_dashboard.df
```
