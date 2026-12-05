// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/exercicios.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "60 · Fluxo e coleções",
  description: "6 exercícios: corpo na mesma linha, defer de uma linha, laço com rótulo e coleções por chave.",
};

const blocos: Bloco[] = [
  {"p": "Nível: **A linguagem a fundo** · corpo na mesma linha, defer de uma linha, laço com rótulo e coleções por chave · [todos os módulos](/docs/exercicios)"},
  { code: `python3 exercicios/run_all.py 60`, lang: 'bash' },
  {"h2": "Os exercícios"},
  {"table": {"head": ["#", "Título", "Enunciado"], "rows": [["[400](#400-o-corpo-na-mesma-linha-do)", "**O corpo na mesma linha do ':'**", "escreva uma acao de uma linha, uma guarda curta e um laco"], ["[401](#401-defer-de-uma-linha)", "**defer de uma linha**", "feche cada recurso na linha seguinte a que o abriu, com"], ["[402](#402-laco-com-rotulo-halt-fora-e-skip-fora)", "**Laco com rotulo: 'halt fora' e 'skip fora'**", "procure numa matriz sem variavel-bandeira. Nomeie o laco"], ["[403](#403-rotulo-dentro-de-um-stream-action)", "**Rotulo dentro de um 'stream action'**", "gere pares (linha, coluna) de forma preguicosa, abandonando"], ["[404](#404-colecoes-por-chave-minby-maxby-countby)", "**Colecoes por chave: min_by, max_by, count_by,**", "responda perguntas sobre uma lista de vendas devolvendo o"], ["[405](#405-acumular-e-cortar-scan-takewhile-dropwhile)", "**Acumular e cortar: scan, take_while, drop_while,**", "calcule o saldo acumulado de um extrato, corte no primeiro"]]}},
  {"callout": {"tipo": "dica", "titulo": "Cada um traz a explicação junto", "texto": "Neste módulo, cada exercício vem com os conceitos, a saída esperada e sugestões para experimentar — tudo abaixo, e também em `.md` ao lado do `.df` no repositório."}},
  {"h2": "400 · O corpo na mesma linha do ':'"},
  {"p": "**Enunciado.** escreva uma acao de uma linha, uma guarda curta e um laco"},
  { code: `// de uma instrucao sem abrir bloco recuado — e prove que a arvore e a
// mesma de um bloco com uma instrucao.

out "== 1. acao de uma linha =="

action dobro(x): yield x * 2
action eh_par(n): yield n % 2 is 0

assert dobro(21) is 42
assert eh_par(4) and not eh_par(7)
out "   dobro(21) = 42"

out ""
out "== 2. guardas curtas =="

action classificar(n):
    given n smaller 0: yield "negativo"
    orif n is 0: yield "zero"
    otherwise: yield "positivo"

assert [classificar(-3), classificar(0), classificar(9)] is ["negativo", "zero", "positivo"]
out "   -3, 0, 9 → negativo, zero, positivo"

out ""
out "== 3. laco e monitor de uma instrucao =="

total := 0
cycle v in [10, 20, 30]: total += v
assert total is 60

mensagem := ""
monitor: trigger "estourou"
handle Error as e: mensagem := e.message
assert mensagem is "estourou"
out $"   total {total}, erro capturado: {mensagem}"

out ""
out "== 4. a mesma arvore =="

adopt Arcane.Compilador as C

// A posicao (linha, coluna) muda — o 'out' esta noutra linha. A FORMA nao.
action forma(nodo):
    given typeof(nodo) is "Vault":
        yield {k: forma(v) cycle k, v in nodo given k is not "linha" and k is not "coluna"}
    given typeof(nodo) is "Cluster": yield [forma(x) cycle x in nodo]
    yield nodo

curta := forma(C.hir("given yes: out 1\\n"))
longa := forma(C.hir("given yes:\\n    out 1\\n"))
assert curta is longa
out "   'given yes: out 1' e o bloco de uma instrucao produzem o mesmo HIR"`, lang: 'df', title: `exercicios/60-fluxo-e-colecoes/400_corpo_na_mesma_linha.df` },
  {"h3": "O que ele resolve"},
  {"p": "Uma ação de uma linha, uma guarda curta, um laço de uma instrução: antes todos exigiam abrir um bloco recuado, e escrever na mesma linha dava `Era esperado indented block`."},
  { code: `action dobro(x): yield x * 2

n := -3
given n smaller 0: out "negativo"
orif n is 0: out "zero"
otherwise: out "positivo"`, lang: 'df' },
  {"h3": "A regra"},
  {"p": "Depois de qualquer `:` que abre bloco — `given`, `orif`, `otherwise`, `cycle`, `persist`, `perform`, `action`, `monitor`, `handle`, `ensure`, `defer` — pode vir **uma** instrução na mesma linha."},
  {"table": {"head": ["Escrito", "Vira"], "rows": [["`given ok: out 1`", "o mesmo `GivenBlock` de um bloco com `out 1`"], ["`given ok: out 1` seguido de linha recuada", "**erro**: a primeira instrução está dentro ou fora?"]]}},
  {"p": "O segundo caso é recusado de propósito, com a dica de mover a primeira instrução para a linha de baixo. Ambíguo não é escolha da linguagem."},
  {"h3": "Por que não muda mais nada"},
  {"p": "O parser produz a **mesma árvore** de um bloco com uma instrução — o exercício prova comparando o HIR das duas formas, sem as posições. Por isso interpretador, compilador de fechamentos, analisador e formatador não precisaram saber que a forma existe."},
  {"h2": "401 · defer de uma linha"},
  {"p": "**Enunciado.** feche cada recurso na linha seguinte a que o abriu, com"},
  { code: `// 'defer acao()', e prove a ordem: o ultimo adiado roda primeiro, e
// roda mesmo quando a acao falha no meio.

log := []

action abrir(nome):
    log.append($"abre {nome}")
    yield nome

action fechar(nome):
    log.append($"fecha {nome}")

action copiar(falhar):
    origem := abrir("origem")
    defer fechar(origem)
    destino := abrir("destino")
    defer fechar(destino)
    given falhar: trigger "disco cheio"
    log.append("copia")

out "== 1. caminho feliz =="
copiar(no)
out "   " + log.join(" → ")
assert log is ["abre origem", "abre destino", "copia", "fecha destino", "fecha origem"]

out ""
out "== 2. a acao falha no meio =="
log := []
monitor:
    copiar(yes)
handle Error as e:
    log.append($"erro: {e.message}")
out "   " + log.join(" → ")
assert log is ["abre origem", "abre destino", "fecha destino", "fecha origem", "erro: disco cheio"]

out ""
out "== 3. num laco, roda ao fim da ACAO, de tras para frente =="
action voltas():
    marcas := []
    cycle i in [1, 2, 3]:
        defer marcas.append(i)
    marcas.append("corpo")
    yield marcas
resultado := voltas()
out $"   {resultado}"
assert resultado is ["corpo", 3, 2, 1]`, lang: 'df', title: `exercicios/60-fluxo-e-colecoes/401_defer_de_uma_linha.df` },
  {"h3": "A forma"},
  { code: `origem := abrir("origem")
defer fechar(origem)`, lang: 'df' },
  {"p": "É a de Go e de Zig: o fechamento fica na linha de baixo de quem abriu, e quem lê confere os dois de uma vez. Antes era obrigatório `defer:` com bloco — e escrever sem os dois-pontos dava `Expected COLON, got IDENTIFIER`, com nomes internos do lexer."},
  {"h3": "O que o exercício prova"},
  {"table": {"head": ["Caso", "Ordem"], "rows": [["caminho feliz", "abre, abre, trabalha, **fecha o último, fecha o primeiro**"], ["a ação falha no meio", "os dois `defer` rodam **antes** do erro chegar ao `handle`"], ["`defer` dentro de um laço", "roda no fim da **ação**, do último ao primeiro"]]}},
  {"p": "O terceiro é o que mais engana: o `defer` não roda no fim da volta. Ele se registra na ação, e é por isso que fechar um arquivo por volta com `defer` só fecha no fim — para fechar a cada volta, chame `fechar` no fim do corpo do laço."},
  {"h2": "402 · Laco com rotulo: 'halt fora' e 'skip fora'"},
  {"p": "**Enunciado.** procure numa matriz sem variavel-bandeira. Nomeie o laco"},
  { code: `// de fora com 'as' e saia dele (ou pule a volta dele) de dentro do
// laco interno.

matriz := [
    [3, 8, 1],
    [9, 4, 7],
    [2, 6, 5],
]

out "== 1. halt fora: para no primeiro achado =="
achado := void
visitados := 0
cycle linha in matriz as linhas:
    cycle valor in linha:
        visitados += 1
        given valor bigger 8:
            achado := valor
            halt linhas
out $"   achou {achado} depois de visitar {visitados} celulas"
assert achado is 9 and visitados is 4

out ""
out "== 2. skip fora: abandona a linha, segue na proxima =="
somas := []
cycle linha in matriz as linhas:
    soma := 0
    cycle valor in linha:
        given valor is 4: skip linhas
        soma += valor
    somas.append(soma)
out $"   somas das linhas sem o 4: {somas}"
assert somas is [12, 13]

out ""
out "== 3. funciona em persist, from/to e perform =="
n := 0
persist yes as sempre:
    cycle passo from 1 to 3:
        n += passo
        given n bigger 10: halt sempre
assert n is 12

contagem := 0
perform as externo:
    contagem += 1
    cycle k in [1]:
        given contagem is 3: halt externo
persist contagem smaller 100
assert contagem is 3
out $"   persist parou em {n}, perform em {contagem}"

out ""
out "== 4. o check acusa o rotulo que nao existe =="
adopt Arcane.OS as OS
adopt Arcane.IO as IO
adopt Arcane.Process as Proc
pasta := $"{OS.temp_dir()}/df-402-{randint(100000, 999999)}"
IO.mkdir(pasta)
IO.write($"{pasta}/errado.df", "cycle i in [1] as linhas:\\n    halt linha\\n")
r := Proc.run(["dataforge", "check", $"{pasta}/errado.df", "--no-color"])
IO.remove_tree(pasta)
assert "linha" in r["stdout"] and "linhas" in r["stdout"]
out "   'halt linha' → \\"No loop labelled 'linha'\\" — e sugere 'linhas'"`, lang: 'df', title: `exercicios/60-fluxo-e-colecoes/402_laco_com_rotulo.df` },
  {"h3": "O problema"},
  {"p": "Sair de dois laços de uma vez exigia uma variável-bandeira:"},
  { code: `achou := no
cycle linha in matriz:
    cycle v in linha:
        given v bigger 8:
            achou := yes
            halt
    given achou:
        halt`, lang: 'df' },
  {"h3": "A forma"},
  { code: `cycle linha in matriz as linhas:
    cycle v in linha:
        given v bigger 8: halt linhas`, lang: 'df' },
  {"p": "`as nome` vem antes do `:` em `cycle … in`, `cycle … from … to`, `persist` e `perform`. `halt nome` sai do laço nomeado; `skip nome` vai para a próxima volta dele."},
  {"h3": "O que o `check` cobra"},
  {"table": {"head": ["Escrito", "Diagnóstico"], "rows": [["`halt linha` sem laço `linha` em volta", "erro `rotulo-desconhecido`, com \"você quis dizer 'linhas'?\""], ["dois laços aninhados com o mesmo rótulo", "aviso `rotulo-repetido` — o de dentro venceria"], ["`halt` numa ação declarada dentro de um laço", "erro: um salto não atravessa a ação"]]}},
  {"h3": "Como funciona por dentro"},
  {"p": "`halt fora` levanta um sinal que **não** é o `halt` comum. Os laços de dentro só capturam o comum, então o rotulado passa por eles até o laço nomeado, que o converte num `halt` normal — e ele já sabe tratar. Os treze pontos do interpretador que tratam `halt` não mudaram."},
  {"h2": "403 · Rotulo dentro de um 'stream action'"},
  {"p": "**Enunciado.** gere pares (linha, coluna) de forma preguicosa, abandonando"},
  { code: `// uma linha inteira por 'skip fora' — e prove que o 'emit' continua
// suspendendo: so o que e pedido e calculado.

calculados := []

stream action celulas(linhas, colunas):
    cycle l from 1 to linhas as linha:
        cycle c from 1 to colunas:
            calculados.append([l, c])
            given c bigger l: skip linha
            emit [l, c]

out "== 1. o triangulo inferior, sem bandeira =="
tri := celulas(3, 3).to_cluster()
out $"   {tri}"
assert tri is [[1, 1], [2, 1], [2, 2], [3, 1], [3, 2], [3, 3]]

out ""
out "== 2. preguicoso: take(2) calcula so o necessario =="
calculados := []
dois := celulas(1000, 1000).take(2)
out $"   {dois} — {len(calculados)} celulas calculadas de um milhao"
assert dois is [[1, 1], [2, 1]]
assert len(calculados) smaller 10`, lang: 'df', title: `exercicios/60-fluxo-e-colecoes/403_rotulo_em_stream.df` },
  {"p": "Um `stream action` não roda pelo mesmo caminho de uma ação comum: o corpo é dirigido item a item, e cada `emit` **suspende** a execução até o próximo item ser pedido. Um recurso de laço que funcionasse só no caminho comum faria o `emit` perder a suspensão — o gerador calcularia tudo de uma vez, ou nem rodaria."},
  {"p": "O exercício prova as duas coisas:"},
  {"p": "1. `skip linha` dentro do laço interno abandona a linha e o `emit` segue produzindo — o triângulo inferior sai sem bandeira nenhuma; 2. `take(2)` sobre uma grade de **um milhão** de células calcula menos de dez: o rótulo não desligou a preguiça."},
  {"h2": "404 · Colecoes por chave: min_by, max_by, count_by,"},
  {"p": "**Enunciado.** responda perguntas sobre uma lista de vendas devolvendo o"},
  { code: `// distinct_by e index_by
//
// Enunciado: responda perguntas sobre uma lista de vendas devolvendo o
// ITEM (e nao so o numero), e indexe por id sem varrer a lista.

record Venda:
    id: Integer
    loja: String
    valor: Integer

vendas := [
    Venda(1, "Centro", 120),
    Venda(2, "Norte", 340),
    Venda(3, "Centro", 80),
    Venda(4, "Sul", 340),
    Venda(5, "Norte", 60),
]

out "== 1. o ITEM do extremo, nao so o valor =="
maior := vendas.max_by(lambda v: v.valor)
menor := vendas.min_by(lambda v: v.valor)
out $"   maior: venda {maior.id} ({maior.loja}), menor: venda {menor.id}"
// no empate (2 e 4 valem 340) fica o PRIMEIRO
assert maior.id is 2
assert menor.id is 5
// a forma antiga perde de quem era o maximo:
assert vendas.map(lambda v: v.valor).max() is 340

out ""
out "== 2. contar e deduplicar por uma pergunta =="
por_loja := vendas.count_by(lambda v: v.loja)
out $"   {por_loja}"
assert por_loja is {"Centro": 2, "Norte": 2, "Sul": 1}
uma_por_loja := vendas.distinct_by(lambda v: v.loja).map(lambda v: v.id)
assert uma_por_loja is [1, 2, 4]

out ""
out "== 3. index_by: a busca por id vira O(1) =="
por_id := vendas.index_by(lambda v: v.id)
assert por_id[4].loja is "Sul"
out $"   venda 4 e da loja {por_id[4].loja}"

out ""
out "== 4. index_by recusa chave repetida — group_by guarda todas =="
monitor:
    vendas.index_by(lambda v: v.loja)
    assert no, "devia ter recusado"
handle ValueError as e:
    out "   recusou: a loja 'Centro' aparece duas vezes"
    assert "group_by" in e.message
grupos := vendas.group_by(lambda v: v.loja)
assert len(grupos["Centro"]) is 2

out ""
out "== 5. colecao vazia e erro, nao void calado =="
monitor:
    [].max_by(lambda v: v)
handle EmptyCollectionError:
    out "   [].max_by(...) → EmptyCollectionError"`, lang: 'df', title: `exercicios/60-fluxo-e-colecoes/404_colecoes_por_chave.df` },
  {"table": {"head": ["Método", "Devolve", "Em vez de"], "rows": [["`xs.max_by(f)` · `xs.min_by(f)`", "o **item** do extremo", "`xs.map(f).max()`, que perde de quem era"], ["`xs.count_by(f)`", "`{chave: quantos}`", "`group_by` e depois `len` de cada grupo"], ["`xs.distinct_by(f)`", "o primeiro item de cada chave", "um vault auxiliar escrito à mão"], ["`xs.index_by(f)`", "`{chave: item}`", "varrer a lista a cada busca"]]}},
  {"h3": "Três decisões"},
  {"list": ["**No empate fica o primeiro.** É a resposta do `min`/`max` de sempre,"]},
  {"p": "e não muda com a ordem em que o empate aparece depois."},
  {"list": ["**`index_by` recusa chave repetida.** Ficar com o último seria um"]},
  {"p": "índice que perde um item calado — o relatório que sai com uma linha a menos. Para vários itens por chave, `group_by`."},
  {"list": ["**Coleção vazia é `EmptyCollectionError`**, e não `void`: devolver"]},
  {"p": "`void` faria o erro aparecer longe, no `.loja` da linha seguinte."},
  {"h2": "405 · Acumular e cortar: scan, take_while, drop_while,"},
  {"p": "**Enunciado.** calcule o saldo acumulado de um extrato, corte no primeiro"},
  { code: `// flat_map — e a compreensao que percorre um vault em pares
//
// Enunciado: calcule o saldo acumulado de um extrato, corte no primeiro
// saldo negativo, e filtre um vault de precos numa linha.

extrato := [100, -30, -50, 40, -90, 20]

out "== 1. scan: o acumulado de cada passo =="
saldos := extrato.scan(lambda a, b: a + b, 0)
out $"   {saldos}"
assert saldos is [0, 100, 70, 20, 60, -30, -10]
// sem valor inicial, o primeiro item e o ponto de partida
assert [2, 3, 4].scan(lambda a, b: a * b) is [2, 6, 24]
assert [].scan(lambda a, b: a + b) is []

out ""
out "== 2. take_while e drop_while: cortar no primeiro que falha =="
ate_negativar := saldos.take_while(lambda s: s bigger_eq 0)
depois := saldos.drop_while(lambda s: s bigger_eq 0)
out $"   antes: {ate_negativar}  a partir de: {depois}"
assert ate_negativar is [0, 100, 70, 20, 60]
assert depois is [-30, -10]
// nao e filter: um positivo DEPOIS do corte nao volta
assert [1, -1, 1].take_while(lambda x: x bigger 0) is [1]

out ""
out "== 3. flat_map: um item vira varios =="
pedidos := [{"itens": ["pao", "leite"]}, {"itens": ["cafe"]}]
todos := pedidos.flat_map(lambda p: p["itens"])
assert todos is ["pao", "leite", "cafe"]
out $"   {todos}"

out ""
out "== 4. compreensao sobre vault: dois nomes percorrem os PARES =="
precos := {"pao": 8, "leite": 6, "cafe": 32}
caros := {nome: valor cycle nome, valor in precos given valor bigger 7}
out $"   {caros}"
assert caros is {"pao": 8, "cafe": 32}
// um nome so continua dando as chaves
assert [k cycle k in precos] is ["pao", "leite", "cafe"]`, lang: 'df', title: `exercicios/60-fluxo-e-colecoes/405_acumular_e_cortar.df` },
  {"h3": "`scan`"},
  {"p": "O `reduce` que devolve **todos** os acumulados pelo caminho — o saldo depois de cada lançamento, e não só o final. Com valor inicial, ele é o primeiro item; sem, o primeiro item da lista é o ponto de partida. Sobre uma lista vazia sem inicial devolve `[]` (antes estourava um `StopIteration` do Python)."},
  {"p": "`scan` e `flat_map` já existiam como funções globais; os métodos **delegam** a elas, e a regra mora num lugar só."},
  {"h3": "`take_while` e `drop_while`"},
  {"p": "Cortam no **primeiro** item que falha a condição. Não são `filter`: um positivo que aparece depois do corte não volta."},
  {"h3": "A compreensão sobre um vault"},
  { code: `caros := {nome: valor cycle nome, valor in precos given valor bigger 7}`, lang: 'df' },
  {"p": "Com dois nomes, a compreensão percorre os **pares** — como o laço `cycle k, v in vault` já fazia. Antes ela percorria só as chaves e morria com `Cannot unpack 1 value(s) into 2 name(s)`: a mesma frase funcionava como instrução e falhava entre chaves."},
  {"hr": true},
  {"p": "Rode um isolado com `dataforge run exercicios/60-fluxo-e-colecoes/400_corpo_na_mesma_linha.df`."},
];

