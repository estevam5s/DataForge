# Arquivos, CSV, JSON e datas

A Parte IV apresenta a biblioteca padrão aplicada a problemas reais.
Este capítulo começa pelo básico de quase todo sistema: ler e gravar
arquivos, trocar dados nos formatos mais comuns (texto, CSV e JSON),
conversar com o sistema operacional e lidar com datas.

## Arquivos de texto

O módulo `Arcane.IO` concentra as operações com arquivos. As três mais
usadas gravam, acrescentam e leem um arquivo inteiro:

```dataforge
adopt Arcane.IO as IO

IO.write("diario.txt", "05/12: comecei o capítulo {{cap:22-arquivos-e-dados}}\n")
IO.append("diario.txt", "05/12: aprendi a gravar arquivos\n")
conteudo := IO.read("diario.txt")
out conteudo
out "linhas:", len(conteudo.lines())
```

`write` cria o arquivo (ou substitui o que havia); `append` acrescenta
ao fim. Os arquivos são lidos e gravados em UTF-8, a codificação que
cobre todos os acentos e símbolos.

Os caminhos relativos, como `"diario.txt"`, partem da **pasta atual**,
aquela em que o programa foi iniciado. Para montar caminhos sem se
preocupar com a barra de cada sistema operacional (`/` no Linux e no
macOS, `\` no Windows), use `IO.join`:

```dataforge
adopt Arcane.IO as IO

caminho := IO.join("dados", "2026", "vendas.csv")
out caminho
out IO.basename(caminho), IO.dirname(caminho), IO.ext(caminho)
```

### Perguntar antes, ou tratar o erro

Ler um arquivo que não existe é um erro. Há duas formas de lidar com
isso, e a escolha depende de a ausência ser normal ou excepcional:

```dataforge
adopt Arcane.IO as IO

// a ausência é normal: pergunte antes
given IO.exists("preferencias.txt"):
    out IO.read("preferencias.txt")
otherwise:
    out "sem preferências salvas; usando o padrão"

// a ausência é um problema: trate o erro
monitor:
    dados := IO.read("obrigatorio.txt")
handle Error as e:
    out "não foi possível ler:", e.type
```

### Pastas

```dataforge
adopt Arcane.IO as IO

IO.mkdir("relatorios/2026")
IO.write(IO.join("relatorios", "2026", "janeiro.txt"), "total: 100")
IO.write(IO.join("relatorios", "2026", "fevereiro.txt"), "total: 140")
out sorted(IO.list_dir(IO.join("relatorios", "2026")))
out IO.is_dir("relatorios"), IO.is_file("relatorios")
out IO.size(IO.join("relatorios", "2026", "janeiro.txt")), "bytes"
```

`mkdir` cria as pastas intermediárias que faltarem, e não reclama se a
pasta já existe. `list_dir` devolve os nomes na ordem do sistema de
arquivos, que não é garantida; por isso o exemplo ordena.

| Função | Faz |
|---|---|
| `read`, `write`, `append` | arquivo de texto inteiro |
| `read_bytes`, `write_bytes` | arquivo binário |
| `exists`, `is_file`, `is_dir`, `size` | perguntas |
| `mkdir`, `list_dir`, `remove_tree` | pastas |
| `copy`, `rename`, `delete` | mover e apagar |
| `join`, `basename`, `dirname`, `ext`, `abs` | caminhos |

### Arquivos grandes: linha a linha

`IO.read` carrega o arquivo inteiro na memória. Para um arquivo de vários
gigabytes, isso não cabe. `IO.open` devolve um arquivo aberto, que pode
ser percorrido linha a linha, e deve ser fechado; o `defer` do capítulo
10 garante isso:

```dataforge
adopt Arcane.IO as IO

IO.write("acessos.log", "GET /\nPOST /login\nGET /produtos\nGET /\n")

action contar_gets(caminho):
    arquivo := IO.open(caminho, "r")
    defer arquivo.close()
    total := 0
    cycle linha in arquivo:
        given linha.startswith("GET"):
            total += 1
    yield total

out contar_gets("acessos.log")
```

## CSV

**CSV** (*comma-separated values*) é o formato de planilha mais simples:
uma linha por registro, valores separados por vírgula, e em geral uma
primeira linha com os nomes das colunas. Todo sistema de planilha
exporta e importa CSV.

```csv arquivo=vendas.csv
data,loja,produto,quantidade,preco
2026-01-03,Centro,café,2,18.90
2026-01-03,Praia,pão,12,0.75
2026-01-04,Centro,café,1,18.90
2026-01-04,Centro,suco,3,7.50
2026-01-05,Praia,café,4,18.90
```

`IO.read_csv(caminho, yes)` lê com cabeçalho e devolve uma lista de
vaults, um por linha, com os nomes das colunas como chaves:

```dataforge
adopt Arcane.IO as IO

vendas := IO.read_csv("vendas.csv", yes)
out len(vendas), "linhas"
out vendas[0]
out typeof(vendas[0]["preco"])
```

Repare que os valores chegam como **texto**: um arquivo CSV não diz que
"18.90" é um número. Converter os campos é o primeiro passo depois de
ler, e é o lugar certo para validar. O preço vira `Decimal` com
`Dec.de(texto)`, do módulo `Arcane.Decimal`, que constrói o valor
exato a partir do texto:

```dataforge
adopt Arcane.IO as IO
adopt Arcane.Decimal as Dec

record Venda:
    data: String
    loja: String
    produto: String
    quantidade: Integer
    preco: Decimal

action ler_vendas(caminho):
    resultado := []
    cycle linha in IO.read_csv(caminho, yes):
        quantidade := int(linha["quantidade"])
        preco := Dec.de(linha["preco"])
        resultado.append(Venda(linha["data"], linha["loja"],
                               linha["produto"], quantidade, preco))
    yield resultado

vendas := ler_vendas("vendas.csv")
por_loja := {}
cycle v in vendas:
    por_loja[v.loja] := (por_loja[v.loja] ?? 0.00d) + v.preco * v.quantidade
cycle loja, total in por_loja:
    out $"{loja:<8} R$ {total}"
```

Gravar é o caminho inverso: `IO.write_csv` recebe uma lista de vaults e
escreve o cabeçalho a partir das chaves.

```dataforge
adopt Arcane.IO as IO

resumo := [
    {"produto": "café", "total": 132.30},
    {"produto": "pão", "total": 9.00},
]
IO.write_csv("resumo.csv", resumo)
out IO.read("resumo.csv")
```

## JSON

**JSON** é o formato de troca de dados da web: APIs, arquivos de
configuração, bancos de documentos. Ele tem objetos (que viram vaults),
listas (clusters), textos, números, booleanos e nulo (que vira `void`).
A correspondência com os tipos do DataForge é direta:

| JSON | DataForge |
|---|---|
| `{"a": 1}` | `Vault` |
| `[1, 2]` | `Cluster` |
| `"texto"` | `String` |
| `42`, `3.14` | `Integer`, `Float` |
| `true`, `false` | `yes`, `no` |
| `null` | `void` |

```dataforge
adopt Arcane.IO as IO

config := {
    "servidor": {"porta": 8080, "host": "0.0.0.0"},
    "debug": no,
    "administradores": ["ana", "bruno"],
}
IO.write_json("config.json", config)
out IO.read("config.json")

lido := IO.read_json("config.json")
out lido["servidor"]["porta"] + 1
out lido["administradores"]
```

Para converter entre texto e valor sem passar por arquivo (por exemplo,
o corpo de uma resposta HTTP), `to_json` e `from_json` são embutidas:

```dataforge
texto := to_json({"id": 7, "tags": ["novo"], "pago": yes, "cupom": void})
out texto
valor := from_json("[1, 2.5, true, null, {\"x\": \"y\"}]")
out valor
out typeof(valor[4])
```

Dados que chegam em JSON costumam ser convertidos em records logo na
entrada, com validação, como mostrou o capítulo {{cap:11-records-e-enums}}. Para formatos mais
exigentes, `Arcane.Serialization` lê e grava também TOML, XML,
INI e linhas de JSON.

## O sistema operacional

`Arcane.OS` pergunta coisas ao sistema operacional e ao processo:

```dataforge
adopt Arcane.OS as OS

out typeof(OS.name())
out OS.cpu_count() bigger 0
out OS.get_env("VARIAVEL_QUE_NAO_EXISTE") ?? "não definida"
OS.set_env("MODO", "teste")
out OS.get_env("MODO")
OS.unset_env("MODO")
out OS.has_env("MODO")
```

**Variáveis de ambiente** são a forma padrão de configurar um programa
sem mudar o código: a senha do banco, a porta do servidor, o modo de
execução. Uma regra de segurança importante: segredos (senhas, chaves de
API) devem vir do ambiente ou de um arquivo fora do controle de versão,
**nunca** escritos no código.

### Argumentos da linha de comando

Um programa chamado como `dataforge run relatorio.df janeiro --pdf`
recebe os argumentos em `OS.argv()`. Para programas com muitas opções,
o módulo `Arcane.Cli` interpreta opções, gera a ajuda e valida, e o
modelo `dataforge new cli` cria um programa de linha de comando completo.

### Ler o que o usuário digita

`input(mensagem)` mostra a mensagem e devolve a linha digitada, como
texto. No fim da entrada (por exemplo, quando o programa recebe dados por
um *pipe* e eles acabam), devolve `void`, o que permite ler até o fim
com `??`:

```text
nome := input("Seu nome: ") ?? ""
idade := int(input("Sua idade: ") ?? "0")
```

## Datas e horas

Datas parecem simples e são um dos temas mais traiçoeiros da
programação: meses com tamanhos diferentes, anos bissextos, fusos
horários, horário de verão, formatos diferentes em cada país. O módulo
`Arcane.Time` trata tudo isso:

```dataforge
adopt Arcane.Time as T

d := T.date(2026, 12, 5)
out T.to_br(d)
out T.weekday_name(d), T.month_name(d)
out T.to_br(T.add_days(d, 30))
out T.days_between(d, T.date(2027, 1, 1)), "dias até o ano novo"
out T.is_leap_year(2028), T.days_in_month(2026, 2)
out T.is_weekend(d)
```

`T.now()` devolve o instante atual e `T.today()` a data de hoje. Como
mudam a cada execução, eles não aparecem nos exemplos deste livro, cujas
saídas precisam ser reprodutíveis. Esse é um conselho que vale também
para os seus testes: uma ação que precisa de "hoje" deve **recebê-lo**
como parâmetro, para que o teste possa fixar a data.

```dataforge
adopt Arcane.Time as T

action dias_para_vencer(vencimento, hoje):
    yield T.days_between(hoje, vencimento)

hoje_fixo := T.date(2026, 12, 5)
out dias_para_vencer(T.date(2026, 12, 20), hoje_fixo)
```

## Juntando: um relatório de vendas

Um programa completo: lê o CSV de vendas, calcula totais por produto e
por dia, e grava um relatório em JSON e outro em texto.

```dataforge
adopt Arcane.IO as IO
adopt Arcane.Decimal as Dec

vendas := IO.read_csv("vendas.csv", yes)

por_produto := {}
por_dia := {}
cycle v in vendas:
    valor := int(v["quantidade"]) * Dec.de(v["preco"])
    produto, dia := v["produto"], v["data"]
    por_produto[produto] := (por_produto[produto] ?? 0.00d) + valor
    por_dia[dia] := (por_dia[dia] ?? 0.00d) + valor

total := sum(por_produto.values())
relatorio := {
    "total": str(total),
    "por_produto": {p: str(t) cycle p, t in por_produto},
    "melhor_dia": max(por_dia.keys(), lambda d: por_dia[d]),
}
IO.write_json("relatorio.json", relatorio)

linhas := ["RELATÓRIO DE VENDAS", "=" * 30]
cycle produto in sorted(por_produto.keys(), lambda p: -por_produto[p]):
    linhas.append($"{produto:<12} R$ {por_produto[produto]:>8}")
linhas.append("-" * 30)
linhas.append($"{"TOTAL":<12} R$ {total:>8}")
IO.write("relatorio.txt", "\n".join(linhas) + "\n")

out IO.read("relatorio.txt")
out "melhor dia:", IO.read_json("relatorio.json")["melhor_dia"]
```

Os valores decimais são gravados no JSON como texto (`str(total)`): o
JSON só tem números de ponto flutuante, e gravar dinheiro como `Float`
reintroduziria a imprecisão que o `Decimal` evitou.

## Na prática: de JSON para um relatório em CSV

Um caso de todo dia: uma API devolve pedidos em JSON, e a área financeira
quer uma planilha com o total por mês. O programa lê, agrega e escreve,
usando as três peças do capítulo:

```dataforge
adopt Arcane.IO as IO
adopt Arcane.Serialization as S

IO.write("pedidos.json", S.to_json([
    {"id": 1, "data": "2026-01-15", "total": 120.0},
    {"id": 2, "data": "2026-01-28", "total": 80.5},
    {"id": 3, "data": "2026-02-03", "total": 210.0},
    {"id": 4, "data": "2026-02-19", "total": 99.9},
    {"id": 5, "data": "2026-03-07", "total": 45.0},
]))

pedidos := S.from_json(IO.read("pedidos.json"))
por_mes := {}
cycle p in pedidos:
    mes := p["data"][:7]
    atual := por_mes[mes] ?? {"mes": mes, "pedidos": 0, "total": 0.0}
    atual["pedidos"] += 1
    atual["total"] := round(atual["total"] + p["total"], 2)
    por_mes[mes] := atual

IO.write_csv("por_mes.csv", values(por_mes))
out IO.read("por_mes.csv")
```

O arquivo CSV gerado abre em qualquer planilha. Repare que o mês sai do
**texto** da data (`p["data"][:7]`): datas no formato ISO
(`AAAA-MM-DD`) têm a propriedade útil de que os seus prefixos são o ano e
o mês, e de que a ordem alfabética coincide com a ordem do tempo.

## Resumo

- `Arcane.IO`: `read`, `write`, `append` para texto; `open` com `defer`
  para arquivos grandes; `join` e companhia para caminhos.
- `read_csv(caminho, yes)` devolve vaults com valores **em texto**:
  converta e valide na entrada.
- `read_json`/`write_json` e `from_json`/`to_json` convertem entre JSON
  e os tipos do DataForge.
- `Arcane.OS` dá acesso a variáveis de ambiente e informações do
  sistema; segredos vêm do ambiente, nunca do código.
- `Arcane.Time` faz contas de datas; ações que dependem de "hoje" devem
  recebê-lo como parâmetro.

## Para revisar

1. Por que o formato ISO de datas facilita agrupar por mês?
2. Qual a diferença entre ler um CSV com `IO.read_csv` e com o Quadro?
3. Que cuidado tomar ao escrever um arquivo que outro programa vai ler?

## Exercícios

1. Escreva um programa que conte as palavras de um arquivo de texto e
   grave as dez mais frequentes num CSV.
2. Leia um CSV de alunos e notas, calcule a média de cada um e grave um
   JSON com os aprovados e os reprovados.
3. Escreva um "diário" que acrescente uma linha com a data recebida como
   parâmetro e uma mensagem a um arquivo.
4. Calcule quantos dias úteis (segunda a sexta) há entre duas datas.
5. Leia um arquivo de configuração JSON com valores padrão para as chaves
   que faltarem, usando o espalhamento de vaults.
