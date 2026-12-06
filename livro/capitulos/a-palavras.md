# Palavras da linguagem

Este apêndice lista cada palavra com significado especial no DataForge, com uma frase sobre o que ela faz e um exemplo. Os exemplos não foram escritos para este livro: vêm da mesma tabela que alimenta o servidor de linguagem do editor (o texto que aparece ao passar o mouse sobre uma palavra), e cada um foi executado durante a composição, com a saída real abaixo dele.

## As palavras reservadas

São 81 palavras que não podem ser usadas como nome de variável, ação ou campo:

```text
action     adopt      and        as         assert     async
await      bigger     bigger_eq  blueprint  cast       channel
cycle      default    defer      delete     distill    emit
ensure     enum       extends    forge      frame      from
given      guard      halt       handle     in         inspect
is         isnt       lambda     mark       match      monitor
morph      no         not        observe    or         orif
otherwise  out        parallel   perform    persist    point
predict    propagate  pulse      record     recover    relay
retry      root       self       shadow     sift       skip
smaller    smaller_eq spawn      static     steady     step
stream     thread     to         train      trait      trigger
typeof     using      validate   void       wait       when
with       yes        yield
```

`cluster`, `vault` e `range` **não** são reservadas: são funções embutidas, e podem ser usadas como nomes.

## As palavras contextuais

Estas só têm significado especial num lugar específico, e continuam livres como nomes em todo o resto: `abstract`, `after`, `assets`, `augment`, `comptime`, `contract`, `exclusive`, `expects`, `final`, `get`, `ignite`, `internal`, `invariant`, `lazy`, `meta`, `middleware`, `mount`, `opaque`, `operator`, `overload`, `override`, `private`, `promises`, `protected`, `readonly`, `redirect`, `render`, `respond`, `route`, `sealed`, `server`, `set`, `slots`, `type`, `views`, `where`. As de orientação a objetos valem dentro de um `blueprint`; as do Kiln, dentro de um bloco `server`; `type`, `opaque` e `where`, numa declaração de tipo.

## Cada palavra reservada, com um exemplo

### `action`

Declara uma ação.

```dataforge
action somar(a, b):
    yield a + b

out somar(2, 3)
```

### `adopt`

Importa — módulo inteiro, seletivo, ou do Python.

```dataforge
adopt Arcane.Math as M
adopt Arcane.Math.{floor}
out M.sqrt(16), floor(3.9)
```

### `and`

E — devolve o VALOR, não um booleano.

```dataforge
out yes and "segundo", 0 and 9
```

### `as`

Dá um apelido ao que se importa, ou ao erro capturado.

```dataforge
adopt Arcane.Math as M
out M.PI
```

### `assert`

Cobra uma verdade, com mensagem.

```dataforge
x := 42
assert x is 42, "x devia ser 42"
out "passou"
```

### `async`

A chamada COMEÇA o trabalho numa thread e devolve a tarefa.

```dataforge
async action buscar(n):
    yield n * 10

tarefas := [buscar(n) cycle n in [1, 2, 3]]
out await tarefas
```

### `await`

Espera a tarefa terminar e entrega o valor.

```dataforge
async action dobro(n):
    yield n * 2

out await dobro(21)
```

### `bigger`

Maior que.

```dataforge
out 5 bigger 3
```

### `bigger_eq`

Maior ou igual.

```dataforge
out 5 bigger_eq 5
```

### `blueprint`

Declara uma classe, com campos no cabeçalho.

```dataforge
blueprint Ponto(x, y):
    action norma():
        yield sqrt(self.x ** 2 + self.y ** 2)

out (spawn Ponto(3, 4)).norma()
```

### `cast`

Converte explicitamente.

```dataforge
out cast "42" as Integer, cast 3.9 as Integer
```

### `channel`

Fila com trava, para passar valor entre threads.

```dataforge
channel fila
fila.send("oi")
out fila.receive()

// com prazo: espera ate 200 ms pelo proximo item
out fila.receive(200)
```

### `cycle`

Laço — por faixa ou por coleção. A faixa é INCLUSIVA nos dois extremos.

