// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Palavras da linguagem",
  description: "Este apêndice lista cada palavra com significado especial no DataForge, com uma frase sobre o que ela faz e um exemplo.",
};

const blocos: Bloco[] = [
  {"p": "*Apêndice A* — do livro [DataForge: a linguagem de programação](/docs/livro), página 579 do PDF."},
  {"p": "Este apêndice lista cada palavra com significado especial no DataForge, com uma frase sobre o que ela faz e um exemplo. Os exemplos não foram escritos para este livro: vêm da mesma tabela que alimenta o servidor de linguagem do editor (o texto que aparece ao passar o mouse sobre uma palavra), e cada um foi executado durante a composição, com a saída real abaixo dele."},
  {"h2": "As palavras reservadas"},
  {"p": "São 81 palavras que não podem ser usadas como nome de variável, ação ou campo:"},
  { code: `action     adopt      and        as         assert     async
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
with       yes        yield`, lang: 'text' },
  {"p": "`cluster`, `vault` e `range` **não** são reservadas: são funções embutidas, e podem ser usadas como nomes."},
  {"h2": "As palavras contextuais"},
  {"p": "Estas só têm significado especial num lugar específico, e continuam livres como nomes em todo o resto: `abstract`, `after`, `assets`, `augment`, `comptime`, `contract`, `exclusive`, `expects`, `final`, `get`, `ignite`, `internal`, `invariant`, `lazy`, `meta`, `middleware`, `mount`, `opaque`, `operator`, `overload`, `override`, `private`, `promises`, `protected`, `readonly`, `redirect`, `render`, `respond`, `route`, `sealed`, `server`, `set`, `slots`, `type`, `views`, `where`. As de orientação a objetos valem dentro de um `blueprint`; as do Kiln, dentro de um bloco `server`; `type`, `opaque` e `where`, numa declaração de tipo."},
  {"h2": "Cada palavra reservada, com um exemplo"},
  {"h3": "action"},
  {"p": "Declara uma ação."},
  { code: `action somar(a, b):
    yield a + b

out somar(2, 3)`, lang: 'df' },
  {"h3": "adopt"},
  {"p": "Importa — módulo inteiro, seletivo, ou do Python."},
  { code: `adopt Arcane.Math as M
adopt Arcane.Math.{floor}
out M.sqrt(16), floor(3.9)`, lang: 'df' },
  {"h3": "and"},
  {"p": "E — devolve o VALOR, não um booleano."},
  { code: `out yes and "segundo", 0 and 9`, lang: 'df' },
  {"h3": "as"},
  {"p": "Dá um apelido ao que se importa, ou ao erro capturado."},
  { code: `adopt Arcane.Math as M
out M.PI`, lang: 'df' },
  {"h3": "assert"},
  {"p": "Cobra uma verdade, com mensagem."},
  { code: `x := 42
assert x is 42, "x devia ser 42"
out "passou"`, lang: 'df' },
  {"h3": "async"},
  {"p": "A chamada COMEÇA o trabalho numa thread e devolve a tarefa."},
  { code: `async action buscar(n):
    yield n * 10

tarefas := [buscar(n) cycle n in [1, 2, 3]]
out await tarefas`, lang: 'df' },
  {"h3": "await"},
  {"p": "Espera a tarefa terminar e entrega o valor."},
  { code: `async action dobro(n):
    yield n * 2

out await dobro(21)`, lang: 'df' },
  {"h3": "bigger"},
  {"p": "Maior que."},
  { code: `out 5 bigger 3`, lang: 'df' },
  {"h3": "bigger_eq"},
  {"p": "Maior ou igual."},
  { code: `out 5 bigger_eq 5`, lang: 'df' },
  {"h3": "blueprint"},
  {"p": "Declara uma classe, com campos no cabeçalho."},
  { code: `blueprint Ponto(x, y):
    action norma():
        yield sqrt(self.x ** 2 + self.y ** 2)

out (spawn Ponto(3, 4)).norma()`, lang: 'df' },
  {"h3": "cast"},
  {"p": "Converte explicitamente."},
  { code: `out cast "42" as Integer, cast 3.9 as Integer`, lang: 'df' },
  {"h3": "channel"},
  {"p": "Fila com trava, para passar valor entre threads."},
  { code: `channel fila
fila.send("oi")
out fila.receive()

// com prazo: espera ate 200 ms pelo proximo item
out fila.receive(200)`, lang: 'df' },
  {"h3": "cycle"},
  {"p": "Laço — por faixa ou por coleção. A faixa é INCLUSIVA nos dois extremos."},
  { code: `cycle i from 1 to 3:
    out i

cycle nome in ["ana", "bru"]:
    out nome`, lang: 'df' },
  {"h3": "default"},
  {"p": "O caso que pega o resto."},
  { code: `match "x":
    point 1:
        out "um"
    default:
        out "outro"`, lang: 'df' },
  {"h3": "defer"},
  {"p": "Adia até a saída da AÇÃO, mesmo com erro."},
  { code: `action processar():
    defer:
        out "limpou"
    out "trabalhou"
    yield "feito"

out processar()`, lang: 'df' },
  {"h3": "delete"},
  {"p": "Remove uma chave de um vault."},
  { code: `v := {"a": 1, "b": 2}
delete v["a"]
out v`, lang: 'df' },
  {"h3": "distill"},
  {"p": "Reduz — e o valor inicial vem DEPOIS do corpo."},
  { code: `out [1, 2, 3, 4] >> distill acumulado, v: acumulado + v 0`, lang: 'df' },
  {"h3": "emit"},
  {"p": "Produz um item sem encerrar — só dentro de 'stream action'."},
  { code: `stream action contar(ate):
    cycle i from 1 to ate:
        emit i

out contar(4).to_cluster()`, lang: 'df' },
  {"h3": "ensure"},
  {"p": "Roda sempre, com erro ou sem."},
  { code: `monitor:
    out "tentando"
ensure:
    out "sempre roda"`, lang: 'df' },
  {"h3": "enum"},
  {"p": "Conjunto fechado de valores."},
  { code: `enum Status:
    Ativo
    Inativo := "off"

out Status.Ativo, Status.Inativo.value`, lang: 'df' },
  {"h3": "extends"},
  {"p": "Herança."},
  { code: `blueprint Animal:
    action som():
        yield "?"

blueprint Cao extends Animal:
    action som():
        yield "au"

out (spawn Cao()).som()`, lang: 'df' },
  {"h3": "forge"},
  {"p": "Sinônimo de 'spawn' — cria uma instância."},
  { code: `blueprint Caixa(nome):
    action rotulo():
        yield self.nome

c := forge Caixa("livros")
out c.rotulo()`, lang: 'df' },
  {"h3": "frame"},
  {"p": "Tabela de verdade, do Arcane.Analytics."},
  { code: `t := frame [{"a": 1, "b": 2}, {"a": 3, "b": 4}]
out t.shape()`, lang: 'df' },
  {"h3": "from"},
  {"p": "O início da faixa, ou a origem de um 'adopt' seletivo."},
  { code: `cycle i from 5 to 7:
    out i

adopt {sqrt} from Arcane.Math
out sqrt(16)`, lang: 'df' },
  {"h3": "given"},
  {"p": "Condicional — e o ternário, quando usado em expressão."},
  { code: `x := 10
given x bigger 5:
    out "grande"
otherwise:
    out "pequeno"

rotulo := "par" given x % 2 is 0 otherwise "impar"`, lang: 'df' },
  {"h3": "guard"},
  {"p": "Sai cedo quando a condição NÃO vale."},
  { code: `action dividir(a, b):
    guard b isnt 0 otherwise:
        yield void
    yield a / b

out dividir(10, 2), dividir(1, 0)`, lang: 'df' },
  {"h3": "halt"},
  {"p": "Sai do laço."},
  { code: `cycle i from 1 to 10:
    given i is 3:
        halt
    out i`, lang: 'df' },
  {"h3": "handle"},
  {"p": "Captura por TIPO, comparando por herança."},
  { code: `monitor:
    x := 1 / 0
handle DivisionByZeroError as e:
    out e.type`, lang: 'df' },
  {"h3": "in"},
  {"p": "Pertence a — e também lê da entrada."},
  { code: `out 2 in [1, 2, 3], "a" in {"a": 1}`, lang: 'df' },
  {"h3": "inspect"},
  {"p": "Imprime mostrando o TIPO junto — para depurar."},
  { code: `x := [1, 2]
inspect x`, lang: 'df' },
  {"h3": "is"},
  {"p": "Igualdade — o '==' de outras linguagens."},
  { code: `out 2 + 2 is 4, "a" is "a"`, lang: 'df' },
  {"h3": "isnt"},
  {"p": "Diferença."},
  { code: `out 1 isnt 2`, lang: 'df' },
  {"h3": "lambda"},
  {"p": "Ação anônima, nas duas formas."},
  { code: `dobro := lambda x: x * 2
soma := lambda a, b => a + b
out dobro(21), soma(1, 2)`, lang: 'df' },
  {"h3": "mark"},
  {"p": "Aplica um decorador à ação seguinte."},
  { code: `action dobrar(f):
    yield lambda x: f(x) * 2

mark @dobrar
action valor(x):
    yield x

out valor(21)`, lang: 'df' },
  {"h3": "match"},
  {"p": "Casa por ESTRUTURA, não só por valor."},
  { code: `valor := [1, 2]
match valor:
    point [a, b]:
        out $"par {a},{b}"
    point Integer as n:
        out $"numero {n}"
    default:
        out "outro"`, lang: 'df' },
  {"h3": "monitor"},
  {"p": "Tenta — e 'monitor' sozinho NÃO engole o erro."},
  { code: `monitor:
    trigger "falhou"
handle e:
    out e.mensagem`, lang: 'df' },
  {"h3": "morph"},
  {"p": "Transforma — o 'map'."},
  { code: `out [1, 2, 3] >> morph n: n * 10`, lang: 'df' },
  {"h3": "no"},
  {"p": "Falso — e é palavra reservada, cuidado ao nomear em português."},
  { code: `out no, not no`, lang: 'df' },
  {"h3": "not"},
  {"p": "Negação."},
  { code: `out not yes, not 0`, lang: 'df' },
  {"h3": "observe"},
  {"p": "Itera uma fonte reagindo a cada item."},
  { code: `observe x in [1, 2, 3]:
    out x`, lang: 'df' },
  {"h3": "or"},
  {"p": "Ou — devolve o primeiro verdadeiro."},
  { code: `out "" or "padrao", "primeiro" or "segundo"`, lang: 'df' },
  {"h3": "orif"},
  {"p": "Senão-se, dentro de um 'given'."},
  { code: `nota := 7
given nota bigger_eq 9:
    out "otimo"
orif nota bigger_eq 7:
    out "bom"
otherwise:
    out "revisar"`, lang: 'df' },
  {"h3": "otherwise"},
  {"p": "O ramo final de um 'given', ou o 'else' do ternário."},
  { code: `given no:
    out "nunca"
otherwise:
    out "sempre"`, lang: 'df' },
  {"h3": "out"},
  {"p": "Imprime, separando os valores por espaço."},
  { code: `out "ola", 42, [1, 2]`, lang: 'df' },
  {"h3": "parallel"},
  {"p": "Roda CADA INSTRUÇÃO do bloco numa thread."},
  { code: `saidas := []
parallel:
    saidas.append(1)
    saidas.append(2)
wait 80
out len(saidas)`, lang: 'df' },
  {"h3": "perform"},
  {"p": "Roda uma vez antes de testar (do..while)."},
  { code: `n := 0
perform:
    out $"rodou com n={n}"
    n += 1
persist n smaller 2`, lang: 'df' },
  {"h3": "persist"},
  {"p": "Laço enquanto a condição valer (while)."},
  { code: `n := 3
persist n bigger 0:
    out n
    n -= 1`, lang: 'df' },
  {"h3": "point"},
  {"p": "Um caso do 'match' — do específico ao geral."},
  { code: `match 7:
    point 0:
        out "zero"
    point Integer as n:
        out $"inteiro {n}"`, lang: 'df' },
  {"h3": "predict"},
  {"p": "Prevê com um modelo treinado, ou com uma ação sua."},
  { code: `action meu(linhas):
    yield [l["x"] * 2 cycle l in linhas]

out predict meu using [{"x": 21}]`, lang: 'df' },
  {"h3": "propagate"},
  {"p": "Repassa para quem chamou o erro que se acabou de pegar."},
  { code: `action f():
    monitor:
        trigger "falhou"
    handle e:
        propagate e

monitor:
    f()
handle e:
    out $"chegou aqui: {e.mensagem}"`, lang: 'df' },
  {"h3": "pulse"},
  {"p": "Dispara um evento nomeado, com dado opcional."},
  { code: `pulse "pedido.criado", {"id": 7}
out "disparado"`, lang: 'df' },
  {"h3": "record"},
  {"p": "Estrutura IMUTÁVEL, com igualdade estrutural."},
  { code: `record Ponto:
    x: Integer
    y: Integer

p := Ponto(1, 2)
out p, p with {"y": 9}, p is Ponto(1, 2)`, lang: 'df' },
  {"h3": "recover"},
  {"p": "O que fazer quando o 'retry' esgota as tentativas."},
  { code: `tentativas := 0
action instavel():
    tentativas += 1
    trigger "indisponivel"

retry 3:
    instavel()
recover e:
    out $"desisti apos {tentativas}: {e.mensagem}"`, lang: 'df' },
  {"h3": "relay"},
  {"p": "Exporta do arquivo atual."},
  { code: `action somar(a, b):
    yield a + b

relay somar`, lang: 'df' },
  {"h3": "retry"},
  {"p": "Repete a tentativa quando ela falha."},
  { code: `tentativas := 0
action instavel():
    tentativas += 1
    given tentativas smaller 3:
        trigger "ainda nao"
    yield "ok"

retry 5:
    r := instavel()
out r, tentativas`, lang: 'df' },
  {"h3": "root"},
  {"p": "O método da mãe, quando a filha o substitui."},
  { code: `blueprint Base:
    action nome():
        yield "base"

blueprint Filha extends Base:
    action nome():
        yield root.nome() + "+filha"

out (spawn Filha()).nome()`, lang: 'df' },
  {"h3": "self"},
  {"p": "A instância, dentro de um método — sempre explícito."},
  { code: `blueprint Contador(n):
    action mais():
        self.n += 1
        yield self.n

c := spawn Contador(0)
out c.mais(), c.mais()`, lang: 'df' },
  {"h3": "shadow"},
  {"p": "Declara uma cópia local, escondendo a de fora de propósito."},
  { code: `x := 1
action f():
    shadow x := 99
    yield x

out f(), x`, lang: 'df' },
  {"h3": "sift"},
  {"p": "Filtra — o 'filter'."},
  { code: `out [1, 2, 3, 4, 5, 6] >> sift n: n % 2 is 0`, lang: 'df' },
  {"h3": "skip"},
  {"p": "Pula para a próxima volta."},
  { code: `cycle i from 1 to 5:
    given i % 2 is 0:
        skip
    out i`, lang: 'df' },
  {"h3": "smaller"},
  {"p": "Menor que."},
  { code: `out 3 smaller 5`, lang: 'df' },
  {"h3": "smaller_eq"},
  {"p": "Menor ou igual."},
  { code: `out 3 smaller_eq 3`, lang: 'df' },
  {"h3": "spawn"},
  {"p": "Cria uma instância de um blueprint."},
  { code: `blueprint Caixa(nome):
    action rotulo():
        yield self.nome

c := spawn Caixa("livros")
out c.rotulo()`, lang: 'df' },
  {"h3": "static"},
  {"p": "Membro que pertence ao blueprint, não à instância."},
  { code: `blueprint Config:
    static padrao := "claro"

out Config.padrao`, lang: 'df' },
  {"h3": "steady"},
  {"p": "Constante — reatribuir é erro."},
  { code: `steady PI := 3.14159
out PI`, lang: 'df' },
  {"h3": "step"},
  {"p": "O passo do 'cycle from … to'."},
  { code: `cycle i from 0 to 10 step 5:
    out i`, lang: 'df' },
  {"h3": "stream"},
  {"p": "Generator preguiçoso, inclusive infinito."},
  { code: `stream action fib():
    a := 0
    b := 1
    persist yes:
        emit a
        a, b := b, a + b

out fib().take(6)`, lang: 'df' },
  {"h3": "thread"},
  {"p": "Roda o bloco numa thread."},
  { code: `adopt Arcane.Time as T
resultados := []
thread:
    resultados.append(1)
wait 50
out len(resultados)`, lang: 'df' },
  {"h3": "to"},
  {"p": "O fim da faixa do 'cycle', inclusive."},
  { code: `cycle i from 1 to 3:
    out i`, lang: 'df' },
  {"h3": "train"},
  {"p": "Treina um modelo do Arcane.Cortex."},
  { code: `dados := [{"x": 1.0, "y": 2.0}, {"x": 2.0, "y": 4.0}]
m := train "linear" using {"linhas": dados, "alvo": "y",
                           "colunas": ["x"]}
out predict m using [{"x": 3.0}]`, lang: 'df' },
  {"h3": "trait"},
  {"p": "Contrato de métodos que um blueprint promete ter."},
  { code: `trait Area:
    action area()

blueprint Quadrado(lado) with Area:
    action area():
        yield self.lado ** 2

out (spawn Quadrado(3)).area()`, lang: 'df' },
  {"h3": "trigger"},
  {"p": "Levanta um erro — sempre TriggerError, com uma mensagem."},
  { code: `monitor:
    trigger "sem saldo"
handle Error as e:
    out e.mensagem`, lang: 'df' },
  {"h3": "typeof"},
  {"p": "O tipo, no vocabulário da linguagem."},
  { code: `out typeof(1), typeof("x"), typeof([1]), typeof({"a": 1})`, lang: 'df' },
  {"h3": "using"},
  {"p": "Liga o 'train'/'predict' aos seus argumentos."},
  { code: `action f(linhas):
    yield len(linhas)

out predict f using [{"a": 1}]`, lang: 'df' },
  {"h3": "validate"},
  {"p": "Cobra uma condição — como 'assert', mas para dado de entrada."},
  { code: `idade := 30
validate idade bigger 0, "idade precisa ser positiva"
out "idade aceita"`, lang: 'df' },
  {"h3": "void"},
  {"p": "Ausência de valor."},
  { code: `out void, void ?? "padrao"`, lang: 'df' },
  {"h3": "wait"},
  {"p": "Dorme pelo número de milissegundos."},
  { code: `wait 10
out "acordou"`, lang: 'df' },
  {"h3": "when"},
  {"p": "Guarda de um 'point'."},
  { code: `match 150:
    point Integer as n when n bigger 100:
        out "grande"
    default:
        out "normal"`, lang: 'df' },
  {"h3": "with"},
  {"p": "Copia um record trocando campos — records são imutáveis."},
  { code: `record Ponto:
    x: Integer
    y: Integer

p := Ponto(1, 2)
out p with {"y": 9}, p`, lang: 'df' },
  {"h3": "yes"},
  {"p": "Verdadeiro."},
  { code: `out yes, typeof(yes)`, lang: 'df' },
  {"h3": "yield"},
  {"p": "Devolve e ENCERRA a ação — não é o 'yield' do Python."},
  { code: `action primeiro(xs):
    cycle x in xs:
        yield x

out primeiro([7, 8, 9])`, lang: 'df' },
  {"h2": "Cada palavra contextual, com um exemplo"},
  {"h3": "abstract"},
  {"p": "Blueprint que não se instancia; a filha completa."},
  { code: `abstract blueprint Forma:
    action area()

blueprint Circulo(r) extends Forma:
    action area():
        yield 3.14159 * self.r ** 2

out (spawn Circulo(2.0)).area()`, lang: 'df' },
  {"h3": "after"},
  {"p": "Roda DEPOIS da rota, com a resposta pronta em maos."},
  { code: `adopt Kiln

action marcar(req, res):
    res["headers"]["X-Forja"] := "1"
    yield res

server api on 0:
    after marcar
    route GET "/":
        respond "ok"

out Kiln.test(api, "GET", "/")["status"]`, lang: 'df' },
  {"h3": "assets"},
  {"p": "Serve arquivos de uma pasta sob um caminho publico."},
  { code: `adopt Kiln
adopt Arcane.IO as IO
adopt Arcane.OS as OS

pasta := IO.join(OS.temp_dir(), "df-assets-exemplo")
IO.mkdir(pasta)
IO.write_file(IO.join(pasta, "e.css"), "body{margin:0}")

server site on 0:
    assets "/static" from pasta
    route GET "/":
        respond "raiz"

out Kiln.test(site, "GET", "/static/e.css")["status"]`, lang: 'df' },
  {"h3": "augment"},
  {"p": "Acrescenta membros a um blueprint que já existe."},
  { code: `blueprint Ponto(x, y):
    action soma():
        yield self.x + self.y

augment Ponto:
    action dobro():
        yield self.soma() * 2

out (spawn Ponto(1, 2)).dobro()`, lang: 'df' },
  {"h3": "contract"},
  {"p": "Só assinaturas: o que um blueprint promete, sem o como."},
  { code: `contract Repositorio:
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
out r.total`, lang: 'df' },
  {"h3": "exclusive"},
  {"p": "Método que só uma thread roda por vez no mesmo objeto."},
  { code: `blueprint Contador:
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
out c.n   // 200, sempre`, lang: 'df' },
  {"h3": "expects"},
  {"p": "Pré-condição: o que quem chama precisa garantir."},
  { code: `action raiz(x):
    expects x bigger_eq 0, "x negativo"
    yield sqrt(x)

out raiz(9)
monitor:
    raiz(-1)
handle PreconditionError as e:
    out e.mensagem`, lang: 'df' },
  {"h3": "final"},
  {"p": "Método que a filha não pode substituir."},
  { code: `blueprint Base:
    final action id():
        yield 1

out (spawn Base()).id()`, lang: 'df' },
  {"h3": "get"},
  {"p": "Propriedade de leitura, usada sem parênteses."},
  { code: `blueprint Retangulo(largura, altura):
    get area():
        yield self.largura * self.altura

out (spawn Retangulo(3, 4)).area`, lang: 'df' },
  {"h3": "ignite"},
  {"p": "Acende o forno: e ele que abre o socket e fica atendendo."},
  { code: `adopt Kiln

server site on 0:
    route GET "/":
        respond "oi"

// O exemplo para aqui de proposito: 'ignite' BLOQUEIA, e um
// exemplo que nunca termina nao serve de exemplo. Troque o
// 'no' por 'yes' e o servidor sobe de verdade.
given no:
    ignite site at "0.0.0.0" on 8080

out Kiln.test(site, "GET", "/")["body"]`, lang: 'df' },
  {"h3": "internal"},
  {"p": "Membro visível só no arquivo que declara o blueprint."},
  { code: `blueprint Conexao:
    internal action bruta():
        yield "sql"

out (spawn Conexao()).bruta()   // ok: mesmo arquivo`, lang: 'df' },
  {"h3": "invariant"},
  {"p": "Condição que o objeto mantém depois de toda operação pública."},
  { code: `blueprint Conta:
    saldo := 0
    invariant self.saldo bigger_eq 0, "saldo negativo"
    action sacar(v):
        self.saldo -= v

monitor:
    (spawn Conta()).sacar(10)
handle InvariantError as e:
    out e.mensagem`, lang: 'df' },
  {"h3": "lazy"},
  {"p": "Propriedade calculada na primeira leitura e guardada."},
  { code: `blueprint Relatorio(dados):
    lazy get total():
        out "somando…"
        yield sum(self.dados)

r := spawn Relatorio([1, 2, 3])
out r.total
out r.total   // não soma de novo`, lang: 'df' },
  {"h3": "meta"},
  {"p": "O blueprint que governa como outros nascem — a metaclasse."},
  { code: `meta blueprint Registro:
    nomes := []
    action on_forge(molde):
        self.nomes.append(typeof(molde))

blueprint Usuario using Registro:
    nome := ""

out spawn Usuario()`, lang: 'df' },
  {"h3": "middleware"},
  {"p": "Roda ANTES de toda rota — autenticacao, limite, log."},
  { code: `adopt Kiln

server api on 0:
    middleware Kiln.logger()
    route GET "/":
        respond "passou"

out Kiln.test(api, "GET", "/")["body"]`, lang: 'df' },
  {"h3": "mount"},
  {"p": "Junta outro 'server' sob um prefixo de caminho."},
  { code: `adopt Kiln

server interno on 0:
    route GET "/saude":
        respond "viva"

server principal on 0:
    mount interno at "/admin"
    route GET "/":
        respond "raiz"

out Kiln.test(principal, "GET", "/admin/saude")["body"]`, lang: 'df' },
  {"h3": "operator"},
  {"p": "Sobrecarrega um operador para o seu tipo."},
  { code: `blueprint Dinheiro(centavos):
    operator + (outro):
        yield spawn Dinheiro(self.centavos + outro.centavos)

total := spawn Dinheiro(150) + spawn Dinheiro(250)
out total.centavos`, lang: 'df' },
  {"h3": "overload"},
  {"p": "Variantes da mesma ação, escolhidas pela aridade e pelos tipos."},
  { code: `overload action area(r: Float):
    yield 3.14 * r * r

overload action area(largura: Float, altura: Float):
    yield largura * altura

out area(2.0), area(2.0, 3.0)`, lang: 'df' },
  {"h3": "override"},
  {"p": "Promete que o membro substitui um herdado — e o check confere."},
  { code: `blueprint Animal:
    action som():
        yield "..."

blueprint Gato extends Animal:
    override action som():
        yield "miau"

out (spawn Gato()).som()`, lang: 'df' },
  {"h3": "private"},
  {"p": "Só dentro do próprio blueprint."},
  { code: `blueprint Conta(saldo):
    private action taxa():
        yield 0.05

    action cobrar():
        yield self.saldo * self.taxa()

out (spawn Conta(100.0)).cobrar()`, lang: 'df' },
  {"h3": "promises"},
  {"p": "Pós-condição: o que a ação garante ao devolver ('outcome')."},
  { code: `action dobro(x):
    promises outcome is x * 2
    yield x + x

out dobro(21)`, lang: 'df' },
  {"h3": "protected"},
  {"p": "No próprio blueprint e nos herdeiros."},
  { code: `blueprint Base:
    protected action ajudar():
        yield "ok"

blueprint Filha extends Base:
    action usar():
        yield self.ajudar()

out (spawn Filha()).usar()`, lang: 'df' },
  {"h3": "readonly"},
  {"p": "Campo que só a construção escreve; depois disso não muda."},
  { code: `blueprint Pedido(numero):
    readonly criado_em := 2026

p := spawn Pedido(7)
out p.criado_em
monitor:
    p.criado_em := 2030
handle ReadOnlyFieldError:
    out "recusado"`, lang: 'df' },
  {"h3": "redirect"},
  {"p": "Manda o visitante para outro caminho — 302 por padrao."},
  { code: `adopt Kiln

server site on 0:
    route GET "/antigo":
        redirect "/novo"
    route GET "/novo":
        respond "cheguei"

r := Kiln.test(site, "GET", "/antigo")
out r["status"], r["headers"]["Location"]`, lang: 'df' },
  {"h3": "render"},
  {"p": "Desenha um template da pasta de 'views', com os dados do 'with'."},
  { code: `adopt Kiln
adopt Arcane.IO as IO
adopt Arcane.OS as OS

pasta := IO.join(OS.temp_dir(), "df-render-exemplo")
IO.mkdir(pasta)
IO.write_file(IO.join(pasta, "oi.html"), "<h1>{titulo}</h1>")

server site on 0:
    views pasta
    route GET "/":
        render "oi.html" with {"titulo": "Forja"}

out Kiln.test(site, "GET", "/")["body"]`, lang: 'df' },
  {"h3": "respond"},
  {"p": "Envia a resposta e encerra a rota, como 'yield' encerra uma acao."},
  { code: `adopt Kiln

server api on 0:
    route GET "/texto":
        respond "puro"
    route GET "/dados":
        respond json {"ok": yes}
    route GET "/pagina":
        respond html "<h1>oi</h1>"

out Kiln.test(api, "GET", "/dados")["body"]["ok"]`, lang: 'df' },
  {"h3": "route"},
  {"p": "Declara uma rota: metodo, caminho e o que responder."},
  { code: `adopt Kiln

server api on 0:
    route GET "/soma/:a/:b":
        respond json {"total": int(params["a"]) + int(params["b"])}

out Kiln.test(api, "GET", "/soma/2/3")["body"]["total"]`, lang: 'df' },
  {"h3": "sealed"},
  {"p": "Blueprint que só aceita filhas no mesmo arquivo."},
  { code: `abstract sealed blueprint Forma:
    abstract action area()

blueprint Quadrado(lado) extends Forma:
    action area():
        yield self.lado ** 2

out (spawn Quadrado(3)).area()`, lang: 'df' },
  {"h3": "server"},
  {"p": "Declara a aplicacao web — monta, e nao sobe."},
  { code: `adopt Kiln

server site on 0:
    route GET "/":
        respond "oi"

out Kiln.test(site, "GET", "/")["body"]`, lang: 'df' },
  {"h3": "set"},
  {"p": "Propriedade de escrita — roda ao atribuir."},
  { code: `blueprint Termometro:
    get c():
        yield self._c ?? 0
    set c(v):
        self._c := v

t := spawn Termometro()
t.c := 25
out t.c`, lang: 'df' },
  {"h3": "slots"},
  {"p": "Fecha a lista de campos: o que nao esta ali nao pode ser criado."},
  { code: `blueprint Ponto:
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
    out "recusou z"`, lang: 'df' },
  {"h3": "views"},
  {"p": "Diz de qual pasta o 'render' le os templates."},
  { code: `adopt Kiln
adopt Arcane.IO as IO
adopt Arcane.OS as OS

pasta := IO.join(OS.temp_dir(), "df-views-exemplo")
IO.mkdir(pasta)
IO.write_file(IO.join(pasta, "p.html"), "<p>{q}</p>")

server site on 0:
    views pasta
    route GET "/":
        render "p.html" with {"q": "pronto"}

out Kiln.test(site, "GET", "/")["body"]`, lang: 'df' },
  {"h2": "Tabela de tradução"},
  {"p": "Para quem vem de outra linguagem, a correspondência das construções mais comuns:"},
  {"table": {"head": ["Conceito", "Python / JavaScript", "DataForge"], "rows": [["atribuir", "`=`", "`:=`"], ["constante", "`const`", "`steady`"], ["imprimir", "`print` / `console.log`", "`out`"], ["texto interpolado", "`f\"…{x}\"` / `` `…${x}` ``", "`$\"…{x}\"`"], ["se / senão-se / senão", "`if` / `elif` / `else`", "`given` / `orif` / `otherwise`"], ["ternário", "`a if c else b` / `c ? a : b`", "`a given c otherwise b`"], ["escolher por valor", "`match` / `switch`", "`match` / `point` / `default`"], ["para", "`for i in range(1, 6)`", "`cycle i from 1 to 5`"], ["para cada", "`for x in xs`", "`cycle x in xs`"], ["enquanto", "`while`", "`persist`"], ["faça enquanto", "`do … while`", "`perform … persist`"], ["sair / próxima volta", "`break` / `continue`", "`halt` / `skip`"], ["função / devolver", "`def` / `return`", "`action` / `yield`"], ["gerador", "`yield`", "`stream action` / `emit`"], ["classe / instanciar", "`class` / `new`", "`blueprint` / `spawn`"], ["registro imutável", "`@dataclass(frozen=True)`", "`record`"], ["interface", "`interface` / `Protocol`", "`trait` / `contract`"], ["este objeto / super", "`self` / `super()`", "`self` / `root`"], ["importar / exportar", "`import` / `export`", "`adopt` / `relay`"], ["tentar / capturar / finalmente", "`try` / `except` / `finally`", "`monitor` / `handle` / `ensure`"], ["lançar", "`raise` / `throw`", "`trigger`"], ["verdadeiro / falso / nulo", "`True` / `False` / `None`", "`yes` / `no` / `void`"], ["divisão inteira", "`//`", "`~/`"], ["decorador", "`@deco`", "`mark @deco`"], ["lambda", "`lambda x: …` / `x => …`", "`lambda x: …`"], ["compreensão", "`[x*2 for x in xs if x]`", "`[x * 2 cycle x in xs given x]`"], ["filtrar / mapear / reduzir", "`filter` / `map` / `reduce`", "`>> sift` / `>> morph` / `>> distill`"]]}},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 113 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 40", "desc": "Projeto final: um sistema completo", "href": "/docs/livro/40-projeto-final"}, {"title": "Apêndice B →", "desc": "Gramática", "href": "/docs/livro/b-gramatica"}]},
];

