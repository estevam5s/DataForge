// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/exercicios.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "61 · Projeto modular",
  description: "3 exercícios: fachada com relay {…} from, plugins com adopt(expr), a raiz @/ e adopt * from.",
};

const blocos: Bloco[] = [
  {"p": "Nível: **A linguagem a fundo** · fachada com relay {…} from, plugins com adopt(expr), a raiz @/ e adopt * from · [todos os módulos](/docs/exercicios)"},
  { code: `python3 exercicios/run_all.py 61`, lang: 'bash' },
  {"h2": "Os exercícios"},
  {"table": {"head": ["#", "Título", "Enunciado"], "rows": [["[406](#406-fachada-relay-from-monta-a-api-de-uma-biblioteca)", "**Fachada: 'relay {…} from' monta a API de uma biblioteca**", "use a biblioteca de precos SO pela fachada (lib/precos), calcule"], ["[407](#407-plugins-adoptexpr-escolhe-o-modulo-em-execucao)", "**Plugins: 'adopt(expr)' escolhe o modulo em execucao**", "um relatorio sai em CSV ou Markdown conforme o formato pedido."], ["[408](#408-a-partir-da-raiz-e-adopt-from)", "**'@/' a partir da raiz, e 'adopt * from'**", "importe a fachada de precos pela RAIZ do projeto (@/), que"]]}},
  {"callout": {"tipo": "dica", "titulo": "Cada um traz a explicação junto", "texto": "Neste módulo, cada exercício vem com os conceitos, a saída esperada e sugestões para experimentar — tudo abaixo, e também em `.md` ao lado do `.df` no repositório."}},
  {"h2": "406 · Fachada: 'relay {…} from' monta a API de uma biblioteca"},
  {"p": "**Enunciado.** use a biblioteca de precos SO pela fachada (lib/precos), calcule"},
  { code: `// o total de um carrinho com imposto, e prove que o nome interno
// '_arredondar' nao atravessa a fachada.

adopt ./lib/precos as Precos

carrinho := [
    Precos.Item("caderno", 12.5, 2),
    Precos.Item("caneta", 3.0, 4),
]

bruto := carrinho >> distill acc, item: acc + Precos.subtotal(item) 0
total := Precos.total_com_imposto(bruto)
out $"bruto {bruto}, com imposto {total}"

assert bruto is 37.0, "2 x 12,50 + 4 x 3,00"
assert total bigger 40.6 and total smaller 40.8, "10% de imposto"
assert Precos.IMPOSTO is 0.1
assert not ("_arredondar" in Precos), "o interno ficou de fora da fachada"
assert "total_com_imposto" in Precos, "o nome de fora e o da fachada"`, lang: 'df', title: `exercicios/61-projeto-modular/406_fachada_com_relay.df` },
  {"p": "Uma biblioteca de verdade tem arquivos internos e uma **API**. A fachada é o arquivo que diz qual é a API: `lib/precos/main.df` tem uma linha só."},
  { code: `relay {Item, subtotal, com_imposto as total_com_imposto, IMPOSTO} from ./regras`, lang: 'df', title: `trecho de lib/precos/main.df` },
  {"table": {"head": ["Forma", "Faz"], "rows": [["`relay from ./m`", "re-exporta **tudo** o que `m` exporta"], ["`relay {a, b} from ./m`", "re-exporta **só** `a` e `b`"], ["`relay {a as b} from ./m`", "re-exporta `a` com o nome `b`"]]}},
  {"h3": "Por que uma fachada"},
  {"list": ["**Quem usa importa um lugar só** (`adopt ./lib/precos as Precos`) e não"]},
  {"p": "sabe — nem precisa saber — que existe um `regras.df` lá dentro."},
  {"list": ["**O interno fica interno.** `_arredondar` é exportado por `regras.df`"]},
  {"p": "(os arquivos de dentro conversam), mas não está na lista da fachada: do lado de fora, `\"_arredondar\" in Precos` é `no`."},
  {"list": ["**Renomear não quebra ninguém.** A fachada escolhe o nome de fora"]},
  {"p": "(`total_com_imposto`); o arquivo de dentro pode mudar o dele."},
  {"p": "O `check` lê a fachada até o arquivo de dentro: `Precos.subtotall(x)` é acusado com sugestão, e um `relay {naoTem} from` é recusado antes de rodar."},
  {"h2": "407 · Plugins: 'adopt(expr)' escolhe o modulo em execucao"},
  {"p": "**Enunciado.** um relatorio sai em CSV ou Markdown conforme o formato pedido."},
  { code: `// Cada formato e um arquivo em plugins/, carregado pelo nome — e um
// formato inexistente vira erro tratado, nao um travamento.

linhas := [{"nome": "caderno", "total": 25}, {"nome": "caneta", "total": 12}]

action relatorio(formato):
    plugin := adopt($"./plugins/{formato}")
    yield plugin.formatar(linhas)

csv := relatorio("csv")
out csv
assert csv is "caderno;25\\ncaneta;12"

md := relatorio("markdown")
out md
assert md.starts_with("| item | total |")

// O mesmo arquivo, pedido duas vezes, e o MESMO modulo: carrega uma vez.
assert adopt("./plugins/csv") is adopt("./plugins/csv")

monitor:
    relatorio("pdf")
    assert no, "nao deveria chegar aqui"
handle ImportError as e:
    out "formato desconhecido:", "pdf"`, lang: 'df', title: `exercicios/61-projeto-modular/407_plugins_com_adopt_dinamico.df` },
  {"p": "`adopt(expr)` é o `adopt` em forma de **expressão**: o módulo é decidido em execução, como o `import()` do JavaScript."},
  { code: `plugin := adopt($"./plugins/{formato}")
yield plugin.formatar(linhas)`, lang: 'df', title: `trecho de 407_plugins_com_adopt_dinamico.df` },
  {"h3": "O que ele garante"},
  {"list": ["**A mesma resolução do `adopt` estático**, a partir do arquivo que"]},
  {"p": "escreve a chamada — dentro de uma ação de outro módulo, é a pasta daquele módulo."},
  {"list": ["**Carrega uma vez.** `adopt(\"./plugins/csv\") is adopt(\"./plugins/csv\")`"]},
  {"p": "é `yes`: o topo do plugin não roda duas vezes."},
  {"list": ["**Um módulo que não existe é `ImportError`**, que um `handle` pega — o"]},
  {"p": "formato desconhecido vira uma mensagem, não um travamento."},
  {"list": ["**Recusa o que não é texto**: `adopt(42)` diz que esperava um `String`."]},
  {"h3": "Cuidado"},
  {"p": "O caminho vem de um valor. Se esse valor vier **de fora** (um parâmetro de rota, um campo de formulário), quem o controla escolhe que arquivo o programa carrega — e um `.c` ou `.rs` é compilado e executado. Compare com uma lista de formatos permitidos antes de chamar `adopt`."},
  {"h2": "408 · '@/' a partir da raiz, e 'adopt * from'"},
  {"p": "**Enunciado.** importe a fachada de precos pela RAIZ do projeto (@/), que"},
  { code: `// continua valendo se este arquivo mudar de pasta, e traga as regras
// internas para o escopo com 'adopt *' para testa-las de perto.

adopt @/lib/precos as P
adopt * from @/lib/precos/regras
// O '*' nunca traz nome que comeca com '_' — como o 'import *' do Python.
// Quem precisa de um deles pede pelo nome:
adopt {_arredondar} from @/lib/precos/regras

item := Item("borracha", 1.25, 3)
out subtotal(item), P.subtotal(item)
assert subtotal(item) is P.subtotal(item), "o mesmo modulo pelos dois caminhos"
assert _arredondar(com_imposto(10.0)) is 11.0
assert IMPOSTO is P.IMPOSTO`, lang: 'df', title: `exercicios/61-projeto-modular/408_raiz_e_curinga.df` },
  {"h3": "`@/` — a partir da raiz do projeto"},
  {"p": "`@/lib/precos` começa na pasta do `forge.toml` (sem `forge.toml`, na pasta do programa principal), como o alias `@/` do TypeScript. Um arquivo fundo em `src/a/b/` deixa de escrever `../../../lib/precos` — que quebra a cada pasta movida — e continua valendo quando o programa é rodado de outro diretório."},
  {"p": "O nome pontuado também acha a raiz: `adopt lib.precos as P` procura na pasta do arquivo, depois na raiz do projeto, depois no diretório atual."},
  {"h3": "`adopt * from` — todo nome exportado, no escopo"},
  { code: `adopt * from @/lib/precos/regras
adopt {_arredondar} from @/lib/precos/regras`, lang: 'df' },
  {"p": "O `*` nunca traz nome que começa com `_`, como o `import *` do Python — quem precisa de um interno pede pelo nome. Use o `*` em teste e em script, onde a origem de cada nome é óbvia; em código de projeto, o apelido (`P.subtotal`) diz de onde cada nome veio."},
  {"h3": "O módulo é o arquivo"},
  {"p": "`P.subtotal(item)` e o `subtotal(item)` trazido pelo `*` são **a mesma ação**: o cache de módulos é pelo caminho real, não pelo texto do `adopt`. Dois arquivos em pastas diferentes que pedem `./config` recebem, cada um, o seu."},
  {"hr": true},
  {"p": "Rode um isolado com `dataforge run exercicios/61-projeto-modular/406_fachada_com_relay.df`."},
];

