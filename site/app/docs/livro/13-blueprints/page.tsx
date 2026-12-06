// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Blueprints: objetos e classes",
  description: "Records são ótimos para dados que não mudam.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 13 · Parte II · Estruturando programas* — do livro [DataForge: a linguagem de programação](/docs/livro), página 203 do PDF."},
  {"p": "Records são ótimos para dados que não mudam. Mas muita coisa num programa **tem estado que muda**: uma conta bancária cujo saldo sobe e desce, um carrinho de compras que ganha e perde itens, uma conexão que abre e fecha. Para essas coisas, a programação orientada a objetos oferece um modelo: um **objeto** junta o estado (os campos) e as operações permitidas sobre ele (os métodos), e esconde os detalhes internos atrás dessas operações."},
  {"p": "Em DataForge, o molde a partir do qual objetos são criados se chama **blueprint** (planta, em inglês; o que outras linguagens chamam de classe). Este capítulo apresenta blueprints, construção, propriedades, herança, traits, membros estáticos e sobrecarga de operadores. O [capítulo 14, “Orientação a objetos avançada”](/docs/livro/14-oop-avancada) trata dos recursos avançados."},
  {"h2": "O primeiro blueprint"},
  { code: `blueprint Conta(titular, saldo := 0.0):
    action depositar(valor):
        guard valor bigger 0, "o depósito precisa ser positivo"
        self.saldo += valor
        yield self.saldo

    action sacar(valor):
        guard valor smaller_eq self.saldo, "saldo insuficiente"
        self.saldo -= valor
        yield self.saldo

c := spawn Conta("Ana")
c.depositar(150)
c.sacar(40)
out c.titular, c.saldo`, lang: 'df' },
  {"p": "Os parâmetros entre parênteses depois do nome formam o **cabeçalho**: cada um vira um **campo** do objeto, preenchido na criação. `spawn Conta(\"Ana\")` cria uma **instância** (um objeto) a partir do blueprint; chamar o blueprint diretamente, `Conta(\"Ana\")`, faz o mesmo. Os métodos são ações declaradas dentro do blueprint, e `self` é o objeto sobre o qual o método foi chamado."},
  {"p": "Cada instância tem os seus campos:"},
  { code: `blueprint Conta(titular, saldo := 0.0):
    action depositar(valor):
        self.saldo += valor

a := Conta("Ana", 100.0)
b := Conta("Bruno")
a.depositar(50)
out a.saldo, b.saldo`, lang: 'df' },
  {"h2": "Construção"},
  {"p": "O cabeçalho cobre o caso comum. Quando a criação precisa de mais (campos calculados, listas vazias, validação), o blueprint declara um método `setup`, que roda depois de o cabeçalho preencher os campos:"},
  { code: `blueprint Carrinho(cliente):
    action setup():
        self.itens := []
        self.criado_em := "2026-12-05"

    action adicionar(produto, preco, quantidade := 1):
        self.itens.append({"produto": produto, "preco": preco,
                           "qtd": quantidade})

    action total():
        yield sum([i["preco"] * i["qtd"] cycle i in self.itens])

c := Carrinho("Ana")
c.adicionar("café", 18.9, 2)
c.adicionar("pão", 0.75, 10)
out c.cliente, len(c.itens), c.total()`, lang: 'df' },
  {"p": "Campos também podem ser declarados no corpo do blueprint, com valor inicial e, opcionalmente, tipo. É a forma mais legível de mostrar quais campos um objeto tem:"},
  { code: `blueprint Contador:
    valor: Integer := 0
    passos: Cluster := []

    action incrementar():
        self.valor += 1
        self.passos.append(self.valor)

a := Contador()
b := Contador()
a.incrementar()
a.incrementar()
b.incrementar()
out a.valor, a.passos
out b.valor, b.passos`, lang: 'df' },
  {"p": "Repare que `a` e `b` têm listas `passos` **separadas**. Um padrão mutável (como `[]`) é copiado para cada instância; sem isso, todas compartilhariam a mesma lista, que é uma armadilha famosa do Python e que aqui não existe."},
  {"h2": "Encapsulamento"},
  {"p": "A ideia central da orientação a objetos é que o estado de um objeto só muda através dos seus métodos. Quem usa uma `Conta` chama `depositar`; o método garante que o valor é positivo. Se qualquer parte do programa pudesse escrever `c.saldo := -1000`, a garantia não valeria nada."},
  {"p": "Um campo marcado `private` só pode ser lido e escrito pelo próprio blueprint:"},
  { code: `blueprint Conta(titular):
    private saldo := 0.0

    action depositar(valor):
        guard valor bigger 0, "valor inválido"
        self.saldo += valor

    action extrato():
        yield $"{self.titular}: R$ {self.saldo:.2f}"

c := Conta("Ana")
c.depositar(80)
out c.extrato()
monitor:
    c.saldo := 1000000
handle Error as e:
    out "recusado:", e.mensagem`, lang: 'df' },
  {"p": "`protected` permite o acesso também às filhas (veja herança, abaixo), e `internal` a todo o arquivo que declarou o blueprint."},
  {"h2": "Propriedades"},
  {"p": "Às vezes um valor parece um campo para quem lê, mas é calculado. Uma **propriedade** é declarada com `get`, e lida sem parênteses:"},
  { code: `blueprint Retangulo(largura, altura):
    get area():
        yield self.largura * self.altura

    get quadrado():
        yield self.largura is self.altura

r := Retangulo(3, 4)
out r.area, r.quadrado
r.largura := 4
out r.area, r.quadrado`, lang: 'df' },
  {"p": "A área nunca fica desatualizada, porque não é guardada: é calculada a cada leitura. Uma propriedade também pode ter um `set`, que intercepta a escrita, para converter ou validar:"},
  { code: `blueprint Termometro:
    celsius := 0.0

    get fahrenheit():
        yield self.celsius * 9 / 5 + 32

    set fahrenheit(f):
        self.celsius := (f - 32) * 5 / 9

t := Termometro()
t.fahrenheit := 212
out t.celsius
t.celsius := 37
out t.fahrenheit`, lang: 'df' },
  {"h2": "Como um objeto se imprime e se compara"},
  {"p": "Por padrão, um objeto se imprime com o nome do blueprint. Um método `toString` (ou `__str__`) define o texto. Para a igualdade, um objeto é igual apenas a si mesmo, a menos que declare `__eq__`:"},
  { code: `blueprint Moeda(codigo, valor):
    action toString():
        yield $"{self.codigo} {self.valor:.2f}"
    action __eq__(outra):
        yield self.codigo is outra.codigo and self.valor is outra.valor

a := Moeda("BRL", 10)
b := Moeda("BRL", 10)
out a
out a is b`, lang: 'df' },
  {"h2": "Herança"},
  {"p": "Um blueprint pode **estender** outro, herdando os seus campos e métodos e acrescentando ou substituindo o que for diferente. A herança expressa uma relação \"é um\": um cachorro é um animal."},
  { code: `blueprint Animal(nome):
    action falar():
        yield "..."

    action apresentar():
        yield $"{self.nome} diz {self.falar()}"

blueprint Cachorro extends Animal:
    action falar():
        yield "au au"

blueprint Gato extends Animal:
    action falar():
        yield "miau"

animais := [Cachorro("Rex"), Gato("Mimi"), Animal("Genérico")]
cycle a in animais:
    out a.apresentar()`, lang: 'df' },
  {"p": "`Cachorro` não declara cabeçalho, e por isso herda o de `Animal`: ele também recebe o `nome`. `apresentar` foi escrito uma vez, em `Animal`, e chama `self.falar()`, que encontra a versão de cada filha. Isso se chama **polimorfismo**: a mesma chamada faz coisas diferentes conforme o objeto. O código que percorre a lista não sabe, nem precisa saber, que tipo de animal está em cada posição."},
  {"h3": "root: chamar a versão da mãe"},
  {"p": "Uma filha que substitui um método pode querer **estender** o comportamento da mãe, e não descartá-lo. `root` chama a versão do ancestral:"},
  { code: `blueprint Funcionario(nome, salario):
    action pagamento():
        yield self.salario

blueprint Gerente(nome, salario, bonus) extends Funcionario:
    action pagamento():
        yield root.pagamento() + self.bonus

equipe := [Funcionario("Ana", 5000), Gerente("Bruno", 8000, 2000)]
cycle f in equipe:
    out f.nome, f.pagamento()
out "folha:", sum([f.pagamento() cycle f in equipe])`, lang: 'df' },
  {"p": "Aqui `Gerente` declara um cabeçalho próprio, com um campo a mais."},
  {"h3": "Consultar a linhagem"},
  { code: `blueprint Animal(nome):
    action falar(): yield "..."
blueprint Cachorro extends Animal:
    action falar(): yield "au"

rex := Cachorro("Rex")
out typeof(rex)
out e_um(rex, Animal), e_um(rex, Cachorro)
out linhagem(Cachorro)
out has_method(rex, "falar"), get_fields(rex)`, lang: 'df' },
  {"p": "`e_um` responde se um objeto é de um blueprint ou de algum descendente dele. `linhagem` mostra a ordem em que os métodos são procurados."},
  {"h3": "Quando não herdar"},
  {"p": "A herança é uma ligação forte: a filha depende de cada detalhe da mãe. Use-a quando a relação \"é um\" for verdadeira e estável. Quando um objeto apenas **usa** outro (\"um carro tem um motor\"), prefira guardar o outro num campo, a **composição**:"},
  { code: `blueprint Motor(potencia):
    ligado := no
    action ligar():
        self.ligado := yes

blueprint Carro(modelo, potencia):
    action setup():
        self.motor := Motor(self.potencia)

    action dar_partida():
        self.motor.ligar()
        yield $"{self.modelo} ligado: {self.motor.ligado}"

out Carro("Fusca", 50).dar_partida()`, lang: 'df' },
  {"h2": "Traits: comportamento compartilhado"},
  {"p": "Um **trait** declara métodos que vários blueprints, não necessariamente parentes, devem ter. Ele pode trazer implementações prontas e exigir outras. Um blueprint adota traits com `with`:"},
  { code: `trait Descritivel:
    action descricao()

    action ficha():
        yield "[" + self.descricao() + "]"

blueprint Livro(titulo, autor) with Descritivel:
    action descricao():
        yield $"{self.titulo}, de {self.autor}"

blueprint Filme(titulo, ano) with Descritivel:
    action descricao():
        yield $"{self.titulo} ({self.ano})"

cycle item in [Livro("Dom Casmurro", "Machado de Assis"),
               Filme("Central do Brasil", 1998)]:
    out item.ficha()`, lang: 'df' },
  {"p": "`descricao` não tem corpo no trait: é uma **exigência**. Um blueprint que adota `Descritivel` sem implementá-la é recusado na declaração, com uma mensagem que nomeia o método que falta. `ficha` tem corpo: é uma implementação **padrão**, copiada para quem não declarar a sua."},
  { code: `trait Descritivel:
    action descricao()

blueprint Caneta(cor) with Descritivel:
    action escrever():
        yield "rabisco"`, lang: 'df', title: `encerra com 1` },
  {"p": "Um blueprint pode adotar vários traits (`with A, B`) e, ao mesmo tempo, estender uma mãe (`extends Mae with A`)."},
  {"h2": "Membros estáticos"},
  {"p": "Um membro `static` pertence ao **blueprint**, e não a cada instância. Ele é compartilhado por todas, e acessado pelo nome do blueprint:"},
  { code: `blueprint Pedido(cliente):
    static proximo_numero := 1000

    action setup():
        self.numero := Pedido.proximo_numero
        Pedido.proximo_numero += 1

    static action quantos():
        yield Pedido.proximo_numero - 1000

a := Pedido("Ana")
b := Pedido("Bruno")
c := Pedido("Carla")
out a.numero, b.numero, c.numero
out Pedido.quantos()`, lang: 'df' },
  {"p": "Um método estático não recebe `self`: ele é uma ação que mora dentro do blueprint por organização. É o lugar natural para **construtores alternativos**, como `Data.de_texto(\"2026-12-05\")`."},
  {"h2": "Sobrecarga de operadores"},
  {"p": "Um blueprint pode definir o que os operadores fazem com os seus objetos. `operator +(outro)` define a soma:"},
  { code: `blueprint Vetor(x, y):
    operator +(outro):
        yield Vetor(self.x + outro.x, self.y + outro.y)

    operator *(escalar):
        yield Vetor(self.x * escalar, self.y * escalar)

    action __eq__(outro):
        yield self.x is outro.x and self.y is outro.y

    action toString():
        yield $"Vetor({self.x}, {self.y})"

a := Vetor(1, 2)
b := Vetor(3, 4)
out a + b
out a * 3
out a + b is Vetor(4, 6)`, lang: 'df' },
  {"p": "A sobrecarga deve ser usada quando o operador tem um significado óbvio para o tipo: somar vetores, multiplicar matrizes, concatenar caminhos. Um `+` que faz algo surpreendente é pior que um método com nome."},
  {"p": "Os métodos \"mágicos\" no estilo do Python (`__add__`, `__lt__`, `__len__`, `__getitem__`, `__iter__` e outros 90) também funcionam, e integram o objeto com o resto da linguagem: um objeto com `__len__` responde a `len`, um com `__iter__` pode ser percorrido por `cycle`, um com `__lt__` pode ser ordenado por `sorted`."},
  { code: `blueprint Playlist(nome):
    musicas := []
    action adicionar(m):
        self.musicas.append(m)
    action __len__():
        yield len(self.musicas)
    action __iter__():
        yield self.musicas
    action __getitem__(i):
        yield self.musicas[i]

p := Playlist("Estrada")
p.adicionar("Asa Branca")
p.adicionar("Trem das Onze")
out len(p), p[0]
cycle m in p:
    out "-", m`, lang: 'df' },
  {"h2": "Um exemplo completo: biblioteca"},
  {"p": "Um sistema pequeno que junta o capítulo: blueprints com estado, encapsulamento, composição, herança e um enum."},
  { code: `enum Situacao:
    Disponivel
    Emprestado

blueprint Item(codigo, titulo):
    situacao := Situacao.Disponivel

    action prazo_dias():
        yield 7

    action toString():
        yield $"[{self.codigo}] {self.titulo} ({self.situacao.name})"

blueprint Livro extends Item:
    action prazo_dias():
        yield 14

blueprint Revista extends Item:
    action prazo_dias():
        yield 3

blueprint Biblioteca:
    private acervo := {}
    private emprestimos := {}

    action cadastrar(item):
        self.acervo[item.codigo] := item

    action emprestar(codigo, leitor):
        item := self.acervo[codigo] ?? void
        guard item isnt void, $"item {codigo} não existe"
        ocupado := $"{item.titulo} já está emprestado"
        guard item.situacao is Situacao.Disponivel, ocupado
        item.situacao := Situacao.Emprestado
        self.emprestimos[codigo] := leitor
        yield $"{leitor} levou '{item.titulo}' por {item.prazo_dias()} dias"

    action devolver(codigo):
        self.acervo[codigo].situacao := Situacao.Disponivel
        self.emprestimos.remove(codigo)

    action relatorio():
        cycle codigo, item in self.acervo:
            out "  ", item

b := Biblioteca()
b.cadastrar(Livro("L1", "Vidas Secas"))
b.cadastrar(Revista("R1", "Revista de Ciência"))
out b.emprestar("L1", "Ana")
out b.emprestar("R1", "Bruno")
monitor:
    b.emprestar("L1", "Carla")
handle Error as e:
    out "recusado:", e.mensagem
b.devolver("L1")
b.relatorio()`, lang: 'df' },
  {"h2": "Na prática: uma conta com extrato"},
  {"p": "Um blueprint junta dados e comportamento, e a melhor forma de ver por que isso importa é um objeto que precisa **proteger** o próprio estado: uma conta cujo saldo só muda por operações que deixam rastro no extrato."},
  { code: `blueprint Conta(titular):
    saldo := 0.0
    extrato := []

    action depositar(valor: Float, descricao := "depósito"):
        given valor smaller_eq 0:
            trigger "o depósito precisa ser positivo"
        self.saldo += valor
        self.extrato.append({"descricao": descricao, "valor": valor})

    action sacar(valor: Float, descricao := "saque"):
        given valor bigger self.saldo:
            trigger $"saldo insuficiente: há {self.saldo}, pediu {valor}"
        self.saldo -= valor
        self.extrato.append({"descricao": descricao, "valor": -valor})

    action imprimir_extrato():
        out $"extrato de {self.titular}"
        cycle linha in self.extrato:
            out $"  {linha["descricao"]:<18} {linha["valor"]:>9.2f}"
        out $"  {"saldo":<18} {self.saldo:>9.2f}"

c := spawn Conta("Ana")
c.depositar(1500.0, "salário")
c.sacar(320.0, "aluguel")
c.sacar(89.9, "mercado")
monitor:
    c.sacar(5000.0, "viagem")
handle Error as e:
    out "recusado:", e.mensagem
c.imprimir_extrato()`, lang: 'df' },
  {"p": "Quem usa a conta não mexe em `saldo` diretamente: chama `depositar` e `sacar`, que conferem as regras e registram o movimento. É isso que **encapsulamento** quer dizer na prática: as regras moram junto do dado que elas protegem, e não espalhadas por cada lugar do programa que mexe nele."},
  {"h2": "Resumo"},
  {"list": ["`blueprint Nome(campos):` declara; `spawn Nome(…)` ou `Nome(…)` cria instâncias; `self` é o objeto.", "`setup` roda depois do cabeçalho; campos podem ser declarados no corpo, e padrões mutáveis são copiados por instância.", "`private`, `protected` e `internal` controlam o acesso; `get` e `set` declaram propriedades.", "`extends` herda (a filha sem cabeçalho herda o da mãe); `root` chama a versão do ancestral.", "`trait` declara exigências e implementações padrão; `with` adota.", "`static` pertence ao blueprint; `operator` e os métodos mágicos integram o objeto com a linguagem."]},
  {"h2": "Para revisar"},
  {"list": ["O que é encapsulamento, no exemplo da conta?", "Por que o extrato deve ser alterado só pelos métodos da conta?", "Qual a diferença entre um blueprint e um record?"]},
  {"h2": "Exercícios"},
  {"list": ["Escreva um blueprint `Cronometro` com `iniciar`, `parar` e uma propriedade `decorrido`, usando `time()`.", "Escreva uma hierarquia `Forma` → `Circulo`, `Retangulo`, `Triangulo` com um método `area`, e calcule a área total de uma lista de formas.", "Acrescente à `Conta` deste capítulo um histórico de operações e um método `extrato` que o imprima.", "Escreva um trait `Comparavel` que exija `chave()` e implemente `maior_que(outro)`, e use-o em dois blueprints diferentes.", "Implemente um blueprint `Fracao(num, den)` com `+`, `*`, `__eq__` e `toString`, simplificando o resultado com `gcd`."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 19 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 12", "desc": "Casamento de padrões", "href": "/docs/livro/12-pattern-matching"}, {"title": "Capítulo 14 →", "desc": "Orientação a objetos avançada", "href": "/docs/livro/14-oop-avancada"}]},
];

const headings = [{ id: 'o-primeiro-blueprint', text: "O primeiro blueprint", level: 2 as const }, { id: 'construcao', text: "Construção", level: 2 as const }, { id: 'encapsulamento', text: "Encapsulamento", level: 2 as const }, { id: 'propriedades', text: "Propriedades", level: 2 as const }, { id: 'como-um-objeto-se-imprime-e-se-compara', text: "Como um objeto se imprime e se compara", level: 2 as const }, { id: 'heranca', text: "Herança", level: 2 as const }, { id: 'root-chamar-a-versao-da-mae', text: "root: chamar a versão da mãe", level: 3 as const }, { id: 'consultar-a-linhagem', text: "Consultar a linhagem", level: 3 as const }, { id: 'quando-nao-herdar', text: "Quando não herdar", level: 3 as const }, { id: 'traits-comportamento-compartilhado', text: "Traits: comportamento compartilhado", level: 2 as const }, { id: 'membros-estaticos', text: "Membros estáticos", level: 2 as const }, { id: 'sobrecarga-de-operadores', text: "Sobrecarga de operadores", level: 2 as const }, { id: 'um-exemplo-completo-biblioteca', text: "Um exemplo completo: biblioteca", level: 2 as const }, { id: 'na-pratica-uma-conta-com-extrato', text: "Na prática: uma conta com extrato", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Blueprints: objetos e classes"}
      description={"Records são ótimos para dados que não mudam."}
      href={"/docs/livro/13-blueprints"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
