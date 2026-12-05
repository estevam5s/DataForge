// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/primeiros_passos_avancado.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Variáveis e contas",
  description: "Dar nome a um valor com :=, e as contas que a linguagem sabe fazer.",
};

const blocos: Bloco[] = [
  {"p": "Uma **variável** é um nome para um valor. Você guarda o valor uma vez e usa o nome quantas vezes quiser. Em DataForge, guardar se escreve `:=` — lê-se *“recebe”*."},
  { code: `preco := 12.50
quantidade := 3
total := preco * quantidade
out "total:", total

// O nome pode receber outro valor depois.
quantidade := 4
total := preco * quantidade
out "agora:", total
assert total is 50.0`, lang: 'df' },
  {"h2": "As contas"},
  {"table": {"head": ["Escreva", "Faz", "Exemplo", "Dá"], "rows": [["`+` `-` `*`", "soma, subtração, multiplicação", "`7 * 3`", "`21`"], ["`/`", "divisão — sempre com vírgula", "`7 / 2`", "`3.5`"], ["`~/`", "divisão **inteira**", "`7 ~/ 2`", "`3`"], ["`%`", "o resto da divisão", "`7 % 2`", "`1`"], ["`**`", "potência", "`2 ** 10`", "`1024`"]]}},
  { code: `assert 7 / 2 is 3.5
assert 7 ~/ 2 is 3
assert 7 % 2 is 1
assert 2 ** 10 is 1024
assert (2 + 3) * 4 is 20     // os parenteses mandam
assert 2 + 3 * 4 is 14       // sem eles, a multiplicacao vem antes
out "todas as contas conferem"`, lang: 'df' },
  {"callout": {"tipo": "atencao", "titulo": "`//` não é divisão", "texto": "Em muitas linguagens `//` divide; aqui, `//` começa um **comentário**. A divisão inteira é `~/`. Se você escrever `x // 2` e o resultado parecer estranho, é isso."}},
  {"h2": "Constantes"},
  { code: `steady PI := 3.14159
raio := 2
out "area:", PI * raio ** 2
// PI := 3 daria erro: 'steady' e um valor que nao muda.`, lang: 'df' },
  {"h2": "Mudar um valor a partir dele mesmo"},
  {"p": "Somar ao que já existe é tão comum que tem forma curta. `x += 5` é o mesmo que `x := x + 5`:"},
  { code: `saldo := 100
saldo += 50      // deposito
saldo -= 30      // saque
saldo *= 2       // dobrou
assert saldo is 240

// trocar dois valores, numa linha so
a := 1
b := 2
a, b := b, a
assert a is 2 and b is 1`, lang: 'df' },
  {"h2": "Funções de número que já vêm prontas"},
  {"table": {"head": ["Escreva", "Dá", "Faz"], "rows": [["`round(3.14159, 2)`", "`3.14`", "arredonda para N casas"], ["`abs(-4)`", "`4`", "tira o sinal"], ["`max(3, 9)` · `min(3, 9)`", "`9` · `3`", "o maior e o menor"], ["`sqrt(16)`", "`4.0`", "raiz quadrada"], ["`int(\"42\")` · `float(\"2.5\")`", "`42` · `2.5`", "texto vira número"], ["`str(42)`", "`\"42\"`", "número vira texto"]]}},
  { code: `assert round(3.14159, 2) is 3.14
assert abs(-4) is 4
assert max(3, 9) is 9
assert sqrt(16) is 4.0
assert int("42") + 1 is 43
assert str(42) + "!" is "42!"`, lang: 'df' },
  {"h2": "Dinheiro: o sufixo `d`"},
  {"p": "O computador guarda `0.1` de um jeito que não é exatamente um décimo, e a conta mostra isso. Para dinheiro, escreva o número com `d` no fim: ele vira um **decimal exato**."},
  { code: `out 0.1 + 0.2          // 0.30000000000000004
out 0.1d + 0.2d        // 0.3
assert 0.1d + 0.2d is 0.3d

preco := 19.90d
assert preco * 3 is 59.70d`, lang: 'df' },
  {"callout": {"tipo": "nota", "titulo": "Não misture os dois", "texto": "`0.1d + 0.5` é recusado de propósito: somar um valor exato com um aproximado daria um resultado aproximado, e você acharia que era exato. Escolha um dos dois para cada conta."}},
  {"p": "Próximo: [Perguntar ao usuário](/docs/primeiros-passos/entrada)."},
];

const headings = [{ id: 'as-contas', text: "As contas", level: 2 as const }, { id: 'constantes', text: "Constantes", level: 2 as const }, { id: 'mudar-um-valor-a-partir-dele-mesmo', text: "Mudar um valor a partir dele mesmo", level: 2 as const }, { id: 'funcoes-de-numero-que-ja-vem-prontas', text: "Funções de número que já vêm prontas", level: 2 as const }, { id: 'dinheiro-o-sufixo-d', text: "Dinheiro: o sufixo `d`", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Variáveis e contas"}
      description={"Dar nome a um valor com :=, e as contas que a linguagem sabe fazer."}
      href={"/docs/primeiros-passos/variaveis-e-contas"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