const headings = [{ id: 'os-exercicios', text: "Os exercícios", level: 2 as const }, { id: '400-o-corpo-na-mesma-linha-do', text: "400 · O corpo na mesma linha do ':'", level: 2 as const }, { id: 'o-que-ele-resolve', text: "O que ele resolve", level: 3 as const }, { id: 'a-regra', text: "A regra", level: 3 as const }, { id: 'por-que-nao-muda-mais-nada', text: "Por que não muda mais nada", level: 3 as const }, { id: '401-defer-de-uma-linha', text: "401 · defer de uma linha", level: 2 as const }, { id: 'a-forma', text: "A forma", level: 3 as const }, { id: 'o-que-o-exercicio-prova', text: "O que o exercício prova", level: 3 as const }, { id: '402-laco-com-rotulo-halt-fora-e-skip-fora', text: "402 · Laco com rotulo: 'halt fora' e 'skip fora'", level: 2 as const }, { id: 'o-problema', text: "O problema", level: 3 as const }, { id: 'a-forma', text: "A forma", level: 3 as const }, { id: 'o-que-o-check-cobra', text: "O que o `check` cobra", level: 3 as const }, { id: 'como-funciona-por-dentro', text: "Como funciona por dentro", level: 3 as const }, { id: '403-rotulo-dentro-de-um-stream-action', text: "403 · Rotulo dentro de um 'stream action'", level: 2 as const }, { id: '404-colecoes-por-chave-minby-maxby-countby', text: "404 · Colecoes por chave: min_by, max_by, count_by,", level: 2 as const }, { id: 'tres-decisoes', text: "Três decisões", level: 3 as const }, { id: '405-acumular-e-cortar-scan-takewhile-dropwhile', text: "405 · Acumular e cortar: scan, take_while, drop_while,", level: 2 as const }, { id: 'scan', text: "`scan`", level: 3 as const }, { id: 'takewhile-e-dropwhile', text: "`take_while` e `drop_while`", level: 3 as const }, { id: 'a-compreensao-sobre-um-vault', text: "A compreensão sobre um vault", level: 3 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"60 · Fluxo e coleções"}
      description={"6 exercícios: corpo na mesma linha, defer de uma linha, laço com rótulo e coleções por chave."}
      href={"/docs/exercicios/60-fluxo-e-colecoes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