```dataforge
cycle i from 1 to 3:
    out i

cycle nome in ["ana", "bru"]:
    out nome
```

### `default`

O caso que pega o resto.

```dataforge
match "x":
    point 1:
        out "um"
    default:
        out "outro"
```

### `defer`

Adia até a saída da AÇÃO, mesmo com erro.

```dataforge
action processar():
    defer:
        out "limpou"
    out "trabalhou"
    yield "feito"

out processar()
```

### `delete`

Remove uma chave de um vault.

```dataforge
v := {"a": 1, "b": 2}
delete v["a"]
out v
```

### `distill`

Reduz — e o valor inicial vem DEPOIS do corpo.

```dataforge
out [1, 2, 3, 4] >> distill acumulado, v: acumulado + v 0
```

### `emit`

Produz um item sem encerrar — só dentro de 'stream action'.

```dataforge
stream action contar(ate):
    cycle i from 1 to ate:
        emit i

out contar(4).to_cluster()
```

### `ensure`

Roda sempre, com erro ou sem.

```dataforge
monitor:
    out "tentando"
ensure:
    out "sempre roda"
```

### `enum`

Conjunto fechado de valores.

```dataforge
enum Status:
    Ativo
    Inativo := "off"

out Status.Ativo, Status.Inativo.value
```

### `extends`

Herança.

```dataforge
blueprint Animal:
    action som():
        yield "?"

blueprint Cao extends Animal:
    action som():
        yield "au"

out (spawn Cao()).som()
```

### `forge`

Sinônimo de 'spawn' — cria uma instância.

```dataforge
blueprint Caixa(nome):
    action rotulo():
        yield self.nome

c := forge Caixa("livros")
out c.rotulo()
```

### `frame`

Tabela de verdade, do Arcane.Analytics.

```dataforge
t := frame [{"a": 1, "b": 2}, {"a": 3, "b": 4}]
out t.shape()
```

### `from`

O início da faixa, ou a origem de um 'adopt' seletivo.

```dataforge
cycle i from 5 to 7:
    out i

adopt {sqrt} from Arcane.Math
out sqrt(16)
```

### `given`

Condicional — e o ternário, quando usado em expressão.

```dataforge
x := 10
given x bigger 5:
    out "grande"
otherwise:
    out "pequeno"

rotulo := "par" given x % 2 is 0 otherwise "impar"
```

### `guard`

Sai cedo quando a condição NÃO vale.

```dataforge
action dividir(a, b):
    guard b isnt 0 otherwise:
        yield void
    yield a / b

out dividir(10, 2), dividir(1, 0)
```

### `halt`

Sai do laço.

```dataforge
cycle i from 1 to 10:
    given i is 3:
        halt
    out i
```

### `handle`

Captura por TIPO, comparando por herança.

```dataforge
monitor:
    x := 1 / 0
handle DivisionByZeroError as e:
    out e.type
```

### `in`

Pertence a — e também lê da entrada.

```dataforge
out 2 in [1, 2, 3], "a" in {"a": 1}
```

### `inspect`

Imprime mostrando o TIPO junto — para depurar.

```dataforge
x := [1, 2]
inspect x
```

### `is`

Igualdade — o '==' de outras linguagens.

```dataforge
out 2 + 2 is 4, "a" is "a"
```

### `isnt`

Diferença.

```dataforge
out 1 isnt 2
```

### `lambda`

Ação anônima, nas duas formas.

```dataforge
dobro := lambda x: x * 2
soma := lambda a, b => a + b
out dobro(21), soma(1, 2)
```

### `mark`

Aplica um decorador à ação seguinte.

```dataforge
action dobrar(f):
    yield lambda x: f(x) * 2

mark @dobrar
action valor(x):
    yield x

out valor(21)
```

### `match`

Casa por ESTRUTURA, não só por valor.

```dataforge
valor := [1, 2]
match valor:
    point [a, b]:
        out $"par {a},{b}"
    point Integer as n:
        out $"numero {n}"
    default:
        out "outro"
```

### `monitor`

