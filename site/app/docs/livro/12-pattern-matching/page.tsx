// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Casamento de padrões",
  description: "O [capítulo 6, “Decisões”](/docs/livro/06-decisoes) apresentou o match como uma forma de escolher pelo valor.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 12 · Parte II · Estruturando programas* — do livro [DataForge: a linguagem de programação](/docs/livro), página 192 do PDF."},
  {"p": "O [capítulo 6, “Decisões”](/docs/livro/06-decisoes) apresentou o `match` como uma forma de escolher pelo valor. Ele é muito mais que isso. Um `point` pode descrever a **forma** de um dado (uma lista de dois itens, um vault com a chave \"tipo\", um record `Ponto` com x igual a zero), verificar se o dado tem aquela forma, e **extrair** as partes em nomes, tudo numa linha. Isso se chama **casamento de padrões** (*pattern matching*), e é a ferramenta mais expressiva da linguagem para tratar dados de formatos variados: eventos, mensagens, comandos, árvores."},
  {"h2": "A ideia"},
  {"p": "Compare duas maneiras de tratar uma mensagem que pode ser uma lista com um comando e um argumento:"},
  { code: `mensagem := ["mover", 10]

// sem padrões: conferir e extrair à mão
given (typeof(mensagem) is "Cluster" and len(mensagem) is 2
       and mensagem[0] is "mover"):
    passos := mensagem[1]
    out "movendo", passos

// com um padrão: a forma e a extração numa linha
match mensagem:
    point ["mover", passos]:
        out "movendo", passos`, lang: 'df' },
  {"p": "O padrão `[\"mover\", passos]` diz: \"uma lista de exatamente dois itens, o primeiro igual a `\"mover\"`, e o segundo, seja qual for, ligado ao nome `passos`\". Se o valor tem essa forma, o padrão **casa**, os nomes são ligados, e o bloco roda."},
  {"h2": "As regras do match"},
  {"list": ["Os `point` são testados **de cima para baixo**; o primeiro que casa vence, e nenhum outro roda.", "`default` (ou o padrão curinga `_`) casa com qualquer coisa, e vai por último.", "Se nenhum padrão casa e não há `default`, nada acontece.", "Os nomes ligados por um padrão existem dentro do bloco daquele `point`."]},
  {"h2": "Padrões de valor"},
  {"p": "Os padrões mais simples comparam com um valor literal, e `or` junta alternativas:"},
  { code: `action http(codigo):
    match codigo:
        point 200 or 201 or 204:
            yield "sucesso"
        point 301 or 302:
            yield "redirecionamento"
        point 404:
            yield "não encontrado"
        point 500:
            yield "erro do servidor"
        default:
            yield "outro"

cycle c in [200, 302, 404, 418]:
    out c, http(c)`, lang: 'df' },
  {"p": "Membros de enum também são padrões de valor (`point Estado.Pago`), e `void` é um padrão que casa só com `void`."},
  {"h2": "Captura e curinga"},
  {"p": "Um nome em **minúscula** num padrão é uma **captura**: casa com qualquer valor e o liga àquele nome. O sublinhado `_` casa com qualquer coisa sem ligar nome nenhum:"},
  { code: `action primeiro_nome(pessoa):
    match pessoa:
        point [nome, _]:
            yield nome
        point _:
            yield "?"

out primeiro_nome(["Ana", 31])
out primeiro_nome("solto")`, lang: 'df' },
  {"p": "Como uma captura casa com tudo, um `point` que é **só** uma captura torna inalcançáveis todos os de baixo. O analisador avisa (`point-inalcancavel`). A ordem dos `point` deve ir sempre do mais específico para o mais geral."},
  {"h2": "Padrões de tipo"},
  {"p": "Um nome com **inicial maiúscula** é um padrão de tipo: casa quando o valor é daquele tipo. Com `as`, o valor é ligado a um nome:"},
  { code: `action descrever(x):
    match x:
        point Integer as n:
            yield $"inteiro {n}"
        point Float as f:
            yield $"real {f:.2f}"
        point String as s:
            yield $"texto de {len(s)} letras"
        point Cluster as c:
            yield $"lista com {len(c)} itens"
        point Vault:
            yield "um vault"
        point void:
            yield "nada"

cycle v in [42, 3.14159, "olá", [1, 2], {"a": 1}, void]:
    out descrever(v)`, lang: 'df' },
  {"h2": "Guardas: when"},
  {"p": "Um padrão diz a **forma**; uma **guarda** acrescenta uma condição sobre os valores capturados. Ela se escreve com `when` depois do padrão. Se a guarda é falsa, o `match` continua tentando os `point` seguintes:"},
  { code: `action classificar(n):
    match n:
        point Integer as x when x smaller 0:
            yield "negativo"
        point 0:
            yield "zero"
        point Integer as x when x % 2 is 0:
            yield "par positivo"
        point Integer:
            yield "ímpar positivo"

cycle n in [-5, 0, 8, 7]:
    out n, classificar(n)`, lang: 'df' },
  {"p": "Um `point` com guarda nunca conta como cobertura completa, porque a guarda pode ser falsa; por isso, quase sempre um `point` sem guarda vem depois para cobrir o resto."},
  {"h2": "Padrões de sequência"},
  {"p": "Entre colchetes, um padrão descreve uma lista: quantos itens, e o padrão de cada um. `...nome` recolhe o resto:"},
  { code: `action resumo(lista):
    match lista:
        point []:
            yield "vazia"
        point [unico]:
            yield $"só um: {unico}"
        point [a, b]:
            yield $"dois: {a} e {b}"
        point [primeiro, ...resto]:
            yield $"começa com {primeiro} e tem mais {len(resto)}"

cycle l in [[], [7], [1, 2], [9, 8, 7, 6]]:
    out resumo(l)`, lang: 'df' },
  {"p": "Os padrões se aninham: cada posição de uma sequência pode ser qualquer outro padrão, inclusive outra sequência."},
  { code: `action rota(comando):
    match comando:
        point ["ir", [x, y]]:
            yield $"indo para ({x}, {y})"
        point ["ir", destino]:
            yield $"indo para {destino}"
        point ["parar"]:
            yield "parando"
        default:
            yield "comando desconhecido"

out rota(["ir", [3, 4]])
out rota(["ir", "casa"])
out rota(["parar"])
out rota(["voar"])`, lang: 'df' },
  {"p": "Um padrão de sequência só casa com um `Cluster` (ou uma tupla). Ele **não** casa com um vault, e vice-versa."},
  {"h2": "Padrões de vault"},
  {"p": "Entre chaves, um padrão descreve um vault pelas chaves que ele **deve ter**. O casamento é **parcial**: chaves a mais no valor não impedem o casamento. É o padrão ideal para mensagens e eventos em JSON, que costumam ter um campo de tipo e campos variados:"},
  { code: `action tratar(evento):
    match evento:
        point {"tipo": "venda", "valor": v} when v bigger 1000:
            yield $"venda grande: {v}"
        point {"tipo": "venda", "valor": v}:
            yield $"venda: {v}"
        point {"tipo": "cadastro", "email": e}:
            yield $"novo cliente {e}"
        point {"tipo": t}:
            yield $"evento sem tratamento: {t}"
        default:
            yield "mensagem inválida"

eventos := [
    {"tipo": "venda", "valor": 1500, "loja": 3},
    {"tipo": "venda", "valor": 80},
    {"tipo": "cadastro", "email": "ana@exemplo.com"},
    {"tipo": "estorno", "valor": 80},
    {"sem": "tipo"},
]
cycle e in eventos:
    out tratar(e)`, lang: 'df' },
  {"p": "O padrão de vault também casa com records e objetos, pelos nomes dos campos."},
  {"h2": "Padrões de record"},
  {"p": "O nome de um record seguido de parênteses casa com um record daquele tipo e desmonta os campos, por posição ou por nome:"},
  { code: `record Ponto:
    x: Integer
    y: Integer

action onde(p):
    match p:
        point Ponto(0, 0):
            yield "na origem"
        point Ponto(x := 0):
            yield "sobre o eixo y"
        point Ponto(y := 0):
            yield "sobre o eixo x"
        point Ponto(x, y) when x is y:
            yield "na diagonal"
        point Ponto(x, y):
            yield $"em ({x}, {y})"

pontos := [Ponto(0, 0), Ponto(0, 7), Ponto(4, 0), Ponto(3, 3), Ponto(2, 5)]
cycle p in pontos:
    out onde(p)`, lang: 'df' },
  {"p": "`Ponto(0, 0)` compara os dois campos com zero. `Ponto(x := 0)` exige só que `x` seja zero e ignora o `y`. `Ponto(x, y)` captura os dois campos."},
  {"h2": "O apelido: as"},
  {"p": "`as nome` depois de qualquer padrão liga o valor **inteiro** a um nome, além das partes:"},
  { code: `match [1, [2, 3]]:
    point [a, [b, c]] as tudo:
        out a, b, c
        out "o valor inteiro:", tudo`, lang: 'df' },
  {"h2": "Exaustividade"},
  {"p": "Quando o valor de um `match` é um enum, o analisador estático confere se todos os membros foram tratados. Esquecer um é um aviso:"},
  { code: `enum Luz:
    Verde
    Amarela
    Vermelha

action tempo(luz):
    match luz:
        point Luz.Verde:
            yield 30
        point Luz.Vermelha:
            yield 40

out tempo(Luz.Verde)`, lang: 'df', title: `semaforo.df` },
  { code: `$ dataforge check semaforo.df`, lang: 'bash' },
  {"p": "O aviso aparece mesmo em padrões aninhados, como `point [Luz.Verde, x]` sem o caso das outras luzes. É essa conferência que torna os enums seguros de evoluir: quando um membro novo é acrescentado, cada `match` que esqueceu de tratá-lo é apontado."},
  {"h2": "Um interpretador de expressões"},
  {"p": "Para ver o casamento de padrões em ação num problema de verdade, um pequeno avaliador de expressões aritméticas. Uma expressão é representada como uma lista aninhada: `[\"+\", a, b]`, `[\"*\", a, b]`, um número, ou `[\"neg\", a]`. A avaliação é recursiva, e cada forma é um `point`:"},
  { code: `action avaliar(expr):
    match expr:
        point Integer or Float:
            yield expr
        point ["+", a, b]:
            yield avaliar(a) + avaliar(b)
        point ["-", a, b]:
            yield avaliar(a) - avaliar(b)
        point ["*", a, b]:
            yield avaliar(a) * avaliar(b)
        point ["/", a, b]:
            divisor := avaliar(b)
            guard divisor isnt 0, "divisão por zero na expressão"
            yield avaliar(a) / divisor
        point ["neg", a]:
            yield -avaliar(a)
        default:
            trigger $"expressão malformada: {expr}"

action mostrar(expr):
    match expr:
        point Integer or Float:
            yield str(expr)
        point ["neg", a]:
            yield "-" + mostrar(a)
        point [op, a, b]:
            yield $"({mostrar(a)} {op} {mostrar(b)})"

e := ["+", 2, ["*", 3, ["-", 10, ["neg", 4]]]]
out mostrar(e), "=", avaliar(e)`, lang: 'df' },
  {"p": "Esse é, em miniatura, o trabalho de um interpretador: percorrer uma árvore e decidir o que fazer pela forma de cada nó. O [capítulo 39, “Por dentro do interpretador”](/docs/livro/39-interpretador) mostra que o interpretador do DataForge funciona exatamente assim, com classes em vez de listas."},
  {"h2": "Na prática: rotear eventos de um sistema"},
  {"p": "Sistemas modernos trocam **eventos**: vaults com um campo de tipo e dados que variam conforme o tipo. Casamento de padrões é a forma natural de tratá-los, porque cada `point` descreve a forma de um tipo de evento e extrai os campos que interessam na mesma linha:"},
  { code: `eventos := [
    {"tipo": "pedido", "id": 101, "valor": 250.0},
    {"tipo": "pedido", "id": 102, "valor": 3200.0},
    {"tipo": "pagamento", "pedido": 101, "metodo": "pix"},
    {"tipo": "cancelamento", "pedido": 102, "motivo": "desistência"},
    {"tipo": "login", "usuario": "ana"},
    {"tipo": "pedido", "id": 103},
]

action tratar(e: Vault) -> String:
    match e:
        point {"tipo": "pedido", "id": id, "valor": v} when v bigger 1000:
            yield $"pedido {id}: valor alto ({v}), enviar para revisão"
        point {"tipo": "pedido", "id": id, "valor": v}:
            yield $"pedido {id}: registrado ({v})"
        point {"tipo": "pedido", "id": id}:
            yield $"pedido {id}: SEM VALOR, rejeitado"
        point {"tipo": "pagamento", "pedido": p, "metodo": m}:
            yield $"pedido {p}: pago com {m}"
        point {"tipo": "cancelamento", "pedido": p, "motivo": motivo}:
            yield $"pedido {p}: cancelado ({motivo})"
        default:
            yield $"ignorado: {e["tipo"]}"

cycle e in eventos:
    out tratar(e)`, lang: 'df' },
  {"p": "A ordem dos `point` é a ordem de prioridade: o pedido de valor alto vem antes do pedido comum, e o pedido sem valor vem depois dos dois, para pegar o que nenhum dos anteriores pegou. O `default` garante que um tipo de evento novo, que alguém acrescente no futuro, não derrube o programa."},
  {"h2": "Resumo"},
  {"list": ["`match` testa os `point` de cima para baixo; o primeiro que casa vence.", "Literais e `or` comparam; minúscula captura; `_` ignora; Maiúscula testa o tipo.", "`[a, b, ...resto]` casa com listas; `{\"k\": v}` casa com vaults (de forma parcial); `Record(campos)` casa com records.", "`when` acrescenta uma condição; se falsa, o `match` continua.", "`as nome` liga o valor inteiro.", "Sobre enums, o analisador avisa quando um membro não é tratado."]},
  {"h2": "Para revisar"},
  {"list": ["Por que a ordem dos `point` importa?", "O que acontece com um evento que nenhum `point` casa e não há `default`?", "Como um `when` muda o que um padrão aceita?"]},
  {"h2": "Exercícios"},
  {"list": ["Escreva uma ação que receba um comando como lista (`[\"somar\", a, b]`, `[\"dobrar\", a]`, `[\"zerar\"]`) e devolva o resultado.", "Trate respostas de uma API representadas como vaults: `{\"status\": \"ok\", \"dados\": d}`, `{\"status\": \"erro\", \"codigo\": c}` e qualquer outra forma.", "Use padrões para escrever `soma(lista)` recursiva: a soma de `[]` é zero, a de `[x, ...resto]` é `x + soma(resto)`.", "Acrescente ao avaliador de expressões o operador `\"**\"` e a forma `[\"max\", a, b]`.", "Modele formas geométricas como records (`Circulo(raio)`, `Retangulo(l, a)`, `Triangulo(b, h)`) e escreva `area(forma)` com `match`."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 13 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 11", "desc": "Records e enums", "href": "/docs/livro/11-records-e-enums"}, {"title": "Capítulo 13 →", "desc": "Blueprints: objetos e classes", "href": "/docs/livro/13-blueprints"}]},
];

const headings = [{ id: 'a-ideia', text: "A ideia", level: 2 as const }, { id: 'as-regras-do-match', text: "As regras do match", level: 2 as const }, { id: 'padroes-de-valor', text: "Padrões de valor", level: 2 as const }, { id: 'captura-e-curinga', text: "Captura e curinga", level: 2 as const }, { id: 'padroes-de-tipo', text: "Padrões de tipo", level: 2 as const }, { id: 'guardas-when', text: "Guardas: when", level: 2 as const }, { id: 'padroes-de-sequencia', text: "Padrões de sequência", level: 2 as const }, { id: 'padroes-de-vault', text: "Padrões de vault", level: 2 as const }, { id: 'padroes-de-record', text: "Padrões de record", level: 2 as const }, { id: 'o-apelido-as', text: "O apelido: as", level: 2 as const }, { id: 'exaustividade', text: "Exaustividade", level: 2 as const }, { id: 'um-interpretador-de-expressoes', text: "Um interpretador de expressões", level: 2 as const }, { id: 'na-pratica-rotear-eventos-de-um-sistema', text: "Na prática: rotear eventos de um sistema", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Casamento de padrões"}
      description={"O [capítulo 6, “Decisões”](/docs/livro/06-decisoes) apresentou o match como uma forma de escolher pelo valor."}
      href={"/docs/livro/12-pattern-matching"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
