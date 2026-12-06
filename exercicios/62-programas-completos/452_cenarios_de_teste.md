# 452 — Cenários de teste com o Crucible

Os matchers respondem "o valor e o esperado?". Este arquivo
demonstra as quatro ferramentas que respondem uma pergunta
anterior: EM QUE MUNDO o codigo esta rodando?

corrida          duas threads na mesma variavel
relogio          o tempo que anda quando voce manda
servidor_falso   um HTTP que voce controla
contrato         o mesmo teste valendo para duas implementacoes
mutar            e o teste, testa mesmo?

dataforge run exercicios/62-programas-completos/452_cenarios_de_teste.df

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- constantes
- decisões
- funções anônimas
- laços
- módulos
- objetos (blueprints)
- traits
- tratamento de erros

Os módulos que ele adota: `Arcane.Concurrent`, `Arcane.Crucible`, `Arcane.IO`, `Arcane.OS`, `Arcane.Time`, `Arcane.Web`.

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 452_cenarios_de_teste.df
```
