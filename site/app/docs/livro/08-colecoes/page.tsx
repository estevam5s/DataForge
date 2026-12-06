// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Coleções",
  description: "Até aqui, cada variável guardou um valor.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 8 · Parte I · Fundamentos* — do livro [DataForge: a linguagem de programação](/docs/livro), página 128 do PDF."},
  {"p": "Até aqui, cada variável guardou um valor. Programas de verdade lidam com muitos: os itens de um pedido, os alunos de uma turma, as configurações de um sistema. Uma **coleção** guarda vários valores sob um nome só. O DataForge tem quatro coleções principais, cada uma com um propósito:"},
  {"table": {"head": ["Coleção", "Escrita", "Guarda", "Muda?"], "rows": [["`Cluster`", "`[1, 2, 3]`", "itens em ordem, por posição", "sim"], ["`Vault`", "`{\"a\": 1}`", "pares chave → valor", "sim"], ["`Set`", "`{1, 2, 3}`", "itens sem repetição", "sim"], ["`Tuple`", "`(1, \"a\")`", "uma forma fixa, um tipo por posição", "não"]]}},
  {"p": "Este capítulo apresenta as quatro, as operações de cada uma, e três ferramentas que trabalham com qualquer coleção: a desestruturação, o espalhamento e as compreensões."},
  {"h2": "Cluster: a lista"},
  {"p": "Um **cluster** é uma sequência ordenada de valores, escrita entre colchetes. É a coleção mais usada: sempre que há \"vários de alguma coisa\" numa ordem, há um cluster."},
  { code: `notas := [7.5, 9.0, 6.0, 8.5]
nomes := ["Ana", "Bruno", "Carla"]
vazia := []
misturada := [1, "dois", 3.0, yes, void]
out notas
out len(notas), len(vazia)
out typeof(notas)`, lang: 'df' },
  {"p": "Um cluster pode misturar tipos, mas raramente deve: uma lista de notas contém notas. O [capítulo 15, “O sistema de tipos”](/docs/livro/15-tipos) mostra como anotar o tipo do conteúdo, `Cluster<Float>`, para que a linguagem garanta isso."},
  {"h3": "Posições e fatias"},
  {"p": "As posições funcionam como nos textos: começam do zero, e as negativas contam do fim. As fatias também:"},
  { code: `letras := ["a", "b", "c", "d", "e"]
out letras[0], letras[2], letras[-1]
out letras[1:4]
out letras[:2], letras[3:]
out letras[::-1]`, lang: 'df' },
  {"p": "Ler uma posição que não existe é um erro, com uma mensagem que diz quais posições são válidas:"},
  { code: `letras := ["a", "b", "c"]
out letras[3]`, lang: 'df', title: `encerra com 1` },
  {"p": "Ao contrário dos textos, os clusters **mudam**. Uma posição pode ser reescrita:"},
  { code: `cores := ["vermelho", "verde", "azul"]
cores[1] := "amarelo"
out cores`, lang: 'df' },
  {"h3": "Acrescentar e remover"},
  { code: `fila := ["Ana", "Bruno"]
fila.append("Carla")       # acrescenta no fim
fila.insert(0, "Diego")    # insere numa posição
out fila
ultimo := fila.pop()       # tira e devolve o último
out ultimo, fila
fila.remove("Ana")         # remove pelo valor
out fila`, lang: 'df' },
  {"p": "`append` é a operação mais comum. `pop` sem argumento tira o último item, o que transforma o cluster numa **pilha** (o último a entrar é o primeiro a sair). `remove` procura pelo **valor**, e é silencioso quando não encontra: quem remove quer o estado final, e se o item já não está lá, o estado final está garantido."},
  {"h3": "Procurar e contar"},
  { code: `compras := ["pão", "leite", "café", "leite"]
out "café" in compras
out compras.index_of("café")
out compras.count("leite")
out compras.contains("arroz")`, lang: 'df' },
  {"h3": "Ordenar"},
  {"p": "Há duas formas de ordenar, e a diferença entre elas é importante. `sorted` (função ou método) devolve uma lista **nova**, ordenada, e deixa a original como estava. `sort` ordena **no lugar**, modificando a lista:"},
  { code: `numeros := [5, 3, 8, 1]
ordenados := sorted(numeros)
out ordenados, numeros
numeros.sort()
out numeros
out sorted(numeros, reverse := yes)`, lang: 'df' },
  {"p": "O `reverse := yes` é um **argumento nomeado**: em vez de passar valores só pela posição, diz-se o nome do parâmetro. O [capítulo 9, “Ações”](/docs/livro/09-acoes) os apresenta."},
  {"p": "Para ordenar por um critério, passa-se uma **chave**: uma ação que, para cada item, devolve o valor pelo qual ordenar."},
  { code: `palavras := ["banana", "kiwi", "maçã", "abacaxi"]
out sorted(palavras, lambda p: len(p))
produtos := [["café", 18.9], ["pão", 0.75], ["queijo", 42.0]]
out sorted(produtos, lambda p: p[1])`, lang: 'df' },
  {"h3": "Resumir"},
  {"p": "Os clusters de números sabem resumir a si mesmos:"},
  { code: `vendas := [320, 410, 280, 515, 390]
out vendas.sum(), vendas.mean()
out vendas.min(), vendas.max()
out sum(vendas), max(vendas)`, lang: 'df' },
  {"p": "E há dezenas de operações úteis, todas como métodos:"},
  { code: `dados := [4, 8, 15, 16, 23, 42]
out dados.first(), dados.last()
out dados.take(3), dados.drop(3)
out dados.chunk(4)
out [1, 2, 2, 3, 3, 3].unique()
out ["a", "b", "a", "c", "a"].frequencies()
out [[1, 2], [3], [4, 5]].flatten()`, lang: 'df' },
  {"table": {"head": ["Método", "Faz"], "rows": [["`append(x)`, `insert(i, x)`, `extend(lista)`", "acrescentam"], ["`pop()`, `pop(i)`, `remove(x)`, `clear()`", "removem"], ["`index_of(x)`, `count(x)`, `contains(x)`", "procuram"], ["`sort()`, `reverse()`", "reordenam no lugar"], ["`sorted()`, `reversed()`", "devolvem uma cópia reordenada"], ["`sum()`, `mean()`, `min()`, `max()`", "resumem"], ["`first()`, `last()`, `take(n)`, `drop(n)`", "pegam partes"], ["`unique()`, `frequencies()`, `chunk(n)`, `flatten()`", "transformam"], ["`map(f)`, `filter(f)`, `reduce(f)`, `group_by(f)`", "aplicam ações ([capítulo 16, “Pipelines e programação funcional”](/docs/livro/16-funcional))"], ["`copy()`", "uma cópia rasa"]]}},
  {"h3": "Referências: a armadilha mais importante"},
  {"p": "Uma variável não **contém** um cluster: ela **aponta** para ele. Quando se escreve `b := a`, as duas variáveis passam a apontar para o mesmo cluster, e uma mudança feita por uma é vista pela outra:"},
  { code: `original := [1, 2, 3]
outro_nome := original
outro_nome.append(4)
out original`, lang: 'df' },
  {"p": "Isso vale para toda coleção mutável (cluster, vault e set), e também na passagem para ações: uma ação que recebe um cluster e o modifica está modificando o cluster de quem chamou. Quando se quer uma cópia independente, pede-se uma:"},
  { code: `original := [1, 2, 3]
copia := original.copy()
copia.append(4)
out original, copia`, lang: 'df' },
  {"p": "`copy` faz uma cópia **rasa**: o cluster novo é independente, mas se os itens forem eles mesmos coleções, os itens são compartilhados. Para copiar em profundidade, existe `deep_copy`:"},
  { code: `grade := [[1, 2], [3, 4]]
rasa := grade.copy()
funda := deep_copy(grade)
grade[0].append(99)
out rasa
out funda`, lang: 'df' },
  {"p": "Textos e números não têm esse problema, porque são imutáveis: não há como mudar o valor que outra variável enxerga."},
  {"h2": "Vault: o dicionário"},
  {"p": "Um **vault** guarda pares **chave → valor**. Em vez de achar um valor pela posição, acha-se pelo nome. É a coleção certa para representar uma coisa com atributos (um cliente com nome, e-mail e cidade), para contar ocorrências, e para indexar dados por um identificador."},
  { code: `cliente := {"nome": "Ana", "email": "ana@exemplo.com", "cidade": "Recife"}
out cliente["nome"]
out cliente["cidade"]
cliente["cidade"] := "Olinda"
cliente["telefone"] := "81 99999-0000"
out cliente
out len(cliente)`, lang: 'df' },
  {"p": "Escrever numa chave que não existe a cria; escrever numa que existe a substitui. Ler uma chave que não existe é um erro, a não ser que haja um padrão:"},
  { code: `config := {"tema": "escuro"}
out config["idioma"] ?? "pt-BR"
out config.get("idioma", "pt-BR")
out config.has("tema"), "idioma" in config`, lang: 'df' },
  {"p": "As chaves de um vault precisam ser **imutáveis**: textos, números, booleanos, tuplas ou records. Um cluster não pode ser chave, porque se ele mudasse depois de guardado, o vault não o encontraria mais."},
  {"h3": "Percorrer um vault"},
  {"p": "`keys`, `values` e `items` dão as chaves, os valores e os pares, e o `cycle` com dois nomes percorre os pares diretamente:"},
  { code: `precos := {"café": 18.9, "pão": 0.75, "queijo": 42.0}
out precos.keys()
out precos.values()
cycle produto, preco in precos:
    out $"{produto:<8} R$ {preco:6.2f}"`, lang: 'df' },
  {"p": "Os vaults **lembram a ordem de inserção**: as chaves saem na ordem em que foram criadas. Isso é garantido, e é o que torna a saída de um programa previsível."},
  {"h3": "Remover"},
  { code: `estoque := {"café": 12, "chá": 0, "açúcar": 5}
estoque.remove("chá")
out estoque
quantidade := estoque.pop("café")
out quantidade, estoque
out omit(estoque, "açúcar"), estoque`, lang: 'df' },
  {"p": "`remove` apaga no lugar e é silencioso se a chave não existir. `pop` apaga e **devolve** o valor, e por isso exige que a chave exista: devolver `void` calado esconderia a diferença entre \"a chave valia void\" e \"a chave não estava lá\". `omit` devolve uma **cópia** sem a chave e não mexe no original."},
  {"h3": "Contar com um vault"},
  {"p": "Um dos usos mais comuns: contar quantas vezes cada coisa aparece."},
  { code: `texto := "o rato roeu a roupa do rei de roma o rato"
contagem := {}
cycle palavra in texto.words():
    contagem[palavra] := (contagem[palavra] ?? 0) + 1
out contagem`, lang: 'df' },
  {"p": "O `?? 0` é o que permite a primeira ocorrência de cada palavra: a chave ainda não existe, e o padrão zero entra no lugar. (O método `frequencies` faz exatamente isso, numa chamada.)"},
  {"h3": "Juntar vaults"},
  { code: `padrao := {"tema": "claro", "idioma": "pt-BR", "fonte": 14}
usuario := {"tema": "escuro", "fonte": 16}
efetivo := {...padrao, ...usuario}
out efetivo
out padrao.merge(usuario)`, lang: 'df' },
  {"p": "O espalhamento `...` copia os pares de um vault para dentro de outro, e o último vence quando a chave se repete. É o padrão de \"configuração com valores padrão sobrescritos pelo usuário\"."},
  {"h3": "Vaults aninhados"},
  {"p": "Vaults e clusters se aninham livremente, e é assim que dados estruturados (como os que chegam em JSON) são representados:"},
  { code: `pedido := {
    "numero": 1042,
    "cliente": {"nome": "Ana", "cidade": "Recife"},
    "itens": [
        {"produto": "café", "qtd": 2, "preco": 18.9},
        {"produto": "pão", "qtd": 10, "preco": 0.75},
    ],
}
out pedido["cliente"]["nome"]
total := 0
cycle item in pedido["itens"]:
    total += item["qtd"] * item["preco"]
out "total do pedido:", total`, lang: 'df' },
  {"p": "Repare na vírgula depois do último item: ela é permitida, e facilita acrescentar itens sem mexer na linha anterior. Dentro de colchetes e chaves, as quebras de linha e a indentação são livres."},
  {"h2": "Set: o conjunto"},
  {"p": "Um **set** é uma coleção sem repetição e sem ordem de posição. Ele responde muito rápido à pergunta \"isto está aqui?\", e faz as operações de conjuntos da matemática:"},
  { code: `tags := {"python", "web", "dados"}
tags.add("web")
tags.add("api")
out tags, len(tags)
out "dados" in tags`, lang: 'df' },
  {"p": "O segundo `add(\"web\")` não fez nada, porque `web` já estava lá. Um set se escreve com chaves, como um vault, mas sem os dois-pontos. O set **vazio** é `set()`, porque `{}` é o vault vazio."},
  { code: `time_a := {"Ana", "Bruno", "Carla"}
time_b := {"Carla", "Diego"}
out time_a.union(time_b)
out time_a.intersection(time_b)
out time_a.difference(time_b)
out set([3, 1, 3, 2, 1])`, lang: 'df' },
  {"p": "A última linha mostra o uso mais comum: tirar as repetições de uma lista. O set é impresso ordenado, para que a saída não dependa de detalhes internos."},
  {"h2": "Tuple: a forma fixa"},
  {"p": "Uma **tupla** é uma sequência de tamanho fixo e imutável, escrita entre parênteses. Ela representa um **registro curto** cujas posições têm significado: uma coordenada `(x, y)`, um par `(quociente, resto)`, uma cor `(r, g, b)`."},
  { code: `ponto := (3, 4)
cor := (255, 128, 0)
out ponto, ponto[0], len(cor)
x, y := ponto
out x + y`, lang: 'df' },
  {"p": "Uma tupla de um item precisa da vírgula, `(5,)`, porque `(5)` é só o número 5 entre parênteses. A tupla vazia é `()`."},
  {"p": "Por ser imutável, uma tupla pode ser chave de vault, o que um cluster não pode:"},
  { code: `distancias := {}
distancias[("Recife", "Olinda")] := 7
distancias[("Recife", "Caruaru")] := 135
out distancias[("Recife", "Caruaru")]`, lang: 'df' },
  {"p": "A diferença entre as três sequências do DataForge:"},
  {"table": {"head": ["", "Muda?", "Uso"], "rows": [["`Cluster` `[1, 2]`", "sim", "vários itens do mesmo tipo, quantidade livre"], ["`Frozen` `freeze([1, 2])`", "não", "um cluster congelado"], ["`Tuple` `(1, \"a\")`", "não", "uma forma fixa, cada posição com seu tipo"]]}},
  {"h2": "Desestruturação"},
  {"p": "**Desestruturar** é desmontar uma coleção em vários nomes de uma vez. A forma mais simples já apareceu: `x, y := ponto`. Ela funciona com qualquer sequência, e um nome com `...` recolhe o que sobrar:"},
  { code: `primeiro, segundo, ...resto := [10, 20, 30, 40, 50]
out primeiro, segundo, resto
cabeca, ...meio, cauda := [1, 2, 3, 4, 5]
out cabeca, meio, cauda`, lang: 'df' },
  {"p": "Com chaves, desestrutura-se um vault (ou um record, ou um objeto) pelo **nome** dos campos:"},
  { code: `cliente := {"nome": "Ana", "cidade": "Recife", "idade": 31}
{nome, cidade} := cliente
out nome, "mora em", cidade`, lang: 'df' },
  {"p": "A quantidade precisa bater: desmontar uma lista de três itens em dois nomes, sem `...`, é um erro, porque um dos itens seria perdido em silêncio."},
  {"h2": "Espalhamento"},
  {"p": "O `...` também funciona do outro lado: dentro de um literal, ele **espalha** os itens de uma coleção. Já o vimos com vaults; com clusters ele concatena e insere:"},
  { code: `inicio := [1, 2]
fim := [8, 9]
out [...inicio, 5, ...fim]
out [0, ...inicio, ...inicio]`, lang: 'df' },
  {"p": "Numa chamada, ele espalha uma lista como argumentos separados:"},
  { code: `action volume(largura, altura, profundidade):
    yield largura * altura * profundidade

medidas := [2, 3, 4]
out volume(...medidas)`, lang: 'df' },
  {"h2": "Compreensões"},
  {"p": "Construir uma lista a partir de outra, transformando e filtrando, é tão comum que tem uma sintaxe própria, a **compreensão**. Ela é escrita entre colchetes: primeiro a expressão de cada item, depois de onde os itens vêm, e opcionalmente uma condição:"},
  { code: `numeros := [1, 2, 3, 4, 5, 6, 7, 8]
out [n * n cycle n in numeros]
out [n cycle n in numeros given n % 2 is 0]
out [n * 10 cycle n in numeros given n bigger 5]`, lang: 'df' },
  {"p": "Lê-se `[n * n cycle n in numeros]` como \"o quadrado de n, para cada n em números\". É a mesma lista que o laço com `append` produziria, em uma linha e sem a lista vazia inicial. Com dois `cycle`, a compreensão combina todas as possibilidades, e o da direita gira mais rápido:"},
  { code: `cores := ["azul", "preto"]
tamanhos := ["P", "M"]
out [$"{c}-{t}" cycle c in cores cycle t in tamanhos]`, lang: 'df' },
  {"p": "Uma compreensão com chaves e dois-pontos constrói um **vault**:"},
  { code: `palavras := ["sol", "chuva", "neblina"]
out {p: len(p) cycle p in palavras}
precos := {"café": 18.9, "pão": 0.75}
out {produto: preco * 1.1 cycle produto, preco in precos}`, lang: 'df' },
  {"p": "A variável de uma compreensão não vaza: depois dela, `n` e `p` não existem. Use compreensões para transformações curtas; quando o corpo precisa de várias instruções, um laço comum é mais claro."},
  {"p": "Agora você pode conferir o exercício 4 do [capítulo 1, “O que é uma linguagem de programação”](/docs/livro/01-linguagens): a soma dos quadrados dos pares é `sum([n * n cycle n in numeros given n % 2 is 0])`."},
  {"h2": "Funções embutidas para coleções"},
  {"p": "Muitas operações também existem como funções globais, que aceitam qualquer coleção:"},
  { code: `out len([1, 2, 3]), len("abc"), len({"a": 1})
out sum([1, 2, 3]), min([4, 2, 8]), max("banana")
out sorted({"b": 1, "a": 2})
out cluster(range(3)), "abc".chars()
out zip(["a", "b"], [1, 2])
out vault([["x", 1], ["y", 2]])
out reversed([1, 2, 3])`, lang: 'df' },
  {"p": "`cluster` e `vault` convertem: `cluster` de um intervalo ou de um conjunto é a lista com os mesmos itens, e `vault` de uma lista de pares é o dicionário correspondente. Um texto não é tratado como coleção por `cluster`: `cluster(\"abc\")` é a lista com um item só, o texto inteiro. Para a lista de caracteres, use `\"abc\".chars()`."},
  {"h2": "Na prática: contar, agrupar e cruzar"},
  {"p": "Três operações sobre coleções aparecem em quase toda análise: **contar** quantas vezes cada valor ocorre, **agrupar** registros por uma chave, e **cruzar** dois conjuntos para achar o que têm em comum."},
  { code: `pedidos := [
    {"cliente": "ana", "produto": "café"},
    {"cliente": "bia", "produto": "chá"},
    {"cliente": "ana", "produto": "bolo"},
    {"cliente": "caio", "produto": "café"},
    {"cliente": "bia", "produto": "café"},
    {"cliente": "ana", "produto": "café"},
]

// contar
out frequencies([p["produto"] cycle p in pedidos])

// agrupar: cliente -> lista de produtos
por_cliente := {}
cycle p in pedidos:
    lista := por_cliente[p["cliente"]] ?? []
    lista.append(p["produto"])
    por_cliente[p["cliente"]] := lista
out por_cliente

// cruzar: quem comprou café E bolo
cafe := set([p["cliente"] cycle p in pedidos given p["produto"] is "café"])
bolo := set([p["cliente"] cycle p in pedidos given p["produto"] is "bolo"])
out [c cycle c in cafe given c in bolo]`, lang: 'df' },
  {"p": "O **Vault** é a estrutura natural para contar e agrupar, porque a chave é o próprio valor que se conta; o **Set** é a natural para cruzar, porque perguntar `in` num conjunto não depende do tamanho dele. Para listas grandes, essa diferença é a diferença entre um programa que termina em um segundo e um que não termina."},
  {"h2": "Resumo"},
  {"list": ["`Cluster` `[…]` é a lista ordenada e mutável; posições começam em 0.", "`Vault` `{\"k\": v}` associa chaves a valores e lembra a ordem de inserção.", "`Set` `{1, 2}` não tem repetição; `set()` é o vazio.", "`Tuple` `(1, \"a\")` é uma forma fixa e imutável.", "Variáveis apontam para coleções: `b := a` não copia; use `copy` ou `deep_copy`.", "`a, ...resto := xs` desestrutura; `[...a, ...b]` espalha.", "`[expr cycle x in fonte given cond]` constrói listas; `{k: v cycle …}` constrói vaults."]},
  {"h2": "Para revisar"},
  {"list": ["Por que o `Set` é a estrutura certa para perguntar `in` muitas vezes?", "Quando usar um `Cluster` de vaults e quando usar um `Vault` de listas?", "O que a compreensão `[x cycle x in xs given x bigger 0]` faz?"]},
  {"h2": "Exercícios"},
  {"list": ["Dada uma lista de temperaturas, imprima a média, a máxima, a mínima e quantas ficaram acima da média.", "Conte as vogais de uma frase usando um vault.", "Dados dois clusters de nomes, imprima os nomes que aparecem nos dois, sem repetição, em ordem alfabética.", "Represente um carrinho de compras como um cluster de vaults (produto, preço, quantidade) e calcule o total com uma compreensão.", "Inverta um vault: as chaves viram valores e os valores viram chaves. O que acontece quando dois valores se repetem?", "Explique por que este código imprime `[[1, 9], [1, 9]]`: `linha := [1, 0]` seguido de `grade := [linha, linha]` e `grade[0][1] := 9`. Como corrigir?"]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 33 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 7", "desc": "Repetição", "href": "/docs/livro/07-lacos"}, {"title": "Capítulo 9 →", "desc": "Ações", "href": "/docs/livro/09-acoes"}]},
];

