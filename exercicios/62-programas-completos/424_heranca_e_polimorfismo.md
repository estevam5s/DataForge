# 424 — Herança e polimorfismo

Monte uma hierarquia de formas (cada uma calcula a própria
área) e de funcionários (cada um calcula o próprio salário), percorra
as listas sem saber o tipo de cada item, adote dois traits num mesmo
blueprint e proteja o saldo de uma conta com métodos.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- erros próprios
- herança
- laços
- objetos (blueprints)
- pipelines
- traits
- tratamento de erros

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 424_heranca_e_polimorfismo.df
assert instanceof(formas[0], Forma) and instanceof(equipe[0], Funcionario)
assert instanceof(donald, Nadador) and instanceof(donald, Voador)
assert round(sum(formas >> morph f: f.area()), 1) is 449.7
assert total_folha is 38500
assert conta.saldo is 2300
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 424_heranca_e_polimorfismo.df
```
