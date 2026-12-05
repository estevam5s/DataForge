import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Ações",
  description: "Funções em DataForge: parâmetros, tipos, aridade, closures, lambdas, decoradores e defer.",
};

const blocos: Bloco[] = [
  {"h2": "Declarar"},
  { code: `action somar(a, b):
    yield a + b

out somar(2, 3)     # 5` },
  {"p": "`yield` devolve o valor **e encerra a ação**. Sem `yield`, a ação devolve `void`."},
  {"callout": {"tipo": "atencao", "texto": "`yield` aqui é **retorno**, não geração. Para produzir uma sequência existe `stream action` com `emit` — veja [Generators](/docs/fundamentos/generators)."}},
  {"h2": "Parâmetros"},
  {"h3": "Valores padrão"},
  { code: `action criar(nome, papel := "leitor", ativo := yes):
    yield {"nome": nome, "papel": papel, "ativo": ativo}

out criar("Ana")                  # papel = "leitor"
out criar("Bruno", "admin")` },
  {"h3": "Argumentos nomeados"},
  { code: `action retangulo(largura := 1, altura := 1):
    yield largura * altura

out retangulo(altura := 5, largura := 3)     # 15 — fora de ordem` },
  {"h3": "Tipos"},
  { code: `action media(nums: Cluster) -> Float:
    yield sum(nums) / len(nums)

out media([1, 2, 3])     # 2.0` },
  {"p": "Parâmetros e retorno são verificados. A mensagem de erro nomeia exatamente o parâmetro:"},
  { code: `parameter 'nums' of action 'media' declared as Cluster but got String`, lang: 'text' },
  {"h2": "Aridade verificada"},
  {"p": "Chamar com argumentos a mais ou a menos dispara erro — e o [analisador estático](/docs/tecnicas/analise-estatica) acha isso antes de executar:"},
  { code: `action f(a, b):
    yield a + b

# f(1)          -> action 'f' is missing argument(s): b
# f(1, 2, 3)    -> action 'f' takes 2 argument(s) but 3 were given` },
  {"h2": "Recursão"},
  { code: `action fatorial(n):
    given n smaller_eq 1:
        yield 1
    yield n * fatorial(n - 1)

out fatorial(6)     # 720` },
  {"p": "Recursão infinita vira `StackOverflowError_` após 1000 quadros, com o nome da ação culpada na mensagem. Recursões legítimas de até ~900 níveis funcionam."},
  {"h2": "Ações de alta ordem e closures"},
  { code: `action fabrica_somador(n):
    action somador(x):
        yield x + n          # 'n' vem do escopo de fora — isso é a closure
    yield somador

soma10 := fabrica_somador(10)
out soma10(5)                  # 15
out fabrica_somador(3)(4)      # 7 — chamada encadeada` },
  {"h2": "Lambdas"},
  {"p": "Três grafias, todas equivalentes:"},
  { code: `dobro := lambda x: x * 2
soma := lambda a, b => a + b
fixo := lambda: 42

out [1, 2, 3].map(lambda n: n * n)              # [1, 4, 9]
out [1, 2, 3, 4].filter(lambda n: n % 2 is 0)   # [2, 4]` },
  {"callout": {"tipo": "atencao", "titulo": "Um pipeline no corpo pede parênteses", "texto": "O corpo do lambda liga **mais forte** que `>>`. Sem parênteses, `lambda => xs >> morph x: x * 2` canaliza o **lambda** — não `xs`. A forma certa é `lambda => (xs >> morph x: x * 2)`, e é o que a mensagem de erro mostra."}},
  {"h2": "Recursão: o teto é mil quadros"},
  {"p": "Recursões de até ~900 níveis funcionam sem nada especial. Acima disso, `StackOverflowError` — e o teto é atingido por recursão **legítima** com frequência: uma travessia de árvore de cinco mil nós não tem nada de infinita."},
  {"p": "A primeira saída é a **chamada de cauda**. Quando `yield f(…)` é o retorno inteiro — não há nada depois dele — o quadro existe só para repassar o resultado, e a linguagem reusa **um**:"},
  { code: `action somar(n, acc):
    given n is 0:
        yield acc
    yield somar(n - 1, acc + n)

out somar(200000, 0)        // duzentos mil niveis, sem estourar` },
  {"p": "O acumulador é o que torna a cauda possível: `yield 1 + f(n - 1)` **não** é cauda, porque a soma acontece depois da chamada."},
  {"p": "A segunda saída vale para qualquer travessia e não pede que a chamada seja cauda — um `cycle` com a pilha como dado:"},
  { code: `action total(raiz):
    pilha := [raiz]
    soma := 0
    persist len(pilha) bigger 0:
        atual := pop(pilha)
        soma := soma + atual.valor
        cycle f in atual.filhos:
            pilha.append(f)
    yield soma` },
  {"p": "A pilha vira um `Cluster` no monte, e o teto passa a ser a memória. A mensagem do erro traz as duas saídas, com o código."},
  {"h2": "Decoradores"},
  {"p": "`mark @nome` envolve uma ação com outra, sem alterar seu corpo:"},
  { code: `action com_log(fn):
    action envolvida(x):
        out $"  [log] chamada com {x}"
        yield fn(x)
    yield envolvida

mark @com_log
action triplo(x):
    yield x * 3

out triplo(5)` },
  { code: `  [log] chamada com 5
15`, lang: 'text', title: `saída` },
  {"h2": "defer"},
  {"p": "Agenda um bloco para rodar quando a ação terminar — **em qualquer caminho de saída**, inclusive por erro:"},
  { code: `action com_recurso():
    abrir()
    defer:
        fechar()          # roda aconteça o que acontecer
    processar()
    yield "pronto"` },
  {"p": "Vários `defer` rodam em ordem inversa (LIFO), que é a ordem correta para desmontar recursos dependentes. Detalhes em [Tratamento de erros](/docs/erros)."},
  {"h2": "Ação de uma linha"},
  {"p": "Quando o corpo é uma instrução só, ela fica na linha da declaração:"},
  { code: `action quadrado(x): yield x * x
action saudacao(nome): yield $"Ola, {nome}!"
assert quadrado(9) is 81
assert saudacao("Ana") is "Ola, Ana!"` },
  {"h2": "Devolver vários valores"},
  { code: `action minmax(xs):
    yield [min(xs), max(xs)]

menor, maior := minmax([4, 9, 1, 7])
assert menor is 1 and maior is 9` },
  {"h2": "`defer` de uma linha"},
  {"p": "O fechamento fica logo abaixo de quem abriu, e roda na saída da ação — do último ao primeiro, inclusive quando a ação falha:"},
  { code: `passos := []
action copiar():
    passos.append("abre origem")
    defer passos.append("fecha origem")
    passos.append("abre destino")
    defer passos.append("fecha destino")
    trigger "disco cheio"

monitor:
    copiar()
handle Error:
    passos.append("tratou")
assert passos is ["abre origem", "abre destino", "fecha destino", "fecha origem", "tratou"]` },
  {"h2": "Um salto não atravessa a ação"},
  {"p": "`halt` e `skip` valem para o laço **da própria ação**. Uma ação chamada de dentro de um laço não pode pará-lo com `halt` — isso é erro, na execução e no `check`. Para parar o laço de quem chamou, devolva um valor e deixe quem chamou decidir:"},
  { code: `action deve_parar(n): yield n bigger 3

vistos := []
cycle n in [1, 2, 3, 4, 5]:
    given deve_parar(n): halt
    vistos.append(n)
assert vistos is [1, 2, 3]` },
  {"h2": "Recursão sem teto: `yield f(...)`"},
  {"p": "Quando a chamada recursiva é o retorno **inteiro** (`yield f(...)`), a linguagem reusa o quadro, e a recursão deixa de ter o teto de mil chamadas:"},
  { code: `action somar_ate(n, acc := 0):
    given n is 0: yield acc
    yield somar_ate(n - 1, acc + n)

assert somar_ate(50000) is 1250025000` },
];

