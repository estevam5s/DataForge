// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Decisões",
  description: "Um programa que faz sempre a mesma coisa serve para pouco.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 6 · Parte I · Fundamentos* — do livro [DataForge: a linguagem de programação](/docs/livro), página 104 do PDF."},
  {"p": "Um programa que faz sempre a mesma coisa serve para pouco. A graça está em reagir: cobrar frete só abaixo de um valor, recusar uma senha curta, mostrar uma mensagem diferente para cada situação. Este capítulo apresenta as formas de **decidir** em DataForge: o `given` com seus ramos, o ternário, a seleção com `match`, e as guardas."},
  {"h2": "given: se"},
  {"p": "`given` executa um bloco quando uma condição é verdadeira:"},
  { code: `temperatura := 34
given temperatura bigger 30:
    out "Calor. Ligue o ventilador."
out "Fim da verificação."`, lang: 'df' },
  {"p": "A condição é qualquer expressão. Se ela for verdadeira (no sentido do [capítulo 3, “Valores, tipos e variáveis”](/docs/livro/03-valores-e-variaveis): não é `no`, `void`, zero ou vazio), o bloco roda; senão, é pulado. O bloco é tudo o que está recuado abaixo da linha do `given`."},
  {"h2": "otherwise: senão"},
  {"p": "Para fazer uma coisa ou outra, acrescenta-se `otherwise`:"},
  { code: `saldo := 50
valor := 80
given saldo bigger_eq valor:
    saldo -= valor
    out "Compra aprovada. Saldo:", saldo
otherwise:
    out "Saldo insuficiente. Faltam", valor - saldo`, lang: 'df' },
  {"p": "Exatamente um dos dois blocos roda, nunca os dois e nunca nenhum."},
  {"h2": "orif: senão, se"},
  {"p": "Quando há mais de dois caminhos, cada condição intermediária é um `orif`. As condições são testadas **de cima para baixo**, e só o bloco da primeira verdadeira roda:"},
  { code: `action conceito(nota):
    given nota bigger_eq 9:
        yield "A"
    orif nota bigger_eq 7:
        yield "B"
    orif nota bigger_eq 5:
        yield "C"
    otherwise:
        yield "D"

cycle n in [9.5, 7.0, 6.2, 3.0]:
    out n, conceito(n)`, lang: 'df' },
  {"p": "A ordem importa. A nota 9,5 também é maior que 7 e maior que 5, mas o primeiro ramo verdadeiro vence, e os demais nem são consultados. Se as condições estivessem na ordem inversa (`bigger_eq 5` primeiro), toda nota acima de 5 receberia \"C\". Ao escrever uma cadeia de `orif`, vá do caso mais restrito ao mais amplo."},
  {"p": "O `orif` existe para evitar o aninhamento. A mesma lógica com `given` dentro de `otherwise` funcionaria, mas cada nível empurraria o código mais para a direita."},
  {"h2": "Decisões aninhadas e condições compostas"},
  {"p": "Um bloco pode conter outro `given`. Mas quando dois `given` aninhados só existem para testar duas coisas ao mesmo tempo, `and` costuma ser mais claro:"},
  { code: `idade := 20
tem_ingresso := yes

// aninhado
given idade bigger_eq 18:
    given tem_ingresso:
        out "Pode entrar."

// composto: a mesma decisão, em um nível
given idade bigger_eq 18 and tem_ingresso:
    out "Pode entrar."`, lang: 'df' },
  {"p": "O aninhamento faz sentido quando cada nível tem o seu próprio `otherwise`, com uma mensagem diferente:"},
  { code: `action entrada(idade, tem_ingresso):
    given idade smaller 18:
        yield "Proibido para menores."
    otherwise:
        given tem_ingresso:
            yield "Pode entrar."
        otherwise:
            yield "Compre um ingresso na bilheteria."

out entrada(15, yes)
out entrada(30, no)
out entrada(30, yes)`, lang: 'df' },
  {"h2": "O bloco em uma linha"},
  {"p": "Quando o bloco tem uma única instrução, ela pode ficar na mesma linha dos dois-pontos. É a forma natural para decisões curtas:"},
  { code: `estoque := 0
given estoque is 0: out "Produto esgotado."
otherwise: out "Disponível."`, lang: 'df' },
  {"p": "A regra é estrita: ou a instrução está na mesma linha, ou o bloco começa na linha de baixo, recuado. Uma linha **sem recuo** logo depois dos dois-pontos é um erro, e não uma forma alternativa:"},
  { code: `estoque := 0
given estoque is 0:
out "Produto esgotado."`, lang: 'df', title: `encerra com 1` },
  {"h2": "Um nome decidido em dois caminhos"},
  {"p": "O bloco de um `given` não tem escopo próprio. Um nome criado dentro de um ramo continua existindo depois do `given`, o que permite decidir um valor por caminhos diferentes:"},
  { code: `total := 180
given total bigger_eq 200:
    frete := 0
orif total bigger_eq 100:
    frete := 9.90
otherwise:
    frete := 19.90
out "Frete:", frete`, lang: 'df' },
  {"p": "Cuidado com o caminho que não cria o nome. Se nenhum ramo rodar, e nenhum ramo for um `otherwise`, o nome não existe depois do bloco:"},
  { code: `total := 50
given total bigger_eq 100:
    frete := 0
out frete`, lang: 'df', title: `encerra com 1` },
  {"p": "O analisador estático percebe esse caso e avisa antes de rodar (`talvez-nao-definida`): o nome é definido num caminho e lido depois de um caminho que talvez não o defina. A correção é dar um valor inicial antes do `given`, ou garantir um `otherwise`."},
  {"h2": "O ternário: decidir um valor numa expressão"},
  {"p": "Quando a decisão é só entre dois **valores**, e não entre dois blocos de instruções, o ternário é mais direto. Ele se escreve `valor_se_sim given condicao otherwise valor_se_nao`:"},
  { code: `idade := 16
categoria := "adulto" given idade bigger_eq 18 otherwise "menor"
out categoria

n := 7
out n, "é", "par" given n % 2 is 0 otherwise "ímpar"`, lang: 'df' },
  {"p": "A ordem das partes lê como frase: \"adulto, dado que a idade é maior ou igual a 18, senão menor\". O ternário é uma **expressão**, então pode aparecer em qualquer lugar onde cabe um valor: num `out`, num argumento, dentro de uma interpolação."},
  {"p": "Ternários podem ser encadeados, e associam à direita:"},
  { code: `temperatura := 22
sensacao := ("frio" given temperatura smaller 15
             otherwise "agradável" given temperatura smaller 28
             otherwise "quente")
out sensacao`, lang: 'df' },
  {"p": "Mais de dois níveis prejudicam a leitura. Para isso, prefira um `given` com `orif`, ou um `match`."},
  {"h2": "match: escolher pelo valor"},
  {"p": "Quando a decisão compara um mesmo valor com várias possibilidades, o `match` é mais claro que uma cadeia de `orif`. Cada possibilidade é um `point`, e `default` cobre o que não casar com nenhum:"},
  { code: `action dia_util(dia):
    match dia:
        point "sábado" or "domingo":
            yield "fim de semana"
        point "segunda":
            yield "começo da semana"
        default:
            yield "dia útil"

cycle d in ["segunda", "quarta", "sábado"]:
    out d, "->", dia_util(d)`, lang: 'df' },
  {"p": "Os `point` são testados de cima para baixo, e o primeiro que casa vence. Não há \"queda\" para o próximo, como no `switch` de C e Java: cada `point` roda só o seu bloco. `or` junta várias alternativas num mesmo `point`."},
  {"p": "O `match` vai muito além de comparar valores: ele desmonta listas, vaults e records, captura partes em nomes, testa tipos e aceita guardas com `when`. Essa forma completa, o **casamento de padrões**, é o assunto do [capítulo 12, “Casamento de padrões”](/docs/livro/12-pattern-matching). Um aperitivo:"},
  { code: `action descrever(x):
    match x:
        point 0:
            yield "zero"
        point Integer as n when n bigger 0:
            yield $"inteiro positivo {n}"
        point Integer:
            yield "inteiro negativo"
        point String:
            yield $"o texto '{x}'"
        default:
            yield "outra coisa"

out descrever(0)
out descrever(42)
out descrever(-3)
out descrever("oi")
out descrever(1.5)`, lang: 'df' },
  {"h2": "Guardas: sair cedo"},
  {"p": "Uma ação que valida as suas entradas costuma começar com uma série de verificações. Escrever cada uma como `given` com o resto do código no `otherwise` empurra a lógica principal para a direita e a esconde. O padrão melhor é **sair cedo**: verificar o que está errado e encerrar logo, deixando o caminho feliz sem recuo."},
  { code: `action sacar(saldo, valor):
    given valor smaller_eq 0:
        yield "valor inválido"
    given valor bigger saldo:
        yield "saldo insuficiente"
    yield $"sacado {valor}, restam {saldo - valor}"

out sacar(100, -5)
out sacar(100, 500)
out sacar(100, 30)`, lang: 'df' },
  {"p": "Como `yield` encerra a ação, cada verificação que falha devolve o seu motivo, e a última linha só é alcançada quando tudo passou."},
  {"p": "A palavra `guard` torna essa intenção explícita. `guard condicao, mensagem` exige que a condição seja verdadeira, e levanta um erro com a mensagem se não for:"},
  { code: `action dividir(a, b):
    guard b isnt 0, "o divisor não pode ser zero"
    yield a / b

out dividir(10, 4)
out dividir(1, 0)`, lang: 'df', title: `encerra com 1` },
  {"p": "O erro levantado por `guard` pode ser capturado com `monitor`, como qualquer outro ([capítulo 10, “Erros”](/docs/livro/10-erros)). Há também a forma com bloco, `guard condicao otherwise:`, que roda o bloco e sai da ação em vez de levantar um erro:"},
  { code: `action boas_vindas(nome):
    guard nome isnt "" otherwise:
        out "Nome vazio, nada a fazer."
    out $"Bem-vindo, {nome}!"

boas_vindas("Ana")
boas_vindas("")`, lang: 'df' },
  {"h2": "Verdadeiro, falso e o que fica no meio"},
  {"p": "Uma condição não precisa ser uma comparação. Como visto no [capítulo 3, “Valores, tipos e variáveis”](/docs/livro/03-valores-e-variaveis), qualquer valor pode ser testado, e isso permite escrever condições curtas e legíveis:"},
  { code: `itens := []
given itens:
    out "Há itens no carrinho."
otherwise:
    out "O carrinho está vazio."

apelido := void
given not apelido:
    out "Sem apelido."`, lang: 'df' },
  {"p": "Use essa forma com cuidado quando zero é um valor legítimo. `given quantidade:` é falso para `quantidade := 0`, e talvez zero seja uma quantidade válida. Nesses casos, compare explicitamente: `given quantidade isnt void:`."},
  {"h2": "Na prática: uma política de crédito legível"},
  {"p": "Regras de negócio costumam ser escritas em documentos como \"cliente com renda acima de 5 mil e sem atraso tem limite alto; com até um atraso, médio; acima de dois atrasos, recusado\". Traduzi-las para código é o trabalho mais comum de `given` e `orif`, e a qualidade da tradução se mede por uma pergunta: alguém que leu o documento reconhece a regra no código?"},
  { code: `action limite(renda: Float, atrasos: Integer,
              meses_de_casa: Integer) -> Vault:
    // guardas primeiro: os casos que encerram a análise
    given atrasos bigger 2:
        yield {"limite": 0.0, "motivo": "mais de dois atrasos"}
    given renda smaller 1500:
        yield {"limite": 0.0, "motivo": "renda abaixo do mínimo"}

    base := 0.0
    given renda bigger_eq 5000 and atrasos is 0:
        base := renda * 0.5
    orif atrasos smaller_eq 1:
        base := renda * 0.3
    otherwise:
        base := renda * 0.1

    // bônus de fidelidade, limitado
    bonus := 0.1 given meses_de_casa bigger_eq 24 otherwise 0.0
    yield {"limite": round(base * (1 + bonus), 2), "motivo": "aprovado"}

casos := [[8000.0, 0, 36], [8000.0, 1, 6], [3200.0, 2, 30],
          [2500.0, 3, 50], [1200.0, 0, 12]]
cycle c in casos:
    r := limite(c[0], c[1], c[2])
    valor := r["limite"]
    motivo := r["motivo"]
    out $"renda {c[0]:>5.0f}, {c[1]} atraso(s): {motivo:<23} R$ {valor:.2f}"`, lang: 'df' },
  {"p": "A estrutura segue um padrão que vale para qualquer regra: primeiro as **guardas**, que recusam e saem cedo com o motivo; depois a **decisão principal**, com um ramo por faixa; por fim, os **ajustes**. Devolver o motivo junto do valor parece supérfluo até o dia em que um cliente pergunta por que teve o crédito recusado."},
  {"h2": "Resumo"},
  {"list": ["`given`, `orif` e `otherwise` escolhem um entre vários blocos; as condições são testadas em ordem, e só o primeiro ramo verdadeiro roda.", "Um bloco de uma instrução pode ficar na linha do `given`; uma linha sem recuo depois dos dois-pontos é erro.", "O `given` não cria escopo: um nome definido em todos os ramos existe depois dele.", "`a given cond otherwise b` decide entre dois valores numa expressão.", "`match` com `point` escolhe pelo valor; o [capítulo 12, “Casamento de padrões”](/docs/livro/12-pattern-matching) o aprofunda.", "Sair cedo com `yield` ou `guard` mantém o caminho principal sem recuo."]},
  {"h2": "Para revisar"},
  {"list": ["Por que as guardas devem vir antes da decisão principal?", "Qual a vantagem de devolver o motivo junto do resultado de uma regra?", "Quando usar `match` em vez de uma cadeia de `orif`?"]},
  {"h2": "Exercícios"},
  {"list": ["Escreva uma ação que receba o valor de uma compra e devolva o desconto: 0% até 100, 5% até 500, 10% acima disso.", "Reescreva o exercício anterior com um ternário encadeado e compare a legibilidade.", "Escreva uma ação que classifique um triângulo, dados os três lados, como equilátero, isósceles ou escaleno, e que devolva \"não é triângulo\" quando um lado for maior que a soma dos outros dois.", "Use `match` para traduzir os números de 1 a 7 nos nomes dos dias da semana, com uma mensagem de erro para os demais.", "Escreva uma ação `cadastrar(nome, idade)` que use `guard` para recusar nome vazio e idade negativa, e devolva uma frase de confirmação quando tudo estiver certo."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 18 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 5", "desc": "Texto", "href": "/docs/livro/05-texto"}, {"title": "Capítulo 7 →", "desc": "Repetição", "href": "/docs/livro/07-lacos"}]},
];

const headings = [{ id: 'given-se', text: "given: se", level: 2 as const }, { id: 'otherwise-senao', text: "otherwise: senão", level: 2 as const }, { id: 'orif-senao-se', text: "orif: senão, se", level: 2 as const }, { id: 'decisoes-aninhadas-e-condicoes-compostas', text: "Decisões aninhadas e condições compostas", level: 2 as const }, { id: 'o-bloco-em-uma-linha', text: "O bloco em uma linha", level: 2 as const }, { id: 'um-nome-decidido-em-dois-caminhos', text: "Um nome decidido em dois caminhos", level: 2 as const }, { id: 'o-ternario-decidir-um-valor-numa-expressao', text: "O ternário: decidir um valor numa expressão", level: 2 as const }, { id: 'match-escolher-pelo-valor', text: "match: escolher pelo valor", level: 2 as const }, { id: 'guardas-sair-cedo', text: "Guardas: sair cedo", level: 2 as const }, { id: 'verdadeiro-falso-e-o-que-fica-no-meio', text: "Verdadeiro, falso e o que fica no meio", level: 2 as const }, { id: 'na-pratica-uma-politica-de-credito-legivel', text: "Na prática: uma política de crédito legível", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Decisões"}
      description={"Um programa que faz sempre a mesma coisa serve para pouco."}
      href={"/docs/livro/06-decisoes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