const headings = [{ id: 'cluster-a-lista', text: "Cluster: a lista", level: 2 as const }, { id: 'posicoes-e-fatias', text: "Posições e fatias", level: 3 as const }, { id: 'acrescentar-e-remover', text: "Acrescentar e remover", level: 3 as const }, { id: 'procurar-e-contar', text: "Procurar e contar", level: 3 as const }, { id: 'ordenar', text: "Ordenar", level: 3 as const }, { id: 'resumir', text: "Resumir", level: 3 as const }, { id: 'referencias-a-armadilha-mais-importante', text: "Referências: a armadilha mais importante", level: 3 as const }, { id: 'vault-o-dicionario', text: "Vault: o dicionário", level: 2 as const }, { id: 'percorrer-um-vault', text: "Percorrer um vault", level: 3 as const }, { id: 'remover', text: "Remover", level: 3 as const }, { id: 'contar-com-um-vault', text: "Contar com um vault", level: 3 as const }, { id: 'juntar-vaults', text: "Juntar vaults", level: 3 as const }, { id: 'vaults-aninhados', text: "Vaults aninhados", level: 3 as const }, { id: 'set-o-conjunto', text: "Set: o conjunto", level: 2 as const }, { id: 'tuple-a-forma-fixa', text: "Tuple: a forma fixa", level: 2 as const }, { id: 'desestruturacao', text: "Desestruturação", level: 2 as const }, { id: 'espalhamento', text: "Espalhamento", level: 2 as const }, { id: 'compreensoes', text: "Compreensões", level: 2 as const }, { id: 'funcoes-embutidas-para-colecoes', text: "Funções embutidas para coleções", level: 2 as const }, { id: 'na-pratica-contar-agrupar-e-cruzar', text: "Na prática: contar, agrupar e cruzar", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Coleções"}
      description={"Até aqui, cada variável guardou um valor."}
      href={"/docs/livro/08-colecoes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