Tenta — e 'monitor' sozinho NÃO engole o erro.

```dataforge
monitor:
    trigger "falhou"
handle e:
    out e.mensagem
```

### `morph`

Transforma — o 'map'.

```dataforge
out [1, 2, 3] >> morph n: n * 10
```

### `no`

Falso — e é palavra reservada, cuidado ao nomear em português.

```dataforge
out no, not no
```

### `not`

Negação.

```dataforge
out not yes, not 0
```

### `observe`

Itera uma fonte reagindo a cada item.

```dataforge
observe x in [1, 2, 3]:
    out x
```

### `or`

Ou — devolve o primeiro verdadeiro.

```dataforge
out "" or "padrao", "primeiro" or "segundo"
```

### `orif`

Senão-se, dentro de um 'given'.

```dataforge
nota := 7
given nota bigger_eq 9:
    out "otimo"
orif nota bigger_eq 7:
    out "bom"
otherwise:
    out "revisar"
```

### `otherwise`

O ramo final de um 'given', ou o 'else' do ternário.

```dataforge
given no:
    out "nunca"
otherwise:
    out "sempre"
```

### `out`

Imprime, separando os valores por espaço.

```dataforge
out "ola", 42, [1, 2]
```

### `parallel`

Roda CADA INSTRUÇÃO do bloco numa thread.

```dataforge
saidas := []
parallel:
    saidas.append(1)
    saidas.append(2)
wait 80
out len(saidas)
```

### `perform`

Roda uma vez antes de testar (do..while).

```dataforge
n := 0
perform:
    out $"rodou com n={n}"
    n += 1
persist n smaller 2
```

### `persist`

Laço enquanto a condição valer (while).

```dataforge
n := 3
persist n bigger 0:
    out n
    n -= 1
```

### `point`

Um caso do 'match' — do específico ao geral.

```dataforge
match 7:
    point 0:
        out "zero"
    point Integer as n:
        out $"inteiro {n}"
```

### `predict`

Prevê com um modelo treinado, ou com uma ação sua.

```dataforge
action meu(linhas):
    yield [l["x"] * 2 cycle l in linhas]

out predict meu using [{"x": 21}]
```

### `propagate`

Repassa para quem chamou o erro que se acabou de pegar.

```dataforge
action f():
    monitor:
        trigger "falhou"
    handle e:
        propagate e

monitor:
    f()
handle e:
    out $"chegou aqui: {e.mensagem}"
```

### `pulse`

Dispara um evento nomeado, com dado opcional.

```dataforge
pulse "pedido.criado", {"id": 7}
out "disparado"
```

### `record`

Estrutura IMUTÁVEL, com igualdade estrutural.

```dataforge
record Ponto:
    x: Integer
    y: Integer

p := Ponto(1, 2)
out p, p with {"y": 9}, p is Ponto(1, 2)
```

### `recover`

O que fazer quando o 'retry' esgota as tentativas.

```dataforge
tentativas := 0
action instavel():
    tentativas += 1
    trigger "indisponivel"

retry 3:
    instavel()
recover e:
    out $"desisti apos {tentativas}: {e.mensagem}"
```

### `relay`

Exporta do arquivo atual.

```dataforge
action somar(a, b):
    yield a + b

relay somar
```

### `retry`

Repete a tentativa quando ela falha.

```dataforge
tentativas := 0
action instavel():
    tentativas += 1
    given tentativas smaller 3:
        trigger "ainda nao"
    yield "ok"

retry 5:
    r := instavel()
out r, tentativas
```

### `root`

O método da mãe, quando a filha o substitui.

```dataforge
blueprint Base:
    action nome():
        yield "base"

blueprint Filha extends Base:
    action nome():
        yield root.nome() + "+filha"

out (spawn Filha()).nome()
```

### `self`

A instância, dentro de um método — sempre explícito.

```dataforge
blueprint Contador(n):
    action mais():
        self.n += 1
        yield self.n

c := spawn Contador(0)
out c.mais(), c.mais()
```

### `shadow`

Declara uma cópia local, escondendo a de fora de propósito.

