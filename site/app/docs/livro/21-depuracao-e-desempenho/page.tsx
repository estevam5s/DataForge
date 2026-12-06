// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Depuração e desempenho",
  description: "Este capítulo trata de duas perguntas que todo programador faz muitas vezes por semana:",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 21 · Parte III · Ferramentas do ofício* — do livro [DataForge: a linguagem de programação](/docs/livro), página 311 do PDF."},
  {"p": "Este capítulo trata de duas perguntas que todo programador faz muitas vezes por semana: **por que** o programa faz isso, e **por que** ele demora tanto. Para a primeira, o DataForge oferece o depurador, que para o programa no meio e deixa examinar o que cada nome vale. Para a segunda, oferece o perfilador, que diz onde o tempo vai, e as ferramentas de medição, que dizem se uma mudança realmente melhorou alguma coisa. No meio, a teoria que permite prever o desempenho antes de medir: a complexidade de algoritmos."},
  {"h2": "Depurar: entender antes de corrigir"},
  {"p": "Um defeito é a diferença entre o que o programa faz e o que você **pensa** que ele faz. Depurar é encontrar o ponto exato em que as duas coisas divergem. Há três técnicas, da mais simples à mais poderosa."},
  {"p": "**Ler a mensagem de erro.** Parece óbvio, mas é a técnica mais subestimada. As mensagens do DataForge dizem o arquivo, a linha, o trecho, o que foi encontrado, e sugerem a correção. Leia a mensagem inteira, inclusive a pilha de chamadas, antes de olhar o código."},
  {"p": "**Imprimir.** Um `out` no lugar certo mostra o valor de uma variável naquele momento. A interpolação com `repr` mostra o valor como ele é, inclusive espaços sobrando e o tipo:"},
  { code: `action limpar(nome):
    resultado := nome.strip().title()
    out $"  [depuração] entrou {repr(nome)}, saiu {repr(resultado)}"
    yield resultado

out limpar("  ana souza ")`, lang: 'df' },
  {"p": "**Usar o depurador**, quando o programa é grande demais para encher de `out`, ou quando não se sabe nem por onde começar."},
  {"h2": "O depurador: dataforge debug"},
  {"p": "`dataforge debug arquivo.df` roda o programa sob controle: ele para numa linha, mostra o código em volta, e espera um comando. Considere este programa, que calcula juros compostos:"},
  { code: `action juros(saldo, taxa, meses):
    cycle m from 1 to meses:
        saldo := saldo * (1 + taxa)
    yield saldo

inicial := 1000
final := juros(inicial, 0.01, 3)
out round(final, 2)`, lang: 'df', title: `conta.df` },
  {"p": "Uma sessão real do depurador, parando na linha 3 (`--parar=3`) e examinando o estado:"},
  { code: `$ dataforge debug conta.df --parar=3
depurador do DataForge — h para a ajuda, c para correr
  paradas: 3

● conta.df:3  Assignment
     1   action juros(saldo, taxa, meses):
     2       cycle m from 1 to meses:
     3 →         saldo := saldo * (1 + taxa)
     4       yield saldo
     5
(df) vars
  <cycle>
    m                  1
  <action juros>
    meses              3
    saldo              1000
    taxa               0.01
  <global>
    inicial            1000
    juros              <action juros>
(df) saldo * 2
  saldo * 2 = 2000
(df) pilha
  → juros  conta.df:7
(df) p
● conta.df:3  Assignment
     ...
(df) saldo
  saldo = 1010.0
(df) c
1030.3

  programa terminou`, lang: 'text' },
  {"p": "O que aconteceu, comando a comando:"},
  {"table": {"head": ["Comando", "Faz"], "rows": [["`vars`", "lista os nomes visíveis, escopo por escopo: o do laço, o da ação, o global"], ["uma expressão", "é avaliada no ponto em que o programa parou"], ["`pilha`", "mostra quem chamou quem até aqui"], ["`p` (passo)", "executa uma instrução, entrando nas ações chamadas"], ["`n` (próximo)", "executa uma instrução, sem entrar nas ações chamadas"], ["`f`", "continua até sair da ação atual"], ["`c`", "continua até a próxima parada, ou até o fim"], ["`h`", "ajuda"]]}},
  {"p": "O `p` executou a primeira volta do laço e parou de novo na mesma linha, na volta seguinte; `saldo` já valia 1010. Andar instrução por instrução, olhando os valores, é a forma mais direta de achar o momento em que um valor deixa de ser o esperado."},
  {"h3": "Paradas condicionais e vigias"},
  {"p": "Num laço de dez mil voltas, parar em todas é inútil. Duas opções ajudam:"},
  {"list": ["`--vigiar=expressão` para quando o **valor** da expressão muda, e mostra a linha que acabou de mudá-lo. É a resposta para \"quem está mexendo neste valor?\".", "`--vigiar-leitura=nome` para quando o nome é **lido**: \"quem está consultando isto?\"."]},
  { code: `$ dataforge debug conta.df --vigiar=saldo`, lang: 'text' },
  {"h3": "No editor"},
  {"p": "A extensão do VS Code usa o mesmo depurador pelo protocolo DAP: clica-se na margem para marcar uma parada, aperta-se F5, e as variáveis, a pilha e as vigias aparecem em painéis, com o código destacado na linha atual. O comportamento é o mesmo do terminal; só muda a interface."},
  {"h2": "Desempenho: primeiro, meça"},
  {"p": "A regra mais importante sobre desempenho é que a intuição erra. O trecho que parece lento raramente é o que pesa; otimizar o trecho errado gasta tempo, complica o código e não muda nada. Antes de otimizar, **meça**."},
  {"p": "O jeito mais simples é `--time`, que mostra quanto o programa inteiro levou:"},
  { code: `$ dataforge run relatorio.df --time`, lang: 'text' },
  {"p": "Para saber **onde** o tempo vai, o perfilador conta, para cada ação, quantas vezes foi chamada e quanto tempo passou nela:"},
  { code: `action fib(n):
    given n smaller 2:
        yield n
    yield fib(n - 1) + fib(n - 2)

action soma_quadrados(n):
    total := 0
    cycle i from 1 to n:
        total += i * i
    yield total

out fib(16)
out soma_quadrados(20000)`, lang: 'df', title: `lento.df` },
  { code: `$ dataforge profile lento.df`, lang: 'bash' },
  {"p": "Duas colunas merecem atenção. **Chamadas** mostra que `fib` foi chamada milhares de vezes para calcular um número pequeno: o sinal clássico de trabalho repetido, que a memoização do [capítulo 9, “Ações”](/docs/livro/09-acoes) elimina. **Próprio** é o tempo gasto na ação em si, sem contar as que ela chamou; **acumulado** inclui as chamadas. Numa recursão, o acumulado conta o mesmo tempo várias vezes (cada chamada inclui as de baixo), e por isso não se somam porcentagens dele: o que aponta o gargalo é o tempo próprio."},
  {"h2": "Complexidade de algoritmos"},
  {"p": "Medir diz quanto um programa demora **hoje**, com estes dados. A análise de **complexidade** diz como o tempo **cresce** quando os dados crescem, o que é muitas vezes mais importante: um programa que leva um segundo com mil registros pode levar um segundo com um milhão, ou onze dias."},
  {"p": "A notação **O-grande** descreve esse crescimento, ignorando constantes:"},
  {"table": {"head": ["Classe", "Nome", "Exemplo", "Com n = 1 milhão"], "rows": [["O(1)", "constante", "ler `v[\"chave\"]` num vault", "1 passo"], ["O(log n)", "logarítmica", "busca binária numa lista ordenada", "~20 passos"], ["O(n)", "linear", "percorrer uma lista uma vez", "1 milhão"], ["O(n log n)", "linearítmica", "ordenar com `sorted`", "~20 milhões"], ["O(n²)", "quadrática", "comparar cada item com todos os outros", "1 trilhão"], ["O(2ⁿ)", "exponencial", "o `fib` ingênuo", "impraticável"]]}},
  {"p": "A pergunta prática é quase sempre a mesma: **há um laço dentro de um laço sobre os mesmos dados?** Se há, o algoritmo é provavelmente quadrático, e quase sempre existe uma forma linear, em geral trocando a busca interna por um vault ou um set."},
  {"p": "O exemplo clássico: encontrar os itens de uma lista que também estão em outra."},
  { code: `a := cluster(range(0, 6000, 2))
b := cluster(range(0, 6000, 3))

action comuns_quadratico(xs, ys):
    yield [x cycle x in xs given x in ys]

action comuns_linear(xs, ys):
    conjunto := set(ys)
    yield [x cycle x in xs given x in conjunto]

out len(comuns_quadratico(a, b)), len(comuns_linear(a, b))`, lang: 'df' },
  {"p": "As duas devolvem a mesma coisa. Mas `x in ys` sobre uma **lista** percorre a lista inteira a cada pergunta (O(n)), e isso dentro de uma compreensão que percorre `xs` (O(n)): O(n²) no total. Sobre um **set**, `x in conjunto` é O(1), e o total cai para O(n). Com três mil itens a diferença é pequena; com um milhão, é a diferença entre segundos e horas."},
  {"p": "O `dataforge big-o`, apresentado no [capítulo 19, “O analisador, o formatador e o linter”](/docs/livro/19-ferramentas), faz essa análise automaticamente, e diz por quê com `-v`."},
  {"h2": "Comparar duas versões com rigor"},
  {"p": "Quando se otimiza, a pergunta é \"a versão nova é mais rápida?\". Medir uma vez cada uma não responde: o tempo de execução varia de uma medida para outra (outros programas na máquina, o coletor de memória, o processador mudando de frequência), e uma diferença de 5% pode ser só ruído."},
  {"p": "O módulo `Arcane.Perfil` mede muitas vezes, **intercalando** as duas versões (para que uma mudança momentânea da máquina afete as duas por igual), e aplica um teste estatístico para dizer se a diferença é real:"},
  { code: `adopt Arcane.Perfil as Perfil

numeros := cluster(range(50000))
conjunto := set(numeros)

action buscar_na_lista():
    yield 49999 in numeros

action buscar_no_set():
    yield 49999 in conjunto

r := Perfil.comparar(buscar_na_lista, buscar_no_set)
vencedor := "o set" given r["mais_rapido"] is "b" otherwise "a lista"
out "mais rápido:", vencedor
out "diferença significativa:", r["significativo"]
out "pelo menos 10 vezes mais rápido:", r["fator"] bigger 10`, lang: 'df' },
  {"p": "O resultado traz também os **percentis** de cada versão (`p50`, `p90`, `p99`): o p99 é o tempo que 99% das execuções não ultrapassam. A média esconde a cauda, e é a cauda que o usuário sente: uma página que normalmente abre em 50 ms e uma vez em cada cem leva três segundos é uma página lenta."},
  {"callout": {"tipo": "nota", "titulo": "Cuidado com o que se mede", "texto": "Uma versão anterior deste exemplo construía a lista e o set **dentro** das ações medidas, e o resultado dizia que a lista era mais rápida: o custo de construir o set (que percorre tudo) era maior que o da busca. A medida estava certa; a pergunta estava errada. Meça só o que você quer comparar."}},
  {"p": "`Arcane.Bench` é a versão rápida, para uma medida simples:"},
  { code: `adopt Arcane.Bench as Bench

action trabalho():
    yield sum([i * i cycle i in range(1000)])

r := Bench.medir(trabalho)
out "repetições:", r["repeticoes"]
out "tem medida em ms:", r["ms"] bigger 0`, lang: 'df' },
  {"h2": "O que torna um programa DataForge rápido"},
  {"p": "O DataForge é um interpretador, e por isso cada operação custa mais que num programa compilado. Algumas orientações práticas, em ordem de impacto:"},
  {"list": ["**Escolha a estrutura de dados certa.** Busca por chave em vault e pertinência em set são O(1); em lista, O(n). Essa escolha costuma valer mais que qualquer outra otimização.", "**Evite trabalho repetido.** Memoize funções puras caras; calcule fora do laço o que não muda dentro dele.", "**Use as operações embutidas.** `sum`, `sorted`, `max`, `join` e os métodos das coleções rodam em código nativo do Python, muito mais rápido que um laço equivalente escrito em DataForge.", "**Leve o trabalho pesado para quem é rápido nele.** Contas numéricas em massa vão para o `numpy` pela ponte do Python; um algoritmo crítico pode ir para Rust, Go ou C pelas pontes do [capítulo 28, “Conversando com outras linguagens”](/docs/livro/28-interop).", "**Use mais de um núcleo** para trabalho de CPU independente, com processos ([capítulo 25, “Concorrência e paralelismo”](/docs/livro/25-concorrencia))."]},
  {"h2": "Na prática: a estrutura de dados certa"},
  {"p": "A otimização com maior retorno raramente é micro: é trocar a estrutura de dados. O caso clássico é verificar se um valor está numa coleção grande. Numa lista, `in` percorre item por item; num conjunto, a resposta vem de uma tabela de espalhamento, sem percorrer nada. A diferença cresce com o tamanho, e medir a deixa visível:"},
  { code: `adopt Arcane.Time as T

clientes := [$"c{i}" cycle i in range(20000)]
como_lista := clientes
como_conjunto := set(clientes)
procurados := [$"c{i * 7}" cycle i in range(2000)]

inicio := T.monotonic()
achados_l := len([p cycle p in procurados given p in como_lista])
tempo_lista := T.monotonic() - inicio

inicio := T.monotonic()
achados_c := len([p cycle p in procurados given p in como_conjunto])
tempo_conjunto := T.monotonic() - inicio

assert achados_l is achados_c
razao := tempo_lista / max(tempo_conjunto, 1e-9)
out $"os dois acharam {achados_c} clientes"
out $"o conjunto foi mais de 20 vezes mais rápido: {razao bigger 20}"`, lang: 'df' },
  {"p": "O programa não imprime os tempos, porque eles dependem da máquina; ele imprime a **conclusão**, conferida com folga. É o jeito certo de escrever uma medição que vai ser repetida por outras pessoas: uma afirmação que vale em qualquer computador, e não um número que só vale no seu."},
  {"h2": "Resumo"},
  {"list": ["Leia a mensagem de erro inteira; use `out` com `repr` para ver valores; use o depurador quando o problema não é óbvio.", "`dataforge debug` para numa linha; `vars`, expressões, `pilha`, `p`, `n`, `f` e `c` examinam e avançam; `--vigiar` para quando um valor muda.", "Meça antes de otimizar: `--time`, `dataforge profile`.", "A complexidade O-grande diz como o tempo cresce; laço dentro de laço sobre os mesmos dados é o sinal de alerta.", "`Arcane.Perfil.comparar` decide, com estatística, se uma versão é mesmo mais rápida."]},
  {"h2": "Para revisar"},
  {"list": ["Por que o exemplo imprime uma conclusão e não os tempos?", "Por que `in` num conjunto não depende do tamanho dele?", "O que significa \"meça antes de otimizar\"?"]},
  {"h2": "Exercícios"},
  {"list": ["Use o depurador para acompanhar, volta a volta, o valor de `n` na sequência de Collatz do [capítulo 7, “Repetição”](/docs/livro/07-lacos).", "Perfile o `fib` ingênuo para n = 20 e depois a versão memoizada. Compare as contagens de chamadas.", "Escreva uma ação O(n²) que encontre itens repetidos numa lista, e depois uma O(n) com um set. Compare com `Perfil.comparar`.", "Classifique em O-grande: (a) achar o maior de uma lista; (b) ordenar e pegar o primeiro; (c) para cada aluno, procurar a nota numa lista de notas.", "Por que comparar duas versões medindo uma vez cada pode levar à conclusão errada?"]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 7 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 20", "desc": "Testes", "href": "/docs/livro/20-testes"}, {"title": "Capítulo 22 →", "desc": "Arquivos, CSV, JSON e datas", "href": "/docs/livro/22-arquivos-e-dados"}]},
];

const headings = [{ id: 'depurar-entender-antes-de-corrigir', text: "Depurar: entender antes de corrigir", level: 2 as const }, { id: 'o-depurador-dataforge-debug', text: "O depurador: dataforge debug", level: 2 as const }, { id: 'paradas-condicionais-e-vigias', text: "Paradas condicionais e vigias", level: 3 as const }, { id: 'no-editor', text: "No editor", level: 3 as const }, { id: 'desempenho-primeiro-meca', text: "Desempenho: primeiro, meça", level: 2 as const }, { id: 'complexidade-de-algoritmos', text: "Complexidade de algoritmos", level: 2 as const }, { id: 'comparar-duas-versoes-com-rigor', text: "Comparar duas versões com rigor", level: 2 as const }, { id: 'o-que-torna-um-programa-dataforge-rapido', text: "O que torna um programa DataForge rápido", level: 2 as const }, { id: 'na-pratica-a-estrutura-de-dados-certa', text: "Na prática: a estrutura de dados certa", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Depuração e desempenho"}
      description={"Este capítulo trata de duas perguntas que todo programador faz muitas vezes por semana:"}
      href={"/docs/livro/21-depuracao-e-desempenho"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
