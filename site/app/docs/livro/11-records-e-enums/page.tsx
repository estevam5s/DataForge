// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Records e enums",
  description: "Os vaults do [capítulo 8, “Coleções”](/docs/livro/08-colecoes) representam bem uma coisa com atributos, mas têm três fraquezas num programa que cresce.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 11 · Parte II · Estruturando programas* — do livro [DataForge: a linguagem de programação](/docs/livro), página 176 do PDF."},
  {"p": "Os vaults do [capítulo 8, “Coleções”](/docs/livro/08-colecoes) representam bem uma coisa com atributos, mas têm três fraquezas num programa que cresce. Nada impede escrever `cliente[\"emial\"]` com erro de digitação: a chave simplesmente não existe, e o erro aparece longe dali. Nada diz quais campos um cliente **deve** ter. E nada impede que alguém mude um campo que devia ser fixo."},
  {"p": "Este capítulo apresenta dois tipos que você mesmo define e que resolvem esses problemas. Um **record** é um registro com campos nomeados, tipados e imutáveis. Um **enum** é um conjunto fechado de valores possíveis, como os dias da semana ou os estados de um pedido."},
  {"h2": "Declarando um record"},
  {"p": "Um record é declarado com `record`, um nome (com inicial maiúscula, por convenção) e a lista de campos, cada um com seu tipo:"},
  { code: `record Produto:
    nome: String
    preco: Decimal
    estoque: Integer

cafe := Produto("Café torrado 500g", 18.90d, 12)
out cafe
out cafe.nome
out cafe.preco * 2
out typeof(cafe)`, lang: 'df' },
  {"p": "A declaração cria um **tipo novo**, `Produto`, e uma forma de construí-lo: chamar o nome do record com os valores dos campos, na ordem em que foram declarados. Os campos são lidos com ponto (`cafe.nome`), e não com colchetes."},
  {"h3": "Construção nomeada e valores padrão"},
  {"p": "Os campos podem ser passados pelo nome, em qualquer ordem, o que deixa a construção legível quando há muitos campos. E um campo pode ter um valor padrão, que torna o argumento opcional:"},
  { code: `record Produto:
    nome: String
    preco: Decimal
    estoque: Integer := 0
    ativo: Boolean := yes

a := Produto("Chá verde", 9.50d)
b := Produto(preco := 4.00d, nome := "Pão de queijo", estoque := 30)
out a
out b`, lang: 'df' },
  {"h3": "Os tipos são conferidos"},
  {"p": "Cada campo tem um tipo, e o record confere os valores na construção. Um erro de digitação no nome de um campo também é recusado, porque o record sabe quais campos existem:"},
  { code: `record Produto:
    nome: String
    preco: Decimal

p := Produto("Café", 18.90d)
out p.preco
out p.prco`, lang: 'df', title: `encerra com 1` },
  {"p": "A mensagem lista os campos que existem, e o analisador estático acusa o mesmo erro antes de rodar, com a sugestão do nome certo. Essa é a diferença prática mais importante entre um record e um vault: no vault, `p[\"prco\"]` é só uma chave que não existe; no record, é um erro que o analisador prova."},
  {"h2": "Imutabilidade"},
  {"p": "Um record não muda depois de criado. Tentar escrever num campo é um erro:"},
  { code: `record Ponto:
    x: Integer
    y: Integer

p := Ponto(3, 4)
p.x := 10`, lang: 'df', title: `encerra com 1` },
  {"p": "Para \"mudar\" um record, cria-se outro, igual ao original exceto nos campos indicados. A forma é `with`:"},
  { code: `record Ponto:
    x: Integer
    y: Integer

p := Ponto(3, 4)
q := p with {"x": 10}
out p, q`, lang: 'df' },
  {"p": "Por que imutável? Porque um valor que não muda pode ser compartilhado sem medo. Uma ação que recebe um `Ponto` não pode alterá-lo por baixo de quem chamou; um `Ponto` guardado numa lista continua o mesmo para sempre; um `Ponto` pode ser chave de vault. Muitos defeitos difíceis de encontrar vêm de um objeto modificado num lugar e lido em outro, e um record elimina essa classe inteira de defeitos."},
  {"h2": "Igualdade estrutural"},
  {"p": "Dois records do mesmo tipo com os mesmos valores são **iguais**, mesmo sendo valores criados separadamente. Isso se chama **igualdade estrutural**:"},
  { code: `record Ponto:
    x: Integer
    y: Integer

out Ponto(1, 2) is Ponto(1, 2)
out Ponto(1, 2) is Ponto(2, 1)
visitados := {Ponto(0, 0): "origem", Ponto(5, 5): "destino"}
out visitados[Ponto(5, 5)]`, lang: 'df' },
  {"h2": "Métodos"},
  {"p": "Um record pode ter **métodos**: ações declaradas dentro dele, que recebem o próprio record como `self`. Eles colocam o comportamento ao lado dos dados a que se referem:"},
  { code: `record Retangulo:
    largura: Float
    altura: Float

    action area():
        yield self.largura * self.altura

    action perimetro():
        yield 2 * (self.largura + self.altura)

    action quadrado():
        yield self.largura is self.altura

r := Retangulo(3.0, 4.5)
out r.area(), r.perimetro(), r.quadrado()
out Retangulo(2.0, 2.0).quadrado()`, lang: 'df' },
  {"p": "Dentro de um método, `self` é obrigatório para chegar aos campos. Escrever `largura` em vez de `self.largura` procuraria uma variável com esse nome fora do record."},
  {"h3": "Como um record se imprime"},
  {"p": "Por padrão, um record se imprime com o nome do tipo e os campos. Um método `toString` muda isso:"},
  { code: `record Dinheiro:
    centavos: Integer

    action toString():
        reais := self.centavos ~/ 100
        resto := self.centavos % 100
        yield $"R$ {reais},{resto:02d}"

preco := Dinheiro(1990)
out preco
out $"Total: {preco}"`, lang: 'df' },
  {"p": "`toString` é usado por `out`, pela interpolação e por `str`."},
  {"h3": "Métodos que \"modificam\""},
  {"p": "Como o record é imutável, um método que representa uma mudança devolve um record novo:"},
  { code: `record Conta:
    titular: String
    saldo: Decimal

    action depositar(valor):
        yield self with {"saldo": self.saldo + valor}

c1 := Conta("Ana", 100.00d)
c2 := c1.depositar(50.00d)
c3 := c2.depositar(25.50d)
out c1.saldo, c2.saldo, c3.saldo`, lang: 'df' },
  {"p": "O histórico fica preservado: `c1` continua valendo o que valia. Esse estilo é o padrão em programação funcional, e tem uma vantagem que aparece em sistemas concorrentes ([capítulo 25, “Concorrência e paralelismo”](/docs/livro/25-concorrencia)): várias tarefas podem ler o mesmo record sem nenhuma sincronização."},
  {"h2": "Desestruturação de records"},
  {"p": "As chaves da desestruturação funcionam com records, pelo nome dos campos:"},
  { code: `record Pessoa:
    nome: String
    idade: Integer
    cidade: String

ana := Pessoa("Ana", 31, "Recife")
{nome, cidade} := ana
out nome, "-", cidade`, lang: 'df' },
  {"h2": "Records genéricos"},
  {"p": "Um record pode ter **parâmetros de tipo**, para descrever uma forma que serve a vários tipos de conteúdo:"},
  { code: `record Par<A, B>:
    primeiro: A
    segundo: B

    action trocado():
        yield Par(self.segundo, self.primeiro)

p := Par("idade", 31)
out p, p.trocado()`, lang: 'df' },
  {"p": "O [capítulo 15, “O sistema de tipos”](/docs/livro/15-tipos) explica os genéricos em detalhe."},
  {"h2": "Enums"},
  {"p": "Muitos valores de um programa vêm de um conjunto **fechado**: o estado de um pedido (aberto, pago, enviado, entregue, cancelado), a forma de pagamento, o nível de um log. Representá-los com textos soltos (`\"pago\"`) convida ao erro: `\"Pago\"`, `\"PAGO\"` e `\"pgo\"` são textos válidos, e nenhum deles é um estado. Um **enum** declara a lista de valores possíveis, e nenhum outro existe:"},
  { code: `enum Estado:
    Aberto
    Pago
    Enviado
    Entregue
    Cancelado

pedido := Estado.Pago
out pedido
out pedido is Estado.Pago
out pedido.name, pedido.index
out typeof(pedido)`, lang: 'df' },
  {"p": "Cada membro tem um nome (`.name`), uma posição (`.index`, a partir do zero) e um valor (`.value`, que por padrão é o próprio nome). Um membro inexistente é um erro, e não um texto qualquer:"},
  { code: `enum Estado:
    Aberto
    Pago

out Estado.Pgo`, lang: 'df', title: `encerra com 1` },
  {"h3": "Valores associados"},
  {"p": "Um membro pode ter um valor explícito, útil quando o enum precisa conversar com o mundo de fora (um código num banco de dados, uma sigla numa API):"},
  { code: `enum Pagamento:
    Pix := "PIX"
    Cartao := "CC"
    Boleto := "BOL"

forma := Pagamento.Cartao
out forma.name, forma.value
out Pagamento.from_value("BOL")
out Pagamento.from_name("Pix")
out Pagamento.from_value("XYZ")`, lang: 'df' },
  {"p": "`from_value` e `from_name` convertem de volta, e devolvem `void` quando não há membro correspondente, o que permite tratar uma entrada inválida com `??`."},
  {"h3": "Percorrer e consultar"},
  {"p": "O enum sabe listar os seus membros:"},
  { code: `enum Prioridade:
    Baixa
    Media
    Alta
    Urgente

out Prioridade.names()
out Prioridade.count()
out Prioridade.has("Alta"), Prioridade.has("Critica")
cycle p in Prioridade.members():
    out p.index, p.name`, lang: 'df' },
  {"h3": "Métodos em enums"},
  {"p": "Como os records, um enum pode ter métodos. Dentro deles, `self` é o membro:"},
  { code: `enum Estado:
    Aberto
    Pago
    Enviado
    Entregue
    Cancelado

    action pode_cancelar():
        yield self is Estado.Aberto or self is Estado.Pago

    action rotulo():
        yield self.name.lower()

cycle e in Estado.members():
    out $"{e.rotulo():<10} cancelável? {e.pode_cancelar()}"`, lang: 'df' },
  {"h3": "Enums e match"},
  {"p": "Enums e `match` se completam. Cada `point` trata um membro, e o analisador estático confere se **todos** foram tratados: esquecer um membro gera um aviso, o que é exatamente o que se quer quando alguém acrescenta um estado novo ao enum meses depois."},
  { code: `enum Semaforo:
    Verde
    Amarelo
    Vermelho

action proximo(s):
    match s:
        point Semaforo.Verde:
            yield Semaforo.Amarelo
        point Semaforo.Amarelo:
            yield Semaforo.Vermelho
        point Semaforo.Vermelho:
            yield Semaforo.Verde

s := Semaforo.Verde
cycle i from 1 to 4:
    out s.name
    s := proximo(s)`, lang: 'df' },
  {"h2": "Record, enum ou vault?"},
  {"table": {"head": ["Situação", "Use"], "rows": [["uma coisa com campos conhecidos, que não muda", "`record`"], ["um valor entre opções fixas", "`enum`"], ["dados cuja forma só se conhece em execução (JSON de uma API, uma linha de CSV)", "`Vault`"], ["uma coisa com estado que muda e comportamento", "`blueprint` ([capítulo 13, “Blueprints: objetos e classes”](/docs/livro/13-blueprints))"]]}},
  {"p": "Uma regra prática: dados que **chegam** de fora costumam entrar como vault, e são convertidos em records logo na fronteira, depois de validados. Do meio do programa em diante, todo mundo trabalha com records, e o analisador confere cada acesso."},
  { code: `record Cliente:
    nome: String
    email: String
    idade: Integer

action cliente_de(dados):
    guard "nome" in dados and "email" in dados, "cliente incompleto"
    yield Cliente(dados["nome"].strip(), dados["email"].lower(),
                  int(dados["idade"] ?? "0"))

entrada := {"nome": " Ana Souza ", "email": "ANA@Exemplo.com",
            "idade": "31"}
c := cliente_de(entrada)
out c
out c.email`, lang: 'df' },
  {"h2": "Na prática: records como linhas de dados"},
  {"p": "Um vault serve para uma linha de dados, mas não diz que campos ela tem: um erro de digitação numa chave só aparece na hora de ler. Um `record` declara os campos uma vez, confere-os na criação e pode carregar os cálculos que pertencem à linha:"},
  { code: `enum Canal:
    Loja
    Site
    Telefone

record Venda:
    id: Integer
    canal: Canal
    qtd: Integer
    preco: Float

    action total():
        yield self.qtd * self.preco

vendas := [Venda(1, Canal.Loja, 2, 30.0), Venda(2, Canal.Site, 1, 120.0),
           Venda(3, Canal.Site, 5, 12.5), Venda(4, Canal.Telefone, 3, 40.0)]

cycle c in [Canal.Loja, Canal.Site, Canal.Telefone]:
    do_canal := [v cycle v in vendas given v.canal is c]
    soma := sum([v.total() cycle v in do_canal])
    out $"{c.name:<9} {len(do_canal)} venda(s)  R$ {soma:.2f}"

// uma correção não altera a venda original: cria outra
corrigida := vendas[2] with {"preco": 11.9}
out vendas[2].total(), corrigida.total()`, lang: 'df' },
  {"p": "O `enum` garante que o canal só pode ser um dos três: um `\"site \"` com espaço, que num vault passaria e criaria um quarto canal fantasma, aqui é impossível. E a imutabilidade do record transforma uma correção num valor novo, o que mantém o original disponível para auditoria."},
  {"h2": "Resumo"},
  {"list": ["`record Nome:` declara campos tipados; constrói-se por posição ou por nome; campos podem ter padrão.", "Records são imutáveis: `r with {\"campo\": v}` cria uma cópia alterada.", "A igualdade é estrutural, e records podem ser chaves de vault.", "Métodos recebem o record como `self`; `toString` define a impressão.", "`enum Nome:` declara um conjunto fechado; membros têm `.name`, `.value` e `.index`; `from_name` e `from_value` convertem.", "`match` sobre um enum é conferido quanto a membros esquecidos."]},
  {"h2": "Para revisar"},
  {"list": ["O que um record garante que um vault não garante?", "Por que `with` cria um record novo em vez de alterar o original?", "Que erro um `enum` impede que uma coluna de texto permitiria?"]},
  {"h2": "Exercícios"},
  {"list": ["Declare um record `Livro` (título, autor, ano, páginas) com um método `idade()` que diga quantos anos o livro tem em 2026.", "Crie uma lista de três livros e imprima o mais antigo.", "Declare um enum `DiaDaSemana` e um método `fim_de_semana()`.", "Escreva um record `Temperatura` em Celsius com métodos que devolvam o valor em Fahrenheit e em Kelvin, e um `toString` com o símbolo °C.", "Modele um pedido com um record (número, cliente, itens, estado) e um enum de estados. Escreva `avancar(pedido)` que devolva o pedido no estado seguinte, usando `with`."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 19 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 10", "desc": "Erros", "href": "/docs/livro/10-erros"}, {"title": "Capítulo 12 →", "desc": "Casamento de padrões", "href": "/docs/livro/12-pattern-matching"}]},
];

const headings = [{ id: 'declarando-um-record', text: "Declarando um record", level: 2 as const }, { id: 'construcao-nomeada-e-valores-padrao', text: "Construção nomeada e valores padrão", level: 3 as const }, { id: 'os-tipos-sao-conferidos', text: "Os tipos são conferidos", level: 3 as const }, { id: 'imutabilidade', text: "Imutabilidade", level: 2 as const }, { id: 'igualdade-estrutural', text: "Igualdade estrutural", level: 2 as const }, { id: 'metodos', text: "Métodos", level: 2 as const }, { id: 'como-um-record-se-imprime', text: "Como um record se imprime", level: 3 as const }, { id: 'metodos-que-modificam', text: "Métodos que \"modificam\"", level: 3 as const }, { id: 'desestruturacao-de-records', text: "Desestruturação de records", level: 2 as const }, { id: 'records-genericos', text: "Records genéricos", level: 2 as const }, { id: 'enums', text: "Enums", level: 2 as const }, { id: 'valores-associados', text: "Valores associados", level: 3 as const }, { id: 'percorrer-e-consultar', text: "Percorrer e consultar", level: 3 as const }, { id: 'metodos-em-enums', text: "Métodos em enums", level: 3 as const }, { id: 'enums-e-match', text: "Enums e match", level: 3 as const }, { id: 'record-enum-ou-vault', text: "Record, enum ou vault?", level: 2 as const }, { id: 'na-pratica-records-como-linhas-de-dados', text: "Na prática: records como linhas de dados", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Records e enums"}
      description={"Os vaults do [capítulo 8, “Coleções”](/docs/livro/08-colecoes) representam bem uma coisa com atributos, mas têm três fraquezas num programa que cresce."}
      href={"/docs/livro/11-records-e-enums"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