```dataforge
x := 1
action f():
    shadow x := 99
    yield x

out f(), x
```

### `sift`

Filtra — o 'filter'.

```dataforge
out [1, 2, 3, 4, 5, 6] >> sift n: n % 2 is 0
```

### `skip`

Pula para a próxima volta.

```dataforge
cycle i from 1 to 5:
    given i % 2 is 0:
        skip
    out i
```

### `smaller`

Menor que.

```dataforge
out 3 smaller 5
```

### `smaller_eq`

Menor ou igual.

```dataforge
out 3 smaller_eq 3
```

### `spawn`

Cria uma instância de um blueprint.

```dataforge
blueprint Caixa(nome):
    action rotulo():
        yield self.nome

c := spawn Caixa("livros")
out c.rotulo()
```

### `static`

Membro que pertence ao blueprint, não à instância.

```dataforge
blueprint Config:
    static padrao := "claro"

out Config.padrao
```

### `steady`

Constante — reatribuir é erro.

```dataforge
steady PI := 3.14159
out PI
```

### `step`

O passo do 'cycle from … to'.

```dataforge
cycle i from 0 to 10 step 5:
    out i
```

### `stream`

Generator preguiçoso, inclusive infinito.

```dataforge
stream action fib():
    a := 0
    b := 1
    persist yes:
        emit a
        a, b := b, a + b

out fib().take(6)
```

### `thread`

Roda o bloco numa thread.

```dataforge
adopt Arcane.Time as T
resultados := []
thread:
    resultados.append(1)
wait 50
out len(resultados)
```

### `to`

O fim da faixa do 'cycle', inclusive.

```dataforge
cycle i from 1 to 3:
    out i
```

### `train`

Treina um modelo do Arcane.Cortex.

```dataforge
dados := [{"x": 1.0, "y": 2.0}, {"x": 2.0, "y": 4.0}]
m := train "linear" using {"linhas": dados, "alvo": "y",
                           "colunas": ["x"]}
out predict m using [{"x": 3.0}]
```

### `trait`

Contrato de métodos que um blueprint promete ter.

```dataforge
trait Area:
    action area()

blueprint Quadrado(lado) with Area:
    action area():
        yield self.lado ** 2

out (spawn Quadrado(3)).area()
```

### `trigger`

Levanta um erro — sempre TriggerError, com uma mensagem.

```dataforge
monitor:
    trigger "sem saldo"
handle Error as e:
    out e.mensagem
```

### `typeof`

O tipo, no vocabulário da linguagem.

```dataforge
out typeof(1), typeof("x"), typeof([1]), typeof({"a": 1})
```

### `using`

Liga o 'train'/'predict' aos seus argumentos.

```dataforge
action f(linhas):
    yield len(linhas)

out predict f using [{"a": 1}]
```

### `validate`

Cobra uma condição — como 'assert', mas para dado de entrada.

```dataforge
idade := 30
validate idade bigger 0, "idade precisa ser positiva"
out "idade aceita"
```

### `void`

Ausência de valor.

```dataforge
out void, void ?? "padrao"
```

### `wait`

Dorme pelo número de milissegundos.

```dataforge
wait 10
out "acordou"
```

### `when`

Guarda de um 'point'.

```dataforge
match 150:
    point Integer as n when n bigger 100:
        out "grande"
    default:
        out "normal"
```

### `with`

Copia um record trocando campos — records são imutáveis.

```dataforge
record Ponto:
    x: Integer
    y: Integer

p := Ponto(1, 2)
out p with {"y": 9}, p
```

### `yes`

Verdadeiro.

```dataforge
out yes, typeof(yes)
```

### `yield`

Devolve e ENCERRA a ação — não é o 'yield' do Python.

```dataforge
action primeiro(xs):
    cycle x in xs:
        yield x

out primeiro([7, 8, 9])
```

## Cada palavra contextual, com um exemplo

### `abstract`

Blueprint que não se instancia; a filha completa.