const headings = [{ id: 'declarar', text: "Declarar", level: 2 as const }, { id: 'parametros', text: "Parâmetros", level: 2 as const }, { id: 'valores-padrao', text: "Valores padrão", level: 3 as const }, { id: 'argumentos-nomeados', text: "Argumentos nomeados", level: 3 as const }, { id: 'tipos', text: "Tipos", level: 3 as const }, { id: 'aridade-verificada', text: "Aridade verificada", level: 2 as const }, { id: 'recursao', text: "Recursão", level: 2 as const }, { id: 'acoes-de-alta-ordem-e-closures', text: "Ações de alta ordem e closures", level: 2 as const }, { id: 'lambdas', text: "Lambdas", level: 2 as const }, { id: 'recursao-o-teto-e-mil-quadros', text: "Recursão: o teto é mil quadros", level: 2 as const }, { id: 'decoradores', text: "Decoradores", level: 2 as const }, { id: 'defer', text: "defer", level: 2 as const }, { id: 'acao-de-uma-linha', text: "Ação de uma linha", level: 2 as const }, { id: 'devolver-varios-valores', text: "Devolver vários valores", level: 2 as const }, { id: 'defer-de-uma-linha', text: "`defer` de uma linha", level: 2 as const }, { id: 'um-salto-nao-atravessa-a-acao', text: "Um salto não atravessa a ação", level: 2 as const }, { id: 'recursao-sem-teto-yield-f', text: "Recursão sem teto: `yield f(...)`", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Ações"}
      description={"Funções em DataForge: parâmetros, tipos, aridade, closures, lambdas, decoradores e defer."}
      href={"/docs/acoes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
