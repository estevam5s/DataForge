# Texto

Quase todo programa lê, transforma e produz texto: nomes de clientes,
linhas de um arquivo, mensagens para o usuário, relatórios. Este
capítulo apresenta o tipo `String` em profundidade: como escrever textos,
como montar textos com valores dentro, como recortar, procurar,
substituir e dividir, e como formatar números para leitura humana.

## Escrevendo textos

Um texto é escrito entre aspas duplas ou simples. Dentro dele, a barra
invertida introduz uma **sequência de escape**, para os caracteres que
não dá para digitar diretamente:

| Escape | Significa |
|---|---|
| `\n` | quebra de linha |
| `\t` | tabulação |
| `\"` e `\'` | as próprias aspas |
| `\\` | uma barra invertida |

```dataforge
out "Primeira linha\nSegunda linha"
out "Coluna A\tColuna B"
out "Ele disse \"olá\" e saiu."
out "C:\\Usuarios\\ana"
```

Um texto simples não pode atravessar linhas. Para textos longos, como
uma consulta SQL ou um modelo de e-mail, use **três aspas**, que
preservam as quebras de linha exatamente como escritas:

```dataforge
consulta := """
SELECT nome, total
FROM pedidos
WHERE total > 100
"""
out consulta
```

## Interpolação

Montar um texto com valores dentro é tão comum que tem uma sintaxe
própria. Um `$` antes das aspas liga a **interpolação**: tudo o que está
entre chaves é avaliado como expressão, e o resultado é posto no lugar.

```dataforge
nome := "Ana"
itens := 3
total := 47.5
out $"{nome} comprou {itens} itens, total de {total} reais."
out $"Em maiúsculas: {nome.upper()}; dobro do total: {total * 2}"
```

Qualquer expressão cabe nas chaves: contas, chamadas, acessos a
coleções. Dentro delas as aspas são as normais, mesmo dentro do texto
interpolado:

```dataforge
pessoa := {"nome": "Bruno", "cidade": "Recife"}
out $"{pessoa["nome"]} mora em {pessoa["cidade"]}."
```

Para escrever uma chave literal num texto interpolado, dobre-a: `{{` e
`}}`.

```dataforge
out $"Use {{nome}} no modelo para inserir o nome."
```

A interpolação também funciona com três aspas, o que é a forma natural
de escrever modelos de mensagem:

```dataforge
cliente := "Carla"
pedido := 1042
mensagem := $"""
Olá, {cliente}!
Seu pedido {pedido} foi enviado.
Obrigado pela compra.
"""
out mensagem
```

### Formatação dentro da interpolação

Depois da expressão, um dois-pontos introduz um **especificador de
formato**, que controla casas decimais, alinhamento, largura e
separadores:

| Formato | Efeito | Exemplo | Resultado |
|---|---|---|---|
| `.2f` | duas casas decimais | `{3.14159:.2f}` | `3.14` |
| `>8` | alinhado à direita em 8 colunas | `{42:>8}` | `      42` |
| `<8` | alinhado à esquerda | `{"ab":<8}` | `ab      ` |
| `^8` | centralizado | `{"ab":^8}` | `   ab   ` |
| `,` | separador de milhar | `{1234567:,}` | `1,234,567` |
| `.1%` | porcentagem | `{0.256:.1%}` | `25.6%` |
| `05d` | zeros à esquerda | `{7:05d}` | `00007` |

Combinados, eles montam tabelas alinhadas:

```dataforge
produtos := [
    ["Café", 18.9, 3],
    ["Pão de queijo", 4.5, 12],
    ["Suco", 7.25, 2],
]
out $"{"Produto":<15}{"Preço":>8}{"Qtd":>5}{"Total":>9}"
out "-" * 37
cycle p in produtos:
    out $"{p[0]:<15}{p[1]:>8.2f}{p[2]:>5}{p[1] * p[2]:>9.2f}"
```

O separador de milhar do formato usa a vírgula, como em inglês. Para o
padrão brasileiro, com ponto no milhar e vírgula nos centavos, use o
módulo `Arcane.Text`, apresentado mais adiante neste capítulo.

### Interpolação e `void`

Ao contrário do `+`, que recusa somar `void` a um texto, a interpolação
mostra o que houver, inclusive `void`. Isso é deliberado: `$"{x}"` é um
pedido explícito para exibir um valor, útil em mensagens de log e
depuração.

```dataforge
telefone := void
out $"Telefone: {telefone}"
out $"Telefone: {telefone ?? "não informado"}"
```

Num texto que vai para um cliente, a segunda forma é a correta.