```dataforge
abstract blueprint Forma:
    action area()

blueprint Circulo(r) extends Forma:
    action area():
        yield 3.14159 * self.r ** 2

out (spawn Circulo(2.0)).area()
```

### `after`

Roda DEPOIS da rota, com a resposta pronta em maos.

```dataforge
adopt Kiln

action marcar(req, res):
    res["headers"]["X-Forja"] := "1"
    yield res

server api on 0:
    after marcar
    route GET "/":
        respond "ok"

out Kiln.test(api, "GET", "/")["status"]
```

### `assets`

Serve arquivos de uma pasta sob um caminho publico.

```dataforge
adopt Kiln
adopt Arcane.IO as IO
adopt Arcane.OS as OS

pasta := IO.join(OS.temp_dir(), "df-assets-exemplo")
IO.mkdir(pasta)
IO.write_file(IO.join(pasta, "e.css"), "body{margin:0}")

server site on 0:
    assets "/static" from pasta
    route GET "/":
        respond "raiz"

out Kiln.test(site, "GET", "/static/e.css")["status"]
```

### `augment`

Acrescenta membros a um blueprint que já existe.

```dataforge
blueprint Ponto(x, y):
    action soma():
        yield self.x + self.y

augment Ponto:
    action dobro():
        yield self.soma() * 2

out (spawn Ponto(1, 2)).dobro()
```

### `contract`

Só assinaturas: o que um blueprint promete, sem o como.

```dataforge
contract Repositorio:
    action salvar(item)
    get total() -> Integer

blueprint Memoria with Repositorio:
    itens := []
    action salvar(item):
        self.itens.append(item)
    get total():
        yield len(self.itens)

r := spawn Memoria()
r.salvar("a")
out r.total
```

### `exclusive`

Método que só uma thread roda por vez no mesmo objeto.

```dataforge
blueprint Contador:
    n := 0
    exclusive action somar():
        self.n := self.n + 1

c := spawn Contador()
parallel:
    thread:
        cycle i from 1 to 100:
            c.somar()
    thread:
        cycle i from 1 to 100:
            c.somar()
out c.n   // 200, sempre
```

### `expects`

Pré-condição: o que quem chama precisa garantir.

```dataforge
action raiz(x):
    expects x bigger_eq 0, "x negativo"
    yield sqrt(x)

out raiz(9)
monitor:
    raiz(-1)
handle PreconditionError as e:
    out e.mensagem
```

### `final`

Método que a filha não pode substituir.

```dataforge
blueprint Base:
    final action id():
        yield 1

out (spawn Base()).id()
```

### `get`

Propriedade de leitura, usada sem parênteses.

```dataforge
blueprint Retangulo(largura, altura):
    get area():
        yield self.largura * self.altura

out (spawn Retangulo(3, 4)).area
```

### `ignite`

Acende o forno: e ele que abre o socket e fica atendendo.

```dataforge
adopt Kiln

server site on 0:
    route GET "/":
        respond "oi"

// O exemplo para aqui de proposito: 'ignite' BLOQUEIA, e um
// exemplo que nunca termina nao serve de exemplo. Troque o
// 'no' por 'yes' e o servidor sobe de verdade.
given no:
    ignite site at "0.0.0.0" on 8080

out Kiln.test(site, "GET", "/")["body"]
```

### `internal`

Membro visível só no arquivo que declara o blueprint.

```dataforge
blueprint Conexao:
    internal action bruta():
        yield "sql"

out (spawn Conexao()).bruta()   // ok: mesmo arquivo
```

### `invariant`

Condição que o objeto mantém depois de toda operação pública.

```dataforge
blueprint Conta:
    saldo := 0
    invariant self.saldo bigger_eq 0, "saldo negativo"
    action sacar(v):
        self.saldo -= v

monitor:
    (spawn Conta()).sacar(10)
handle InvariantError as e:
    out e.mensagem
```

### `lazy`

Propriedade calculada na primeira leitura e guardada.

```dataforge
blueprint Relatorio(dados):
    lazy get total():
        out "somando…"
        yield sum(self.dados)

r := spawn Relatorio([1, 2, 3])
out r.total
out r.total   // não soma de novo
```

