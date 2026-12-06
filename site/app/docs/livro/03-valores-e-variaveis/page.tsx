// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Valores, tipos e variáveis",
  description: "Um programa manipula valores:",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 3 · Parte I · Fundamentos* — do livro [DataForge: a linguagem de programação](/docs/livro), página 61 do PDF."},
  {"p": "Um programa manipula **valores**: números, textos, respostas de sim ou não, listas. Para manipular um valor, quase sempre é preciso dar um nome a ele, e um nome ligado a um valor é uma **variável**. Este capítulo apresenta os valores básicos do DataForge, o tipo de cada um, como dar e mudar nomes, e como converter um tipo em outro."},
  {"h2": "Valores e tipos"},
  {"p": "Todo valor tem um **tipo**, e o tipo decide o que se pode fazer com ele. Somar dois números faz sentido; somar dois \"sim\" não. A função embutida `typeof` diz o tipo de qualquer valor:"},
  { code: `out typeof(42)
out typeof(3.14)
out typeof(19.99d)
out typeof("Ana")
out typeof(yes)
out typeof(void)`, lang: 'df' },
  {"p": "Esses são os seis tipos **escalares** do DataForge, os que guardam um único valor:"},
  {"table": {"head": ["Tipo", "O que guarda", "Exemplos"], "rows": [["`Integer`", "números inteiros, de qualquer tamanho", "`42`, `-7`, `1_000_000`"], ["`Float`", "números com casas decimais, aproximados", "`3.14`, `0.5`, `1.5e3`"], ["`Decimal`", "números decimais exatos", "`19.99d`, `0.1d`"], ["`String`", "texto", "`\"Ana\"`, `'olá'`"], ["`Boolean`", "verdadeiro ou falso", "`yes`, `no`"], ["`Void`", "a ausência de valor", "`void`"]]}},
  {"p": "Os capítulos seguintes acrescentam os tipos **compostos**, que guardam vários valores (`Cluster`, `Vault`, `Set`, `Tuple`), e os tipos que você mesmo cria (`record`, `enum`, `blueprint`)."},
  {"h3": "Inteiros"},
  {"p": "Um `Integer` é um número sem parte fracionária. Ao contrário de C ou Java, onde um inteiro tem tamanho fixo e \"transborda\" quando passa do limite, no DataForge um inteiro cresce o quanto precisar:"},
  { code: `out 2 ** 64
out 2 ** 200`, lang: 'df' },
  {"p": "Para facilitar a leitura de números grandes, o sublinhado pode separar dígitos: `1_000_000` é um milhão. Inteiros também podem ser escritos em hexadecimal, octal e binário, o que é útil ao lidar com cores, permissões de arquivo e bits:"},
  { code: `out 1_000_000
out 0xFF        # hexadecimal: 255
out 0o755       # octal: 493
out 0b1010      # binário: 10`, lang: 'df' },
  {"h3": "Números com vírgula: Float e Decimal"},
  {"p": "Um `Float` é um número em **ponto flutuante**, a representação que o processador usa para frações. Ele é rápido e cobre uma faixa enorme de valores, mas é **aproximado**, porque guarda o número em base dois, e a maioria das frações decimais não tem representação exata em base dois. O exemplo clássico:"},
  { code: `out 0.1 + 0.2
out 0.1 + 0.2 is 0.3`, lang: 'df' },
  {"p": "Isso não é um defeito do DataForge: acontece em Python, JavaScript, Java, C, em toda linguagem que usa o padrão IEEE 754. Para física, estatística e gráficos, a aproximação é irrelevante. Para **dinheiro**, ela é inaceitável: um centavo que some numa soma de mil parcelas é um centavo que alguém vai procurar."},
  {"p": "Para isso existe o `Decimal`. O sufixo `d` faz o número nascer decimal, construído a partir do texto que você escreveu, sem passar por aproximação nenhuma:"},
  { code: `out 0.1d + 0.2d
out 0.1d + 0.2d is 0.3d
out 19.90d * 3`, lang: 'df' },
  {"p": "O DataForge recusa misturar `Decimal` com `Float` numa conta, de propósito. Se a mistura fosse permitida, a aproximação do `Float` contaminaria o resultado em silêncio, e a garantia de exatidão seria perdida sem ninguém perceber:"},
  { code: `preco := 19.90d
desconto := 0.1
out preco * desconto`, lang: 'df', title: `encerra com 1` },
  {"p": "A correção é escrever o desconto também como decimal (`0.1d`). O [capítulo 4, “Operadores e expressões”](/docs/livro/04-operadores) volta a esse assunto, e o módulo `Arcane.Decimal` oferece arredondamento comercial e outras operações."},
  {"callout": {"tipo": "nota", "titulo": "Regra prática", "texto": "Use `Integer` para contagens, `Float` para medidas e cálculos científicos, e `Decimal` para dinheiro e qualquer valor que uma pessoa vá conferir com uma calculadora."}},
  {"h3": "Texto"},
  {"p": "Um `String` é uma sequência de caracteres entre aspas, duplas ou simples. As duas formas são equivalentes; a escolha serve para não precisar escapar as aspas do outro tipo:"},
  { code: `out "Ela disse: 'bom dia'"
out 'O livro se chama "DataForge"'
out "Caracteres especiais: tabulação\\taqui e\\numa quebra de linha"`, lang: 'df' },
  {"p": "O [capítulo 5, “Texto”](/docs/livro/05-texto) é inteiro sobre texto: interpolação, formatação, métodos e textos de várias linhas."},
  {"h3": "Booleanos"},
  {"p": "Um `Boolean` tem só dois valores: `yes` (verdadeiro) e `no` (falso). Eles são o resultado de toda comparação e o que uma decisão consulta:"},
  { code: `maior_de_idade := 20 bigger_eq 18
out maior_de_idade
out typeof(maior_de_idade)
out 3 is 4`, lang: 'df' },
  {"h3": "void: a ausência de valor"},
  {"p": "`void` é o valor que significa \"não há valor aqui\". Uma ação que não devolve nada devolve `void`; um campo opcional que não foi preenchido vale `void`. Ele corresponde ao `None` do Python e ao `null` de Java e JavaScript."},
  {"p": "Quase toda operação com `void` é um erro, e isso é bom: a ausência de um valor deve ser tratada, e não confundida com zero ou texto vazio. O operador `??` oferece um valor substituto quando o da esquerda é `void`:"},
  { code: `apelido := void
out apelido ?? "sem apelido"
out typeof(apelido)`, lang: 'df' },
  {"h2": "Variáveis"},
  {"p": "Uma **variável** é um nome ligado a um valor. Em DataForge, o operador `:=` cria o nome e o liga ao valor:"},
  { code: `nome := "Ana"
idade := 31
altura := 1.68
out nome, idade, altura`, lang: 'df' },
  {"p": "Lê-se `nome := \"Ana\"` como \"nome passa a valer Ana\". O operador é `:=`, e não `=`, por uma razão de clareza: em matemática, `=` afirma uma igualdade, e `x = x + 1` é uma contradição. Em programação, a linha significa \"x passa a valer o que valia mais um\", e o `:=` diz isso sem ambiguidade. A comparação de igualdade, por sua vez, se escreve `is` (ou `==`)."},
  {"p": "Usar `:=` de novo com um nome que já existe **atualiza** o valor:"},
  { code: `saldo := 100
out saldo
saldo := saldo - 30
out saldo
saldo := saldo + 15
out saldo`, lang: 'df' },
  {"p": "A linha `saldo := saldo - 30` é lida da direita para a esquerda: primeiro calcula-se `saldo - 30` com o valor atual (100), e o resultado (70) passa a ser o novo valor de `saldo`. Para as operações mais comuns há formas curtas:"},
  { code: `pontos := 10
pontos += 5      # o mesmo que pontos := pontos + 5
pontos -= 2
pontos *= 3
out pontos`, lang: 'df' },
  {"h3": "Regras para nomes"},
  {"p": "Um nome começa com uma letra ou sublinhado, seguido de letras, dígitos ou sublinhados. Maiúsculas e minúsculas são diferentes: `total`, `Total` e `TOTAL` são três nomes. Letras acentuadas são aceitas, mas a convenção do DataForge, seguida neste livro, é escrever nomes sem acento, em minúsculas, com sublinhado separando as palavras: `preco_unitario`, `data_de_entrega`."},
  {"p": "Os nomes reservados pela linguagem não podem ser usados como variável. A lista completa está no apêndice A; as que mais pegam quem escreve em português são `no`, `in`, `is`, `to`, `from`, `as`, `step`, `point` e `default`:"},
  { code: `// erro: "no" é palavra reservada
no := 3`, lang: 'df', title: `encerra com 1` },
  {"h3": "Os tipos de uma variável podem mudar"},
  {"p": "Como o DataForge é dinamicamente tipado, uma variável sem anotação pode receber valores de tipos diferentes ao longo do programa:"},
  { code: `coisa := 42
out typeof(coisa)
coisa := "agora sou texto"
out typeof(coisa)`, lang: 'df' },
  {"p": "Isso é permitido, mas raramente é uma boa ideia: quem lê o código espera que um nome signifique sempre o mesmo tipo de coisa. Quando você quer que a linguagem garanta isso, use uma anotação."},
  {"h2": "Anotações de tipo"},
  {"p": "Uma **anotação** declara o tipo que uma variável deve ter, escrevendo-o depois do nome, com dois-pontos:"},
  { code: `idade: Integer := 31
nome: String := "Ana"
preco: Decimal := 12.50d
ativo: Boolean := yes
out idade, nome, preco, ativo`, lang: 'df' },
  {"p": "A anotação não é um comentário: o DataForge confere o tipo na declaração e em **toda atribuição seguinte**. Um valor do tipo errado é recusado, com uma mensagem que diz o que se esperava e o que chegou:"},
  { code: `idade: Integer := 31
idade := "trinta e um"`, lang: 'df', title: `encerra com 1` },
  {"p": "Duas regras de conveniência: um `Integer` é aceito onde se espera um `Float` (todo inteiro é um número real), e o tipo `Number` aceita qualquer um dos dois. O tipo `Any` desliga a conferência."},
  { code: `media: Float := 8        # um Integer é aceito como Float
out media, typeof(media)
quantia: Number := 2.5
quantia := 3
out quantia`, lang: 'df' },
  {"p": "Repare que o 8 continua sendo um `Integer`: a anotação confere o valor, mas não o transforma. Quem quer um `Float` de fato escreve `8.0`, ou converte com `float(8)`."},
  {"p": "As anotações também valem para parâmetros e retornos de ações, onde são ainda mais úteis, e o [capítulo 15, “O sistema de tipos”](/docs/livro/15-tipos) apresenta tipos mais ricos: uniões, refinamentos, tipos opacos. O mesmo nome aceita sinônimos: `Integer` pode ser escrito `int`, `String` pode ser `str` ou `text`, `Boolean` pode ser `bool`. Este livro usa sempre a forma canônica."},
  {"h2": "Constantes"},
  {"p": "Um valor que nunca deve mudar é declarado com `steady`. A convenção é escrever constantes em maiúsculas:"},
  { code: `steady TAXA_DE_ENTREGA := 7.90d
steady DIAS_DA_SEMANA := 7
out TAXA_DE_ENTREGA
DIAS_DA_SEMANA := 8`, lang: 'df', title: `encerra com 1` },
  {"p": "Uma constante deixa claro, para quem lê, que aquele valor é uma regra do programa e não um estado que muda. E deixa claro para a linguagem, que recusa a reatribuição."},
  {"p": "A biblioteca embutida tem algumas constantes prontas, disponíveis sem importar nada:"},
  { code: `out PI
out E
out TAU
out INF`, lang: 'df' },
  {"h2": "Atribuição múltipla e troca"},
  {"p": "Vários nomes podem receber valores numa linha só, separados por vírgula. O lado direito é avaliado inteiro antes de qualquer nome mudar, o que torna possível trocar dois valores sem uma variável auxiliar:"},
  { code: `x, y := 10, 20
out x, y
x, y := y, x
out x, y`, lang: 'df' },
  {"p": "Em muitas linguagens, trocar dois valores exige três linhas e uma variável temporária. Aqui é uma linha, e ela é segura porque `y, x` é calculado por inteiro (vale `20, 10`) antes de `x` e `y` serem reescritos. O [capítulo 8, “Coleções”](/docs/livro/08-colecoes) estende essa ideia para desmontar listas inteiras."},
  {"h2": "Verdadeiro e falso fora dos booleanos"},
  {"p": "Uma decisão precisa de uma resposta sim ou não, mas o DataForge aceita qualquer valor como condição. Seis valores contam como **falsos**: `no`, `void`, `0` (e `0.0`), o texto vazio `\"\"`, a lista vazia `[]` e o vault vazio `{}`. Todo o resto conta como verdadeiro. A função `bool` mostra como um valor seria interpretado:"},
  { code: `out bool(0), bool(0.0), bool(""), bool([]), bool({}), bool(void)
out bool(1), bool(-1), bool("no"), bool([0]), bool(" ")`, lang: 'df' },
  {"p": "Repare nos três últimos: o texto `\"no\"` é verdadeiro (é um texto com duas letras, não o booleano `no`), uma lista com um zero dentro é verdadeira (ela não está vazia), e um texto com um espaço também. Essa regra é a mesma do Python, e permite escrever `given itens:` para \"se há itens\"."},
  {"h2": "Conversões"},
  {"p": "Converter um valor de um tipo para outro é uma das operações mais comuns de todo programa, porque o mundo de fora quase sempre entrega **texto**: o que o usuário digita, o que está num arquivo, o que chega pela rede. As funções de conversão têm o nome do tipo de destino:"},
  { code: `out int("42") + 1
out float("3.5") * 2
out str(100) + " reais"
out int(3.99), int(-3.99)
out bool("qualquer coisa")`, lang: 'df' },
  {"p": "Note que `int` aplicado a um `Float` **trunca** em direção ao zero: 3.99 vira 3, e -3.99 vira -3. Para arredondar, use `round`."},
  {"p": "Uma conversão impossível é um erro, e não um valor inventado. Em algumas linguagens, converter `\"abc\"` para número dá zero, e um zero inventado é o tipo de defeito que só aparece no relatório do fim do mês:"},
  { code: `idade := int("trinta")`, lang: 'df', title: `encerra com 1` },
  {"p": "A dica sugere duas saídas. A primeira é conferir antes, com `isdigit`:"},
  { code: `entrada := "trinta"
idade := int(entrada) given isdigit(entrada) otherwise 0
out idade`, lang: 'df' },
  {"p": "A segunda é capturar o erro com `monitor`, que o [capítulo 10, “Erros”](/docs/livro/10-erros) apresenta. A forma `cast valor as Tipo` faz o mesmo que as funções, e é útil quando o tipo de destino é escrito como nome:"},
  { code: `out cast "12" as Integer
out cast 7 as String
out typeof(cast 7 as String)`, lang: 'df' },
  {"h2": "Escopo: onde um nome existe"},
  {"p": "Um nome criado no topo do programa existe dali para baixo, em qualquer lugar do arquivo. Um nome criado dentro de uma ação existe só dentro dela. Essa região em que um nome é visível se chama **escopo**, e o [capítulo 9, “Ações”](/docs/livro/09-acoes) a estuda em detalhe junto com as ações. Por ora, duas regras que vão aparecer nos próximos capítulos:"},
  {"list": ["O bloco de uma decisão (`given`) **não** cria escopo próprio: um nome criado dentro dele continua existindo depois.", "O corpo de um laço (`cycle`) **cria** escopo próprio a cada volta."]},
  { code: `nota := 8.5
given nota bigger_eq 7:
    situacao := "aprovado"
otherwise:
    situacao := "reprovado"
out situacao     # o nome criado nos ramos existe aqui`, lang: 'df' },
  {"p": "Essa é a forma natural de decidir um valor por dois caminhos, e o [capítulo 6, “Decisões”](/docs/livro/06-decisoes) a explora."},
  {"h2": "Na prática: descobrir o tipo de cada coluna"},
  {"p": "Quem trabalha com dados recebe tudo como texto: um CSV, um formulário, a resposta de uma API. O primeiro trabalho é descobrir que tipo cada valor realmente é. A ação abaixo tenta as conversões da mais restrita para a mais geral e devolve o nome do tipo que serviu, usando o que este capítulo apresentou: valores, `typeof`, conversões e `void`."},
  { code: `action tipo_provavel(texto: String) -> String:
    limpo := texto.strip()
    given limpo is "":
        yield "Void"
    given limpo.lower() in ["sim", "não", "nao", "true", "false"]:
        yield "Boolean"
    monitor:
        int(limpo)
        yield "Integer"
    handle Error:
        skip_int := yes
    monitor:
        float(limpo.replace(",", "."))
        yield "Float"
    handle Error:
        skip_float := yes
    yield "String"

amostras := ["42", " 3,75 ", "sim", "", "Recife", "1e3", "007"]
cycle a in amostras:
    out $"{a:>8} -> {tipo_provavel(a)}"`, lang: 'df' },
  {"p": "Dois casos merecem atenção. `\"007\"` vira `Integer`, e o zero à esquerda se perde: se a coluna for um código (CEP, matrícula), ela precisa continuar texto, e só quem conhece o dado sabe disso. E `\"1e3\"` vira `Float`, porque é a notação científica de mil. Inferir tipos é sempre um palpite; o Quadro do [capítulo 24, “Tabelas de dados: o Quadro”](/docs/livro/24-quadro) faz o mesmo palpite por coluna inteira, e permite corrigi-lo."},
  {"h2": "Resumo"},
  {"list": ["Os tipos escalares são `Integer`, `Float`, `Decimal`, `String`, `Boolean` e `Void`; `typeof` diz o tipo de qualquer valor.", "Inteiros não têm limite; `Float` é aproximado; `Decimal` (sufixo `d`) é exato e não se mistura com `Float`.", "`:=` cria ou atualiza um nome; `steady` cria uma constante.", "Uma anotação (`idade: Integer := 31`) é conferida em toda atribuição.", "`no`, `void`, `0`, `\"\"`, `[]` e `{}` são falsos numa condição.", "Converter é chamar o tipo de destino (`int`, `float`, `str`, `bool`); uma conversão impossível é um erro."]},
  {"h2": "Para revisar"},
  {"list": ["Por que um CEP deve continuar texto, mesmo sendo feito só de dígitos?", "Qual a diferença entre `void` e o texto vazio?", "O que uma anotação de tipo muda na execução de um programa?"]},
  {"h2": "Exercícios"},
  {"list": ["Declare variáveis para o nome, o preço unitário (em `Decimal`) e a quantidade de um produto, e imprima o total.", "Calcule `0.1 + 0.1 + 0.1` com `Float` e com `Decimal`. Compare com `0.3` nos dois casos.", "Declare `temperatura: Float := 21.5` e tente atribuir um texto. Leia a mensagem. Agora atribua o inteiro `22`. Por que este é aceito?", "Troque os valores de três variáveis em rodízio (`a` recebe o de `b`, `b` o de `c`, `c` o de `a`) numa linha só.", "Para cada valor, diga se ele é verdadeiro ou falso numa condição, e confira com `bool`: `\"0\"`, `0`, `[[]]`, `\"false\"`, `0.0001`."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 27 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 2", "desc": "Instalação e o primeiro programa", "href": "/docs/livro/02-instalacao"}, {"title": "Capítulo 4 →", "desc": "Operadores e expressões", "href": "/docs/livro/04-operadores"}]},
];

const headings = [{ id: 'valores-e-tipos', text: "Valores e tipos", level: 2 as const }, { id: 'inteiros', text: "Inteiros", level: 3 as const }, { id: 'numeros-com-virgula-float-e-decimal', text: "Números com vírgula: Float e Decimal", level: 3 as const }, { id: 'texto', text: "Texto", level: 3 as const }, { id: 'booleanos', text: "Booleanos", level: 3 as const }, { id: 'void-a-ausencia-de-valor', text: "void: a ausência de valor", level: 3 as const }, { id: 'variaveis', text: "Variáveis", level: 2 as const }, { id: 'regras-para-nomes', text: "Regras para nomes", level: 3 as const }, { id: 'os-tipos-de-uma-variavel-podem-mudar', text: "Os tipos de uma variável podem mudar", level: 3 as const }, { id: 'anotacoes-de-tipo', text: "Anotações de tipo", level: 2 as const }, { id: 'constantes', text: "Constantes", level: 2 as const }, { id: 'atribuicao-multipla-e-troca', text: "Atribuição múltipla e troca", level: 2 as const }, { id: 'verdadeiro-e-falso-fora-dos-booleanos', text: "Verdadeiro e falso fora dos booleanos", level: 2 as const }, { id: 'conversoes', text: "Conversões", level: 2 as const }, { id: 'escopo-onde-um-nome-existe', text: "Escopo: onde um nome existe", level: 2 as const }, { id: 'na-pratica-descobrir-o-tipo-de-cada-coluna', text: "Na prática: descobrir o tipo de cada coluna", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Valores, tipos e variáveis"}
      description={"Um programa manipula valores:"}
      href={"/docs/livro/03-valores-e-variaveis"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
