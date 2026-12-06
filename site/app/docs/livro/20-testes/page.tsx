// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Testes",
  description: "Um teste é um pequeno programa que confere se outro programa faz o que deve.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 20 · Parte III · Ferramentas do ofício* — do livro [DataForge: a linguagem de programação](/docs/livro), página 299 do PDF."},
  {"p": "Um teste é um pequeno programa que confere se outro programa faz o que deve. Escrever testes parece trabalho a mais, até o dia em que uma mudança inocente numa ação quebra três outras que dependiam dela, e os testes avisam em dois segundos o que um cliente avisaria em duas semanas. Testes são o que permite **mudar** um programa com confiança. Este capítulo apresenta as formas de testar em DataForge: o `assert`, as ações de teste, as suítes `crucible`, os dublês, as fixtures e a cobertura."},
  {"h2": "O teste mais simples: assert"},
  {"p": "`assert condição, mensagem` falha quando a condição é falsa. Um arquivo com uma série de `assert` já é um teste:"},
  { code: `action dobro(x):
    yield x * 2

assert dobro(2) is 4, "dobro de 2"
assert dobro(-3) is -6, "dobro de negativo"
assert dobro(0) is 0, "dobro de zero"
out "todas as afirmações passaram"`, lang: 'df' },
  {"p": "É assim que os mais de quatrocentos exercícios do repositório do DataForge são verificados: cada um termina com `assert`s, e um programa roda todos a cada mudança na linguagem. O `assert` tem uma limitação: quando falha, diz que uma expressão deu falso, mas não **o que** se esperava nem **o que** veio."},
  {"h2": "O corredor de testes: dataforge test"},
  {"p": "`dataforge test` procura arquivos de teste (os que terminam em `_test.df`, e os que estão numa pasta `tests/`), roda cada um isolado, e relata o resultado. Num arquivo de teste, cada ação cujo nome começa com `test_` é um caso de teste."},
  {"p": "Um módulo a testar:"},
  { code: `record Item:
    produto: String
    preco: Float
    quantidade: Integer

action subtotal(item):
    yield item.preco * item.quantidade

action total(itens):
    yield sum([subtotal(i) cycle i in itens])

action frete(valor):
    given valor bigger_eq 200:
        yield 0.0
    given valor bigger_eq 100:
        yield 9.9
    yield 19.9

action desconto(valor, cupom):
    match cupom:
        point "DEZ":
            yield valor * 0.10
        point "VINTE":
            yield valor * 0.20 given valor bigger_eq 100 otherwise 0.0
        default:
            yield 0.0`, lang: 'df', title: `carrinho.df` },
  {"p": "E os testes dele, numa pasta `tests/`:"},
  { code: `adopt ../carrinho as C

action test_subtotal():
    assert C.subtotal(C.Item("café", 18.5, 2)) is 37.0

action test_total_de_lista_vazia():
    assert C.total([]) is 0

action test_frete_gratis_acima_de_200():
    assert C.frete(250.0) is 0.0

action test_frete_intermediario():
    assert C.frete(150.0) is 9.9`, lang: 'df', title: `tests/carrinho_test.df` },
  { code: `$ dataforge test`, lang: 'bash' },
  {"p": "Cada arquivo de teste roda num interpretador novo, de modo que um teste não interfere no outro. O código de saída é zero quando tudo passa, e um quando algo falha, o que é o que um servidor de integração contínua precisa para aprovar ou recusar uma mudança."},
  {"h2": "Suítes com crucible e trial"},
  {"p": "Para testes maiores, o DataForge tem uma sintaxe própria. `crucible` abre uma **suíte** com um nome, e cada `trial` é um caso, também com um nome legível. Dentro de um trial, `expect` faz as afirmações:"},
  { code: `adopt ../carrinho as C

crucible "Descontos":

    trial "cupom DEZ dá 10% em qualquer valor":
        expect C.desconto(50.0, "DEZ") is 5.0

    trial "cupom VINTE só vale a partir de 100":
        expect C.desconto(150.0, "VINTE") is 30.0
        expect C.desconto(80.0, "VINTE") is 0.0

    trial "cupom desconhecido não dá desconto":
        expect C.desconto(500.0, "QUALQUER") is 0.0

crucible "Frete":

    trial "faixas de frete":
        expect C.frete(99.99) is 19.9
        expect C.frete(100.0) is 9.9
        expect C.frete(200.0) is 0.0`, lang: 'df', title: `tests/regras_test.df` },
  {"p": "A diferença para o `assert` aparece quando algo falha. Suponha que alguém mude a regra do frete e esqueça de atualizar os testes:"},
  { code: `adopt ../carrinho as C

crucible "Frete revisado":
    trial "a faixa intermediária custa 12,90":
        expect C.frete(150.0) is 12.9`, lang: 'df', title: `tests/quebrado_test.df` },
  { code: `$ dataforge test`, lang: 'bash' },
  {"p": "O relatório diz qual suíte, qual caso, o que se esperava e o que veio. Com quarenta casos, isso é a diferença entre saber o que quebrou e ter de investigar."},
  { code: `$ dataforge test tests/regras_test.df tests/carrinho_test.df`, lang: 'bash' },
  {"p": "Passar arquivos ou pastas restringe o que é rodado."},
  {"h3": "As formas do expect"},
  {"p": "`expect valor is esperado` é a forma mais comum. Para outras verificações, o `expect` recebe o valor entre parênteses e encadeia um **comparador**:"},
  { code: `adopt Crucible

action dividir(a, b):
    guard b isnt 0, "divisão por zero"
    yield a / b

crucible "Comparadores":
    trial "igualdade e tipos":
        expect dividir(10, 4) is 2.5
        expect(dividir(10, 4)).to_be_a("Float")
    trial "faixas e aproximação":
        expect(0.1 + 0.2).to_be_close_to(0.3)
        expect(dividir(9, 3)).to_be_between(2, 4)
    trial "coleções":
        expect([1, 2, 3]).to_contain(2)
        expect([]).to_be_empty()
    trial "erros":
        expect(lambda => dividir(1, 0)).to_raise()

resumo := Crucible.run()
out Crucible.report()`, lang: 'df' },
  {"p": "Uma suíte escrita num arquivo comum (fora de `dataforge test`) roda com `Crucible.run()`, como acima. O comparador `to_raise` recebe uma **lambda**, porque o erro precisa acontecer dentro da conferência, e não antes dela. `to_be_close_to` existe por causa do [capítulo 3, “Valores, tipos e variáveis”](/docs/livro/03-valores-e-variaveis): comparar `Float` com `is` é pedir para falhar por uma diferença na décima sexta casa."},
  {"table": {"head": ["Comparador", "Confere"], "rows": [["`to_be(x)`, `to_equal(x)`", "igualdade"], ["`to_be_close_to(x)`", "igualdade aproximada de `Float`"], ["`to_be_between(a, b)`", "faixa"], ["`to_be_a(\"Tipo\")`, `to_be_instance_of(B)`", "tipo"], ["`to_contain(x)`, `to_be_empty()`", "coleções"], ["`to_be_true()`, `to_be_void()`", "valores especiais"], ["`to_be_greater_than(x)`, `to_be_positive()`", "ordem"], ["`to_raise()`", "que a lambda levanta um erro"]]}},
  {"h2": "Preparar e limpar: setup e fixtures"},
  {"p": "Vários casos de uma suíte costumam precisar do mesmo ponto de partida. Um bloco `setup` dentro do `crucible` roda antes de **cada** trial, num escopo novo, para que um caso nunca veja o que o anterior deixou:"},
  { code: `adopt Crucible

blueprint Pilha:
    itens := []
    action empilhar(x):
        self.itens.append(x)
    action desempilhar():
        yield self.itens.pop()
    action tamanho():
        yield len(self.itens)

crucible "Pilha":
    setup:
        p := Pilha()
        p.empilhar(1)
        p.empilhar(2)

    trial "desempilha o último":
        expect p.desempilhar() is 2
        expect p.tamanho() is 1

    trial "cada trial começa do zero":
        expect p.tamanho() is 2

resumo := Crucible.run()
out Crucible.report()`, lang: 'df' },
  {"p": "O segundo trial vê a pilha com dois itens, apesar de o primeiro ter desempilhado um: o `setup` rodou de novo. Testes que dependem da ordem em que rodam são uma fonte clássica de falhas intermitentes, e o isolamento as impede."},
  {"p": "Quando a preparação também exige uma **limpeza** (fechar um banco, apagar uma pasta temporária), uma **fixture** junta as duas metades: o que vem antes de `provide` prepara, o valor passado a `provide` é entregue ao teste, e o que vem depois limpa, mesmo se o teste falhar:"},
  { code: `adopt Crucible

crucible "Com fixture":
    fixture conexao():
        recurso := {"aberta": yes, "dados": [1, 2, 3]}
        provide recurso
        recurso["aberta"] := no
        out "  (recurso fechado depois do trial)"

    trial "usa o recurso":
        c := conexao()
        expect len(c["dados"]) is 3

resumo := Crucible.run()
out "verde:", resumo["verde"]`, lang: 'df' },
  {"h2": "Dublês: testar sem o mundo de fora"},
  {"p": "Uma ação que envia e-mail, cobra um cartão ou consulta uma API não deveria fazer isso de verdade a cada teste. A técnica é passar, no lugar do serviço real, um **dublê** (*mock*): um objeto que aceita qualquer chamada, devolve o que se programar, e anota tudo o que recebeu para ser conferido depois."},
  { code: `adopt Crucible

blueprint Cadastro(repositorio, notificador):
    action cadastrar(nome, email):
        guard len(nome) bigger_eq 2, "nome curto demais"
        id := self.repositorio.salvar(nome)
        self.notificador.enviar(email, "bem-vindo, " + nome)
        yield id

crucible "Cadastro":
    trial "salva e avisa":
        repo := Crucible.mock("repositorio")
        repo.quando("salvar").devolve(42)
        aviso := Crucible.mock("notificador")

        c := Cadastro(repo, aviso)
        expect c.cadastrar("Ana", "ana@exemplo.com") is 42
        expect repo.chamado_com("salvar", "Ana") is yes
        expect aviso.vezes("enviar") is 1

    trial "nome inválido não salva nem avisa":
        repo := Crucible.mock("repositorio")
        aviso := Crucible.mock("notificador")
        c := Cadastro(repo, aviso)
        expect(lambda => c.cadastrar("A", "a@b.c")).to_raise()
        expect repo.foi_chamado("salvar") is no
        expect aviso.foi_chamado("enviar") is no

resumo := Crucible.run()
out Crucible.report()`, lang: 'df' },
  {"p": "O segundo trial confere algo que só um dublê permite: o que **não** aconteceu. Repare também no desenho do `Cadastro`: ele recebe o repositório e o notificador pelo construtor, em vez de criá-los por dentro. Esse desenho, a **injeção de dependência**, é o que torna o blueprint testável, e é uma das razões para programar contra contratos ([capítulo 14, “Orientação a objetos avançada”](/docs/livro/14-oop-avancada))."},
  {"h2": "Cobertura"},
  {"p": "Testes que passam dizem que o que foi testado funciona. A **cobertura** diz **quanto** foi testado: que porcentagem das linhas do programa rodou durante os testes."},
  { code: `$ dataforge test tests/carrinho_test.df tests/regras_test.df --cobertura`, lang: 'bash' },
  {"p": "As linhas não cobertas são as que nenhum teste exercitou: caminhos de erro, ramos esquecidos, casos de borda. `--minimo=80` faz o comando falhar quando a cobertura fica abaixo de 80%, o que impede que ela caia aos poucos sem ninguém perceber."},
  {"p": "Cobertura alta não prova que o programa está certo: uma linha pode rodar num teste que não confere nada sobre ela. Mas cobertura baixa prova que há código que nenhum teste viu, e é ali que os defeitos se escondem."},
  {"h2": "Desenvolvimento guiado por testes"},
  {"p": "Uma forma de trabalhar que muitos programadores adotam é escrever o teste **antes** do código (*test-driven development*):"},
  {"list": ["Escreva um teste para o próximo comportamento desejado. Rode: ele falha, porque o código ainda não existe.", "Escreva o mínimo de código para o teste passar.", "Melhore o código (*refatore*), com os testes garantindo que nada quebrou."]},
  {"p": "O ciclo curto mantém o código sempre funcionando e sempre testado, e o teste escrito primeiro obriga a pensar no comportamento antes da implementação. O mesmo vale para corrigir um defeito: **primeiro** escreva o teste que reproduz o defeito e falha; depois corrija. O teste garante que aquele defeito nunca volta."},
  {"h2": "O que testar"},
  {"list": ["**Os casos comuns**, que provam que a ação faz o seu trabalho.", "**As bordas**: lista vazia, zero, negativo, o maior valor permitido, texto com acento, o primeiro e o último dia do mês.", "**Os erros**: entradas inválidas devem ser recusadas, com o erro certo.", "**Cada defeito corrigido**, para que não volte."]},
  {"p": "E o que evitar: testes que dependem de rede, de relógio ou de ordem de execução sem controlá-los, porque falham de vez em quando sem motivo, e um teste que falha sem motivo ensina a equipe a ignorar testes."},
  {"h2": "Na prática: testar uma função de limpeza de dados"},
  {"p": "Funções de limpeza são as que mais merecem testes, porque recebem os dados mais imprevisíveis. A função abaixo normaliza telefones brasileiros, e os testes descrevem, um caso por `trial`, tudo o que ela precisa aceitar e recusar:"},
  { code: `action normalizar(texto: String) -> String:
    digitos := "".join([c cycle c in texto given c.isdigit()])
    given digitos.startswith("55") and len(digitos) bigger 11:
        digitos := digitos[2:]
    given len(digitos) isnt 10 and len(digitos) isnt 11:
        trigger $"telefone inválido: {texto}"
    yield $"({digitos[0:2]}) {digitos[2:-4]}-{digitos[-4:]}"

relay normalizar`, lang: 'df', title: `telefone.df` },
  { code: `adopt ./telefone as T

crucible "normalizar telefone":
    trial "celular com máscara":
        expect T.normalizar("(81) 99876-5432") is "(81) 99876-5432"
    trial "celular só com dígitos":
        expect T.normalizar("81998765432") is "(81) 99876-5432"
    trial "com o código do país":
        expect T.normalizar("+55 81 99876-5432") is "(81) 99876-5432"
    trial "fixo com oito dígitos":
        expect T.normalizar("81 3456-7890") is "(81) 3456-7890"
    trial "curto demais é recusado":
        monitor:
            T.normalizar("9876-5432")
            expect no
        handle Error:
            expect yes`, lang: 'df', title: `telefone_test.df` },
  { code: `$ dataforge test telefone_test.df`, lang: 'bash' },
  {"p": "Os nomes dos `trial` formam uma especificação legível: quem nunca viu o código descobre, lendo só os testes, que a função aceita máscara, aceita o código do país e recusa números curtos. Quando alguém encontrar um formato novo que quebra a função, o primeiro passo é acrescentar um `trial` que falha; o segundo, corrigir até ele passar."},
  {"h2": "Resumo"},
  {"list": ["`assert` é o teste mais simples; `dataforge test` roda os arquivos `*_test.df` e a pasta `tests/`, cada um isolado.", "Ações `test_*` são casos; `crucible`/`trial`/`expect` organizam suítes com relatórios legíveis.", "`expect(x).comparador()` cobre aproximação, faixas, tipos, coleções e erros (`to_raise` recebe uma lambda).", "`setup` roda antes de cada trial; `fixture` com `provide` prepara e limpa.", "`Crucible.mock` cria dublês que devolvem respostas programadas e anotam as chamadas.", "`--cobertura` e `--minimo` medem quanto do código os testes exercitam."]},
  {"h2": "Para revisar"},
  {"list": ["Por que os nomes dos `trial` devem descrever comportamento?", "Qual o primeiro passo ao encontrar um formato de entrada que quebra a função?", "O que a cobertura de linhas mede, e o que ela não mede?"]},
  {"h2": "Exercícios"},
  {"list": ["Escreva testes para a ação `conceito(nota)` do [capítulo 6, “Decisões”](/docs/livro/06-decisoes), cobrindo cada faixa e as bordas (exatamente 9, 7 e 5).", "Escreva uma suíte `crucible` para o blueprint `Conta` do [capítulo 13, “Blueprints: objetos e classes”](/docs/livro/13-blueprints), incluindo saques recusados.", "Use um dublê para testar uma ação que consulta a cotação do dólar num \"serviço\" e converte um valor.", "Meça a cobertura dos seus testes do exercício 1 e acrescente casos até chegar a 100%.", "Encontre um defeito proposital num colega (ou num exercício seu), escreva primeiro o teste que falha, e só então corrija."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 10 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 19", "desc": "O analisador, o formatador e o linter", "href": "/docs/livro/19-ferramentas"}, {"title": "Capítulo 21 →", "desc": "Depuração e desempenho", "href": "/docs/livro/21-depuracao-e-desempenho"}]},
];

const headings = [{ id: 'o-teste-mais-simples-assert', text: "O teste mais simples: assert", level: 2 as const }, { id: 'o-corredor-de-testes-dataforge-test', text: "O corredor de testes: dataforge test", level: 2 as const }, { id: 'suites-com-crucible-e-trial', text: "Suítes com crucible e trial", level: 2 as const }, { id: 'as-formas-do-expect', text: "As formas do expect", level: 3 as const }, { id: 'preparar-e-limpar-setup-e-fixtures', text: "Preparar e limpar: setup e fixtures", level: 2 as const }, { id: 'dubles-testar-sem-o-mundo-de-fora', text: "Dublês: testar sem o mundo de fora", level: 2 as const }, { id: 'cobertura', text: "Cobertura", level: 2 as const }, { id: 'desenvolvimento-guiado-por-testes', text: "Desenvolvimento guiado por testes", level: 2 as const }, { id: 'o-que-testar', text: "O que testar", level: 2 as const }, { id: 'na-pratica-testar-uma-funcao-de-limpeza-de-dados', text: "Na prática: testar uma função de limpeza de dados", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Testes"}
      description={"Um teste é um pequeno programa que confere se outro programa faz o que deve."}
      href={"/docs/livro/20-testes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