### `meta`

O blueprint que governa como outros nascem — a metaclasse.

```dataforge
meta blueprint Registro:
    nomes := []
    action on_forge(molde):
        self.nomes.append(typeof(molde))

blueprint Usuario using Registro:
    nome := ""

out spawn Usuario()
```

### `middleware`

Roda ANTES de toda rota — autenticacao, limite, log.

```dataforge
adopt Kiln

server api on 0:
    middleware Kiln.logger()
    route GET "/":
        respond "passou"

out Kiln.test(api, "GET", "/")["body"]
```

### `mount`

Junta outro 'server' sob um prefixo de caminho.

```dataforge
adopt Kiln

server interno on 0:
    route GET "/saude":
        respond "viva"

server principal on 0:
    mount interno at "/admin"
    route GET "/":
        respond "raiz"

out Kiln.test(principal, "GET", "/admin/saude")["body"]
```

### `operator`

Sobrecarrega um operador para o seu tipo.

```dataforge
blueprint Dinheiro(centavos):
    operator + (outro):
        yield spawn Dinheiro(self.centavos + outro.centavos)

total := spawn Dinheiro(150) + spawn Dinheiro(250)
out total.centavos
```

### `overload`

Variantes da mesma ação, escolhidas pela aridade e pelos tipos.

```dataforge
overload action area(r: Float):
    yield 3.14 * r * r

overload action area(largura: Float, altura: Float):
    yield largura * altura

out area(2.0), area(2.0, 3.0)
```

### `override`

Promete que o membro substitui um herdado — e o check confere.

```dataforge
blueprint Animal:
    action som():
        yield "..."

blueprint Gato extends Animal:
    override action som():
        yield "miau"

out (spawn Gato()).som()
```

### `private`

Só dentro do próprio blueprint.

```dataforge
blueprint Conta(saldo):
    private action taxa():
        yield 0.05

    action cobrar():
        yield self.saldo * self.taxa()

out (spawn Conta(100.0)).cobrar()
```

### `promises`

Pós-condição: o que a ação garante ao devolver ('outcome').

```dataforge
action dobro(x):
    promises outcome is x * 2
    yield x + x

out dobro(21)
```

### `protected`

No próprio blueprint e nos herdeiros.

```dataforge
blueprint Base:
    protected action ajudar():
        yield "ok"

blueprint Filha extends Base:
    action usar():
        yield self.ajudar()

out (spawn Filha()).usar()
```

### `readonly`

Campo que só a construção escreve; depois disso não muda.

```dataforge
blueprint Pedido(numero):
    readonly criado_em := 2026

p := spawn Pedido(7)
out p.criado_em
monitor:
    p.criado_em := 2030
handle ReadOnlyFieldError:
    out "recusado"
```

### `redirect`

Manda o visitante para outro caminho — 302 por padrao.

```dataforge
adopt Kiln

server site on 0:
    route GET "/antigo":
        redirect "/novo"
    route GET "/novo":
        respond "cheguei"

r := Kiln.test(site, "GET", "/antigo")
out r["status"], r["headers"]["Location"]
```

### `render`

Desenha um template da pasta de 'views', com os dados do 'with'.

```dataforge
adopt Kiln
adopt Arcane.IO as IO
adopt Arcane.OS as OS

pasta := IO.join(OS.temp_dir(), "df-render-exemplo")
IO.mkdir(pasta)
IO.write_file(IO.join(pasta, "oi.html"), "<h1>{titulo}</h1>")

server site on 0:
    views pasta
    route GET "/":
        render "oi.html" with {"titulo": "Forja"}

out Kiln.test(site, "GET", "/")["body"]
```

### `respond`

Envia a resposta e encerra a rota, como 'yield' encerra uma acao.

```dataforge
adopt Kiln

server api on 0:
    route GET "/texto":
        respond "puro"
    route GET "/dados":
        respond json {"ok": yes}
    route GET "/pagina":
        respond html "<h1>oi</h1>"

out Kiln.test(api, "GET", "/dados")["body"]["ok"]
```

