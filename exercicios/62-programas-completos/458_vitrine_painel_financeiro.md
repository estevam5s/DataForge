# 458 — Vitrine — um painel financeiro de verdade

Este arquivo existe para responder uma pergunta concreta: dá para
montar, em DataForge, o painel denso que hoje se monta em
Streamlit ou numa planilha — barra de navegação no topo, coluna de
indicadores, rosca com o total no meio, barras deitadas de
planejado contra realizado, linha do acumulado contra o previsto e
barras empilhadas por grupo?

Dá, e sem nenhuma dependência: todo gráfico aqui é SVG escrito no
servidor, e o cliente inteiro são uns poucos kilobytes.

Para ver no navegador:
dataforge vitrine dev exercicios/62-programas-completos/458_vitrine_painel_financeiro.df

ou, sem o comando do framework (o '--' separa o que é do programa
do que é do 'dataforge'):
dataforge run exercicios/62-programas-completos/458_vitrine_painel_financeiro.df -- --servir

Sem esse argumento ele roda os próprios testes e termina — que é o
que faz este arquivo entrar na suíte.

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

```dataforge trecho de 458_vitrine_painel_financeiro.df
assert not t.falhou()
assert t.quantos("indicador") is 6
assert t.quantos("painel") is 8
assert t.quantos("grafico") is 8
assert t.quantos("grade") is 1
assert t.existe("barra_superior")
assert "1,1 mi" in rosca.props["centro"]["valor"]
assert "stroke-dasharray" in desenho
assert "componente desconhecido" not in desenho
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 458_vitrine_painel_financeiro.df
```
