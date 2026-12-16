// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/exercicios.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "64 · Herança genérica",
  description: "1 exercício: herdar de um blueprint genérico com 'extends Caixa<T>', e o campo herdado continua tipado.",
};

const blocos: Bloco[] = [
  {"p": "Nível: **Sistemas e arquitetura** · herdar de um blueprint genérico com 'extends Caixa<T>', e o campo herdado continua tipado · [todos os módulos](/docs/exercicios)"},
  { code: `python3 exercicios/run_all.py 64`, lang: 'bash' },
  {"h2": "Os exercícios"},
  {"table": {"head": ["#", "Título", "Enunciado"], "rows": [["[461](#461-herdar-de-um-blueprint-generico)", "**Herdar de um blueprint generico**", "especialize um blueprint generico por heranca, mantendo o"]]}},
  {"callout": {"tipo": "dica", "titulo": "Cada um traz a explicação junto", "texto": "Neste módulo, cada exercício vem com os conceitos, a saída esperada e sugestões para experimentar — tudo abaixo, e também em `.md` ao lado do `.df` no repositório."}},
  {"h2": "461 · Herdar de um blueprint generico"},
  {"p": "**Enunciado.** especialize um blueprint generico por heranca, mantendo o"},
  { code: `// parametro de tipo, e confira que o campo herdado continua tipado.

// A mae: uma caixa que guarda um valor de um tipo so.
blueprint Caixa<T>:
    guardado: T
    action pegar() -> T:
        yield self.guardado

// A filha herda a caixa COM o parametro: 'extends Caixa<T>'. Antes isso
// era erro de sintaxe — o 'extends' aceitava o nome e nao a instanciacao.
blueprint Rotulada<T> extends Caixa < T >:
    rotulo: String := ""
    action descrever():
        yield $"{self.rotulo}: {self.pegar()}"

r := spawn Rotulada()
r.guardado := 42
r.rotulo := "resposta"
out r.descrever()
assert r.descrever() is "resposta: 42", "o metodo herdado le o campo"

// A anotacao amarra o T, e o campo herdado passa a ser cobrado.
n: Rotulada<Integer> := spawn Rotulada()
n.guardado := 7
assert n.pegar() is 7, "um inteiro cabe numa Rotulada<Integer>"

monitor:
    n.guardado := "sete"
    assert no, "nao devia aceitar texto"
handle Error as e:
    out "recusado:", e.type
    assert e.type is "TypeError", "o campo herdado e conferido"

// Duas camadas: a neta tambem pode repassar o parametro.
blueprint Etiquetada<T> extends Rotulada < T >:
    cor := "azul"

e := spawn Etiquetada()
e.guardado := 3.5
e.rotulo := "medida"
out e.descrever(), e.cor
assert e.descrever() is "medida: 3.5", "tres niveis"

// O parametro pode mudar de nome: o 'T' da mae e o 'U' da filha.
blueprint Pacote<U> extends Caixa < U >:
    peso := 0
p: Pacote<String> := spawn Pacote()
p.guardado := "livro"
monitor:
    p.guardado := 10
    assert no, "U e String aqui"
handle Error as e:
    assert e.type is "TypeError", "o U foi traduzido para o T da mae"

// E a mae pode ser fechada: 'Caixa<Integer>' deixa o campo Integer.
blueprint Contador extends Caixa < Integer >:
    passo := 1
c := spawn Contador()
c.guardado := 5
monitor:
    c.guardado := "cinco"
    assert no, "o campo herdado e Integer"
handle Error as e:
    assert e.type is "TypeError", "a mae concreta tambem e cobrada"
out "ok"`, lang: 'df', title: `exercicios/64-heranca-generica/461_heranca_generica.df` },
  {"h3": "Conceitos"},
  {"p": "`blueprint Rotulada<T> extends Caixa<T>` herda a caixa **com** o parâmetro. A filha declara o próprio `T` e o repassa à mãe; uma anotação como `n: Rotulada<Integer>` amarra o `T`, e a partir dela o campo herdado `guardado: T` só aceita inteiro — na execução e no `check`."},
  { code: `blueprint Caixa<T>:
    guardado: T

blueprint Rotulada<T> extends Caixa<T>:
    rotulo: String := ""`, lang: 'df' },
  {"h3": "O que observar"},
  {"list": ["A quantidade de argumentos é conferida contra a mãe: `extends Caixa<T, T>`"]},
  {"p": "é recusado na leitura, com a mesma mensagem de uma anotação errada."},
  {"list": ["A herança atravessa camadas: `Etiquetada<T> extends Rotulada<T>` continua"]},
  {"p": "repassando o mesmo parâmetro."},
  {"h3": "Armadilhas"},
  {"list": ["O parâmetro **muda de nome sem perder a conferência**: em"]},
  {"p": "`Pacote<U> extends Caixa<U>`, o `guardado: T` da mãe é um `U` na filha, e `Pacote<String>` recusa um número. A tradução vale na execução e no `check`."},
  {"list": ["A mãe também pode ser **fechada**: `Contador extends Caixa<Integer>` tem um"]},
  {"p": "campo `guardado` que é Integer de verdade, sem anotação nenhuma no objeto."},
  {"h3": "Relacionados"},
  {"list": ["[Genéricos](../11-tipos-e-checagem/) e a seção de genéricos da referência."]},
  {"hr": true},
  {"p": "Rode um isolado com `dataforge run exercicios/64-heranca-generica/461_heranca_generica.df`."},
];

const headings = [{ id: 'os-exercicios', text: "Os exercícios", level: 2 as const }, { id: '461-herdar-de-um-blueprint-generico', text: "461 · Herdar de um blueprint generico", level: 2 as const }, { id: 'conceitos', text: "Conceitos", level: 3 as const }, { id: 'o-que-observar', text: "O que observar", level: 3 as const }, { id: 'armadilhas', text: "Armadilhas", level: 3 as const }, { id: 'relacionados', text: "Relacionados", level: 3 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"64 · Herança genérica"}
      description={"1 exercício: herdar de um blueprint genérico com 'extends Caixa<T>', e o campo herdado continua tipado."}
      href={"/docs/exercicios/64-heranca-generica"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
