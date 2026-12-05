# -*- coding: utf-8 -*-
"""Primeiros passos — dez páginas para quem nunca programou.

A página `/docs/primeiros-passos` instala e roda o primeiro arquivo.
Estas continuam dali, na ordem em que um curso ensinaria: mostrar,
guardar, perguntar, decidir, repetir, agrupar, nomear, juntar tudo num
programa, ler um erro, e saber para onde ir.

Uma regra que atravessa todas: cada bloco roda do jeito que está, e
termina com `assert` — é assim que quem está começando confere que
entendeu, e é assim que esta página é conferida a cada build.
"""

PAGINAS = [
# ══════════════════════════════════════════════════════════════
{
"href": "/docs/primeiros-passos/ola-mundo",
"title": "Olá, mundo — de verdade",
"description": "O que acontece quando você roda um arquivo: a linha, a ordem, e o que 'out' faz.",
"blocos": [
 {"p": "Um programa é uma lista de instruções que o computador executa **de cima para baixo**, uma de cada vez. O primeiro programa de toda linguagem mostra um texto na tela — e aqui isso se escreve com `out`."},
 {"code": """out "Ola, mundo!"
out "Esta e a segunda linha."
out 2 + 3
out "o dobro de", 21, "e", 21 * 2""", "lang": "df", "title": "ola.df"},
 {"code": """dataforge run ola.df""", "lang": "bash"},
 {"table": {"head": ["Você escreveu", "Sai na tela", "Porque"], "rows": [
   ["`out \"Ola, mundo!\"`", "`Ola, mundo!`", "o texto entre aspas sai como está"],
   ["`out 2 + 3`", "`5`", "sem aspas, é uma **conta**, e o resultado sai"],
   ["`out \"a\", 1`", "`a 1`", "a vírgula separa várias coisas, com um espaço entre elas"]]}},
 {"callout": {"tipo": "dica", "titulo": "Aspas mudam tudo", "texto": "`out \"2 + 3\"` mostra `2 + 3`; `out 2 + 3` mostra `5`. Entre aspas é **texto**, e o texto não é calculado. É a primeira distinção de toda linguagem, e a que mais confunde no começo."}},
 {"h2": "Comentários"},
 {"code": """// Tudo depois de // e comentario: o computador ignora.
// Serve para quem LE o codigo — inclusive voce, daqui a um mes.
out "so esta linha roda"   // e aqui tambem pode""", "lang": "df"},
 {"p": "Próximo: [Variáveis e contas](/docs/primeiros-passos/variaveis-e-contas)."},
]},

# ══════════════════════════════════════════════════════════════
{
"href": "/docs/primeiros-passos/variaveis-e-contas",
"title": "Variáveis e contas",
"description": "Dar nome a um valor com :=, e as contas que a linguagem sabe fazer.",
"blocos": [
 {"p": "Uma **variável** é um nome para um valor. Você guarda o valor uma vez e usa o nome quantas vezes quiser. Em DataForge, guardar se escreve `:=` — lê-se *“recebe”*."},
 {"code": """preco := 12.50
quantidade := 3
total := preco * quantidade
out "total:", total

// O nome pode receber outro valor depois.
quantidade := 4
total := preco * quantidade
out "agora:", total
assert total is 50.0""", "lang": "df"},
 {"h2": "As contas"},
 {"table": {"head": ["Escreva", "Faz", "Exemplo", "Dá"], "rows": [
   ["`+` `-` `*`", "soma, subtração, multiplicação", "`7 * 3`", "`21`"],
   ["`/`", "divisão — sempre com vírgula", "`7 / 2`", "`3.5`"],
   ["`~/`", "divisão **inteira**", "`7 ~/ 2`", "`3`"],
   ["`%`", "o resto da divisão", "`7 % 2`", "`1`"],
   ["`**`", "potência", "`2 ** 10`", "`1024`"]]}},
 {"code": """assert 7 / 2 is 3.5
assert 7 ~/ 2 is 3
assert 7 % 2 is 1
assert 2 ** 10 is 1024
assert (2 + 3) * 4 is 20     // os parenteses mandam
assert 2 + 3 * 4 is 14       // sem eles, a multiplicacao vem antes
out "todas as contas conferem\"""", "lang": "df"},
 {"callout": {"tipo": "atencao", "titulo": "`//` não é divisão", "texto": "Em muitas linguagens `//` divide; aqui, `//` começa um **comentário**. A divisão inteira é `~/`. Se você escrever `x // 2` e o resultado parecer estranho, é isso."}},
 {"h2": "Constantes"},
 {"code": """steady PI := 3.14159
raio := 2
out "area:", PI * raio ** 2
// PI := 3 daria erro: 'steady' e um valor que nao muda.""", "lang": "df"},
 {"p": "Próximo: [Perguntar ao usuário](/docs/primeiros-passos/entrada)."},
]},

# ══════════════════════════════════════════════════════════════
{
"href": "/docs/primeiros-passos/entrada",
"title": "Perguntar ao usuário",
"description": "input(): ler o que a pessoa digita, converter em número, e o fim da entrada.",
"blocos": [
 {"p": "Um programa fica interessante quando responde a quem o usa. `input(pergunta)` mostra a pergunta, espera a pessoa digitar e apertar Enter, e devolve **o texto** digitado."},
 {"code": """nome := input("Qual e o seu nome? ")
out $"Ola, {nome}!\"""", "lang": "df", "title": "saudacao.df"},
 {"code": """$ dataforge run saudacao.df
Qual e o seu nome? Ana
Ola, Ana!""", "lang": "text"},
 {"callout": {"tipo": "atencao", "titulo": "O que se digita é sempre TEXTO", "texto": "Mesmo que a pessoa digite `42`, `input` devolve o texto `\"42\"`. Para fazer conta, converta com `int(...)` ou `float(...)` — `\"42\" + 1` é um erro, e `int(\"42\") + 1` é `43`."}},
 {"code": """// '?? "0"': se a entrada acabar, input devolve void, e int(void) seria erro.
idade := int(input("Sua idade: ") ?? "0")
out $"daqui a 10 anos voce tera {idade + 10}\"""", "lang": "df", "title": "idade.df"},
 {"h2": "Quando a pessoa digita algo que não é número"},
 {"code": """action ler_inteiro(texto):
    monitor:
        yield int(texto)
    handle Error:
        yield void

assert ler_inteiro("42") is 42
assert ler_inteiro("quarenta") is void
out "o texto que nao e numero vira void, e o programa nao cai\"""", "lang": "df"},
 {"h2": "Ler até acabar"},
 {"p": "Quando a entrada termina — Ctrl+D no terminal, ou o fim de um arquivo redirecionado —, `input` devolve `void`. É isso que deixa um laço de leitura terminar sozinho:"},
 {"code": """total := 0
linha := input()
persist linha isnt void:
    total += int(linha)
    linha := input()
out $"soma: {total}\"""", "lang": "df", "title": "soma.df"},
 {"code": """$ printf '10\\n20\\n12\\n' | dataforge run soma.df
soma: 42""", "lang": "text"},
 {"p": "Próximo: [Decidir](/docs/primeiros-passos/decisoes)."},
]},

# ══════════════════════════════════════════════════════════════
{
"href": "/docs/primeiros-passos/decisoes",
"title": "Decidir",
"description": "given, orif e otherwise — e as comparações que decidem.",
"blocos": [
 {"p": "Decidir é fazer uma coisa **ou** outra dependendo de uma condição. Em DataForge: `given` (*se*), `orif` (*senão, se*) e `otherwise` (*senão*). O que está recuado embaixo de cada um só roda quando ele é escolhido."},
 {"code": """nota := 7.5

given nota bigger_eq 9:
    conceito := "A"
orif nota bigger_eq 7:
    conceito := "B"
orif nota bigger_eq 5:
    conceito := "C"
otherwise:
    conceito := "D"

out $"nota {nota}: conceito {conceito}"
assert conceito is "B\"""", "lang": "df"},
 {"h2": "As comparações"},
 {"table": {"head": ["Escreva", "Pergunta"], "rows": [
   ["`a is b`", "são iguais?"],
   ["`a isnt b`", "são diferentes?"],
   ["`a bigger b` / `a smaller b`", "maior? menor?"],
   ["`a bigger_eq b` / `a smaller_eq b`", "maior ou igual? menor ou igual?"],
   ["`x in lista`", "está dentro?"],
   ["`c1 and c2` / `c1 or c2` / `not c`", "as duas? alguma? o contrário?"]]}},
 {"callout": {"tipo": "dica", "titulo": "A ordem dos `orif` importa", "texto": "O primeiro que for verdadeiro ganha, e os outros nem são olhados. Por isso a nota 9,5 cai em `A` e não em `B` — mesmo sendo, também, maior ou igual a 7."}},
 {"h2": "Numa linha só"},
 {"code": """idade := 20
situacao := "maior" given idade bigger_eq 18 otherwise "menor"
assert situacao is "maior\"""", "lang": "df"},
 {"p": "Próximo: [Repetir](/docs/primeiros-passos/repeticao)."},
]},

# ══════════════════════════════════════════════════════════════
{
"href": "/docs/primeiros-passos/repeticao",
"title": "Repetir",
"description": "cycle para contar e percorrer, persist para repetir enquanto for verdade.",
"blocos": [
 {"p": "Repetir é a razão de existir do computador: ele faz a mesma coisa mil vezes sem cansar e sem errar. Há duas formas, e a escolha é a pergunta que você está fazendo."},
 {"table": {"head": ["Pergunta", "Use"], "rows": [
   ["*“faça isto para cada número de 1 a 10”*", "`cycle i from 1 to 10`"],
   ["*“faça isto para cada item da lista”*", "`cycle item in lista`"],
   ["*“faça isto enquanto for verdade”*", "`persist condicao`"]]}},
 {"code": """// A tabuada do 7 — 'from ... to' inclui as DUAS pontas.
cycle i from 1 to 10:
    out $"7 x {i} = {7 * i}"

// Somar uma lista, item por item.
total := 0
cycle preco in [10, 25, 7]:
    total += preco
assert total is 42

// Dobrar ate passar de 1000.
n := 1
passos := 0
persist n smaller 1000:
    n := n * 2
    passos += 1
out $"{passos} dobras: {n}"
assert n is 1024""", "lang": "df"},
 {"h2": "Parar antes, ou pular"},
 {"code": """// 'halt' sai do laco; 'skip' pula para a proxima volta.
primeiro_par := void
cycle n in [7, 3, 8, 5, 10]:
    given n % 2 isnt 0:
        skip
    primeiro_par := n
    halt
assert primeiro_par is 8""", "lang": "df"},
 {"callout": {"tipo": "atencao", "titulo": "O laço que nunca termina", "texto": "Um `persist` cuja condição nunca fica falsa roda para sempre — o programa parece travado. Confira que alguma coisa **dentro** do laço muda a condição. Ctrl+C interrompe."}},
 {"p": "Próximo: [Listas e vaults](/docs/primeiros-passos/colecoes)."},
]},

# ══════════════════════════════════════════════════════════════
{
"href": "/docs/primeiros-passos/colecoes",
"title": "Listas, vaults e conjuntos",
"description": "Guardar muitos valores: a lista em ordem, o vault por nome, o conjunto sem repetição.",
"blocos": [
 {"p": "Uma variável guarda um valor. Para guardar muitos, há três coleções, e cada uma responde uma pergunta diferente."},
 {"table": {"head": ["Coleção", "Escreve", "Responde"], "rows": [
   ["**Cluster** (lista)", "`[10, 20, 30]`", "*qual é o terceiro?* — pela posição, a partir de 0"],
   ["**Vault** (dicionário)", "`{\"nome\": \"Ana\"}`", "*qual é o nome?* — pela chave"],
   ["**Set** (conjunto)", "`{\"azul\", \"verde\"}`", "*isto está aqui?* — sem repetição e sem ordem"]]}},
 {"code": """notas := [7.5, 9, 6]
notas.append(10)
out notas[0], notas[-1], len(notas)     // o primeiro, o ultimo, quantos
assert notas[1] is 9

aluna := {"nome": "Ana", "idade": 20}
aluna["curso"] := "Matematica"
out aluna["nome"], "cursa", aluna["curso"]
assert "idade" in aluna

cores := {"azul", "verde", "azul"}       // a repeticao some
assert len(cores) is 2 and "verde" in cores
assert set([1, 1, 2]) is {1, 2}""", "lang": "df"},
 {"callout": {"tipo": "atencao", "titulo": "A lista começa no zero", "texto": "`notas[0]` é o **primeiro** item, e `notas[1]` o segundo. É a convenção de quase toda linguagem, e o erro mais comum de quem começa. `notas[-1]` é o último, sem precisar saber o tamanho."}},
 {"h2": "Percorrer"},
 {"code": """produtos := {"cafe": 18.5, "pao": 7.0, "leite": 5.2}
total := 0
cycle nome in produtos:
    out $"{nome}: R$ {produtos[nome]}"
    total += produtos[nome]
assert total is 30.7""", "lang": "df"},
 {"p": "Próximo: [Ações](/docs/primeiros-passos/acoes)."},
]},

# ══════════════════════════════════════════════════════════════
{
"href": "/docs/primeiros-passos/acoes",
"title": "Ações — dar nome a um pedaço de código",
"description": "action, parâmetros e yield: escrever uma vez, usar em qualquer lugar.",
"blocos": [
 {"p": "Quando o mesmo pedaço de código aparece duas vezes, ele merece um nome. Uma **ação** (a *função* de outras linguagens) recebe valores, faz algo com eles, e devolve um resultado com `yield`."},
 {"code": """action imc(peso, altura):
    yield peso / (altura ** 2)

action classificar(valor):
    given valor smaller 18.5:
        yield "abaixo do peso"
    given valor smaller 25:
        yield "normal"
    yield "acima do peso"

meu := imc(70, 1.75)
out $"IMC {round(meu, 1)}: {classificar(meu)}"
assert classificar(imc(70, 1.75)) is "normal\"""", "lang": "df"},
 {"callout": {"tipo": "atencao", "titulo": "`yield` devolve **e sai**", "texto": "Assim que um `yield` roda, a ação termina — o que vem depois não é executado. É o que permite escrever `classificar` sem `otherwise`: se a primeira condição valer, a ação já saiu."}},
 {"h2": "Valor padrão e tipos"},
 {"code": """action saudar(nome: String, cumprimento := "Ola") -> String:
    yield $"{cumprimento}, {nome}!"

assert saudar("Ana") is "Ola, Ana!"
assert saudar("Bia", "Bom dia") is "Bom dia, Bia!"
// saudar(42) e acusado pelo 'dataforge check' antes de rodar""", "lang": "df"},
 {"p": "Próximo: [O primeiro programa completo](/docs/primeiros-passos/primeiro-programa)."},
]},

# ══════════════════════════════════════════════════════════════
{
"href": "/docs/primeiros-passos/primeiro-programa",
"title": "O primeiro programa completo",
"description": "Um jogo de adivinhar o número — com a lógica separada da conversa, e testada.",
"blocos": [
 {"p": "Tudo junto: o computador sorteia um número de 1 a 100, a pessoa chuta, e ele diz *“maior”* ou *“menor”* até ela acertar. O segredo de um programa que dá para testar é separar a **regra** (comparar o chute) da **conversa** (perguntar e mostrar)."},
 {"code": """// ── a regra: nao pergunta nada, so decide ──
action avaliar(segredo, chute):
    given chute is segredo:
        yield "acertou"
    given chute smaller segredo:
        yield "maior"
    yield "menor"

action ler_chute(texto):
    monitor:
        n := int(texto)
    handle Error:
        yield void
    given n smaller 1 or n bigger 100:
        yield void
    yield n

// ── o teste da regra, sem ninguem digitando ──
assert avaliar(42, 42) is "acertou"
assert avaliar(42, 10) is "maior"
assert avaliar(42, 90) is "menor"
assert ler_chute("abc") is void
assert ler_chute("500") is void
assert ler_chute("37") is 37
out "a regra do jogo confere\"""", "lang": "df", "title": "regras.df"},
 {"code": """// ── a conversa: usa a regra ──
segredo := randint(1, 100)
tentativas := 0
resposta := ""
persist resposta isnt "acertou":
    texto := input("Seu chute (1 a 100): ")
    given texto is void:
        out ""
        out "ate a proxima!"
        halt
    chute := ler_chute(texto)
    given chute is void:
        out "digite um numero de 1 a 100"
        skip
    tentativas += 1
    resposta := avaliar(segredo, chute)
    given resposta is "acertou":
        out $"Acertou em {tentativas} tentativa(s)!"
    otherwise:
        out $"O numero e {resposta}.\"""", "lang": "text", "title": "jogo.df (junto de regras.df)"},
 {"callout": {"tipo": "dica", "titulo": "Por que separar", "texto": "A regra se testa em milissegundos, sem ninguém digitar nada, e os três `assert` provam que ela está certa. A conversa é fina o bastante para errar pouco. É a mesma separação que um sistema grande faz entre regra de negócio e tela — ver [os tipos de projeto](/docs/projetos)."}},
 {"p": "Próximo: [Ler um erro](/docs/primeiros-passos/erros-comuns)."},
]},

# ══════════════════════════════════════════════════════════════
{
"href": "/docs/primeiros-passos/erros-comuns",
"title": "Ler uma mensagem de erro",
"description": "Onde olhar numa mensagem de erro, e os seis erros que quem começa mais encontra.",
"blocos": [
 {"p": "Errar é o normal; o que muda com a prática é quanto tempo se leva para achar o erro. Uma mensagem de erro do DataForge tem sempre quatro partes, e lê-las em ordem resolve a maioria dos casos."},
 {"code": """erro[DF0401]: 'totl' nao esta definido.
  ┌─ conta.df:3:5
  │
3 │ out totl * 2
  │     ^^^^ usado aqui
  = nota: este nome nunca recebeu valor em nenhum escopo ao redor
  = dica: voce quis dizer 'total'?""", "lang": "text"},
 {"table": {"head": ["Parte", "O que diz"], "rows": [
   ["`erro[DF0401]`", "o **código** — `dataforge explain DF0401` explica em detalhe"],
   ["`conta.df:3:5`", "o **arquivo**, a **linha** e a **coluna**"],
   ["a linha com `^^^^`", "o **ponto exato**"],
   ["`nota` / `dica`", "o **porquê** e o **que fazer**"]]}},
 {"h2": "Os seis mais comuns"},
 {"table": {"head": ["A mensagem fala de", "O que costuma ser"], "rows": [
   ["nome não definido", "um erro de digitação — a dica sugere o nome parecido"],
   ["indentação / `SyncError`", "um **tab** no lugar de espaços: use 4 espaços"],
   ["`Expected ':'`", "faltou o `:` no fim do `given`, do `cycle` ou da `action`"],
   ["não se soma texto com número", "o que veio do `input` ainda é texto — `int(...)`"],
   ["índice fora do alcance", "a lista começa no zero; o último é `[-1]`"],
   ["`'no'` é palavra reservada", "`no`, `in`, `is`, `to`, `from` não podem ser nomes"]]}},
 {"code": """// Conferir ANTES de rodar acha a maioria deles:
//   dataforge check conta.df
monitor:
    x := "10" + 1
handle Error as e:
    out "o erro:", e.message
assert int("10") + 1 is 11""", "lang": "df"},
 {"callout": {"tipo": "dica", "titulo": "`dataforge check` antes de `run`", "texto": "Ele lê o arquivo sem executar e acusa nome errado, número errado de argumentos e tipo errado — em menos de um segundo, e com a mesma cara de mensagem. É o hábito que mais poupa tempo no começo."}},
 {"p": "Próximo: [Para onde ir](/docs/primeiros-passos/proximos-passos)."},
]},

# ══════════════════════════════════════════════════════════════
{
"href": "/docs/primeiros-passos/proximos-passos",
"title": "Para onde ir agora",
"description": "Os caminhos depois do básico — conforme o que você quer construir.",
"blocos": [
 {"p": "Com o que está nestas dez páginas já dá para escrever programas úteis: ler dados, decidir, repetir, organizar em ações. O próximo passo depende do que você quer construir."},
 {"table": {"head": ["Quero…", "Comece em"], "rows": [
   ["entender a linguagem a fundo", "[Fundamentos](/docs/fundamentos) e [a referência](/docs/referencia/gramatica)"],
   ["analisar uma planilha ou um CSV", "[Dados](/docs/dados)"],
   ["fazer um site ou uma API", "[Kiln](/docs/kiln)"],
   ["um painel de gráficos", "[Vitrine](/docs/vitrine)"],
   ["um bot", "[Telegram](/docs/telegram)"],
   ["programar melhor, com testes", "[TDD](/docs/testes/tdd)"],
   ["entender por que um programa é lento", "[Big-O](/docs/big-o)"],
   ["ver um projeto de cada tipo", "[Os 22 tipos de projeto](/docs/projetos)"]]}},
 {"h2": "Praticar"},
 {"code": """dataforge new cli minha-ferramenta   # um projeto que ja passa nos testes
dataforge palavras                   # cada palavra da linguagem, com exemplo que roda
python3 exercicios/run_all.py 01     # os exercicios do modulo 1""", "lang": "bash"},
 {"code": """// Um ultimo exercicio: some so os pares de 1 a 100.
soma := 0
cycle n from 1 to 100:
    given n % 2 is 0:
        soma += n
assert soma is 2550
out "voce terminou os primeiros passos\"""", "lang": "df"},
]},
]


