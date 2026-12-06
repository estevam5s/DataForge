// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Ações",
  description: "À medida que um programa cresce, os mesmos trechos aparecem em vários lugares, e um único bloco faz coisas demais para caber na cabeça.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 9 · Parte I · Fundamentos* — do livro [DataForge: a linguagem de programação](/docs/livro), página 146 do PDF."},
  {"p": "À medida que um programa cresce, os mesmos trechos aparecem em vários lugares, e um único bloco faz coisas demais para caber na cabeça. A saída é dar **nome** a um trabalho: escrevê-lo uma vez, e chamá-lo pelo nome sempre que for preciso. Em DataForge, um trabalho com nome é uma **ação** (o que outras linguagens chamam de função, procedimento ou método). Este capítulo mostra como declarar ações, passar valores para elas, receber resultados, e as ideias que tornam as ações tão poderosas: escopo, closures, ações que recebem ações, decoradores e recursão."},
  {"h2": "Declarar e chamar"},
  {"p": "Uma ação é declarada com `action`, um nome, a lista de **parâmetros** entre parênteses, e um bloco. `yield` devolve um resultado:"},
  { code: `action area_retangulo(largura, altura):
    yield largura * altura

out area_retangulo(3, 4)
out area_retangulo(10, 2.5)`, lang: 'df' },
  {"p": "Os parâmetros `largura` e `altura` são nomes que, a cada chamada, valem os **argumentos** passados. Na primeira chamada, `largura` vale 3 e `altura` vale 4; na segunda, 10 e 2,5. A declaração não executa nada: ela só registra a ação. O corpo roda quando a ação é chamada."},
  {"p": "Três benefícios aparecem já num exemplo tão pequeno. O cálculo tem um **nome** que diz o que ele faz. Ele está escrito **uma vez**, então uma correção vale para todos os lugares. E ele pode ser **testado** sozinho."},
  {"h3": "yield devolve e encerra"},
  {"p": "`yield` faz duas coisas: entrega o valor a quem chamou e **encerra** a ação. Nada depois de um `yield` executado roda. Isso permite várias saídas, uma para cada caso:"},
  { code: `action sinal(n):
    given n bigger 0: yield "positivo"
    given n smaller 0: yield "negativo"
    yield "zero"

out sinal(5), sinal(-2), sinal(0)`, lang: 'df' },
  {"p": "Uma ação sem `yield`, ou que termina sem alcançar um, devolve `void`. Ela existe pelo que **faz** (imprimir, gravar, modificar algo), e não pelo que devolve:"},
  { code: `action anunciar(mensagem):
    out "*** " + mensagem + " ***"

resultado := anunciar("promoção")
out resultado`, lang: 'df' },
  {"callout": {"tipo": "nota", "titulo": "yield não é o yield do Python", "texto": "Em Python, `yield` produz um item de um gerador e continua. Em DataForge, `yield` é o `return`: ele devolve e acaba. Para produzir uma sequência item a item, a palavra é `emit`, dentro de um `stream action` ([capítulo 17, “Sequências preguiçosas”](/docs/livro/17-generators))."}},
  {"h2": "Parâmetros"},
  {"h3": "Valores padrão"},
  {"p": "Um parâmetro pode ter um valor **padrão**, usado quando o argumento não é passado. Os parâmetros com padrão vêm depois dos sem padrão:"},
  { code: `action saudar(nome, saudacao := "Olá", final := "!"):
    yield $"{saudacao}, {nome}{final}"

out saudar("Ana")
out saudar("Bruno", "Bom dia")
out saudar("Carla", "Oi", ".")`, lang: 'df' },
  {"p": "Um parâmetro sem padrão depois de um com padrão é recusado na leitura do arquivo, porque o padrão nunca poderia ser usado."},
  {"h3": "Argumentos nomeados"},
  {"p": "Na chamada, um argumento pode ser passado pelo **nome** do parâmetro, com `:=`. Isso permite pular parâmetros com padrão, e deixa a chamada legível quando há muitos argumentos ou argumentos booleanos:"},
  { code: `action saudar(nome, saudacao := "Olá", final := "!"):
    yield $"{saudacao}, {nome}{final}"

out saudar("Diego", final := "...")
out saudar(saudacao := "Boa noite", nome := "Elisa")`, lang: 'df' },
  {"p": "Compare `exportar(dados, yes, no)` com `exportar(dados, comprimir := yes, sobrescrever := no)`: a segunda diz o que os booleanos significam."},
  {"h3": "A aridade é conferida"},
  {"p": "A **aridade** de uma ação é o número de parâmetros que ela aceita. Chamar com argumentos a menos, a mais, ou com um nome que não existe é um erro, apontado com a assinatura da ação:"},
  { code: `action volume(largura, altura, profundidade):
    yield largura * altura * profundidade

out volume(2, 3)`, lang: 'df', title: `encerra com 1` },
  {"p": "O analisador estático aponta esse erro antes de rodar, inclusive quando a ação está em outro arquivo."},
  {"h3": "Muitos valores: passe uma coleção"},
  {"p": "Uma ação recebe uma quantidade fixa de parâmetros. Para trabalhar com uma quantidade variável de valores, passa-se uma coleção, e para chamar com os itens de uma lista como argumentos separados, usa-se o espalhamento:"},
  { code: `action media(valores):
    yield sum(valores) / len(valores)

out media([7, 8, 9, 10])

action ponto(x, y, z):
    yield $"({x}, {y}, {z})"

coordenadas := [1, 2, 3]
out ponto(...coordenadas)`, lang: 'df' },
  {"h3": "Tipos nos parâmetros e no retorno"},
  {"p": "Os parâmetros e o retorno podem ser anotados, como as variáveis. A linguagem confere cada argumento na chamada e o valor devolvido na saída:"},
  { code: `action imc(peso: Float, altura: Float) -> Float:
    yield peso / (altura * altura)

out round(imc(70, 1.75), 1)
out imc("setenta", 1.75)`, lang: 'df', title: `encerra com 1` },
  {"p": "O 70 inteiro foi aceito como `Float`, pela regra de conveniência do [capítulo 3, “Valores, tipos e variáveis”](/docs/livro/03-valores-e-variaveis). O texto, não. Anotar os parâmetros de uma ação é a forma mais barata de documentação que existe: ela diz o que a ação espera, e a linguagem garante que é verdade."},
  {"h2": "Escopo"},
  {"p": "Os parâmetros e os nomes criados dentro de uma ação são **locais**: só existem durante a execução dela, e cada chamada tem os seus."},
  { code: `action calcular():
    temporario := 42
    yield temporario * 2

out calcular()
out temporario`, lang: 'df', title: `encerra com 1` },
  {"p": "Uma ação **lê** os nomes do arquivo em que foi escrita. E aqui está a regra do DataForge que mais exige atenção: dentro de uma ação, `:=` num nome que já existe fora **atualiza o de fora**."},
  { code: `cliques := 0

action clicar():
    cliques := cliques + 1

clicar()
clicar()
out cliques`, lang: 'df' },
  {"p": "Isso torna fácil escrever um contador. E torna fácil um erro: uma ação que usa um nome \"local\" que por acaso já existe no topo do arquivo sobrescreve a variável de fora sem perceber."},
  { code: `total := 1000

action somar_itens(itens):
    total := 0
    cycle i in itens:
        total += i
    yield total

out somar_itens([1, 2, 3])
out total`, lang: 'df' },
  {"p": "O `total` do topo, que valia 1000, foi zerado e reescrito. Para dizer \"quero um nome novo, só meu, mesmo que exista outro igual lá fora\", use `shadow`:"},
  { code: `total := 1000

action somar_itens(itens):
    shadow total := 0
    cycle i in itens:
        total += i
    yield total

out somar_itens([1, 2, 3])
out total`, lang: 'df' },
  {"p": "O analisador estático avisa sobre o caso perigoso (`atribuicao-escreve-global`): uma ação que atribui a um nome do topo do arquivo **sem tê-lo lido antes**. Quem lê antes (`cliques := cliques + 1`) está claramente atualizando de propósito, e não recebe o aviso. A recomendação geral é simples: prefira ações que recebem tudo pelos parâmetros e devolvem tudo pelo `yield`. Elas são mais fáceis de entender, testar e reutilizar."},
  {"p": "Essa regra vale dentro de um arquivo. Um módulo importado ([capítulo 18, “Módulos e pacotes”](/docs/livro/18-modulos)) não enxerga as variáveis de quem o importou, e não pode sobrescrevê-las."},
  {"h2": "Ações são valores"},
  {"p": "Uma ação é um valor como outro qualquer: pode ser guardada numa variável, passada como argumento, devolvida por outra ação, guardada numa lista. Uma ação tem um nome e uma aridade, que se podem consultar:"},
  { code: `action dobro(x):
    yield x * 2

f := dobro
out f(21)
out f.name, f.aridade
out typeof(f)
operacoes := [dobro, abs, len]
out operacoes[1](-7)`, lang: 'df' },
  {"h3": "Lambdas"},
  {"p": "Uma **lambda** é uma ação curta sem nome, escrita como expressão. Ela é útil quando uma ação de uma linha só existe para ser passada a outra:"},
  { code: `quadrado := lambda x: x * x
soma := lambda a, b: a + b
constante := lambda: 42
out quadrado(5), soma(2, 3), constante()
out sorted(["banana", "kiwi", "uva"], lambda p: len(p))`, lang: 'df' },
  {"p": "O corpo de uma lambda é **uma expressão**, e não um bloco. Também pode ser escrita com `=>`: `lambda a, b => a + b`. Para anotar tipos numa lambda, os parâmetros vão entre parênteses: `lambda (n: Integer): n + 1`."},
  {"h3": "Ações de ordem superior"},
  {"p": "Uma ação que recebe ou devolve outra ação se chama **de ordem superior**. É uma das ideias mais produtivas da programação: separa o \"como percorrer\" do \"o que fazer com cada item\"."},
  { code: `action aplicar_a_todos(lista, operacao):
    resultado := []
    cycle item in lista:
        resultado.append(operacao(item))
    yield resultado

out aplicar_a_todos([1, 2, 3], lambda x: x * 10)
out aplicar_a_todos(["a", "b"], lambda s: s.upper())`, lang: 'df' },
  {"p": "`aplicar_a_todos` não sabe o que vai ser feito com os itens; quem chama decide. Essa ação já existe pronta, com o nome de `map`, ao lado de `filter` (manter os que passam num teste) e `reduce` (combinar todos num valor). Elas são a base do estilo funcional do [capítulo 16, “Pipelines e programação funcional”](/docs/livro/16-funcional):"},
  { code: `numeros := [1, 2, 3, 4, 5, 6]
out numeros.map(lambda n: n * n)
out numeros.filter(lambda n: n % 2 is 0)
out numeros.reduce(lambda a, b: a + b)`, lang: 'df' },
  {"h2": "Closures: ações que lembram"},
  {"p": "Uma ação criada dentro de outra **lembra** os nomes do lugar em que nasceu, mesmo depois de a ação de fora ter terminado. Essa ação mais a memória do seu ambiente se chama **closure**."},
  { code: `action multiplicador(fator):
    yield lambda x: x * fator

dobro := multiplicador(2)
triplo := multiplicador(3)
out dobro(10), triplo(10)`, lang: 'df' },
  {"p": "Quando `multiplicador(2)` termina, o parâmetro `fator` deveria desaparecer. Mas a lambda devolvida o usa, e por isso ele sobrevive, preso a ela. `dobro` e `triplo` são duas closures, cada uma com o seu `fator`."},
  {"p": "Closures podem guardar **estado** que muda entre chamadas:"},
  { code: `action criar_contador():
    n := 0
    action proximo():
        n := n + 1
        yield n
    yield proximo

a := criar_contador()
b := criar_contador()
out a(), a(), a()
out b()`, lang: 'df' },
  {"p": "Cada contador tem o seu `n`, invisível de fora: ninguém pode zerá-lo por engano. É uma forma simples de encapsular estado, e o [capítulo 13, “Blueprints: objetos e classes”](/docs/livro/13-blueprints) mostra a forma estruturada de fazer o mesmo, com objetos."},
  {"h2": "Decoradores"},
  {"p": "Um **decorador** é uma ação que recebe uma ação e devolve outra, que a \"embrulha\" com um comportamento extra: registrar as chamadas, medir o tempo, guardar resultados, conferir permissões. A palavra `mark` aplica um decorador a uma ação na declaração:"},
  { code: `action registrado(acao):
    action envolta(x):
        out "-> chamando", acao.name, "com", x
        resultado := acao(x)
        out "<- devolveu", resultado
        yield resultado
    yield envolta

mark @registrado
action dobro(x):
    yield x * 2

out dobro(21)`, lang: 'df' },
  {"p": "`mark @registrado` sobre `action dobro` é o mesmo que escrever, depois da declaração, `dobro := registrado(dobro)`. Quem chama `dobro` continua chamando `dobro`, sem saber do embrulho."},
  {"p": "Um decorador pode receber argumentos. Nesse caso ele é uma ação que devolve o decorador:"},
  { code: `action repetir(vezes):
    action decorador(acao):
        action envolta(x):
            resultados := []
            cycle i from 1 to vezes:
                resultados.append(acao(x))
            yield resultados
        yield envolta
    yield decorador

mark @repetir(3)
action eco(texto):
    yield texto.upper()

out eco("oi")`, lang: 'df' },
  {"p": "Um decorador que devolve `void` não substitui a ação: ele só a anota. Isso permite usar `mark` para **registrar** uma ação (como uma rota web, um teste ou um comando) sem embrulhá-la. Os frameworks do [capítulo 26, “Web com o Kiln”](/docs/livro/26-kiln) usam esse recurso."},
  {"h2": "Recursão"},
  {"p": "Uma ação pode chamar a si mesma. Isso se chama **recursão**, e é a forma natural de resolver problemas que contêm versões menores de si mesmos. O fatorial de n é n vezes o fatorial de n − 1; o fatorial de 1 é 1:"},
  { code: `action fatorial(n):
    given n smaller_eq 1:
        yield 1
    yield n * fatorial(n - 1)

out fatorial(5)
out fatorial(25)`, lang: 'df' },
  {"p": "Toda recursão precisa de duas partes: um **caso base**, que responde sem chamar a si mesmo (`n smaller_eq 1`), e um **passo**, que reduz o problema em direção ao caso base (`n - 1`). Sem o caso base, ou com um passo que não se aproxima dele, a recursão nunca termina."},
  {"p": "Cada chamada ocupa um **quadro** na pilha de execução, e o DataForge limita a pilha a mil quadros, com uma mensagem clara:"},
  { code: `action infinita(n):
    yield infinita(n + 1)

out infinita(0)`, lang: 'df', title: `encerra com 1` },
  {"h3": "Recursão em cauda: sem limite"},
  {"p": "Quando a chamada recursiva é **a última coisa** que a ação faz, a resposta dela é diretamente a resposta da ação, e o quadro atual não precisa mais existir. Isso se chama **chamada de cauda**, e o DataForge a reconhece e reaproveita o quadro, eliminando o limite:"},
  { code: `action somar_ate(n, acumulado := 0):
    given n is 0:
        yield acumulado
    yield somar_ate(n - 1, acumulado + n)

out somar_ate(100000)`, lang: 'df' },
  {"p": "Cem mil níveis de recursão, sem estourar. O truque é o **acumulador**: em vez de `yield n + somar_ate(n - 1)` (que ainda precisa somar depois que a chamada volta, e por isso não é cauda), o resultado parcial viaja como argumento."},
  {"p": "A recursão brilha em estruturas aninhadas, como árvores. Somar todos os números de uma lista que contém listas, em qualquer profundidade:"},
  { code: `action soma_profunda(item):
    given typeof(item) is "Cluster":
        total := 0
        cycle sub in item:
            total += soma_profunda(sub)
        yield total
    yield item

out soma_profunda([1, [2, 3], [4, [5, [6]]]])`, lang: 'df' },
  {"h2": "Memoização"},
  {"p": "Uma ação **pura** (que depende só dos argumentos e não tem efeitos colaterais) sempre dá o mesmo resultado para os mesmos argumentos. Isso permite guardar os resultados já calculados e devolvê-los na próxima vez, em vez de recalcular. A técnica se chama **memoização**, e transforma algoritmos exponenciais em lineares. O exemplo clássico é Fibonacci:"},
  { code: `contagem := 0

action fib(n):
    contagem := contagem + 1
    given n smaller 2: yield n
    yield fib(n - 1) + fib(n - 2)

out fib(20), "com", contagem, "chamadas"

memo := {}
action fib_memo(n):
    given n smaller 2: yield n
    given n in memo: yield memo[n]
    memo[n] := fib_memo(n - 1) + fib_memo(n - 2)
    yield memo[n]

out fib_memo(90)`, lang: 'df' },
  {"p": "A versão ingênua faz mais de vinte mil chamadas para calcular `fib(20)`; a memoizada calcula `fib(90)` com noventa. A função embutida `memoize` faz o embrulho para qualquer ação de um argumento."},
  {"h2": "Na prática: uma pequena biblioteca de métricas"},
  {"p": "Ações bem escolhidas transformam um programa repetitivo num vocabulário. As três abaixo nascem de cálculos que aparecem em todo relatório, e cada uma mostra um recurso do capítulo: parâmetro com padrão, ação que devolve ação (uma closure) e memoização."},
  { code: `action variacao(atual: Number, anterior: Number, casas := 1) -> String:
    given anterior is 0:
        yield "n/d"
    pct := (atual - anterior) / anterior * 100
    sinal := "+" given pct bigger_eq 0 otherwise ""
    yield $"{sinal}{round(pct, casas)}%"

action formatador(prefixo: String, casas: Integer):
    yield lambda valor: $"{prefixo} {round(valor, casas)}"

reais := formatador("R$", 2)
litros := formatador("L", 1)

out variacao(120, 100), variacao(90, 100), variacao(5, 0)
out reais(1234.567), litros(12.345)

mark @memoize
action dias_uteis_no_mes(dias: Integer) -> Integer:
    yield dias - (dias ~/ 7) * 2

out dias_uteis_no_mes(30), dias_uteis_no_mes(31)`, lang: 'df' },
  {"p": "`formatador` devolve uma ação nova a cada chamada, e cada uma **lembra** o prefixo e as casas com que foi criada: `reais` e `litros` são duas closures independentes. É o padrão de \"configurar uma vez, usar muitas\": em vez de passar `\"R$\"` e `2` em toda chamada, cria-se a função já configurada."},
  {"h2": "Resumo"},
  {"list": ["`action nome(params):` declara; `yield` devolve e encerra; sem `yield`, a ação devolve `void`.", "Parâmetros aceitam padrão (`p := valor`), argumentos podem ser nomeados (`f(p := valor)`), e a aridade é conferida.", "Anotações em parâmetros e retorno são conferidas a cada chamada.", "`:=` dentro de uma ação atualiza um nome de fora que já existe; `shadow` cria um local.", "Ações são valores; lambdas são ações de uma expressão; closures lembram o ambiente em que nasceram.", "`mark @decorador` embrulha uma ação.", "A recursão precisa de caso base; a chamada de cauda não tem limite de profundidade."]},
  {"h2": "Para revisar"},
  {"list": ["O que é uma closure, e o que `formatador` lembra?", "Quando a memoização ajuda, e quando ela não pode ser usada?", "Por que um parâmetro com valor padrão deve vir depois dos obrigatórios?"]},
  {"h2": "Exercícios"},
  {"list": ["Escreva `maior(a, b, c)` que devolva o maior dos três sem usar `max`.", "Escreva `contar(lista, condicao)` que receba uma lista e uma ação, e devolva quantos itens satisfazem a condição.", "Escreva uma ação `potencia(base, expoente)` recursiva, e depois uma versão com recursão em cauda.", "Escreva um decorador `@cronometrado` que imprima quanto tempo uma ação levou. (A função `time()` devolve o instante atual em segundos.)", "Escreva `criar_conta(saldo_inicial)` que devolva um vault com duas closures, `depositar` e `consultar`, compartilhando o mesmo saldo.", "Explique por que `yield n + f(n - 1)` não é uma chamada de cauda, e `yield f(n - 1, acc + n)` é."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 26 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 8", "desc": "Coleções", "href": "/docs/livro/08-colecoes"}, {"title": "Capítulo 10 →", "desc": "Erros", "href": "/docs/livro/10-erros"}]},
];

const headings = [{ id: 'declarar-e-chamar', text: "Declarar e chamar", level: 2 as const }, { id: 'yield-devolve-e-encerra', text: "yield devolve e encerra", level: 3 as const }, { id: 'parametros', text: "Parâmetros", level: 2 as const }, { id: 'valores-padrao', text: "Valores padrão", level: 3 as const }, { id: 'argumentos-nomeados', text: "Argumentos nomeados", level: 3 as const }, { id: 'a-aridade-e-conferida', text: "A aridade é conferida", level: 3 as const }, { id: 'muitos-valores-passe-uma-colecao', text: "Muitos valores: passe uma coleção", level: 3 as const }, { id: 'tipos-nos-parametros-e-no-retorno', text: "Tipos nos parâmetros e no retorno", level: 3 as const }, { id: 'escopo', text: "Escopo", level: 2 as const }, { id: 'acoes-sao-valores', text: "Ações são valores", level: 2 as const }, { id: 'lambdas', text: "Lambdas", level: 3 as const }, { id: 'acoes-de-ordem-superior', text: "Ações de ordem superior", level: 3 as const }, { id: 'closures-acoes-que-lembram', text: "Closures: ações que lembram", level: 2 as const }, { id: 'decoradores', text: "Decoradores", level: 2 as const }, { id: 'recursao', text: "Recursão", level: 2 as const }, { id: 'recursao-em-cauda-sem-limite', text: "Recursão em cauda: sem limite", level: 3 as const }, { id: 'memoizacao', text: "Memoização", level: 2 as const }, { id: 'na-pratica-uma-pequena-biblioteca-de-metricas', text: "Na prática: uma pequena biblioteca de métricas", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Ações"}
      description={"À medida que um programa cresce, os mesmos trechos aparecem em vários lugares, e um único bloco faz coisas demais para caber na cabeça."}
      href={"/docs/livro/09-acoes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
