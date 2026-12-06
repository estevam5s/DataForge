# 414 — Blueprints e objetos

Crie objetos a partir de blueprints, guarde estado por
instância e por blueprint (static), use herança com 'extends' e monte
uma lista de tarefas, conferindo o estado de cada objeto no fim.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- ações
- decisões
- herança
- laços
- membros estáticos
- objetos (blueprints)

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 414_blueprints_e_objetos.df
assert a.contagem is 3 and b.contagem is 1 and Contador.total is 2
assert instanceof(circulo, Forma) and instanceof(retangulo, Forma)
assert round(circulo.area(), 2) is 78.54 and retangulo.area() is 24
assert concluiu and not nao_existe
assert tarefas.feitas is ["Aprender DataForge"] and len(tarefas.pendentes) is 2
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 414_blueprints_e_objetos.df
```