# ══════════════════════════════════════════════════════════════
# A segunda metade de cada página.
#
# As dez páginas nasceram curtas — uma ideia e um exemplo cada —, e quem
# terminava uma ficava sem o passo seguinte de cada assunto. O que vem
# aqui entra ANTES do "Próximo:" de cada página, para a navegação
# continuar sendo a última coisa lida. Cada bloco roda e termina com
# 'assert', como o resto.
# ══════════════════════════════════════════════════════════════

_MAIS = {
"/docs/primeiros-passos/ola-mundo": [
 {"h2": "Juntar texto e valor"},
 {"p": "Um texto que começa com `$` pode carregar contas entre chaves. É a forma de montar uma frase com números sem emendar pedaços com vírgula:"},
 {"code": """nome := "Ana"
pontos := 42
out $"{nome} fez {pontos} pontos, o dobro seria {pontos * 2}"
out $"com duas casas: {pontos / 7:.2f}"

frase := $"{nome}: {pontos}"
assert frase is "Ana: 42\"""", "lang": "df"},
 {"table": {"head": ["Forma", "Sai", "Para quê"], "rows": [
   ["`$\"total {t}\"`", "`total 30`", "o valor entra no meio do texto"],
   ["`$\"{v:.2f}\"`", "`6.00`", "número com duas casas depois da vírgula"],
   ["`\"a\" + \"b\"`", "`ab`", "juntar dois textos"],
   ["`\"-\" * 5`", "`-----`", "repetir um texto"]]}},
 {"h2": "Texto de várias linhas"},
 {"p": "Aspas simples não cruzam a linha. Para um bloco de texto — uma mensagem longa, um menu —, use três aspas:"},
 {"code": """menu := \"\"\"1 - Cadastrar
2 - Listar
3 - Sair\"\"\"
out menu
assert len(menu.split("\\n")) is 3""", "lang": "df"},
 {"h2": "Pratique"},
 {"p": "Escreva um programa que mostre um recibo de três linhas: o nome do produto, a quantidade e o total. Compare com este:"},
 {"code": """produto := "Cafe"
quantidade := 3
preco := 18.5
out $"Produto: {produto}"
out $"Quantidade: {quantidade}"
out $"Total: R$ {quantidade * preco:.2f}"
assert $"{quantidade * preco:.2f}" is "55.50\"""", "lang": "df", "title": "recibo.df"},
],

"/docs/primeiros-passos/variaveis-e-contas": [
 {"h2": "Mudar um valor a partir dele mesmo"},
 {"p": "Somar ao que já existe é tão comum que tem forma curta. `x += 5` é o mesmo que `x := x + 5`:"},
 {"code": """saldo := 100
saldo += 50      // deposito
saldo -= 30      // saque
saldo *= 2       // dobrou
assert saldo is 240

// trocar dois valores, numa linha so
a := 1
b := 2
a, b := b, a
assert a is 2 and b is 1""", "lang": "df"},
 {"h2": "Funções de número que já vêm prontas"},
 {"table": {"head": ["Escreva", "Dá", "Faz"], "rows": [
   ["`round(3.14159, 2)`", "`3.14`", "arredonda para N casas"],
   ["`abs(-4)`", "`4`", "tira o sinal"],
   ["`max(3, 9)` · `min(3, 9)`", "`9` · `3`", "o maior e o menor"],
   ["`sqrt(16)`", "`4.0`", "raiz quadrada"],
   ["`int(\"42\")` · `float(\"2.5\")`", "`42` · `2.5`", "texto vira número"],
   ["`str(42)`", "`\"42\"`", "número vira texto"]]}},
 {"code": """assert round(3.14159, 2) is 3.14
assert abs(-4) is 4
assert max(3, 9) is 9
assert sqrt(16) is 4.0
assert int("42") + 1 is 43
assert str(42) + "!" is "42!\"""", "lang": "df"},
 {"h2": "Dinheiro: o sufixo `d`"},
 {"p": "O computador guarda `0.1` de um jeito que não é exatamente um décimo, e a conta mostra isso. Para dinheiro, escreva o número com `d` no fim: ele vira um **decimal exato**."},
 {"code": """out 0.1 + 0.2          // 0.30000000000000004
out 0.1d + 0.2d        // 0.3
assert 0.1d + 0.2d is 0.3d

preco := 19.90d
assert preco * 3 is 59.70d""", "lang": "df"},
 {"callout": {"tipo": "nota", "titulo": "Não misture os dois", "texto": "`0.1d + 0.5` é recusado de propósito: somar um valor exato com um aproximado daria um resultado aproximado, e você acharia que era exato. Escolha um dos dois para cada conta."}},
],

"/docs/primeiros-passos/entrada": [
 {"h2": "Vários números numa linha só"},
 {"p": "Quando a pessoa digita `10 20 12` numa linha, `input` devolve esse texto inteiro. `split` corta nos espaços, e cada pedaço vira número:"},
 {"code": """linha := "10 20 12"      // o que input() teria devolvido
numeros := linha.split(" ").map(lambda t: int(t))
assert numeros is [10, 20, 12]
assert sum(numeros) is 42""", "lang": "df"},
 {"h2": "Conferir antes de aceitar"},
 {"p": "Separe a **pergunta** da **regra**. A regra é uma ação que recebe o texto e diz se ele serve — e uma ação assim pode ser testada sem ninguém digitar nada:"},
 {"code": """action idade_valida(texto):
    monitor:
        n := int(texto)
    handle Error:
        yield void
    given n smaller 0 or n bigger 130: yield void
    yield n

assert idade_valida("30") is 30
assert idade_valida("-2") is void
assert idade_valida("trinta") is void
assert idade_valida("200") is void""", "lang": "df"},
 {"p": "No programa de verdade, a pergunta repete até a regra aceitar:"},
 {"code": """idade := void
persist idade is void:
    resposta := input("Idade: ")
    given resposta is void: halt          // a entrada acabou
    idade := idade_valida(resposta)
    given idade is void: out "Digite um numero entre 0 e 130."
out $"ok: {idade}\"""", "lang": "df", "title": "trecho de pergunta.df"},
],

"/docs/primeiros-passos/decisoes": [
 {"h2": "Combinar condições"},
 {"table": {"head": ["Escreva", "É verdade quando"], "rows": [
   ["`a and b`", "as duas são verdade"],
   ["`a or b`", "pelo menos uma é verdade"],
   ["`not a`", "`a` é mentira"],
   ["`x in lista`", "`x` está na lista (ou no texto, ou nas chaves do vault)"]]}},
 {"code": """idade := 17
com_responsavel := yes
pode_entrar := idade bigger_eq 18 or com_responsavel
assert pode_entrar

fruta := "uva"
assert fruta in ["maca", "uva", "pera"]
assert not ("kiwi" in ["maca", "uva"])""", "lang": "df"},
 {"h2": "Corpo curto na mesma linha"},
 {"p": "Quando cada ramo tem uma instrução só, ela pode ficar na mesma linha do `:`. É a mesma coisa que o bloco recuado:"},
 {"code": """action classificar(n):
    given n smaller 0: yield "negativo"
    orif n is 0: yield "zero"
    otherwise: yield "positivo"

assert classificar(-5) is "negativo"
assert classificar(0) is "zero"
assert classificar(8) is "positivo\"""", "lang": "df"},
 {"h2": "Muitos casos: `match`"},
 {"p": "Uma escada de `orif` comparando a mesma coisa com valores diferentes fica mais clara como `match`:"},
 {"code": """action dia(n):
    match n:
        point 1:
            yield "domingo"
        point 7:
            yield "sabado"
        point d when d bigger 1 and d smaller 7:
            yield "dia util"
        default:
            yield "nao e um dia"

assert dia(1) is "domingo"
assert dia(3) is "dia util"
assert dia(9) is "nao e um dia\"""", "lang": "df"},
 {"callout": {"tipo": "dica", "titulo": "O nome criado num ramo existe depois", "texto": "Se você atribuir `rotulo := ...` dentro de `given` e também dentro de `otherwise`, `rotulo` pode ser usado depois do bloco. Esqueça um ramo, e o `dataforge check` avisa que o nome talvez não exista."}},
],

"/docs/primeiros-passos/repeticao": [
 {"h2": "Contar para trás, e de dois em dois"},
 {"code": """regressiva := []
cycle i from 5 to 1 step -1:
    regressiva.append(i)
assert regressiva is [5, 4, 3, 2, 1]

pares := []
cycle i from 0 to 10 step 2: pares.append(i)
assert pares is [0, 2, 4, 6, 8, 10]""", "lang": "df"},
 {"p": "Quando o corpo do laço é uma instrução só, ela pode ficar na mesma linha do `:`, como no segundo laço."},
 {"h2": "Os três padrões que mais aparecem"},
 {"p": "Quase todo laço faz uma destas três coisas: **somar**, **contar** ou **achar o maior**. Repare que a variável nasce **antes** do laço:"},
 {"code": """vendas := [120, 340, 90, 500, 210]

total := 0
acima_de_200 := 0
maior := vendas[0]
cycle v in vendas:
    total += v
    given v bigger 200: acima_de_200 += 1
    given v bigger maior: maior := v

assert total is 1260
assert acima_de_200 is 3
assert maior is 500""", "lang": "df"},
 {"h2": "Laço dentro de laço"},
 {"code": """tabela := []
cycle linha from 1 to 3:
    cycle coluna from 1 to 3:
        tabela.append(linha * coluna)
assert tabela is [1, 2, 3, 2, 4, 6, 3, 6, 9]""", "lang": "df"},
 {"h2": "Sair dos dois laços de uma vez"},
 {"p": "`halt` sai só do laço **mais de dentro**. Para sair do de fora, dê um nome a ele com `as` e escreva o nome depois do `halt`:"},
 {"code": """matriz := [[3, 8, 1], [9, 4, 7], [2, 6, 5]]
achado := void
cycle linha in matriz as linhas:
    cycle numero in linha:
        given numero bigger 8:
            achado := numero
            halt linhas
assert achado is 9""", "lang": "df"},
 {"p": "O mesmo vale para `skip linhas`, que abandona a linha inteira e passa para a próxima. Veja mais em [Laços](/docs/lacos)."},
],

"/docs/primeiros-passos/colecoes": [
 {"h2": "Mexer numa lista"},
 {"code": """compras := ["pao", "leite"]
compras.append("cafe")          // acrescenta no fim
compras.insert(0, "manteiga")   // acrescenta na posicao 0
compras.remove("leite")         // tira pelo valor
assert compras is ["manteiga", "pao", "cafe"]
assert len(compras) is 3
assert compras[0] is "manteiga"
assert compras[-1] is "cafe"     // -1 e o ultimo""", "lang": "df"},
 {"h2": "Pegar um pedaço"},
 {"code": """nums := [10, 20, 30, 40, 50]
assert nums[1:3] is [20, 30]      // do 1 ate antes do 3
assert nums[:2] is [10, 20]       // os dois primeiros
assert nums[::-1] is [50, 40, 30, 20, 10]""", "lang": "df"},
 {"h2": "Transformar e filtrar"},
 {"p": "Montar uma lista nova a partir de outra cabe numa linha — a **compreensão**:"},
 {"code": """precos := [12, 45, 8, 30]
com_desconto := [p * 0.9 cycle p in precos]
caros := [p cycle p in precos given p bigger 20]
assert caros is [45, 30]
assert precos.sorted() is [8, 12, 30, 45]""", "lang": "df"},
 {"h2": "Perguntas sobre uma lista de registros"},
 {"p": "Com uma lista de vaults, os métodos `_by` respondem perguntas devolvendo o **item** inteiro:"},
 {"code": """pedidos := [
    {"cliente": "Ana", "valor": 120},
    {"cliente": "Bia", "valor": 340},
    {"cliente": "Ana", "valor": 80},
]
maior := pedidos.max_by(lambda p: p["valor"])
assert maior["cliente"] is "Bia"
assert pedidos.count_by(lambda p: p["cliente"]) is {"Ana": 2, "Bia": 1}""", "lang": "df"},
 {"h2": "Conjunto: sem repetidos"},
 {"code": """visitantes := {"ana", "bia", "ana", "caio"}
assert len(visitantes) is 3
assert "bia" in visitantes""", "lang": "df"},
 {"p": "A lista completa de métodos está em [Coleções](/docs/colecoes)."},
],

"/docs/primeiros-passos/acoes": [
 {"h2": "Ação de uma linha"},
 {"p": "Uma ação cujo corpo é só o `yield` pode ficar numa linha:"},
 {"code": """action dobro(x): yield x * 2
action eh_par(n): yield n % 2 is 0
assert dobro(21) is 42
assert eh_par(10)""", "lang": "df"},
 {"h2": "Devolver mais de uma coisa"},
 {"p": "Uma ação devolve um valor só — mas esse valor pode ser uma lista, e quem chama a reparte em nomes:"},
 {"code": """action dividir(a, b):
    yield [a ~/ b, a % b]

quociente, resto := dividir(17, 5)
assert quociente is 3 and resto is 2""", "lang": "df"},
 {"h2": "Chamar pelo nome do parâmetro"},
 {"code": """action parcela(total, vezes := 1, juros := 0.0):
    yield round(total * (1 + juros) / vezes, 2)

assert parcela(300) is 300.0
assert parcela(300, vezes := 3) is 100.0
assert parcela(300, juros := 0.1, vezes := 2) is 165.0""", "lang": "df"},
 {"h2": "Uma ação que chama a si mesma"},
 {"p": "Alguns problemas são definidos por uma versão menor de si mesmos — o fatorial de 5 é 5 vezes o fatorial de 4. A ação pode chamar a si mesma, desde que haja um caso que pare:"},
 {"code": """action fatorial(n):
    given n smaller_eq 1: yield 1
    yield n * fatorial(n - 1)

assert fatorial(5) is 120""", "lang": "df"},
 {"h2": "Ação sem nome: `lambda`"},
 {"p": "Para passar uma regra curta a outra ação — ordenar, filtrar —, não é preciso declarar uma ação inteira:"},
 {"code": """nomes := ["bia", "ana", "caio"]
assert nomes.map(lambda n: n.upper()) is ["BIA", "ANA", "CAIO"]
assert nomes.filter(lambda n: len(n) is 3) is ["bia", "ana"]""", "lang": "df"},
 {"h2": "Arrumar a casa na saída: `defer`"},
 {"p": "`defer` agenda uma instrução para rodar quando a ação terminar — mesmo que ela termine por erro. É como se fecha o que foi aberto:"},
 {"code": """log := []
action trabalhar():
    log.append("abre")
    defer log.append("fecha")
    log.append("trabalha")

trabalhar()
assert log is ["abre", "trabalha", "fecha"]""", "lang": "df"},
],

"/docs/primeiros-passos/primeiro-programa": [
 {"h2": "Crescendo: um relatório no fim"},
 {"p": "Com a regra separada da conversa, acrescentar um relatório não mexe em nada do que já funciona — é mais uma ação que recebe os dados:"},
 {"code": """action relatorio(gastos):
    total := sum(gastos.map(lambda g: g["valor"]))
    maior := gastos.max_by(lambda g: g["valor"])
    por_categoria := gastos.count_by(lambda g: g["categoria"])
    yield {"total": total, "maior": maior["descricao"], "por_categoria": por_categoria}

gastos := [
    {"descricao": "mercado", "categoria": "casa", "valor": 320},
    {"descricao": "luz", "categoria": "casa", "valor": 140},
    {"descricao": "cinema", "categoria": "lazer", "valor": 60},
]
r := relatorio(gastos)
out $"total: {r["total"]}, maior gasto: {r["maior"]}"
assert r["total"] is 520
assert r["maior"] is "mercado"
assert r["por_categoria"] is {"casa": 2, "lazer": 1}""", "lang": "df"},
 {"h2": "Teste a regra num arquivo próprio"},
 {"p": "Uma ação que só recebe dados e devolve resultado pode ser testada sem ninguém digitar nada. Ponha os `assert` num arquivo que termina em `_test.df`, e `dataforge test` roda todos de uma vez:"},
 {"code": """dataforge test            # procura *_test.df e a pasta tests/
dataforge check .         # confere nomes e tipos antes de rodar""", "lang": "bash"},
],

"/docs/primeiros-passos/erros-comuns": [
 {"h2": "Erros que só aparecem rodando"},
 {"p": "O `check` acha nome errado e tipo errado antes de rodar. Outros dependem do **valor**, e só aparecem quando o programa chega lá:"},
 {"table": {"head": ["Mensagem", "Causa", "Como resolver"], "rows": [
   ["Divisão por zero", "o divisor valia `0`", "confira antes com `given d is 0`"],
   ["Índice fora do alcance", "`xs[5]` numa lista de 3", "use `len(xs)` para saber o tamanho"],
   ["A chave \"x\" não está neste vault", "a chave não existe", "`v[\"x\"] ?? padrao` devolve o padrão"],
   ["'halt' foi usado fora de um laço", "`halt` numa ação, ou solto no topo", "use `yield` para sair da ação"],
   ["Não dá para somar String e Integer", "`\"idade: \" + 30`", "`$\"idade: {30}\"` ou `str(30)`"]]}},
 {"code": """config := {"tema": "escuro"}
assert (config["idioma"] ?? "pt") is "pt"     // a chave nao existe: vale o padrao

xs := [1, 2, 3]
assert (xs[len(xs) - 1]) is 3""", "lang": "df"},
 {"h2": "Pegar o erro em vez de cair"},
 {"p": "`monitor` envolve o trecho que pode falhar; `handle` diz o que fazer se falhar. O programa continua:"},
 {"code": """action dividir(a, b):
    monitor:
        yield a / b
    handle Error as e:
        out $"nao deu: {e.message}"
        yield void

assert dividir(10, 4) is 2.5
assert dividir(1, 0) is void""", "lang": "df"},
 {"callout": {"tipo": "dica", "titulo": "Leia o número do erro", "texto": "Todo erro tem um código, como `DF0401`. `dataforge explain DF0401` explica a causa e mostra o conserto."}},
],

"/docs/primeiros-passos/proximos-passos": [
 {"h2": "Um roteiro pela documentação"},
 {"table": {"head": ["Quero", "Leia"], "rows": [
   ["entender cada tipo de valor", "[Tipos](/docs/tipos) · [Operadores](/docs/operadores)"],
   ["dominar decisões e laços", "[Condicionais](/docs/condicionais) · [Laços](/docs/lacos)"],
   ["trabalhar com listas e vaults", "[Coleções](/docs/colecoes) · [Pipelines](/docs/pipelines)"],
   ["organizar o código", "[Ações](/docs/acoes) · [Blueprints](/docs/blueprints)"],
   ["tratar falhas", "[Erros](/docs/erros)"],
   ["praticar com correção automática", "[Exercícios](/docs/exercicios)"]]}},
 {"h2": "Um desafio para fechar"},
 {"p": "Junte o que viu: dada uma lista de notas, diga a média, quantas passaram (nota 7 ou mais) e qual a maior. Tente antes de ler a solução."},
 {"code": """action resumo(notas):
    media := sum(notas) / len(notas)
    aprovadas := [n cycle n in notas given n bigger_eq 7]
    yield {"media": round(media, 1), "aprovadas": len(aprovadas), "maior": max(notas)}

r := resumo([6.5, 8, 9.5, 5, 7])
assert r["media"] is 7.2
assert r["aprovadas"] is 3
assert r["maior"] is 9.5""", "lang": "df", "title": "desafio.df"},
],
}


def _acrescentar():
    for pagina in PAGINAS:
        extra = _MAIS.get(pagina["href"])
        if not extra:
            continue
        blocos = pagina["blocos"]
        # o "Próximo:" fica por último, se houver
        ultimo = blocos[-1]
        fim = 1 if "p" in ultimo and str(ultimo["p"]).startswith("Próximo") else 0
        pagina["blocos"] = blocos[:len(blocos) - fim] + extra + blocos[len(blocos) - fim:]
    faltando = set(_MAIS) - {p["href"] for p in PAGINAS}
    assert not faltando, f"_MAIS cita paginas que nao existem: {faltando}"


_acrescentar()
