# Exercicio 459 — `parallel processos:`, o parallel que usa os núcleos

## Enunciado

Conte os números primos até 120 mil dividindo a faixa em quatro pedaços, cada
um num processo, e confira que a soma dos pedaços é a mesma contagem feita de
uma vez, em série.

## Por que existe

O `parallel:` comum roda cada instrução numa **thread**, e duas threads do
Python não fazem conta ao mesmo tempo (o GIL; ver o exercício 238). Para usar
os núcleos era preciso sair da sintaxe da linguagem e chamar
`P.map_processos`. Agora a forma é a mesma do `parallel`, com uma palavra a
mais:

```dataforge
parallel processos:
    a := contar_primos(1, 30000)
    b := contar_primos(30001, 60000)
```

## As regras

| Regra | Por quê |
|---|---|
| cada linha é `nome := acao(args)` ou `acao(args)` | o que atravessa para o outro processo é a **declaração** da ação e os argumentos (`travessia.py`); um `out` solto não tem declaração para enviar, e é recusado na leitura |
| os argumentos são avaliados **antes**, em ordem | um argumento com efeito não pode depender de qual processo chegou primeiro |
| o bloco espera **todas** | como o `parallel` comum: depois dele, os nomes valem |
| um erro viaja até o `handle`, os demais em `e.outros` | o mesmo contrato do `parallel` de threads |
| `processos` é palavra **contextual** | só conta entre `parallel` e `:`; `processos := 3` continua valendo |

Medido numa máquina de 10 núcleos, quatro faixas até 240 mil: **3,9 s** em
processos contra **11,5 s** em série (2,9×). O ganho não chega a 4× porque
cada processo começa do zero (importa o interpretador) e porque as faixas
mais altas custam mais que as baixas.

## Quando NÃO usar

Para trabalho que **espera** (rede, disco, banco), use o `parallel:` comum:
threads esperam juntas sem pagar a partida de um processo.

## Como rodar

```bash
dataforge run exercicios/63-processos-e-pontes/459_parallel_em_processos.df
```