### `route`

Declara uma rota: metodo, caminho e o que responder.

```dataforge
adopt Kiln

server api on 0:
    route GET "/soma/:a/:b":
        respond json {"total": int(params["a"]) + int(params["b"])}

out Kiln.test(api, "GET", "/soma/2/3")["body"]["total"]
```

### `sealed`

Blueprint que só aceita filhas no mesmo arquivo.

```dataforge
abstract sealed blueprint Forma:
    abstract action area()

blueprint Quadrado(lado) extends Forma:
    action area():
        yield self.lado ** 2

out (spawn Quadrado(3)).area()
```

### `server`

Declara a aplicacao web — monta, e nao sobe.

```dataforge
adopt Kiln

server site on 0:
    route GET "/":
        respond "oi"

out Kiln.test(site, "GET", "/")["body"]
```

### `set`

Propriedade de escrita — roda ao atribuir.

```dataforge
blueprint Termometro:
    get c():
        yield self._c ?? 0
    set c(v):
        self._c := v

t := spawn Termometro()
t.c := 25
out t.c
```

### `slots`

Fecha a lista de campos: o que nao esta ali nao pode ser criado.

```dataforge
blueprint Ponto:
    slots x, y
    action setup():
        self.x := 0
        self.y := 0

p := spawn Ponto()
p.x := 3
out p.x

monitor:
    p.z := 9
handle Error as e:
    out "recusou z"
```

### `views`

Diz de qual pasta o 'render' le os templates.

```dataforge
adopt Kiln
adopt Arcane.IO as IO
adopt Arcane.OS as OS

pasta := IO.join(OS.temp_dir(), "df-views-exemplo")
IO.mkdir(pasta)
IO.write_file(IO.join(pasta, "p.html"), "<p>{q}</p>")

server site on 0:
    views pasta
    route GET "/":
        render "p.html" with {"q": "pronto"}

out Kiln.test(site, "GET", "/")["body"]
```

## Tabela de tradução

Para quem vem de outra linguagem, a correspondência das construções mais comuns:

| Conceito | Python / JavaScript | DataForge |
|---|---|---|
| atribuir | `=` | `:=` |
| constante | `const` | `steady` |
| imprimir | `print` / `console.log` | `out` |
| texto interpolado | `f"…{x}"` / `` `…${x}` `` | `$"…{x}"` |
| se / senão-se / senão | `if` / `elif` / `else` | `given` / `orif` / `otherwise` |
| ternário | `a if c else b` / `c ? a : b` | `a given c otherwise b` |
| escolher por valor | `match` / `switch` | `match` / `point` / `default` |
| para | `for i in range(1, 6)` | `cycle i from 1 to 5` |
| para cada | `for x in xs` | `cycle x in xs` |
| enquanto | `while` | `persist` |
| faça enquanto | `do … while` | `perform … persist` |
| sair / próxima volta | `break` / `continue` | `halt` / `skip` |
| função / devolver | `def` / `return` | `action` / `yield` |
| gerador | `yield` | `stream action` / `emit` |
| classe / instanciar | `class` / `new` | `blueprint` / `spawn` |
| registro imutável | `@dataclass(frozen=True)` | `record` |
| interface | `interface` / `Protocol` | `trait` / `contract` |
| este objeto / super | `self` / `super()` | `self` / `root` |
| importar / exportar | `import` / `export` | `adopt` / `relay` |
| tentar / capturar / finalmente | `try` / `except` / `finally` | `monitor` / `handle` / `ensure` |
| lançar | `raise` / `throw` | `trigger` |
| verdadeiro / falso / nulo | `True` / `False` / `None` | `yes` / `no` / `void` |
| divisão inteira | `//` | `~/` |
| decorador | `@deco` | `mark @deco` |
| lambda | `lambda x: …` / `x => …` | `lambda x: …` |
| compreensão | `[x*2 for x in xs if x]` | `[x * 2 cycle x in xs given x]` |
| filtrar / mapear / reduzir | `filter` / `map` / `reduce` | `>> sift` / `>> morph` / `>> distill` |