const headings = [{ id: 'os-exercicios', text: "Os exercícios", level: 2 as const }, { id: '406-fachada-relay-from-monta-a-api-de-uma-biblioteca', text: "406 · Fachada: 'relay {…} from' monta a API de uma biblioteca", level: 2 as const }, { id: 'por-que-uma-fachada', text: "Por que uma fachada", level: 3 as const }, { id: '407-plugins-adoptexpr-escolhe-o-modulo-em-execucao', text: "407 · Plugins: 'adopt(expr)' escolhe o modulo em execucao", level: 2 as const }, { id: 'o-que-ele-garante', text: "O que ele garante", level: 3 as const }, { id: 'cuidado', text: "Cuidado", level: 3 as const }, { id: '408-a-partir-da-raiz-e-adopt-from', text: "408 · '@/' a partir da raiz, e 'adopt * from'", level: 2 as const }, { id: 'a-partir-da-raiz-do-projeto', text: "`@/` — a partir da raiz do projeto", level: 3 as const }, { id: 'adopt-from-todo-nome-exportado-no-escopo', text: "`adopt * from` — todo nome exportado, no escopo", level: 3 as const }, { id: 'o-modulo-e-o-arquivo', text: "O módulo é o arquivo", level: 3 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"61 · Projeto modular"}
      description={"3 exercícios: fachada com relay {…} from, plugins com adopt(expr), a raiz @/ e adopt * from."}
      href={"/docs/exercicios/61-projeto-modular"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
