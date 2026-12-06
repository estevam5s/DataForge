// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "O que é uma linguagem de programação",
  description: "Antes de escrever a primeira linha de DataForge, vale entender o que acontece quando se escreve qualquer linha de qualquer linguagem.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 1 · Parte I · Fundamentos* — do livro [DataForge: a linguagem de programação](/docs/livro), página 39 do PDF."},
  {"p": "Antes de escrever a primeira linha de DataForge, vale entender o que acontece quando se escreve qualquer linha de qualquer linguagem. Este capítulo responde a quatro perguntas: o que um computador sabe fazer, por que precisamos de linguagens para falar com ele, como uma linguagem vira execução, e o que distingue uma linguagem da outra. No fim, apresenta o DataForge e o lugar dele nesse mapa."},
  {"p": "Quem já programa pode ler este capítulo rapidamente. Quem está começando deve lê-lo com calma: ele dá nome a ideias que aparecem no livro inteiro."},
  {"h2": "O computador só sabe fazer coisas pequenas"},
  {"p": "O processador de um computador, a CPU, executa **instruções**. Cada instrução é uma operação minúscula: copiar um número de um lugar da memória para outro, somar dois números, comparar dois números, saltar para outra instrução se a comparação deu certo. Não existe uma instrução \"calcule a média das notas da turma\" nem \"envie este e-mail\". Existe somar, comparar, copiar e saltar, bilhões de vezes por segundo."},
  {"p": "A **memória** é uma fileira enorme de casas numeradas, cada uma guardando um número pequeno, um *byte* (oito *bits*, oito zeros ou uns). Tudo o que um programa manipula, um nome, uma foto, uma planilha, está na memória como uma sequência de bytes, e é o programa que decide o que aqueles bytes significam. A sequência `65 110 97` pode ser o texto \"Ana\" ou três números; os bytes não sabem."},
  {"p": "As próprias instruções também são bytes. Um programa que a CPU executa é, no fim, uma lista de números que codificam operações: isso se chama **código de máquina**. Cada família de processadores (x86, ARM, RISC-V) tem o seu, e eles não são compatíveis entre si."},
  {"p": "Programar diretamente em código de máquina é possível e foi feito nos primeiros computadores, ligando chaves num painel. É também lento, propenso a erro e ilegível. Por isso surgiram as linguagens."},
  {"h2": "Das instruções às linguagens"},
  {"p": "O primeiro passo foi dar **nomes** às instruções. Em vez de escrever o número que significa \"somar\", escreve-se `ADD`; em vez do endereço 2048, um rótulo como `total`. Isso é a **linguagem de montagem** (*assembly*), e um programa chamado **montador** traduz os nomes de volta para números. Ainda é uma instrução por linha, ainda é amarrado a um processador específico, mas já é texto que uma pessoa consegue ler."},
  {"p": "O passo seguinte foi maior: escrever o que se quer em termos do **problema**, e não da máquina. Em vez de cinco instruções para somar três números e guardar o resultado, escreve-se `total = a + b + c`, e um programa tradutor decide quais instruções produzem isso. Essas são as **linguagens de alto nível**. Fortran (1957) permitiu escrever fórmulas matemáticas quase como no papel; COBOL (1959) quis aproximar o código da linguagem dos negócios; Lisp (1958) mostrou que um programa podia tratar outros programas como dados. Depois vieram C (1972), que se tornou a linguagem em que os sistemas operacionais são escritos, e uma longa genealogia: C++, Java, JavaScript, Python, Ruby, Go, Rust, Kotlin, Swift."},
  {"p": "Cada uma dessas linguagens é uma resposta diferente à mesma pergunta: como escrever, de um jeito que pessoas entendam, algo que uma máquina possa executar sem ambiguidade?"},
  {"p": "A palavra-chave aí é **sem ambiguidade**. Uma linguagem humana tolera duplo sentido; uma linguagem de programação não pode. \"Pegue o livro da mesa e coloque na estante\" é claro para uma pessoa, mas um programa precisaria saber qual livro, qual estante, o que fazer se a estante estiver cheia. Programar é, em boa parte, aprender a dizer tudo."},
  {"h2": "Sintaxe e semântica"},
  {"p": "Toda linguagem de programação tem duas camadas."},
  {"p": "A **sintaxe** é a forma: quais sequências de caracteres formam um programa válido. Em DataForge, `x := 10` é uma atribuição válida; `x 10 :=` não é. A sintaxe é como a gramática de uma língua, e é descrita com precisão por uma **gramática formal** (o apêndice B traz a do DataForge inteira)."},
  {"p": "A **semântica** é o significado: o que acontece quando aquele texto válido é executado. `x := 10` cria um nome `x` ligado ao valor 10, ou atualiza um `x` que já existia. A semântica decide perguntas que a forma não responde: o que `7 ~/ 2` vale, se uma lista é copiada quando passada para uma função, o que acontece quando se divide por zero."},
  {"p": "Linguagens diferentes podem ter sintaxes diferentes para a mesma semântica:"},
  {"table": {"head": ["Ideia", "Python", "JavaScript", "DataForge"], "rows": [["atribuir", "`x = 10`", "`let x = 10`", "`x := 10`"], ["imprimir", "`print(x)`", "`console.log(x)`", "`out x`"], ["decidir", "`if x > 5:`", "`if (x > 5) {`", "`given x bigger 5:`"], ["repetir", "`for i in range(1, 6):`", "`for (let i = 1; i <= 5; i++)`", "`cycle i from 1 to 5:`"], ["função", "`def dobro(n):`", "`function dobro(n) {`", "`action dobro(n):`"], ["devolver", "`return n * 2`", "`return n * 2`", "`yield n * 2`"]]}},
  {"p": "E a mesma sintaxe pode ter semânticas diferentes. Em Python, `7 // 2` é divisão inteira; em JavaScript, `//` abre um comentário. Em DataForge, como você verá no [capítulo 4, “Operadores e expressões”](/docs/livro/04-operadores), `//` é as duas coisas conforme o contexto, e por isso a linguagem oferece `~/`, que só divide."},
  {"p": "Aprender uma linguagem nova é, em grande parte, aprender onde a semântica dela difere da que você já conhece. As surpresas moram aí."},
  {"h2": "Compilar ou interpretar"},
  {"p": "Um programa escrito numa linguagem de alto nível precisa, de algum jeito, virar execução. Há duas grandes estratégias, e muitas combinações entre elas."},
  {"p": "Um **compilador** lê o programa inteiro e o traduz para outra forma, em geral código de máquina, antes de rodar. O resultado é um arquivo executável que roda sozinho, sem o compilador. C, C++, Rust e Go seguem esse caminho. A vantagem é velocidade: a tradução acontece uma vez, e o programa roda direto no processador. A desvantagem é o ciclo mais longo entre escrever e ver o resultado, e um executável por plataforma."},
  {"p": "Um **interpretador** lê o programa e o executa ele mesmo, sem produzir um executável. O interpretador é um programa que roda na máquina; o seu programa roda *dentro* dele. Python, Ruby e o DataForge seguem esse caminho. A vantagem é imediatez e portabilidade: o mesmo arquivo roda em qualquer máquina que tenha o interpretador. A desvantagem é velocidade, porque o trabalho de entender cada instrução é refeito durante a execução."},
  {"p": "Entre os dois extremos há muitas variações:"},
  {"list": ["**Bytecode e máquina virtual.** Java e C# compilam para um código intermediário (bytecode), que uma máquina virtual interpreta. Python também compila para bytecode por dentro, sem que você veja.", "**Compilação just-in-time (JIT).** A máquina virtual observa o programa rodando e compila para código de máquina os trechos mais usados. JavaScript nos navegadores modernos e Java fazem isso.", "**Interpretador de árvore.** O programa é transformado numa árvore que representa a sua estrutura, e o interpretador caminha por ela, executando cada nó. É o modelo mais simples de construir e de entender, e é o do DataForge, com um refinamento que o [capítulo 37, “Por dentro do interpretador”](/docs/livro/37-interpretador) detalha: o corpo das ações é transformado, uma vez, em funções Python prontas para rodar, o que tira trabalho repetido do caminho mais usado."]},
  {"p": "Nenhuma estratégia é \"a certa\". Uma linguagem para escrever o núcleo de um sistema operacional precisa de código de máquina; uma linguagem para automatizar uma planilha precisa de um ciclo rápido entre escrever e ver."},
  {"h2": "O caminho de um programa"},
  {"p": "Toda linguagem, compilada ou interpretada, faz o mesmo trabalho inicial: transformar texto em algo que se possa analisar. No DataForge, o caminho é este:"},
  { code: `arquivo.df
   │  lexer ............ separa o texto em palavras (tokens)
   ▼
tokens
   │  parser ........... monta a estrutura (a árvore)
   ▼
árvore sintática
   │  check ............ procura erros sem executar
   ▼
interpretador ......... executa a árvore, nó por nó`, lang: 'text' },
  {"list": ["O **lexer** (analisador léxico) lê o texto caractere por caractere e o separa em **tokens**: palavras da linguagem, nomes, números, textos, símbolos. `total := preco * 2` vira cinco tokens: o nome `total`, o símbolo `:=`, o nome `preco`, o símbolo `*` e o número `2`. Espaços e comentários são descartados aqui. É também o lexer que entende a indentação, emitindo tokens que marcam onde um bloco começa e termina.", "O **parser** (analisador sintático) recebe os tokens e monta a **árvore sintática abstrata** (*AST*), que representa a estrutura do programa. A expressão `2 + 3 * 4` vira uma soma cujo lado direito é uma multiplicação, porque a multiplicação tem precedência. É aqui que um erro de sintaxe é detectado.", "O **analisador estático** (`dataforge check`) percorre a árvore procurando erros que dá para provar sem rodar: um nome que não existe, uma ação chamada com argumentos a menos, um campo que o record não tem.", "O **interpretador** percorre a árvore e executa cada nó."]},
  {"p": "O [capítulo 37, “Por dentro do interpretador”](/docs/livro/37-interpretador) abre cada uma dessas peças e mostra o código delas. Por enquanto, basta saber que elas existem, porque as mensagens de erro dizem de qual delas o erro veio."},
  {"h2": "Paradigmas"},
  {"p": "Um **paradigma** é um estilo de organizar programas. As linguagens modernas, inclusive o DataForge, misturam vários, e escolher o estilo certo para cada parte de um programa é uma habilidade que este livro procura desenvolver."},
  {"list": ["**Imperativo.** O programa é uma sequência de comandos que mudam o estado: \"guarde 0 em total; para cada nota, some a nota a total\". É o estilo mais próximo da máquina.", "**Estruturado e procedural.** O imperativo organizado em blocos (decisões, laços) e em procedimentos com nome, em vez de saltos soltos.", "**Orientado a objetos.** Dados e o comportamento que age sobre eles ficam juntos em objetos. Uma `Conta` sabe depositar e sacar.", "**Funcional.** O programa é composição de funções que recebem valores e devolvem valores novos, sem mudar o que receberam. Em vez de \"some cada nota a total\", escreve-se \"a soma das notas\".", "**Declarativo.** Diz-se o que se quer, e não como obter. SQL é o exemplo clássico: `SELECT nome FROM clientes WHERE ativo` não diz como percorrer a tabela."]},
  {"p": "O mesmo cálculo, a soma dos quadrados dos números pares de uma lista, em três estilos de DataForge:"},
  { code: `numeros := [3, 8, 5, 2, 10, 7]

// imperativo: um acumulador e um laço
total := 0
cycle n in numeros:
    given n % 2 is 0:
        total := total + n * n
out total

// funcional: uma cadeia de transformações
out numeros
    >> sift n: n % 2 is 0
    >> morph n: n * n
    >> distill acc, n: acc + n 0

// declarativo: uma compreensão diz o que a lista final contém
out sum([n * n cycle n in numeros given n % 2 is 0])`, lang: 'df' },
  {"p": "Os três dão o mesmo resultado. O primeiro é o mais explícito, o segundo lê como uma linha de produção, e o terceiro é o mais curto. Você aprenderá cada um deles a seu tempo: o laço no [capítulo 7, “Repetição”](/docs/livro/07-lacos), a compreensão no capítulo 8 e o pipeline no [capítulo 16, “Pipelines e programação funcional”](/docs/livro/16-funcional)."},
  {"h2": "Tipos: quando e quão rigorosos"},
  {"p": "Todo valor tem um **tipo**: 42 é um inteiro, \"Ana\" é um texto, `yes` é um booleano. O tipo decide o que se pode fazer com o valor. Linguagens diferem em duas perguntas sobre tipos."},
  {"p": "**Quando os tipos são conferidos?** Numa linguagem de **tipagem estática** (Java, C, Rust, Go), o compilador confere os tipos antes de o programa rodar, e um programa com erro de tipo nem chega a ser executado. Numa linguagem de **tipagem dinâmica** (Python, JavaScript, Ruby), os valores carregam o tipo consigo e a conferência acontece durante a execução, no momento em que a operação é tentada."},
  {"p": "O DataForge é dinâmico, com duas camadas a mais. A primeira são as **anotações opcionais**: `idade: Integer := 30` declara que `idade` é um inteiro, e a linguagem confere isso a cada atribuição, durante a execução. A segunda é o **analisador estático**, que lê o programa antes de rodar e acusa o que consegue provar, inclusive com base nessas anotações. Quem não escreve tipos não paga nada por eles; quem escreve recebe conferência."},
  {"p": "**Quão rigorosos são?** Uma linguagem de **tipagem forte** recusa operações entre tipos incompatíveis; uma de **tipagem fraca** converte em silêncio. O DataForge é forte na maior parte: somar uma lista e um número é recusado. Ele faz uma conversão deliberada, e só uma: quando um dos lados de `+` é texto, o outro vira texto."},
  { code: `out "Total: " + 42
out typeof(42), typeof(4.2), typeof("42"), typeof([4, 2])

monitor:
    out [1, 2] + 3
handle TypeError as erro:
    out "recusado:", erro.mensagem`, lang: 'df' },
  {"p": "O bloco `monitor`/`handle` captura um erro em vez de deixar o programa terminar; ele é o assunto do [capítulo 10, “Erros”](/docs/livro/10-erros)."},
  {"h2": "Quem libera a memória"},
  {"p": "Um programa cria valores o tempo todo, e cada valor ocupa memória. Quando um valor deixa de ser usado, a memória dele precisa ser devolvida, senão o programa cresce até esgotar a máquina. Há três respostas."},
  {"p": "Em C, **o programador libera**, chamando `free`. É rápido e perigoso: liberar cedo demais faz o programa usar memória que já é de outro valor; esquecer de liberar faz a memória vazar. Rust resolve isso com um sistema de **posse** conferido pelo compilador: cada valor tem um dono, e a memória é liberada quando o dono sai de cena. Java, Python, JavaScript e o DataForge usam **coleta automática**: o ambiente de execução descobre quais valores ninguém mais alcança e os libera sozinho."},
  {"p": "O DataForge roda sobre o Python, e herda dele a coleta: a memória de um valor é devolvida assim que a última referência a ele desaparece, e um coletor complementar cuida dos ciclos (dois objetos que se apontam mutuamente). Na prática, você nunca libera memória à mão. O que você libera são **recursos**, como arquivos e conexões, e para isso a linguagem tem `defer`, que você verá no [capítulo 10, “Erros”](/docs/livro/10-erros)."},
  {"h2": "O que é o DataForge"},
  {"p": "O DataForge é uma linguagem interpretada de propósito geral, com algumas escolhas que a definem e que aparecem ao longo do livro inteiro."},
  {"p": "**Palavras curtas e legíveis.** `given` decide, `cycle` repete, `action` declara uma ação, `yield` devolve, `blueprint` declara um molde de objetos, `monitor` vigia um trecho que pode falhar. São palavras em inglês, mas escolhidas para serem lidas como frase: `cycle i from 1 to 5`, `given saldo bigger 0`."},
  {"p": "**Mensagens que ensinam.** Um erro diz onde aconteceu, desenha o trecho, explica o que foi encontrado e sugere a correção, em português. Quando um nome está quase certo, a mensagem pergunta se você quis dizer o nome parecido."},
  {"p": "**Um analisador que só fala quando prova.** O `dataforge check` procura erros antes de rodar, e é deliberadamente otimista: quando não consegue provar que algo está errado, fica calado. Um alarme falso ensina a pessoa a ignorar alarmes, e isso custa mais que um erro não apontado."},
  {"p": "**Baterias incluídas, sem dependências.** A biblioteca padrão tem módulos para matemática, texto, datas, arquivos, JSON, CSV, banco de dados SQLite, HTTP, criptografia, testes, concorrência, um framework web e um de painéis de dados, e nenhum deles exige instalar nada além da própria linguagem."},
  {"p": "**Honestidade sobre os limites.** O DataForge não gera código de máquina, é mais lento que linguagens compiladas, e diz isso. Quando você precisa de velocidade num trecho, ele conversa com Python, C, Rust e Go, como mostra o [capítulo 28, “Conversando com outras linguagens”](/docs/livro/28-interop)."},
  {"p": "Um programa pequeno, para você sentir o sabor antes de começar de fato:"},
  { code: `record Aluno:
    nome: String
    notas: Cluster

action media(a: Aluno) -> Float:
    yield sum(a.notas) / len(a.notas)

turma := [
    Aluno("Ana", [8.5, 9.0, 7.5]),
    Aluno("Bruno", [6.0, 5.5, 7.0]),
    Aluno("Carla", [9.5, 10.0, 9.0]),
]

cycle aluno in turma:
    m := media(aluno)
    situacao := "aprovado" given m bigger_eq 7 otherwise "recuperação"
    out $"{aluno.nome:<6} {m:5.2f}  {situacao}"`, lang: 'df' },
  {"p": "Nesse punhado de linhas há um record ([capítulo 11, “Records e enums”](/docs/livro/11-records-e-enums)), uma ação com tipos ([capítulo 9, “Ações”](/docs/livro/09-acoes) e [15](/docs/livro/15-tipos)), uma lista de valores ([capítulo 8, “Coleções”](/docs/livro/08-colecoes)), um laço (capítulo 7), um ternário ([capítulo 6, “Decisões”](/docs/livro/06-decisoes)) e texto formatado ([capítulo 5, “Texto”](/docs/livro/05-texto)). Ao fim da Parte I, você será capaz de escrever programas como esse sem consultar nada."},
  {"h2": "Na prática: o mesmo cálculo em quatro linguagens"},
  {"p": "A melhor forma de ver o que uma linguagem decide por você é resolver o mesmo problema em várias. O problema: dadas as notas de uma turma, dizer a média e quantos alunos ficaram acima dela. Em DataForge:"},
  { code: `notas := [7.5, 9.0, 6.0, 8.5, 5.5, 10.0]
media := sum(notas) / len(notas)
acima := len([n cycle n in notas given n bigger media])
out $"média {media:.2f}, {acima} aluno(s) acima dela"`, lang: 'df' },
  {"p": "Em Python, a linguagem sobre a qual o DataForge é construído, o programa tem quase a mesma forma; muda o vocabulário:"},
  { code: `notas = [7.5, 9.0, 6.0, 8.5, 5.5, 10.0]
media = sum(notas) / len(notas)
acima = len([n for n in notas if n > media])
print(f"média {media:.2f}, {acima} aluno(s) acima dela")`, lang: 'text' },
  {"p": "Em JavaScript, a lista vira um *array*, e a soma é uma redução explícita:"},
  { code: `const notas = [7.5, 9.0, 6.0, 8.5, 5.5, 10.0];
const media = notas.reduce((a, b) => a + b, 0) / notas.length;
const acima = notas.filter(n => n > media).length;
console.log(\`média \${media.toFixed(2)}, \${acima} aluno(s) acima dela\`);`, lang: 'javascript' },
  {"p": "Em Java, uma linguagem compilada e de tipagem estática, cada nome declara o seu tipo, e o programa precisa de uma classe e de um método de entrada:"},
  { code: `public class Notas {
    public static void main(String[] args) {
        double[] notas = {7.5, 9.0, 6.0, 8.5, 5.5, 10.0};
        double soma = 0;
        for (double n : notas) soma += n;
        double media = soma / notas.length;
        int acima = 0;
        for (double n : notas) if (n > media) acima++;
        System.out.printf("média %.2f, %d aluno(s) acima dela%n",
                          media, acima);
    }
}`, lang: 'java' },
  {"p": "As quatro versões fazem a mesma coisa, e as diferenças são exatamente os temas deste capítulo: Java pede tipos declarados e um passo de compilação; JavaScript e Python são interpretados e dinâmicos; o DataForge escolhe palavras próprias (`cycle`, `given`, `bigger`) e põe a filtragem dentro da compreensão. Nenhuma é \"a certa\": cada uma troca concisão, segurança e velocidade de um jeito diferente."},
  {"h2": "Resumo"},
  {"list": ["A CPU executa instruções pequenas; linguagens de alto nível permitem escrever em termos do problema e deixam a tradução para um programa.", "Sintaxe é a forma de um programa; semântica é o que ele faz.", "Compiladores traduzem antes de rodar; interpretadores executam durante. O DataForge é um interpretador de árvore que compila o corpo das ações para funções prontas.", "Um programa DataForge passa por lexer, parser, analisador e interpretador.", "O DataForge é dinâmico, com anotações de tipo opcionais conferidas na execução e um analisador estático que só acusa o que prova."]},
  {"h2": "Para revisar"},
  {"list": ["Qual a diferença entre sintaxe e semântica? Dê um exemplo de programa sintaticamente correto e semanticamente errado.", "Por que uma linguagem interpretada costuma ser mais lenta que uma compilada, e por que isso nem sempre importa?", "Que vantagem a tipagem estática de Java traz ao exemplo das notas, e que custo ela cobra?"]},
  {"h2": "Exercícios"},
  {"list": ["Explique, com suas palavras, a diferença entre sintaxe e semântica. Dê um exemplo de duas linguagens com a mesma sintaxe para semânticas diferentes.", "Por que um programa compilado para um processador ARM não roda num processador x86, enquanto um arquivo `.df` roda nos dois?", "Liste três vantagens de um interpretador e três de um compilador.", "Reescreva mentalmente o cálculo \"soma dos quadrados dos pares\" para a soma dos cubos dos ímpares, nos três estilos mostrados. Você vai poder conferir sua resposta depois do [capítulo 8, “Coleções”](/docs/livro/08-colecoes).", "Em que fase (lexer, parser, analisador, interpretador) você espera que cada erro abaixo seja detectado? (a) um texto aberto com aspas e nunca fechado; (b) `x := := 3`; (c) uma ação chamada com um argumento a menos; (d) uma divisão por uma variável que vale zero."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 4 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Anterior", "desc": "Sobre o livro", "href": "/docs/livro/00f-sobre-o-livro"}, {"title": "Capítulo 2 →", "desc": "Instalação e o primeiro programa", "href": "/docs/livro/02-instalacao"}]},
];

const headings = [{ id: 'o-computador-so-sabe-fazer-coisas-pequenas', text: "O computador só sabe fazer coisas pequenas", level: 2 as const }, { id: 'das-instrucoes-as-linguagens', text: "Das instruções às linguagens", level: 2 as const }, { id: 'sintaxe-e-semantica', text: "Sintaxe e semântica", level: 2 as const }, { id: 'compilar-ou-interpretar', text: "Compilar ou interpretar", level: 2 as const }, { id: 'o-caminho-de-um-programa', text: "O caminho de um programa", level: 2 as const }, { id: 'paradigmas', text: "Paradigmas", level: 2 as const }, { id: 'tipos-quando-e-quao-rigorosos', text: "Tipos: quando e quão rigorosos", level: 2 as const }, { id: 'quem-libera-a-memoria', text: "Quem libera a memória", level: 2 as const }, { id: 'o-que-e-o-dataforge', text: "O que é o DataForge", level: 2 as const }, { id: 'na-pratica-o-mesmo-calculo-em-quatro-linguagens', text: "Na prática: o mesmo cálculo em quatro linguagens", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"O que é uma linguagem de programação"}
      description={"Antes de escrever a primeira linha de DataForge, vale entender o que acontece quando se escreve qualquer linha de qualquer linguagem."}
      href={"/docs/livro/01-linguagens"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
