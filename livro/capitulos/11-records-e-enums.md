# Records e enums

Os vaults do capítulo {{cap:08-colecoes}} representam bem uma coisa com atributos, mas têm
três fraquezas num programa que cresce. Nada impede escrever
`cliente["emial"]` com erro de digitação: a chave simplesmente não
existe, e o erro aparece longe dali. Nada diz quais campos um cliente
**deve** ter. E nada impede que alguém mude um campo que devia ser fixo.

Este capítulo apresenta dois tipos que você mesmo define e que resolvem
esses problemas. Um **record** é um registro com campos nomeados,
tipados e imutáveis. Um **enum** é um conjunto fechado de valores
possíveis, como os dias da semana ou os estados de um pedido.

## Declarando um record

Um record é declarado com `record`, um nome (com inicial maiúscula, por
convenção) e a lista de campos, cada um com seu tipo:

```dataforge
record Produto:
    nome: String
    preco: Decimal
    estoque: Integer

cafe := Produto("Café torrado 500g", 18.90d, 12)
out cafe
out cafe.nome
out cafe.preco * 2
out typeof(cafe)
```

A declaração cria um **tipo novo**, `Produto`, e uma forma de construí-lo:
chamar o nome do record com os valores dos campos, na ordem em que foram
declarados. Os campos são lidos com ponto (`cafe.nome`), e não com
colchetes.

### Construção nomeada e valores padrão

Os campos podem ser passados pelo nome, em qualquer ordem, o que deixa a
construção legível quando há muitos campos. E um campo pode ter um valor
padrão, que torna o argumento opcional:

```dataforge
record Produto:
    nome: String
    preco: Decimal
    estoque: Integer := 0
    ativo: Boolean := yes

a := Produto("Chá verde", 9.50d)
b := Produto(preco := 4.00d, nome := "Pão de queijo", estoque := 30)
out a
out b
```

### Os tipos são conferidos

Cada campo tem um tipo, e o record confere os valores na construção. Um
erro de digitação no nome de um campo também é recusado, porque o record
sabe quais campos existem:

```dataforge encerra=1
record Produto:
    nome: String
    preco: Decimal

p := Produto("Café", 18.90d)
out p.preco
out p.prco
```

A mensagem lista os campos que existem, e o analisador estático acusa o
mesmo erro antes de rodar, com a sugestão do nome certo. Essa é a
diferença prática mais importante entre um record e um vault: no vault,
`p["prco"]` é só uma chave que não existe; no record, é um erro que o
analisador prova.

## Imutabilidade

Um record não muda depois de criado. Tentar escrever num campo é um erro:

```dataforge encerra=1
record Ponto:
    x: Integer
    y: Integer

p := Ponto(3, 4)
p.x := 10
```

Para "mudar" um record, cria-se outro, igual ao original exceto nos
campos indicados. A forma é `with`:

```dataforge
record Ponto:
    x: Integer
    y: Integer

p := Ponto(3, 4)
q := p with {"x": 10}
out p, q
```

Por que imutável? Porque um valor que não muda pode ser compartilhado
sem medo. Uma ação que recebe um `Ponto` não pode alterá-lo por baixo de
quem chamou; um `Ponto` guardado numa lista continua o mesmo para sempre;
um `Ponto` pode ser chave de vault. Muitos defeitos difíceis de encontrar
vêm de um objeto modificado num lugar e lido em outro, e um record
elimina essa classe inteira de defeitos.

## Igualdade estrutural

Dois records do mesmo tipo com os mesmos valores são **iguais**, mesmo
sendo valores criados separadamente. Isso se chama **igualdade
estrutural**:

```dataforge
record Ponto:
    x: Integer
    y: Integer

out Ponto(1, 2) is Ponto(1, 2)
out Ponto(1, 2) is Ponto(2, 1)
visitados := {Ponto(0, 0): "origem", Ponto(5, 5): "destino"}
out visitados[Ponto(5, 5)]
```

## Métodos

Um record pode ter **métodos**: ações declaradas dentro dele, que
recebem o próprio record como `self`. Eles colocam o comportamento ao
lado dos dados a que se referem:

```dataforge
record Retangulo:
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
out Retangulo(2.0, 2.0).quadrado()
```

Dentro de um método, `self` é obrigatório para chegar aos campos.
Escrever `largura` em vez de `self.largura` procuraria uma variável com
esse nome fora do record.

### Como um record se imprime

Por padrão, um record se imprime com o nome do tipo e os campos. Um
método `toString` muda isso:

```dataforge
record Dinheiro:
    centavos: Integer

    action toString():
        reais := self.centavos ~/ 100
        resto := self.centavos % 100
        yield $"R$ {reais},{resto:02d}"

preco := Dinheiro(1990)
out preco
out $"Total: {preco}"
```

`toString` é usado por `out`, pela interpolação e por `str`.

### Métodos que "modificam"

Como o record é imutável, um método que representa uma mudança devolve
um record novo:

```dataforge
record Conta:
    titular: String
    saldo: Decimal

    action depositar(valor):
        yield self with {"saldo": self.saldo + valor}

c1 := Conta("Ana", 100.00d)
c2 := c1.depositar(50.00d)
c3 := c2.depositar(25.50d)
out c1.saldo, c2.saldo, c3.saldo
```

O histórico fica preservado: `c1` continua valendo o que valia. Esse
estilo é o padrão em programação funcional, e tem uma vantagem que
aparece em sistemas concorrentes (capítulo {{cap:25-concorrencia}}): várias tarefas podem ler
o mesmo record sem nenhuma sincronização.

## Desestruturação de records

As chaves da desestruturação funcionam com records, pelo nome dos
campos:

```dataforge
record Pessoa:
    nome: String
    idade: Integer
    cidade: String

ana := Pessoa("Ana", 31, "Recife")
{nome, cidade} := ana
out nome, "-", cidade
```

## Records genéricos

Um record pode ter **parâmetros de tipo**, para descrever uma forma que
serve a vários tipos de conteúdo:

```dataforge
record Par<A, B>:
    primeiro: A
    segundo: B

    action trocado():
        yield Par(self.segundo, self.primeiro)

p := Par("idade", 31)
out p, p.trocado()
```

O capítulo {{cap:15-tipos}} explica os genéricos em detalhe.

## Enums

Muitos valores de um programa vêm de um conjunto **fechado**: o estado de
um pedido (aberto, pago, enviado, entregue, cancelado), a forma de
pagamento, o nível de um log. Representá-los com textos soltos (`"pago"`)
convida ao erro: `"Pago"`, `"PAGO"` e `"pgo"` são textos válidos, e
nenhum deles é um estado. Um **enum** declara a lista de valores
possíveis, e nenhum outro existe:

```dataforge
enum Estado:
    Aberto
    Pago
    Enviado
    Entregue
    Cancelado

pedido := Estado.Pago
out pedido
out pedido is Estado.Pago
out pedido.name, pedido.index
out typeof(pedido)
```

Cada membro tem um nome (`.name`), uma posição (`.index`, a partir do
zero) e um valor (`.value`, que por padrão é o próprio nome). Um membro
inexistente é um erro, e não um texto qualquer:

```dataforge encerra=1
enum Estado:
    Aberto
    Pago

out Estado.Pgo
```

### Valores associados

Um membro pode ter um valor explícito, útil quando o enum precisa
conversar com o mundo de fora (um código num banco de dados, uma sigla
numa API):

```dataforge
enum Pagamento:
    Pix := "PIX"
    Cartao := "CC"
    Boleto := "BOL"

forma := Pagamento.Cartao
out forma.name, forma.value
out Pagamento.from_value("BOL")
out Pagamento.from_name("Pix")
out Pagamento.from_value("XYZ")
```

`from_value` e `from_name` convertem de volta, e devolvem `void` quando
não há membro correspondente, o que permite tratar uma entrada inválida
com `??`.

### Percorrer e consultar

O enum sabe listar os seus membros:

```dataforge
enum Prioridade:
    Baixa
    Media
    Alta
    Urgente

out Prioridade.names()
out Prioridade.count()
out Prioridade.has("Alta"), Prioridade.has("Critica")
cycle p in Prioridade.members():
    out p.index, p.name
```

### Métodos em enums

Como os records, um enum pode ter métodos. Dentro deles, `self` é o
membro:

```dataforge
enum Estado:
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
    out $"{e.rotulo():<10} cancelável? {e.pode_cancelar()}"
```

### Enums e `match`

Enums e `match` se completam. Cada `point` trata um membro, e o
analisador estático confere se **todos** foram tratados: esquecer um
membro gera um aviso, o que é exatamente o que se quer quando alguém
acrescenta um estado novo ao enum meses depois.

```dataforge
enum Semaforo:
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
    s := proximo(s)
```

## Record, enum ou vault?

| Situação | Use |
|---|---|
| uma coisa com campos conhecidos, que não muda | `record` |
| um valor entre opções fixas | `enum` |
| dados cuja forma só se conhece em execução (JSON de uma API, uma linha de CSV) | `Vault` |
| uma coisa com estado que muda e comportamento | `blueprint` (capítulo {{cap:13-blueprints}}) |

Uma regra prática: dados que **chegam** de fora costumam entrar como
vault, e são convertidos em records logo na fronteira, depois de
validados. Do meio do programa em diante, todo mundo trabalha com
records, e o analisador confere cada acesso.

```dataforge
record Cliente:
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
out c.email
```

## Na prática: records como linhas de dados

Um vault serve para uma linha de dados, mas não diz que campos ela tem:
um erro de digitação numa chave só aparece na hora de ler. Um `record`
declara os campos uma vez, confere-os na criação e pode carregar os
cálculos que pertencem à linha:

```dataforge
enum Canal:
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
out vendas[2].total(), corrigida.total()
```

O `enum` garante que o canal só pode ser um dos três: um `"site "` com
espaço, que num vault passaria e criaria um quarto canal fantasma, aqui é
impossível. E a imutabilidade do record transforma uma correção num valor
novo, o que mantém o original disponível para auditoria.

## Resumo

- `record Nome:` declara campos tipados; constrói-se por posição ou por
  nome; campos podem ter padrão.
- Records são imutáveis: `r with {"campo": v}` cria uma cópia alterada.
- A igualdade é estrutural, e records podem ser chaves de vault.
- Métodos recebem o record como `self`; `toString` define a impressão.
- `enum Nome:` declara um conjunto fechado; membros têm `.name`,
  `.value` e `.index`; `from_name` e `from_value` convertem.
- `match` sobre um enum é conferido quanto a membros esquecidos.

## Para revisar

1. O que um record garante que um vault não garante?
2. Por que `with` cria um record novo em vez de alterar o original?
3. Que erro um `enum` impede que uma coluna de texto permitiria?

## Exercícios

1. Declare um record `Livro` (título, autor, ano, páginas) com um método
   `idade()` que diga quantos anos o livro tem em 2026.
2. Crie uma lista de três livros e imprima o mais antigo.
3. Declare um enum `DiaDaSemana` e um método `fim_de_semana()`.
4. Escreva um record `Temperatura` em Celsius com métodos que devolvam
   o valor em Fahrenheit e em Kelvin, e um `toString` com o símbolo °C.
5. Modele um pedido com um record (número, cliente, itens, estado) e um
   enum de estados. Escreva `avancar(pedido)` que devolva o pedido no
   estado seguinte, usando `with`.
