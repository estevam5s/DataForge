// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Repetição",
  description: "Computadores são bons em repetir:",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 7 · Parte I · Fundamentos* — do livro [DataForge: a linguagem de programação](/docs/livro), página 117 do PDF."},
  {"p": "Computadores são bons em repetir: somar mil valores, conferir cada linha de um arquivo, tentar de novo até dar certo. Uma estrutura que repete um bloco se chama **laço** (*loop*). O DataForge tem quatro: o `cycle` com contador, o `cycle` sobre uma coleção, o `persist` (enquanto) e o `perform … persist` (faça enquanto). Este capítulo apresenta os quatro, as formas de interromper uma repetição e os padrões de uso que aparecem em quase todo programa."},
  {"h2": "Contar: cycle … from … to"},
  {"p": "O laço mais simples repete um bloco para cada número de um intervalo:"},
  { code: `cycle i from 1 to 5:
    out "volta", i`, lang: 'df' },
  {"p": "A variável `i` assume cada valor de 1 a 5, e o bloco roda uma vez para cada um. O intervalo é **inclusivo nos dois extremos**: `from 1 to 5` inclui o 1 e o 5. (Isso difere do `range` do Python, que exclui o fim.)"},
  {"p": "`step` define o passo, que pode ser negativo para contar de trás para frente:"},
  { code: `cycle i from 0 to 20 step 5:
    out i
cycle i from 3 to 1 step -1:
    out "contagem regressiva:", i`, lang: 'df' },
  {"p": "Um intervalo vazio não roda nenhuma vez, e um passo zero nunca terminaria. O analisador estático avisa nos dois casos (`cycle-vazio`):"},
  { code: `cycle i from 5 to 1:
    out "nunca chega aqui"
out "o laço acima não rodou"`, lang: 'df' },
  {"h3": "O acumulador"},
  {"p": "O padrão mais comum com laços é o **acumulador**: uma variável que começa com um valor neutro e é atualizada a cada volta."},
  { code: `soma := 0
cycle i from 1 to 100:
    soma += i
out "Soma de 1 a 100:", soma

fatorial := 1
cycle i from 1 to 10:
    fatorial *= i
out "10! =", fatorial`, lang: 'df' },
  {"p": "O valor inicial depende da operação: zero para somas, um para produtos, lista vazia para coletar, texto vazio para concatenar."},
  {"h2": "Percorrer: cycle … in"},
  {"p": "O `cycle … in` visita cada item de uma coleção, em ordem. É o laço que você mais vai usar, porque quase sempre se repete para processar dados:"},
  { code: `frutas := ["maçã", "banana", "uva"]
cycle fruta in frutas:
    out "Eu gosto de", fruta`, lang: 'df' },
  {"p": "Ele funciona com qualquer coleção: listas, textos (cada caractere), vaults (cada chave), conjuntos, e as sequências preguiçosas do capítulo 17."},
  { code: `cycle letra in "ola":
    out letra.upper()

estoque := {"café": 12, "chá": 0, "açúcar": 5}
cycle produto in estoque:
    out produto, "->", estoque[produto]`, lang: 'df' },
  {"p": "Sobre um vault, com **dois nomes**, o laço recebe a chave e o valor de uma vez:"},
  { code: `estoque := {"café": 12, "chá": 0, "açúcar": 5}
cycle produto, quantidade in estoque:
    given quantidade is 0:
        out produto, "está em falta"`, lang: 'df' },
  {"h3": "Posição e item juntos"},
  {"p": "Quando se precisa da posição de cada item, `enumerate` devolve pares `[posição, item]`, que o laço desmonta em dois nomes:"},
  { code: `ranking := ["Ana", "Bruno", "Carla"]
cycle posicao, nome in enumerate(ranking):
    out $"{posicao + 1}º lugar: {nome}"`, lang: 'df' },
  {"p": "A contagem de `enumerate` começa do zero, como as posições de uma lista; o `+ 1` a traz para a contagem humana."},
  {"h3": "Percorrer duas listas juntas"},
  {"p": "`zip` junta duas listas em pares, parando na menor:"},
  { code: `alunos := ["Ana", "Bruno", "Carla"]
notas := [9.0, 6.5, 8.0]
cycle aluno, nota in zip(alunos, notas):
    out aluno, nota`, lang: 'df' },
  {"h3": "Não modifique a lista que está percorrendo"},
  {"p": "Acrescentar ou remover itens de uma lista durante o próprio `cycle` sobre ela produz resultados confusos, porque as posições mudam enquanto o laço anda. Para filtrar, construa uma lista nova:"},
  { code: `numeros := [1, 2, 3, 4, 5, 6]
pares := []
cycle n in numeros:
    given n % 2 is 0:
        pares.append(n)
out pares`, lang: 'df' },
  {"p": "O [capítulo 8, “Coleções”](/docs/livro/08-colecoes) mostra a forma curta de fazer isso, as compreensões, e o [capítulo 16, “Pipelines e programação funcional”](/docs/livro/16-funcional) mostra os pipelines."},
  {"h2": "Enquanto: persist"},
  {"p": "O `persist` repete um bloco **enquanto** uma condição for verdadeira. Ele serve quando não se sabe de antemão quantas voltas serão necessárias:"},
  { code: `saldo := 1000.0
taxa := 0.01
meses := 0
persist saldo smaller 1200:
    saldo *= 1 + taxa
    meses += 1
out $"{meses} meses até passar de 1200: {saldo:.2f}"`, lang: 'df' },
  {"p": "A condição é testada **antes** de cada volta. Se ela já for falsa na primeira vez, o bloco não roda nenhuma vez. E se ela nunca ficar falsa, o laço nunca termina: dentro do bloco, algo precisa mudar o que a condição consulta. Um laço infinito acidental é o erro de laço mais comum; quando um programa parece travado, é a primeira suspeita."},
  {"p": "Um exemplo clássico, a sequência de Collatz, cuja quantidade de passos não se sabe prever:"},
  { code: `n := 27
passos := 0
persist n isnt 1:
    n := n ~/ 2 given n % 2 is 0 otherwise 3 * n + 1
    passos += 1
out "27 chega a 1 em", passos, "passos"`, lang: 'df' },
  {"h2": "Faça enquanto: perform … persist"},
  {"p": "O `perform` roda o bloco **primeiro** e testa a condição **depois**. O bloco roda pelo menos uma vez, o que é a forma certa quando a condição depende de algo que o próprio bloco produz:"},
  { code: `tentativas := 0
valor := void
perform:
    tentativas += 1
    valor := tentativas * 7 % 10
    out "tentativa", tentativas, "valor", valor
persist valor isnt 3`, lang: 'df' },
  {"p": "Com `persist` comum, seria preciso inventar um valor inicial que fizesse a condição ser verdadeira na primeira vez. O `perform` deixa a intenção clara: faça, e repita enquanto não estiver bom."},
  {"p": "Repare na linha `valor := void` antes do laço. O corpo do `perform`, como o de todo laço, tem escopo próprio, e a condição do `persist` é avaliada **fora** dele. Um nome que nasce no corpo não é visto pela condição; um nome que já existia antes é atualizado pelo corpo e lido pela condição. Sem a linha, o programa pararia com \"'valor' não está definido\". É a mesma regra do `do … while` de C e Java, onde uma variável declarada dentro das chaves também não existe na condição."},
  {"h2": "Interromper: halt e skip"},
  {"p": "Duas palavras mudam o fluxo dentro de um laço:"},
  {"list": ["`halt` **sai** do laço imediatamente;", "`skip` **pula** o resto desta volta e vai para a próxima."]},
  { code: `cycle n in [4, 8, 15, 16, 23, 42]:
    given n % 2 isnt 0:
        out "primeiro ímpar:", n
        halt

cycle n from 1 to 10:
    given n % 3 is 0: skip
    out n`, lang: 'df' },
  {"p": "`halt` é o jeito de **procurar**: percorre-se até achar, e para. `skip` é o jeito de **ignorar** casos sem aninhar o resto do bloco num `given`."},
  {"h3": "Laços aninhados e rótulos"},
  {"p": "Um laço pode conter outro. O de dentro roda inteiro a cada volta do de fora:"},
  { code: `cycle linha from 1 to 3:
    texto := ""
    cycle coluna from 1 to 4:
        texto += $"{linha * coluna:>4}"
    out texto`, lang: 'df' },
  {"p": "Um `halt` sai só do laço **mais interno**. Para sair de vários níveis de uma vez, dê um **rótulo** ao laço de fora com `as`, e diga qual laço interromper:"},
  { code: `matriz := [[3, 8, 1], [9, 4, 7], [2, 6, 5]]
cycle linha in matriz as busca:
    cycle valor in linha:
        given valor bigger 8:
            out "achei", valor
            halt busca
out "busca encerrada"`, lang: 'df' },
  {"p": "Sem o rótulo, o `halt` sairia só do `cycle valor`, e o de fora seguiria para a próxima linha. `skip rotulo` também existe, e vai para a próxima volta do laço nomeado."},
  {"p": "Um salto vale só dentro da ação em que foi escrito. Um `halt` dentro de uma ação chamada no corpo de um laço **não** interrompe o laço de quem chamou; é um erro, apontado pelo analisador e pelo interpretador:"},
  { code: `action verificar(x):
    given x bigger 5: halt

cycle i from 1 to 10:
    verificar(i)`, lang: 'df', title: `encerra com 1` },
  {"p": "Para uma ação comunicar \"pare\", ela devolve um valor, e o laço decide."},
  {"h2": "Cada volta tem o seu escopo"},
  {"p": "O corpo de um `cycle` cria um escopo novo a cada volta. Um nome criado dentro do laço pertence àquela volta, e isso tem uma consequência importante quando o corpo cria funções (lambdas, que o [capítulo 9, “Ações”](/docs/livro/09-acoes) apresenta): cada uma lembra o valor da volta em que nasceu."},
  { code: `acoes := []
cycle i from 1 to 3:
    acoes.append(lambda: i * 10)
cycle f in acoes:
    out f()`, lang: 'df' },
  {"p": "Em algumas linguagens, as três funções veriam o último valor de `i` e imprimiriam 30 três vezes. No DataForge, cada volta tem o seu `i`, e o resultado é o que se espera ler."},
  {"p": "Já um nome que existia **antes** do laço é atualizado pelo laço, e continua existindo depois, com o último valor. É o que faz o acumulador funcionar."},
  {"h2": "range: o intervalo como valor"},
  {"p": "A função `range` produz uma sequência de números, que pode ser guardada, passada adiante ou convertida em lista. Ao contrário do `cycle from … to`, ela segue a convenção do Python: o fim é **exclusivo**."},
  { code: `out cluster(range(5))
out cluster(range(2, 10, 3))
total := 0
cycle n in range(1, 4):
    total += n
out total`, lang: 'df' },
  {"p": "Na maioria dos casos o `cycle from … to` é mais legível, porque o intervalo é escrito como se fala. `range` é útil quando o intervalo é um **valor** a passar para outra função."},
  {"h2": "Padrões com laços"},
  {"p": "Alguns padrões aparecem tantas vezes que vale reconhecê-los pelo nome."},
  {"p": "**Contagem.** Quantos itens satisfazem uma condição:"},
  { code: `idades := [12, 25, 17, 40, 16, 33]
adultos := 0
cycle idade in idades:
    given idade bigger_eq 18: adultos += 1
out adultos, "adultos"`, lang: 'df' },
  {"p": "**Máximo e mínimo.** Começa-se com o primeiro item e compara-se cada um com o melhor até agora:"},
  { code: `vendas := [["seg", 320], ["ter", 410], ["qua", 280], ["qui", 515]]
melhor := vendas[0]
cycle v in vendas:
    given v[1] bigger melhor[1]:
        melhor := v
out "Melhor dia:", melhor[0], "com", melhor[1]`, lang: 'df' },
  {"p": "**Busca com bandeira.** Percorre-se até achar, guardando o resultado:"},
  { code: `usuarios := ["ana", "bruno", "carla"]
procurado := "bruno"
encontrado := no
cycle u in usuarios:
    given u is procurado:
        encontrado := yes
        halt
out "encontrado" given encontrado otherwise "não encontrado"`, lang: 'df' },
  {"p": "(Para esse caso específico, `procurado in usuarios` responde numa expressão só; o padrão vale quando a condição é mais complexa que a igualdade.)"},
  {"p": "**Validação repetida.** Repete-se até a entrada ser válida. Como o livro não pode digitar por você, o exemplo usa uma lista de entradas simuladas:"},
  { code: `entradas := ["", "abc", "42"]
posicao := 0
digitado := ""
valido := no
perform:
    digitado := entradas[posicao]
    posicao += 1
    valido := isdigit(digitado)
    given not valido:
        out $"'{digitado}' não é um número, tente de novo"
persist not valido
out "número lido:", int(digitado)`, lang: 'df' },
  {"p": "Num programa de verdade, `entradas[posicao]` seria `input(\"Número: \")`, a função que lê uma linha digitada no terminal."},
  {"h2": "Na prática: simular um estoque"},
  {"p": "Laços são a ferramenta das simulações: repetir um passo do tempo até uma condição mudar. O programa abaixo simula o estoque de um produto que vende uma quantidade por dia e é reabastecido quando cai abaixo de um ponto de pedido, com um prazo de entrega:"},
  { code: `estoque := 120
ponto_de_pedido := 40
lote := 100
prazo := 3
vendas := [18, 22, 15, 30, 25, 19, 28, 35, 21, 17, 26, 24, 31, 20]

chega_em := -1
faltas := 0
cycle dia, venda in enumerate(vendas):
    given dia is chega_em:
        estoque += lote
        out $"dia {dia:2d}: chegou o lote, estoque {estoque}"
    atendida := min(venda, estoque)
    faltas += venda - atendida
    estoque -= atendida
    given estoque smaller ponto_de_pedido and chega_em smaller dia:
        chega_em := dia + prazo
        out $"dia {dia:2d}: estoque {estoque}, pedido para o dia {chega_em}"
out $"vendas perdidas por falta: {faltas} unidade(s)"
out $"estoque final: {estoque}"`, lang: 'df' },
  {"p": "A simulação responde perguntas que uma conta simples não responde: com este ponto de pedido e este prazo, quantas vendas se perdem? Mude `ponto_de_pedido` para 60 e rode de novo: nada muda, porque o estoque cai abaixo de 40 e de 60 nos mesmos dias. Com 70, as faltas somem, e o período termina com 89 unidades paradas na prateleira. Essa troca entre falta e excesso é o problema central da gestão de estoques, e o laço permite explorá-la mudando um número."},
  {"h2": "Resumo"},
  {"list": ["`cycle i from a to b [step s]` conta de `a` a `b`, inclusive.", "`cycle x in colecao` percorre listas, textos, vaults e outras coleções; com dois nomes sobre um vault, recebe chave e valor.", "`persist cond:` repete enquanto a condição for verdadeira, testando antes; `perform: … persist cond` testa depois.", "`halt` sai do laço, `skip` pula para a próxima volta; com rótulo (`as nome`), atravessam laços aninhados.", "Cada volta de um `cycle` tem escopo próprio."]},
  {"h2": "Para revisar"},
  {"list": ["Qual a diferença entre `persist` e `cycle … in`?", "Como `enumerate` ajuda num laço que precisa do índice?", "Na simulação de estoque, que número você mudaria para zerar as faltas, e qual o custo disso?"]},
  {"h2": "Exercícios"},
  {"list": ["Imprima a tabuada de 1 a 10 do número 7, no formato `7 x 3 = 21`.", "Calcule a soma dos números de 1 a 1000 que são múltiplos de 3 ou de 5.", "Usando `persist`, descubra quantas vezes é preciso dobrar o número 1 até passar de um milhão.", "Dada uma lista de palavras, encontre a mais longa sem usar `max`.", "Imprima um triângulo de asteriscos com 5 linhas, a primeira com um asterisco e a última com cinco.", "Numa matriz de números, encontre a posição (linha e coluna) do primeiro número negativo, saindo dos dois laços assim que achar."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 24 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 6", "desc": "Decisões", "href": "/docs/livro/06-decisoes"}, {"title": "Capítulo 8 →", "desc": "Coleções", "href": "/docs/livro/08-colecoes"}]},
];

const headings = [{ id: 'contar-cycle-from-to', text: "Contar: cycle … from … to", level: 2 as const }, { id: 'o-acumulador', text: "O acumulador", level: 3 as const }, { id: 'percorrer-cycle-in', text: "Percorrer: cycle … in", level: 2 as const }, { id: 'posicao-e-item-juntos', text: "Posição e item juntos", level: 3 as const }, { id: 'percorrer-duas-listas-juntas', text: "Percorrer duas listas juntas", level: 3 as const }, { id: 'nao-modifique-a-lista-que-esta-percorrendo', text: "Não modifique a lista que está percorrendo", level: 3 as const }, { id: 'enquanto-persist', text: "Enquanto: persist", level: 2 as const }, { id: 'faca-enquanto-perform-persist', text: "Faça enquanto: perform … persist", level: 2 as const }, { id: 'interromper-halt-e-skip', text: "Interromper: halt e skip", level: 2 as const }, { id: 'lacos-aninhados-e-rotulos', text: "Laços aninhados e rótulos", level: 3 as const }, { id: 'cada-volta-tem-o-seu-escopo', text: "Cada volta tem o seu escopo", level: 2 as const }, { id: 'range-o-intervalo-como-valor', text: "range: o intervalo como valor", level: 2 as const }, { id: 'padroes-com-lacos', text: "Padrões com laços", level: 2 as const }, { id: 'na-pratica-simular-um-estoque', text: "Na prática: simular um estoque", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Repetição"}
      description={"Computadores são bons em repetir:"}
      href={"/docs/livro/07-lacos"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
