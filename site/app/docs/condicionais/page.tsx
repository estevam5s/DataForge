import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Condicionais",
  description: "given, orif, otherwise, o ternário e a seleção múltipla com match.",
};

const blocos: Bloco[] = [
  {"h2": "given / orif / otherwise"},
  {"p": "A estrutura condicional do DataForge. `given` lê-se \"dado que\":"},
  { code: `action classificar(n):
    given n bigger 0:
        yield "positivo"
    orif n smaller 0:
        yield "negativo"
    otherwise:
        yield "zero"

cycle n in [5, -3, 0]:
    out $"{n} -> {classificar(n)}"` },
  { code: `5 -> positivo
-3 -> negativo
0 -> zero`, lang: 'text', title: `saída` },
  {"p": "Pode haver quantos `orif` você precisar, e o `otherwise` é opcional."},
  {"h3": "A ordem importa"},
  {"p": "Os ramos são testados de cima para baixo, e o primeiro verdadeiro vence. Coloque sempre o mais específico primeiro:"},
  { code: `action conceito(nota):
    given nota bigger_eq 9:
        yield "A"
    orif nota bigger_eq 7:      # só chega aqui se não for >= 9
        yield "B"
    orif nota bigger_eq 5:
        yield "C"
    otherwise:
        yield "D"` },
  {"h2": "O ternário"},
  {"p": "Para escolher entre dois valores, sem abrir um bloco:"},
  { code: `n := 4
rotulo := "par" given n % 2 is 0 otherwise "impar"
out rotulo` },
  {"p": "Lê-se: *\"este valor, dado que a condição vale, senão o outro\"*. Associa à direita, então encadeia:"},
  { code: `n := 0
x := "positivo" given n bigger 0 otherwise "zero" given n is 0 otherwise "negativo"
out x` },
  {"callout": {"tipo": "dica", "texto": "O ternário rende em dois ou três casos. Com quatro ou mais, um bloco `given`/`orif` lê melhor."}},
  {"h2": "match — seleção múltipla"},
  {"p": "Quando a decisão depende do **formato** do valor, e não de uma condição booleana, o `match` é a ferramenta:"},
  { code: `action dia(n):
    match n:
        point 1:
            yield "segunda"
        point 2:
            yield "terca"
        point 3:
            yield "quarta"
        default:
            yield "desconhecido"

out dia(1), dia(3), dia(9)` },
  {"p": "Diferente de um `switch` de C, **não há fall-through**: o ramo que casa executa e o `match` termina."},
  {"h3": "Alternativas com or"},
  { code: `action tipo(n):
    match n:
        point 1 or 2 or 3:
            yield "pequeno"
        point 100 or 200:
            yield "redondo"
        default:
            yield "outro"` },
  {"p": "O `match` do DataForge vai muito além de comparar valores — ele desmonta estruturas, testa tipos e aceita guardas. Isso está em [Pattern matching](/docs/fundamentos/pattern-matching)."},
  {"h2": "Verdadeiro e falso"},
  {"p": "Em contexto booleano, estes valores são **falsos**:"},
  {"list": ["`void`", "`no`", "`0` e `0.0`", "`\"\"` (texto vazio)", "`[]` (lista vazia)", "`{}` (vault vazio)"]},
  {"p": "Todo o resto é verdadeiro. Ainda assim, comparar explicitamente costuma ler melhor:"},
  { code: `given len(itens) is 0:        # claro
given not itens:              # funciona, mas menos explícito` },
  {"h2": "Corpo na mesma linha"},
  {"p": "Um ramo de uma instrução pode ficar na mesma linha do `:` — é a mesma árvore de um bloco recuado. Bom para guardas curtas:"},
  { code: `action frete(peso):
    given peso smaller_eq 0: yield 0
    orif peso smaller_eq 1: yield 15
    orif peso smaller_eq 5: yield 25
    otherwise: yield 25 + (peso - 5) * 4

assert [frete(0), frete(1), frete(3), frete(7)] is [0, 15, 25, 33]` },
  {"p": "Continuar com uma linha recuada logo abaixo de um corpo na mesma linha é erro: não há como saber se ela está dentro ou fora."},
  {"h2": "Retornar cedo em vez de aninhar"},
  {"p": "Três `given` aninhados viram três guardas no topo da ação, cada uma saindo com `yield`. O caminho principal fica sem recuo:"},
  { code: `action pode_comprar(usuario, valor):
    given not usuario["ativo"]: yield "conta inativa"
    given valor bigger usuario["limite"]: yield "acima do limite"
    given usuario["bloqueado"]: yield "bloqueado"
    yield "ok"

ana := {"ativo": yes, "limite": 500, "bloqueado": no}
assert pode_comprar(ana, 100) is "ok"
assert pode_comprar(ana, 900) is "acima do limite"` },
  {"h2": "Padrões no `match`"},
  {"p": "O `match` casa a **forma** do valor, não só a igualdade, e captura as partes num nome:"},
  { code: `action descrever(v):
    match v:
        point []:
            yield "lista vazia"
        point [x]:
            yield $"um item: {x}"
        point [x, ...resto]:
            yield $"{x} e mais {len(resto)}"
        point {"tipo": "erro", "msg": m}:
            yield $"erro: {m}"
        point Integer as n when n bigger 100:
            yield "numero grande"
        default:
            yield "outra coisa"

assert descrever([]) is "lista vazia"
assert descrever([7]) is "um item: 7"
assert descrever([1, 2, 3]) is "1 e mais 2"
assert descrever({"tipo": "erro", "msg": "sem rede"}) is "erro: sem rede"
assert descrever(500) is "numero grande"
assert descrever("oi") is "outra coisa"` },
  {"callout": {"tipo": "dica", "titulo": "Do específico ao geral", "texto": "Os `point` são tentados em ordem. Uma captura solta (`point n`) no topo engole tudo, e o `check` acusa os de baixo como inalcançáveis (`point-inalcancavel`)."}},
];

const headings = [{ id: 'given-orif-otherwise', text: "given / orif / otherwise", level: 2 as const }, { id: 'a-ordem-importa', text: "A ordem importa", level: 3 as const }, { id: 'o-ternario', text: "O ternário", level: 2 as const }, { id: 'match-selecao-multipla', text: "match — seleção múltipla", level: 2 as const }, { id: 'alternativas-com-or', text: "Alternativas com or", level: 3 as const }, { id: 'verdadeiro-e-falso', text: "Verdadeiro e falso", level: 2 as const }, { id: 'corpo-na-mesma-linha', text: "Corpo na mesma linha", level: 2 as const }, { id: 'retornar-cedo-em-vez-de-aninhar', text: "Retornar cedo em vez de aninhar", level: 2 as const }, { id: 'padroes-no-match', text: "Padrões no `match`", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Condicionais"}
      description={"given, orif, otherwise, o ternário e a seleção múltipla com match."}
      href={"/docs/condicionais"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