## Textos são sequências

Um texto é uma sequência de caracteres, e cada caractere tem uma posição,
começando do **zero**. A posição se lê com colchetes, e posições
negativas contam do fim:

```dataforge
palavra := "DataForge"
out palavra[0], palavra[1], palavra[4]
out palavra[-1], palavra[-2]
out len(palavra)
```

Contar a partir do zero é a convenção de quase todas as linguagens. O
primeiro caractere está na posição 0, e o último na posição
`len(texto) - 1`, ou simplesmente `-1`.

### Fatias

Uma **fatia** (*slice*) recorta um pedaço do texto: `texto[inicio:fim]`
pega do `inicio` até antes do `fim`. Omitir um dos lados significa "desde
o começo" ou "até o fim", e um terceiro número define o passo:

```dataforge
s := "DataForge"
out s[0:4]     # posições 0, 1, 2, 3
out s[4:]      # da 4 até o fim
out s[:4]      # do começo até a 3
out s[-5:]     # os cinco últimos
out s[::2]     # um sim, um não
out s[::-1]    # de trás para frente
```

O fim é **exclusivo**: `s[0:4]` tem quatro caracteres, as posições de 0 a
3. A vantagem dessa convenção é que `s[:n]` e `s[n:]` juntos formam o
texto inteiro, sem sobra nem repetição, e `fim - inicio` é o tamanho da
fatia.

### Percorrendo os caracteres

Um laço `cycle` sobre um texto visita cada caractere, em ordem:

```dataforge
vogais := 0
cycle c in "programação":
    given c in "aeiouáãéêíóõú":
        vogais += 1
out vogais
```

### Textos são imutáveis

Um texto não pode ser modificado depois de criado. Toda operação que
"muda" um texto, como `upper` ou `replace`, devolve um texto **novo** e
deixa o original intacto. Tentar escrever numa posição é um erro:

```dataforge encerra=1
s := "gato"
s[0] := "p"
```

Para "trocar" a primeira letra, monta-se um texto novo:

```dataforge
s := "gato"
s := "p" + s[1:]
out s
```

A imutabilidade parece uma restrição, mas é uma garantia: um texto
passado para uma ação nunca é alterado por ela, e um texto pode ser usado
com segurança como chave de um vault.

## Os métodos de texto

Um **método** é uma operação que pertence a um valor e é chamada com um
ponto: `nome.upper()`. Os textos têm dezenas de métodos; estes são os
mais usados.

### Maiúsculas, minúsculas e espaços

```dataforge
s := "  Olá, Mundo  "
out "[" + s.strip() + "]"
out "[" + s.lstrip() + "]", "[" + s.rstrip() + "]"
out s.upper()
out s.lower()
out "maria da silva".title()
out "PEDIDO ENVIADO".capitalize()
```

`strip` remove espaços (e quebras de linha) das duas pontas, e é o
primeiro tratamento a aplicar em qualquer texto que veio de fora: o que
uma pessoa digita quase sempre tem um espaço sobrando.

### Procurar

```dataforge
frase := "o rato roeu a roupa do rei de roma"
out frase.startswith("o rato"), frase.endswith("roma")
out "roupa" in frase
out frase.find("ro"), frase.rfind("ro")
out frase.find("xyz")
out frase.count("ro")
```

`find` devolve a posição da primeira ocorrência, ou `-1` se não achar;
`rfind` procura a partir do fim. `count` conta as ocorrências sem
sobreposição.

### Substituir

```dataforge
cpf := "123.456.789-09"
so_digitos := cpf.replace(".", "").replace("-", "")
out so_digitos
out "banana".replace("a", "o")
```

Como `replace` devolve um texto novo, as chamadas podem ser encadeadas,
uma aplicada sobre o resultado da anterior.

### Dividir e juntar

`split` divide um texto num **separador** e devolve uma lista com os
pedaços. `join` faz o inverso: junta uma lista de textos, pondo o
separador entre eles. O `join` é chamado **no separador**:

```dataforge
linha := "Ana;31;Recife;professora"
campos := linha.split(";")
out campos
out campos[0], campos[2]
out " | ".join(campos)
out ", ".join(["maçã", "pera", "uva"])
```

Sem argumento, `split` divide no espaço simples, e dois espaços seguidos
produzem um pedaço vazio entre eles. Para quebrar um texto em
**palavras**, ignorando espaços repetidos, use `words`; para quebrá-lo em
**linhas**, `lines`:

```dataforge
texto := "  um   texto  com espaços  "
out texto.words()
out "primeira\nsegunda\nterceira".lines()
```

