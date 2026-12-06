// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_dados.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Matemática no computador",
  description: "Integer, Float, Decimal, frações e complexos: onde o computador e a matemática do caderno discordam, e o que fazer.",
};

const blocos: Bloco[] = [
  {"p": "Toda análise de dados é, no fim, uma conta. A média de um faturamento, o desvio de uma medição, a taxa de crescimento de uma série, a distância entre dois clientes num modelo de agrupamento: por baixo de cada uma dessas palavras há soma, divisão, potência, raiz e logaritmo. Esta página mostra como o DataForge representa números e faz contas, e, principalmente, **onde o computador e a matemática do caderno discordam**. Quem trabalha com dados precisa saber exatamente onde ficam essas fronteiras, porque é nelas que um relatório sai com um centavo a mais, uma média sai com um dígito estranho no fim, ou uma comparação que deveria ser verdadeira dá `no`."},
  {"p": "A página cobre, em ordem: os quatro tipos de número da linguagem (`Integer`, `Float`, `Decimal` e as frações e complexos do `Arcane.Math`), a aritmética de inteiros que não transborda, o ponto flutuante e seus limites, o arredondamento, as funções elementares (potência, raiz, exponencial, logaritmo e trigonometria), a teoria dos números que aparece em dados (máximo divisor comum, primos, combinações) e, por fim, juros compostos, a aplicação financeira mais comum de todas."},
  {"h2": "Os quatro operadores, e os dois que enganam"},
  {"p": "A aritmética básica usa os símbolos de sempre. Dois deles merecem atenção, porque se comportam de modo diferente do que muita gente espera."},
  { code: `out 7 + 2, 7 - 2, 7 * 2
out 7 / 2        // a divisão sempre devolve Float
out 7 ~/ 2       // a divisão inteira descarta a parte fracionária
out 7 % 2        // o resto da divisão
out 2 ** 10, 2 ** 0.5`, lang: 'df' },
  {"p": "A barra simples **sempre** produz um `Float`, mesmo quando a divisão é exata: `6 / 3` vale `2.0`, e não `2`. A divisão inteira é escrita `~/` (e não `//`, que no DataForge é comentário; veja a página [Operadores](/docs/operadores)). E o operador `**` é a potência, que aceita expoente fracionário: `2 ** 0.5` é a raiz quadrada de dois."},
  {"p": "Com números negativos, a divisão inteira arredonda **para baixo** (na direção de menos infinito), e não na direção do zero. O resto acompanha, de modo que a identidade `a is (a ~/ b) * b + a % b` vale sempre:"},
  { code: `out -7 ~/ 2, -7 % 2
a := -7
b := 2
assert a is (a ~/ b) * b + a % b
out "a identidade da divisão vale"`, lang: 'df' },
  {"p": "Essa escolha é a do Python e a da matemática (o resto tem o sinal do divisor), e não a do C e do Java, onde `-7 / 2` dá `-3` e o resto dá `-1`. A diferença importa em dados sempre que se calcula **a que faixa um valor pertence**: com o arredondamento para baixo, `-1 ~/ 10` cai na faixa `-1`, e cada faixa tem o mesmo tamanho dos dois lados do zero."},
  {"h2": "Inteiros não transbordam"},
  {"p": "Em muitas linguagens um inteiro tem 32 ou 64 bits, e passar do limite dá um número errado sem aviso (o famoso *overflow*). No DataForge o `Integer` cresce o quanto a memória permitir:"},
  { code: `adopt Arcane.Math as M

out M.factorial(20)
out M.factorial(30)
out 10 ** 20 + 1
out MAX_INT`, lang: 'df' },
  {"p": "`MAX_INT` existe, e vale o maior inteiro de 64 bits, mas não é um teto: ele está ali para quem precisa conversar com um banco de dados ou com um formato binário que tem esse limite. Contas com inteiros grandes são exatas, e por isso a combinatória funciona sem truques:"},
  { code: `adopt Arcane.Math as M

// quantos jogos diferentes existem na Mega-Sena: 6 números entre 60
jogos := M.comb(60, 6)
out $"{jogos} combinações"
out $"chance de acertar com um jogo: 1 em {jogos}"
// pódios possíveis (a ordem importa): 5 atletas, 2 vagas
out M.perm(5, 2)`, lang: 'df' },
  {"p": "`M.comb(n, k)` conta os subconjuntos de `k` itens entre `n` (a ordem não importa) e `M.perm(n, k)` conta as sequências (a ordem importa). As duas aparecem em estatística, em probabilidade e no cálculo de quantos experimentos cabem num planejamento."},
  {"h2": "O ponto flutuante"},
  {"p": "O `Float` é o número com vírgula que o hardware sabe somar depressa. Ele segue o padrão IEEE 754 de 64 bits, o mesmo de praticamente toda linguagem, e por isso carrega as mesmas surpresas. A mais famosa:"},
  { code: `out 0.1 + 0.2
out 0.1 + 0.2 is 0.3`, lang: 'df' },
  {"p": "O motivo não é um defeito do DataForge, e entendê-lo evita meses de confusão. O computador guarda números em **base dois**. Na base dez, um terço não tem representação exata (0,3333…); na base dois, é um décimo que não tem: 0,1 vira uma dízima periódica binária, e o que se guarda é o número de 64 bits **mais próximo** de 0,1. A soma de dois números ligeiramente errados dá um terceiro ligeiramente errado, e esse terceiro não é o número mais próximo de 0,3."},
  {"p": "As consequências práticas são três:"},
  {"list": ["**Nunca compare `Float` com `is`** quando o valor vem de uma conta. Compare a diferença com uma tolerância.", "**Nunca use `Float` para dinheiro.** Use `Decimal`, que guarda os dígitos na base dez.", "**A ordem das somas muda o resultado.** Somar muitos números pequenos a um grande perde os pequenos; somar os pequenos primeiro, não."]},
  {"p": "A comparação com tolerância é uma ação de uma linha:"},
  { code: `action quase_igual(a: Float, b: Float, tolerancia := 1e-9) -> Boolean:
    yield abs(a - b) smaller_eq tolerancia * max(1.0, abs(a), abs(b))

out quase_igual(0.1 + 0.2, 0.3)
out quase_igual(1000000.1 + 0.2, 1000000.3)
out quase_igual(1.0, 1.001)`, lang: 'df' },
  {"p": "A tolerância é **relativa** (multiplicada pelo maior dos valores): um erro de 0,000001 é desprezível num número da ordem de um milhão e enorme num número da ordem de um milionésimo."},
  {"p": "O terceiro item, a ordem das somas, é fácil de ver:"},
  { code: `grande := 1e16
pequenos := [1.0] * 10

uma_a_uma := grande
cycle p in pequenos:
    uma_a_uma += p
out uma_a_uma - grande        // os pequenos sumiram

primeiro_os_pequenos := sum(pequenos) + grande
out primeiro_os_pequenos - grande`, lang: 'df' },
  {"p": "Com `1e16`, o espaço entre dois `Float` consecutivos já é 2: somar 1 arredonda de volta para o mesmo número, dez vezes seguidas. Somar os dez primeiro dá 10, que é representável. Algoritmos de estatística sérios (como a variância de Welford, que aparece a página [Estatística e probabilidade](/docs/matematica/estatistica)) existem justamente por causa disso."},
  {"h3": "Infinito e \"não é um número\""},
  {"p": "O ponto flutuante tem três valores especiais: mais infinito, menos infinito e `NAN` (*not a number*), o resultado de contas sem sentido como infinito menos infinito."},
  { code: `out INF, -INF, INF - INF
out 1e308 * 10
out is_nan(NAN), is_inf(1e308 * 10)
out NAN is NAN`, lang: 'df' },
  {"p": "A última linha é a mais importante: `NAN` **não é igual a si mesmo**. É assim pelo padrão, para que uma conta inválida nunca passe por uma comparação como se fosse um valor. A consequência para dados é direta: para achar `NAN` numa coluna use `is_nan`, nunca `is NAN`. O Quadro (a página [Quadro](/docs/dados/quadro)) trata `NAN`, `void` e texto vazio como a mesma ausência, exatamente para que ninguém precise lembrar disso a cada filtro."},
  {"h2": "Decimal: a conta do caderno"},
  {"p": "`Decimal` guarda os dígitos que você escreveu, na base dez. O literal leva o sufixo `d`, e a conta que falhou acima passa a valer:"},
  { code: `out 0.1d + 0.2d
out 0.1d + 0.2d is 0.3d
preco := 19.99d
out preco * 3`, lang: 'df' },
  {"p": "Misturar `Decimal` com `Float` numa conta é **recusado** de propósito: o `Float` já carrega o erro binário, e misturá-lo contaminaria o resultado exato sem ninguém perceber."},
  { code: `total := 19.99d
out total + 0.01`, lang: 'df', title: `encerra com 1` },
  {"p": "O módulo `Arcane.Decimal` reúne o que dinheiro pede. A operação mais útil é `repartir`, que divide um valor em partes **sem perder centavo**:"},
  { code: `adopt Arcane.Decimal as Dec

partes := Dec.repartir(100d, 3)
out partes
out Dec.soma(partes)
out Dec.centavos(19.99d), Dec.de_centavos(1999)
out Dec.de("1234.5678")`, lang: 'df' },
  {"p": "Dividir cem reais por três dá 33,333…; arredondar cada parte para 33,33 perde um centavo, e o total da fatura deixa de bater com a soma das parcelas. `repartir` entrega o centavo que sobra à primeira parte. É o tipo de detalhe que separa um sistema financeiro que fecha de um que precisa de \"ajuste manual\" todo mês."},
  {"h2": "Arredondar"},
  {"p": "Arredondar parece trivial e tem pelo menos três regras diferentes em uso. A função embutida `round` segue a do Python: o meio vai para o **par mais próximo** (o \"arredondamento do banqueiro\"), que não puxa as médias para cima quando se arredonda muitos valores."},
  { code: `out round(2.5), round(3.5), round(-2.5)
out round(3.14159, 2)
out round(2.675, 2)`, lang: 'df' },
  {"p": "A última linha dá `2.67`, e não `2.68`, e não por causa da regra do par: `2.675` não existe em base dois, e o `Float` mais próximo é `2.67499999…`. Com `Decimal` o número é exatamente o que se escreveu, e o modo de arredondar é escolhido pelo nome:"},
  { code: `adopt Arcane.Decimal as Dec

out Dec.arredondar(2.675d, 2)
out Dec.arredondar(2.665d, 2, "MEIO_PAR")
out Dec.arredondar(2.661d, 2, "CIMA")
out Dec.modos()`, lang: 'df' },
  {"p": "Para exibir, e não calcular, use o formato da interpolação: ele arredonda só o texto e deixa o valor intacto."},
  { code: `adopt Arcane.Math as M

out $"{M.PI:.4f}"
out $"{1234567.891:,.2f}"
out $"{0.1234:.1%}"
out $"{42:08d}"`, lang: 'df' },
  {"h2": "Funções elementares"},
  {"p": "`Arcane.Math` traz as funções do cálculo. Os ângulos são em **radianos**, como em toda biblioteca numérica; `degrees` e `radians` convertem."},
  { code: `adopt Arcane.Math as M

out M.sqrt(2), M.cbrt(27), M.hypot(3, 4)
out M.exp(1), M.log(M.E), M.log10(1000), M.log2(1024)
out M.log(8, 2)                  // logaritmo em qualquer base
out M.sin(M.PI / 2), M.cos(0), M.degrees(M.PI), M.radians(180)
out M.sin(M.PI / 6)`, lang: 'df' },
  {"p": "A última linha imprime `0.49999999999999994`, e não `0.5`. O seno está certo; quem não é exato é `M.PI / 6`, que é o `Float` mais próximo de π/6. Mais uma vez: compare com tolerância."},
  {"p": "O logaritmo merece um parágrafo, porque é a função mais útil da análise de dados depois da média. Ele transforma **multiplicação em soma**: crescer 10% ao mês por doze meses é multiplicar por 1,1 doze vezes, e o logaritmo disso é somar `log(1.1)` doze vezes. Por isso séries que crescem em proporção (vendas, população, preços) ficam retas num gráfico em escala logarítmica, e por isso diferenças de logaritmo são aproximadamente variações percentuais:"},
  { code: `adopt Arcane.Math as M

antes := 200.0
depois := 230.0
out $"variação: {(depois - antes) / antes:.4f}"
out $"diferença de log: {M.log(depois) - M.log(antes):.4f}"`, lang: 'df' },
  {"p": "Para variações pequenas as duas medidas quase coincidem, e a de logaritmo tem uma vantagem: ela **soma** ao longo do tempo. Subir 10% e depois cair 10% não volta ao começo (`1.1 * 0.9` é `0.99`), mas os logaritmos mostram isso de imediato, porque `log(1.1) + log(0.9)` não é zero."},
  {"h2": "Números exatos: frações"},
  {"p": "Quando o resultado precisa ser exato e não é dinheiro (uma proporção, uma probabilidade, uma receita que vai ser dobrada), as frações do `Arcane.Math` guardam numerador e denominador inteiros:"},
  { code: `adopt Arcane.Math as M

um_terco := M.fracao(1, 3)
um_sexto := M.fracao("1/6")
out um_terco + um_sexto
out M.fracao_vezes(um_terco, 3)
out M.fracao(0.25)
out M.fracao_partes(M.fracao(6, 8))
out M.fracao_float(um_terco)`, lang: 'df' },
  {"p": "A fração é sempre guardada **reduzida** (6/8 vira 3/4), e a conta entre frações continua exata. `fracao_limitar` encontra a melhor fração com denominador limitado, o que serve para mostrar uma razão de forma legível:"},
  { code: `adopt Arcane.Math as M

out M.fracao_limitar(M.fracao(M.PI), 1000)
out M.fracao_limitar(M.fracao(0.3333), 10)`, lang: 'df' },
  {"h2": "Números complexos"},
  {"p": "Os complexos aparecem em processamento de sinais, em engenharia elétrica e nas raízes de polinômios. Eles são escritos com `i`, como na matemática, e não com o `j` do Python:"},
  { code: `adopt Arcane.Math as M

z := M.complexo(3, 4)
out M.complexo_texto(z)
out M.complexo_modulo(z), M.complexo_fase(z)
out M.complexo_texto(z * z)
out M.complexo_texto(M.complexo_conjugado(z))
out M.complexo_texto(M.complexo_raiz(M.complexo(-1)))`, lang: 'df' },
  {"h2": "Teoria dos números que aparece em dados"},
  {"p": "Máximo divisor comum, mínimo múltiplo comum e primalidade parecem assunto de escola, e aparecem em dados mais do que se imagina: o MDC simplifica proporções, o MMC acha o período comum de duas séries sazonais (uma semanal e outra mensal se realinham a cada MMC de dias), e os primos estão em toda função de espalhamento."},
  { code: `adopt Arcane.Math as M

out M.gcd(84, 36), M.lcm(4, 6)
out M.is_prime(97), M.is_prime(91)
out [n cycle n in range(2, 51) given M.is_prime(n)]
out $"semana e quinzena se realinham a cada {M.lcm(7, 15)} dias"`, lang: 'df' },
  {"p": "Escrever o crivo de Eratóstenes à mão é um bom exercício de laços e coleções, e mostra como um algoritmo pode ser muito mais rápido que a verificação número a número:"},
  { code: `action crivo(limite: Integer) -> Cluster:
    primo := [yes] * (limite + 1)
    primo[0] := no
    primo[1] := no
    cycle i from 2 to limite:
        given i * i bigger limite:
            halt
        given primo[i]:
            cycle j from i * i to limite step i:
                primo[j] := no
    yield [n cycle n in range(limite + 1) given primo[n]]

primos := crivo(100)
out len(primos), primos[-5:]
assert len(crivo(10000)) is 1229`, lang: 'df' },
  {"p": "O crivo risca os múltiplos de cada primo a partir do seu quadrado, e para quando `i * i` passa do limite: qualquer número composto até o limite tem um fator menor ou igual à sua raiz quadrada."},
  {"h2": "Matemática financeira: juros compostos"},
  {"p": "A fórmula dos juros compostos, `montante = capital × (1 + taxa)^n`, é a conta mais usada no mundo dos negócios. Com `Decimal`, ela fecha no centavo:"},
  { code: `adopt Arcane.Decimal as Dec

action montante(capital: Decimal, taxa: Decimal, meses: Integer) -> Decimal:
    total := capital
    cycle m from 1 to meses:
        total := total * (1d + taxa)
    yield Dec.arredondar(total, 2)

out montante(1000d, 0.01d, 12)
out montante(1000d, 0.01d, 120)`, lang: 'df' },
  {"p": "A taxa equivalente converte uma taxa mensal em anual e vice-versa, e usa potência fracionária, o que exige `Float`:"},
  { code: `mensal := 0.01
anual := (1 + mensal) ** 12 - 1
out $"1% ao mês equivale a {anual:.4%} ao ano"
de_volta := (1 + anual) ** (1 / 12) - 1
out $"e {anual:.4%} ao ano equivale a {de_volta:.4%} ao mês"`, lang: 'df' },
  {"p": "A prestação de um financiamento pela Tabela Price fecha a seção, e mostra a regra prática: calcule com `Float` onde a fórmula precisa de potência fracionária, e passe o resultado para `Decimal` **uma vez**, arredondando no centavo, antes de qualquer soma de dinheiro."},
  { code: `adopt Arcane.Decimal as Dec

action prestacao(valor: Float, taxa: Float, meses: Integer) -> Decimal:
    fator := (1 + taxa) ** meses
    p := valor * taxa * fator / (fator - 1)
    yield Dec.arredondar(Dec.de(str(p)), 2)

p := prestacao(10000.0, 0.015, 24)
out $"24 parcelas de R$ {p}"
out $"total pago: R$ {p * 24}"`, lang: 'df' },
  {"h2": "Resumo"},
  {"list": ["`/` sempre devolve `Float`; `~/` é a divisão inteira, que arredonda para baixo; `%` é o resto com o sinal do divisor; `**` é a potência.", "`Integer` não transborda: fatoriais e combinações são exatos.", "`Float` é binário: `0.1 + 0.2` não é `0.3`. Compare com tolerância relativa, e cuidado com a ordem das somas.", "`NAN` não é igual a si mesmo: use `is_nan`.", "Dinheiro é `Decimal` (`19.99d`); `repartir` divide sem perder centavo.", "`round` arredonda o meio para o par; `Dec.arredondar` deixa escolher o modo; o formato `$\"{x:.2f}\"` arredonda só o texto.", "`Arcane.Math` traz potência, raiz, logaritmo, trigonometria (em radianos), frações exatas, complexos, MDC, MMC e primos."]},
  {"h2": "Exercícios"},
  {"list": ["Escreva `media_segura(xs)` que some os valores **em ordem crescente de valor absoluto** e compare o resultado com `sum(xs) / len(xs)` numa lista com `1e16` e mil números `1.0`.", "Mostre, com `Dec.repartir`, como dividir uma conta de R$ 250,00 entre sete pessoas, e confira que a soma das partes é o total.", "Escreva `taxa_equivalente(taxa, de_periodos, para_periodos)` e use-a para converter 12% ao ano em taxa mensal.", "Use `M.comb` para calcular a probabilidade de, num grupo de 30 pessoas, escolher ao acaso 3 que façam aniversário no mesmo mês.", "Implemente a fatoração em primos de um inteiro, usando o crivo para gerar os candidatos, e confira com `assert` que o produto dos fatores reproduz o número."]},
  {"callout": {"tipo": "dica", "titulo": "Esta página é um capítulo do livro", "texto": "O texto e os exemplos vêm do livro *DataForge: a linguagem de programação*, Parte V. Lá, cada programa foi executado durante a composição, e a saída impressa é a real."}},
];

