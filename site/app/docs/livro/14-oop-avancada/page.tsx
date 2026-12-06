// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Orientação a objetos avançada",
  description: "O capítulo anterior cobriu o que se usa todos os dias.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 14 · Parte II · Estruturando programas* — do livro [DataForge: a linguagem de programação](/docs/livro), página 218 do PDF."},
  {"p": "O capítulo anterior cobriu o que se usa todos os dias. Este cobre o que se usa quando um sistema cresce e passa a ter várias pessoas mexendo nele: **contratos** que tornam explícito o que cada método promete, modificadores que impedem usos errados, sobrecarga, extensão de blueprints existentes, reflexão e metaclasses. Cada recurso aqui existe para que um erro de projeto apareça como mensagem, e não como defeito em produção."},
  {"h2": "Design por contrato"},
  {"p": "Um método tem, implicitamente, três tipos de acordo com quem o usa:"},
  {"list": ["**Pré-condições**: o que precisa ser verdade quando ele é chamado (o valor de um depósito é positivo).", "**Pós-condições**: o que ele garante ao terminar (o saldo aumentou exatamente o valor depositado).", "**Invariantes**: o que é verdade sobre o objeto **sempre**, entre uma chamada e outra (o saldo nunca é negativo)."]},
  {"p": "O DataForge permite escrever os três, e os confere em execução:"},
  { code: `blueprint Conta:
    saldo := 0
    invariant self.saldo bigger_eq 0, "saldo negativo"

    action depositar(v):
        expects v bigger 0, "depósito precisa ser positivo"
        promises self.saldo is before(self.saldo) + v
        self.saldo += v
        yield self.saldo

    action sacar(v):
        expects v bigger 0, "saque precisa ser positivo"
        self.saldo -= v
        yield self.saldo

c := spawn Conta()
out c.depositar(100)
out c.sacar(30)
monitor:
    c.depositar(-5)
handle PreconditionError as e:
    out "pré-condição:", e.mensagem
monitor:
    c.sacar(500)
handle InvariantError as e:
    out "invariante:", e.mensagem
out c.saldo`, lang: 'df' },
  {"p": "Três detalhes:"},
  {"list": ["`expects` falha com `PreconditionError`, e a culpa é de **quem chamou**.", "`promises` roda na **saída** do método. Dentro dele, `before(expr)` vale o que `expr` valia na entrada, e `outcome` é o valor devolvido. Uma promessa quebrada é `PostconditionError`: a culpa é do **método**.", "`invariant` é conferida depois da construção e depois de cada método público chamado de fora. Uma invariante quebrada é `InvariantError`."]},
  {"p": "Repare no último `out`: o saldo ficou negativo. A invariante **denuncia** o estado inválido, mas não desfaz a mudança que o método já fez: quando o erro chega, o `self.saldo -= v` já aconteceu. Por isso a invariante é a última rede de proteção, e não a primeira. A forma certa de impedir o saque é uma pré-condição, conferida **antes** de qualquer mudança:"},
  { code: `blueprint Conta:
    saldo := 0
    invariant self.saldo bigger_eq 0, "saldo negativo"

    action depositar(v):
        expects v bigger 0, "depósito precisa ser positivo"
        self.saldo += v

    action sacar(v):
        expects v bigger 0, "saque precisa ser positivo"
        expects v smaller_eq self.saldo, "saldo insuficiente"
        self.saldo -= v

c := Conta()
c.depositar(100)
monitor:
    c.sacar(500)
handle PreconditionError as e:
    out "recusado antes de mudar:", e.mensagem
out c.saldo`, lang: 'df' },
  {"p": "A pré-condição protege o estado; a invariante garante que um erro de programação num método qualquer (um que esqueceu a pré-condição) seja descoberto na hora, e não semanas depois, num relatório com saldo negativo. Para operações que precisam ser desfeitas por inteiro quando falham, o módulo `Arcane.Dominio` oferece agregados com reversão automática, apresentados no [capítulo 38, “Projeto final: um sistema completo”](/docs/livro/38-projeto-final)."},
  {"h2": "Contratos e classes abstratas"},
  {"p": "Um `contract` declara **só assinaturas**, sem implementação. Ele define uma interface: qualquer blueprint que diga `with Contrato` precisa ter cada método, com uma aridade compatível. Um contrato também serve como **tipo** de parâmetro:"},
  { code: `contract Repositorio:
    action salvar(item)
    action buscar(id)
    get total() -> Integer

blueprint EmMemoria with Repositorio:
    itens := {}
    action salvar(item):
        self.itens[item["id"]] := item
    action buscar(id):
        yield self.itens[id] ?? void
    get total():
        yield len(self.itens)

action popular(repo: Repositorio):
    repo.salvar({"id": 1, "nome": "Ana"})
    repo.salvar({"id": 2, "nome": "Bruno"})
    yield repo.total

r := EmMemoria()
out popular(r)
out r.buscar(2)`, lang: 'df' },
  {"p": "A ação `popular` não sabe nem quer saber que o repositório guarda as coisas na memória. Amanhã outro blueprint, que grava num banco de dados, pode ser passado no lugar, sem mudar uma linha de `popular`. Programar contra contratos, e não contra implementações, é o que permite trocar peças de um sistema grande."},
  {"p": "A diferença entre `trait` e `contract`: o trait pode trazer implementação padrão; o contrato só declara."},
  {"p": "Um `abstract blueprint` é um meio-termo: um blueprint que não pode ser instanciado, com alguns métodos prontos e outros marcados `abstract`, que as filhas completam:"},
  { code: `abstract blueprint Relatorio(titulo):
    abstract action linhas()

    action gerar():
        out "== " + self.titulo + " =="
        cycle l in self.linhas():
            out "- " + l

blueprint RelatorioVendas extends Relatorio:
    action linhas():
        yield ["segunda: 320", "terça: 410"]

RelatorioVendas("Vendas da semana").gerar()
monitor:
    Relatorio("genérico")
handle Error as e:
    out e.type`, lang: 'df' },
  {"p": "Esse é o padrão **método modelo** (*template method*): o esqueleto do algoritmo mora na mãe, e as partes variáveis nas filhas."},
  {"h2": "Modificadores"},
  {"p": "Modificadores declaram intenções que a linguagem passa a cobrar."},
  {"table": {"head": ["Modificador", "Onde", "Efeito"], "rows": [["`private`", "membro", "só o próprio blueprint acessa"], ["`protected`", "membro", "o blueprint e os descendentes"], ["`internal`", "membro", "o arquivo que declarou"], ["`readonly`", "campo", "só a construção escreve"], ["`static steady`", "campo", "constante do blueprint"], ["`final`", "método", "as filhas não sobrescrevem"], ["`override`", "método", "precisa substituir algo herdado"], ["`lazy`", "`get`", "calculado na primeira leitura e guardado"], ["`exclusive`", "método", "uma thread por vez, por objeto"], ["`final`", "blueprint", "ninguém herda dele"], ["`sealed`", "blueprint", "só herda quem está no mesmo arquivo"]]}},
  { code: `blueprint Pedido(numero):
    readonly criado_em := "2026-12-05"
    static steady LIMITE_ITENS := 50
    private itens := []

    action adicionar(item):
        guard len(self.itens) smaller Pedido.LIMITE_ITENS, "pedido cheio"
        self.itens.append(item)
        yield len(self.itens)

    lazy get resumo():
        out "  (calculando o resumo uma única vez)"
        yield $"pedido {self.numero} de {self.criado_em}"

p := Pedido(7)
out p.adicionar("café")
out p.resumo
out p.resumo
monitor:
    p.criado_em := "ontem"
handle Error as e:
    out e.type`, lang: 'df' },
  {"p": "`override` merece destaque. Ele afirma \"este método substitui um que existe na mãe\". Se alguém renomear o método da mãe, a filha deixa de substituí-lo em silêncio, e o defeito pode passar despercebido por meses. Com `override`, a mudança vira um erro na hora:"},
  { code: `blueprint Base:
    action processar(x):
        yield x

blueprint Filha extends Base:
    override action procesar(x):
        yield x * 2`, lang: 'df', title: `encerra com 1` },
  {"h2": "Sobrecarga de ações"},
  {"p": "Ações marcadas `overload` podem ter o mesmo nome com parâmetros diferentes. A chamada escolhe a variante pela quantidade e pelos tipos dos argumentos:"},
  { code: `overload action area(raio: Float):
    yield 3.14159 * raio * raio

overload action area(largura: Float, altura: Float):
    yield largura * altura

overload action area(lados: Cluster):
    yield lados[0] * lados[1]

out area(2.0)
out area(3.0, 4.0)
out area([5, 6])`, lang: 'df' },
  {"p": "Quando nenhuma variante serve, ou duas servem igualmente, a mensagem lista as assinaturas disponíveis."},
  {"h2": "Estender o que já existe: augment"},
  {"p": "`augment` acrescenta métodos a um blueprint já declarado, inclusive a objetos já criados. É útil para organizar um blueprint grande em partes, ou para acrescentar comportamento a um tipo de outro módulo:"},
  { code: `blueprint Ponto(x, y):
    action soma():
        yield self.x + self.y

p := Ponto(3, 4)

augment Ponto:
    action distancia():
        yield sqrt(self.x ** 2 + self.y ** 2)

out p.distancia()`, lang: 'df' },
  {"p": "`augment` não substitui métodos existentes (isso seria uma armadilha: duas partes do programa vendo comportamentos diferentes do mesmo método) e não toca blueprints `final`."},
  {"h2": "Reflexão"},
  {"p": "**Reflexão** é a capacidade de um programa examinar a si mesmo: quais campos um objeto tem, quais métodos, de quem herda. É o que permite escrever código genérico, como um serializador que funciona para qualquer objeto. O módulo `Arcane.Reflexo` descreve cada membro como um vault, com o nome, a visibilidade, o tipo declarado e as anotações; e as operações que **leem** ou **chamam** um membro pelo nome respeitam a visibilidade, como o acesso direto respeitaria."},
  { code: `adopt Arcane.Reflexo as R

blueprint Cliente(nome, email):
    private senha := "segredo"
    action saudacao():
        yield "Olá, " + self.nome

c := Cliente("Ana", "ana@exemplo.com")
out R.nome(Cliente)
cycle campo in R.campos(c):
    out campo["nome"], campo["visibilidade"]
cycle metodo in R.metodos(Cliente):
    out metodo["nome"], metodo["parametros"]`, lang: 'df' },
  {"p": "O módulo `Arcane.Objetos` usa reflexão para copiar, congelar e serializar objetos, e só reconstrói tipos de uma lista autorizada, para que um dado vindo de fora nunca escolha qual blueprint instanciar:"},
  { code: `adopt Arcane.Objetos as Obj

blueprint Produto(nome, preco):
    action toString():
        yield $"{self.nome} R$ {self.preco}"

p := Produto("café", 18.9)
dados := Obj.para_vault(p)
out dados
copia := Obj.de_vault(dados, [Produto])
out copia`, lang: 'df' },
  {"h2": "Metaclasses"},
  {"p": "Uma **metaclasse** controla a criação de blueprints e de objetos. Em DataForge ela é um `meta blueprint` com ganchos de nome fixo (`on_forge`, `on_spawn`, `on_ready`, `on_write` e outros), aplicada com `using`. O uso clássico é o **registro automático**: todo blueprint de uma família se registra ao ser declarado."},
  { code: `adopt Arcane.Reflexo as R

meta blueprint Registro:
    nomes := []
    action on_forge(molde):
        self.nomes.append(R.nome(molde))

blueprint Modelo using Registro:
    id := 0

blueprint Usuario extends Modelo:
    nome := ""

blueprint Produto extends Modelo:
    preco := 0.0

out R.meta_instancia(Modelo).nomes`, lang: 'df' },
  {"p": "Ninguém precisou lembrar de registrar `Usuario` e `Produto`: herdar de `Modelo` basta, porque a metaclasse é herdada. Metaclasses são poderosas e raramente necessárias; antes de escrever uma, confira se um decorador ou um trait não resolve."},
  {"h2": "Memória e desempenho: slots"},
  {"p": "Por padrão, cada objeto guarda os campos num dicionário, que aceita qualquer campo novo. `slots` declara a lista **fechada** de campos: o objeto passa a guardá-los numa lista, gastando muito menos memória, e qualquer campo fora da lista é recusado."},
  { code: `blueprint Pixel:
    slots x, y, cor

p := Pixel()
p.x := 10
p.y := 20
p.cor := "#ff0000"
out p.x, p.y, p.cor
monitor:
    p.brilho := 0.5
handle Error as e:
    out "recusado:", e.type`, lang: 'df' },
  {"p": "Para um punhado de objetos, a diferença é irrelevante. Para um milhão, é a diferença entre caber e não caber na memória."},
  {"h2": "Princípios de projeto"},
  {"p": "Os recursos deste capítulo servem a alguns princípios que vale ter em mente ao desenhar blueprints:"},
  {"list": ["**Responsabilidade única.** Cada blueprint faz uma coisa. Um `Pedido` que também envia e-mails e gera PDFs tem três motivos para mudar.", "**Aberto para extensão, fechado para modificação.** Um sistema novo de pagamento entra como um blueprint novo que cumpre o contrato `Pagamento`, e não como mais um `orif` dentro de uma ação gigante.", "**Substituição.** Uma filha deve poder ser usada onde a mãe é esperada, sem surpresas. Se `Quadrado extends Retangulo` quebra quem muda a largura sem mudar a altura, a herança está errada.", "**Dependa de contratos.** Ações recebem `Repositorio`, não `RepositorioPostgres`.", "**Prefira composição a herança** quando a relação não for \"é um\"."]},
  {"p": "O comando `dataforge oop` mede um projeto segundo essas ideias: calcula métricas clássicas (profundidade de herança, acoplamento, coesão) e aponta os sinais de problema, como blueprints grandes demais ou filhas que ignoram a mãe."},
  {"h2": "Na prática: herança ou composição?"},
  {"p": "A pergunta de projeto mais comum em orientação a objetos é se uma classe deve **herdar** de outra ou **conter** outra. A regra prática: herança quando a filha **é um** tipo da mãe e pode ser usada em qualquer lugar onde a mãe é usada; composição quando a classe **tem um** comportamento que pode ser trocado. Um exemplo de cálculo de frete mostra a diferença:"},
  { code: `trait Frete:
    action custo(peso: Float, distancia: Float) -> Float

blueprint Correio with Frete:
    action custo(peso: Float, distancia: Float) -> Float:
        yield 12.0 + peso * 2.5

blueprint Transportadora with Frete:
    action custo(peso: Float, distancia: Float) -> Float:
        yield 30.0 + distancia * 0.4

blueprint Pedido(itens, frete):
    action peso():
        yield sum([i["peso"] cycle i in self.itens])

    action total(distancia: Float):
        produtos := sum([i["preco"] cycle i in self.itens])
        yield produtos + self.frete.custo(self.peso(), distancia)

itens := [{"preco": 89.9, "peso": 1.2}, {"preco": 45.0, "peso": 0.4}]
cycle frete in [spawn Correio(), spawn Transportadora()]:
    p := spawn Pedido(itens, frete)
    out $"{class_name(frete):<15} total R$ {p.total(120.0):.2f}"`, lang: 'df' },
  {"p": "O pedido **tem** um frete, que se escolhe na criação e se troca sem mexer em `Pedido`. Com herança (`PedidoCorreio extends Pedido`, `PedidoTransportadora extends Pedido`), cada forma nova de frete exigiria uma classe nova de pedido, e um pedido com frete e embalagem especiais exigiria a combinação das duas. Composição cresce somando peças; herança cresce multiplicando classes."},
  {"h2": "Resumo"},
  {"list": ["`expects`, `promises` (com `before` e `outcome`) e `invariant` escrevem os contratos de um método; uma invariante violada desfaz a mudança.", "`contract` declara uma interface; `abstract blueprint` deixa lacunas para as filhas.", "`readonly`, `override`, `final`, `sealed`, `lazy` e companhia transformam intenções em regras cobradas.", "`overload` escolhe a variante pelos argumentos; `augment` acrescenta métodos.", "`Arcane.Reflexo` e `Arcane.Objetos` examinam e serializam objetos; `meta blueprint` controla a criação.", "`slots` fecha a lista de campos e economiza memória."]},
  {"h2": "Para revisar"},
  {"list": ["Explique, com o exemplo do frete, a diferença entre \"é um\" e \"tem um\".", "Por que composição cresce somando e herança multiplicando?", "O que um `trait` garante sobre os blueprints que o implementam?"]},
  {"h2": "Exercícios"},
  {"list": ["Acrescente a um blueprint `Estoque` uma invariante de que nenhuma quantidade é negativa, e uma pós-condição em `retirar` garantindo que a quantidade diminuiu exatamente o pedido.", "Escreva um contrato `Notificador` com `enviar(destino, mensagem)` e duas implementações (`PorEmail`, `PorSMS`) que só imprimem. Escreva uma ação que receba um `Notificador`.", "Use `override` numa hierarquia e renomeie o método da mãe para ver o erro aparecer.", "Escreva três variantes `overload` de uma ação `formatar` para `Integer`, `Float` e `Cluster`.", "Escreva uma metaclasse que conte quantas instâncias de cada blueprint foram criadas, usando o gancho `on_ready`."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 13 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 13", "desc": "Blueprints: objetos e classes", "href": "/docs/livro/13-blueprints"}, {"title": "Capítulo 15 →", "desc": "O sistema de tipos", "href": "/docs/livro/15-tipos"}]},
];

const headings = [{ id: 'design-por-contrato', text: "Design por contrato", level: 2 as const }, { id: 'contratos-e-classes-abstratas', text: "Contratos e classes abstratas", level: 2 as const }, { id: 'modificadores', text: "Modificadores", level: 2 as const }, { id: 'sobrecarga-de-acoes', text: "Sobrecarga de ações", level: 2 as const }, { id: 'estender-o-que-ja-existe-augment', text: "Estender o que já existe: augment", level: 2 as const }, { id: 'reflexao', text: "Reflexão", level: 2 as const }, { id: 'metaclasses', text: "Metaclasses", level: 2 as const }, { id: 'memoria-e-desempenho-slots', text: "Memória e desempenho: slots", level: 2 as const }, { id: 'principios-de-projeto', text: "Princípios de projeto", level: 2 as const }, { id: 'na-pratica-heranca-ou-composicao', text: "Na prática: herança ou composição?", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Orientação a objetos avançada"}
      description={"O capítulo anterior cobriu o que se usa todos os dias."}
      href={"/docs/livro/14-oop-avancada"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