### Completar e alinhar

```dataforge
out "7".zfill(3)
out "abc".pad_start(6, ".")
out "abc".pad_end(6, ".")
out "título".center(14, "=")
```

### Uma tabela de referência

| Método | Faz |
|---|---|
| `upper()`, `lower()`, `title()`, `capitalize()` | troca a caixa |
| `strip()`, `lstrip()`, `rstrip()` | tira espaços das pontas |
| `startswith(x)`, `endswith(x)` | começa/termina com `x`? |
| `find(x)`, `rfind(x)` | posição de `x`, ou -1 |
| `count(x)` | quantas vezes `x` aparece |
| `replace(a, b)` | troca `a` por `b` |
| `split(sep)`, `words()`, `lines()` | divide em lista |
| `sep.join(lista)` | junta uma lista |
| `zfill(n)`, `pad_start(n, c)`, `pad_end(n, c)`, `center(n, c)` | completa até `n` caracteres |
| `isdigit()`, `isalpha()`, `isspace()`, `isupper()`, `islower()` | perguntas sobre o conteúdo |
| `chars()` | a lista de caracteres |
| `reverse()` | o texto de trás para frente |

Muitos métodos também existem como funções embutidas, com o texto como
primeiro argumento: `upper(s)` é o mesmo que `s.upper()`. As duas formas
são equivalentes, e a de método costuma ler melhor numa cadeia.

## Caracteres e códigos

Cada caractere tem um **código** numérico no padrão Unicode, que cobre
praticamente todos os sistemas de escrita do mundo. `ord` dá o código de
um caractere, e `char` dá o caractere de um código:

```dataforge
out ord("A"), ord("a"), ord("ã")
out char(65), char(9731)
```

Os códigos explicam a ordem em que os textos são comparados e
ordenados: `"Z"` (90) vem antes de `"a"` (97), e `"á"` (225) vem depois
de `"z"` (122). Por isso a ordenação direta de nomes em português sai
estranha:

```dataforge
nomes := ["Érico", "ana", "Bruno", "álvaro"]
out sorted(nomes)
```

Para ordenar como um dicionário faria, ordena-se por uma **chave**: uma
versão do nome sem acentos e em minúsculas. `sorted` aceita a chave como
segundo argumento, na forma de um `lambda` (uma ação curta sem nome,
apresentada no capítulo {{cap:09-acoes}}):

```dataforge
adopt Arcane.Text as Text
nomes := ["Érico", "ana", "Bruno", "álvaro"]
out sorted(nomes, lambda n: Text.remove_accents(n).lower())
```

## O módulo `Arcane.Text`

Além dos métodos, a biblioteca padrão traz o módulo `Arcane.Text`, com
operações de texto mais especializadas. Algumas das mais úteis:

```dataforge
adopt Arcane.Text as Text

out Text.remove_accents("Ação e emoção")
out Text.slug("Relatório de Vendas 2026!")
out Text.snake_case("NomeDoCliente"), Text.camel_case("nome_do_cliente")
out Text.truncate("um texto que é longo demais para caber", 18)
out Text.word_count("contar as palavras desta frase")
out "R$ " + Text.number_format(1234567.891, 2, ".", ",")
```

`number_format(valor, casas, separador_de_milhar, separador_decimal)` é
a forma de mostrar números no padrão brasileiro. `Text` também sabe
quebrar parágrafos numa largura, comparar textos parecidos e encontrar o
mais próximo de uma lista, que é o que permite a um programa sugerir
"você quis dizer?":

```dataforge
adopt Arcane.Text as Text

paragrafo := "Um parágrafo comprido que precisa caber numa coluna estreita."
out Text.wrap(paragrafo, 24)
out Text.similarity("programa", "programar")
comandos := ["iniciar", "parar", "reiniciar", "status"]
out Text.closest("reiniciat", comandos)
```

O apêndice E lista todos os módulos da biblioteca, e o `dataforge doc
Arcane.Text` mostra cada função com a sua assinatura.

## Converter de e para texto

`str` converte qualquer valor em texto, e é o que `out` e a interpolação
usam por baixo. `repr` produz o texto **para quem depura**: com aspas
nos textos, o que deixa visível um espaço sobrando no fim:

```dataforge
valor := "pedido  "
out str(valor) + "|"
out repr(valor)
out str(3.0), str([1, "a"]), str(void)
```

No sentido inverso, `int` e `float` leem números de texto (e
`Dec.de`, do módulo `Arcane.Decimal`, lê um decimal exato),
como o capítulo {{cap:03-valores-e-variaveis}} mostrou. Um texto lido de fora deve ser limpo antes de
convertido:

```dataforge
digitado := "  42 \n"
out int(digitado.strip()) + 1
```

## Juntando tudo: um recibo

Um programa que usa quase tudo deste capítulo:

```dataforge
adopt Arcane.Text as Text

action brl(valor):
    yield "R$ " + Text.number_format(valor, 2, ".", ",")

loja := "Padaria Pão Quente"
itens := [
    ["Pão francês", 0.75, 12],
    ["Café 500g", 18.9, 1],
    ["Queijo minas", 42.0, 0.5],
]

largura := 40
out loja.upper().center(largura)
out "=" * largura
total := 0
cycle item in itens:
    nome, preco, qtd := item
    subtotal := preco * qtd
    total += subtotal
    out $"{Text.truncate(nome, 18):<18}{qtd:>6}{brl(subtotal):>16}"
out "-" * largura
out $"{"TOTAL":<24}{brl(total):>16}"
```

A linha `nome, preco, qtd := item` desmonta a lista `item` em três
nomes, uma forma que o capítulo {{cap:08-colecoes}} apresenta em detalhe.

## Na prática: padronizar texto que veio de fora

Nomes de cidades digitados por clientes chegam de todos os jeitos:
"são paulo", "SAO PAULO ", "  São  Paulo". Para agrupar, contar ou juntar
tabelas, eles precisam virar uma forma só. O tratamento padrão tem quatro
passos: tirar espaços das pontas, juntar espaços repetidos, tirar acentos
e escolher uma caixa.

```dataforge
adopt Arcane.Text as Tx

digitadas := ["são paulo", "SAO PAULO ", "  São  Paulo", "Recife",
              "recife ", "Jaboatão dos Guararapes",
              "jaboatao dos guararapes"]

action chave(texto: String) -> String:
    yield Tx.remove_accents(Tx.normalize_whitespace(texto)).lower()

contagem := {}
cycle c in digitadas:
    k := chave(c)
    contagem[k] := (contagem[k] ?? 0) + 1
cycle k, n in contagem:
    out $"{Tx.title_case(k):<26} {n}"
```

A **chave** de comparação (sem acento, minúscula) é separada do **texto
de exibição**: para mostrar, a cidade volta com iniciais maiúsculas.
Repare que a exibição perdeu os acentos ("Sao Paulo"): para devolvê-los,
seria preciso guardar a primeira grafia correta vista para cada chave,
o que fica como exercício. O mesmo raciocínio vale para nomes de
produtos, e-mails (`lower` e `strip`) e documentos como CPF, em que se
guardam só os dígitos:

```dataforge
adopt Arcane.Text as Tx

action so_digitos(texto: String) -> String:
    yield "".join([c cycle c in texto given c.isdigit()])

action formatar_cpf(digitos: String) -> String:
    d := digitos.zfill(11)
    yield $"{d[0:3]}.{d[3:6]}.{d[6:9]}-{d[9:11]}"

cycle bruto in ["123.456.789-09", "12345678909", " 123 456 789 09 "]:
    out formatar_cpf(so_digitos(bruto))
```

## Resumo

- Textos são escritos com aspas simples ou duplas, ou com três aspas para
  várias linhas; `\n` e `\t` são escapes.
- `$"…{expr}…"` interpola; `{expr:formato}` formata; `{{` escreve uma
  chave.
- Posições começam no zero; fatias `s[a:b]` excluem o fim; índices
  negativos contam do fim.
- Textos são imutáveis: os métodos devolvem textos novos.
- `split` e `join` convertem entre texto e lista; `words` e `lines`
  dividem por palavras e por linhas.
- `Arcane.Text` traz operações especializadas, inclusive o formato
  brasileiro de números.

## Para revisar

1. Por que separar a chave de comparação do texto de exibição?
2. O que `zfill` resolve no CPF que perdeu zeros à esquerda?
3. Como contar palavras de um texto ignorando maiúsculas e acentos?

## Exercícios

1. Leia um nome completo, como `"  maria clara de souza  "`, e imprima-o
   limpo e com as iniciais maiúsculas.
2. Escreva um programa que conte quantas palavras de uma frase começam com
   vogal.
3. Dado um CPF no formato `"12345678909"`, imprima-o no formato
   `"123.456.789-09"` usando fatias.
4. Verifique se uma palavra é um palíndromo (lê-se igual nos dois
   sentidos), ignorando maiúsculas e acentos. Teste com "Ana" e "Osso".
5. Monte uma tabela alinhada com três colunas (nome, idade e cidade) para
   uma lista de quatro pessoas.