const headings = [{ id: 'os-quatro-operadores-e-os-dois-que-enganam', text: "Os quatro operadores, e os dois que enganam", level: 2 as const }, { id: 'inteiros-nao-transbordam', text: "Inteiros não transbordam", level: 2 as const }, { id: 'o-ponto-flutuante', text: "O ponto flutuante", level: 2 as const }, { id: 'infinito-e-nao-e-um-numero', text: "Infinito e \"não é um número\"", level: 3 as const }, { id: 'decimal-a-conta-do-caderno', text: "Decimal: a conta do caderno", level: 2 as const }, { id: 'arredondar', text: "Arredondar", level: 2 as const }, { id: 'funcoes-elementares', text: "Funções elementares", level: 2 as const }, { id: 'numeros-exatos-fracoes', text: "Números exatos: frações", level: 2 as const }, { id: 'numeros-complexos', text: "Números complexos", level: 2 as const }, { id: 'teoria-dos-numeros-que-aparece-em-dados', text: "Teoria dos números que aparece em dados", level: 2 as const }, { id: 'matematica-financeira-juros-compostos', text: "Matemática financeira: juros compostos", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Matemática no computador"}
      description={"Integer, Float, Decimal, frações e complexos: onde o computador e a matemática do caderno discordam, e o que fazer."}
      href={"/docs/matematica/numeros"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