const headings = [{ id: 'as-palavras-reservadas', text: "As palavras reservadas", level: 2 as const }, { id: 'as-palavras-contextuais', text: "As palavras contextuais", level: 2 as const }, { id: 'cada-palavra-reservada-com-um-exemplo', text: "Cada palavra reservada, com um exemplo", level: 2 as const }, { id: 'action', text: "action", level: 3 as const }, { id: 'adopt', text: "adopt", level: 3 as const }, { id: 'and', text: "and", level: 3 as const }, { id: 'as', text: "as", level: 3 as const }, { id: 'assert', text: "assert", level: 3 as const }, { id: 'async', text: "async", level: 3 as const }, { id: 'await', text: "await", level: 3 as const }, { id: 'bigger', text: "bigger", level: 3 as const }, { id: 'biggereq', text: "bigger_eq", level: 3 as const }, { id: 'blueprint', text: "blueprint", level: 3 as const }, { id: 'cast', text: "cast", level: 3 as const }, { id: 'channel', text: "channel", level: 3 as const }, { id: 'cycle', text: "cycle", level: 3 as const }, { id: 'default', text: "default", level: 3 as const }, { id: 'defer', text: "defer", level: 3 as const }, { id: 'delete', text: "delete", level: 3 as const }, { id: 'distill', text: "distill", level: 3 as const }, { id: 'emit', text: "emit", level: 3 as const }, { id: 'ensure', text: "ensure", level: 3 as const }, { id: 'enum', text: "enum", level: 3 as const }, { id: 'extends', text: "extends", level: 3 as const }, { id: 'forge', text: "forge", level: 3 as const }, { id: 'frame', text: "frame", level: 3 as const }, { id: 'from', text: "from", level: 3 as const }, { id: 'given', text: "given", level: 3 as const }, { id: 'guard', text: "guard", level: 3 as const }, { id: 'halt', text: "halt", level: 3 as const }, { id: 'handle', text: "handle", level: 3 as const }, { id: 'in', text: "in", level: 3 as const }, { id: 'inspect', text: "inspect", level: 3 as const }, { id: 'is', text: "is", level: 3 as const }, { id: 'isnt', text: "isnt", level: 3 as const }, { id: 'lambda', text: "lambda", level: 3 as const }, { id: 'mark', text: "mark", level: 3 as const }, { id: 'match', text: "match", level: 3 as const }, { id: 'monitor', text: "monitor", level: 3 as const }, { id: 'morph', text: "morph", level: 3 as const }, { id: 'no', text: "no", level: 3 as const }, { id: 'not', text: "not", level: 3 as const }, { id: 'observe', text: "observe", level: 3 as const }, { id: 'or', text: "or", level: 3 as const }, { id: 'orif', text: "orif", level: 3 as const }, { id: 'otherwise', text: "otherwise", level: 3 as const }, { id: 'out', text: "out", level: 3 as const }, { id: 'parallel', text: "parallel", level: 3 as const }, { id: 'perform', text: "perform", level: 3 as const }, { id: 'persist', text: "persist", level: 3 as const }, { id: 'point', text: "point", level: 3 as const }, { id: 'predict', text: "predict", level: 3 as const }, { id: 'propagate', text: "propagate", level: 3 as const }, { id: 'pulse', text: "pulse", level: 3 as const }, { id: 'record', text: "record", level: 3 as const }, { id: 'recover', text: "recover", level: 3 as const }, { id: 'relay', text: "relay", level: 3 as const }, { id: 'retry', text: "retry", level: 3 as const }, { id: 'root', text: "root", level: 3 as const }, { id: 'self', text: "self", level: 3 as const }, { id: 'shadow', text: "shadow", level: 3 as const }, { id: 'sift', text: "sift", level: 3 as const }, { id: 'skip', text: "skip", level: 3 as const }, { id: 'smaller', text: "smaller", level: 3 as const }, { id: 'smallereq', text: "smaller_eq", level: 3 as const }, { id: 'spawn', text: "spawn", level: 3 as const }, { id: 'static', text: "static", level: 3 as const }, { id: 'steady', text: "steady", level: 3 as const }, { id: 'step', text: "step", level: 3 as const }, { id: 'stream', text: "stream", level: 3 as const }, { id: 'thread', text: "thread", level: 3 as const }, { id: 'to', text: "to", level: 3 as const }, { id: 'train', text: "train", level: 3 as const }, { id: 'trait', text: "trait", level: 3 as const }, { id: 'trigger', text: "trigger", level: 3 as const }, { id: 'typeof', text: "typeof", level: 3 as const }, { id: 'using', text: "using", level: 3 as const }, { id: 'validate', text: "validate", level: 3 as const }, { id: 'void', text: "void", level: 3 as const }, { id: 'wait', text: "wait", level: 3 as const }, { id: 'when', text: "when", level: 3 as const }, { id: 'with', text: "with", level: 3 as const }, { id: 'yes', text: "yes", level: 3 as const }, { id: 'yield', text: "yield", level: 3 as const }, { id: 'cada-palavra-contextual-com-um-exemplo', text: "Cada palavra contextual, com um exemplo", level: 2 as const }, { id: 'abstract', text: "abstract", level: 3 as const }, { id: 'after', text: "after", level: 3 as const }, { id: 'assets', text: "assets", level: 3 as const }, { id: 'augment', text: "augment", level: 3 as const }, { id: 'contract', text: "contract", level: 3 as const }, { id: 'exclusive', text: "exclusive", level: 3 as const }, { id: 'expects', text: "expects", level: 3 as const }, { id: 'final', text: "final", level: 3 as const }, { id: 'get', text: "get", level: 3 as const }, { id: 'ignite', text: "ignite", level: 3 as const }, { id: 'internal', text: "internal", level: 3 as const }, { id: 'invariant', text: "invariant", level: 3 as const }, { id: 'lazy', text: "lazy", level: 3 as const }, { id: 'meta', text: "meta", level: 3 as const }, { id: 'middleware', text: "middleware", level: 3 as const }, { id: 'mount', text: "mount", level: 3 as const }, { id: 'operator', text: "operator", level: 3 as const }, { id: 'overload', text: "overload", level: 3 as const }, { id: 'override', text: "override", level: 3 as const }, { id: 'private', text: "private", level: 3 as const }, { id: 'promises', text: "promises", level: 3 as const }, { id: 'protected', text: "protected", level: 3 as const }, { id: 'readonly', text: "readonly", level: 3 as const }, { id: 'redirect', text: "redirect", level: 3 as const }, { id: 'render', text: "render", level: 3 as const }, { id: 'respond', text: "respond", level: 3 as const }, { id: 'route', text: "route", level: 3 as const }, { id: 'sealed', text: "sealed", level: 3 as const }, { id: 'server', text: "server", level: 3 as const }, { id: 'set', text: "set", level: 3 as const }, { id: 'slots', text: "slots", level: 3 as const }, { id: 'views', text: "views", level: 3 as const }, { id: 'tabela-de-traducao', text: "Tabela de tradução", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Palavras da linguagem"}
      description={"Este apêndice lista cada palavra com significado especial no DataForge, com uma frase sobre o que ela faz e um exemplo."}
      href={"/docs/livro/a-palavras"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
