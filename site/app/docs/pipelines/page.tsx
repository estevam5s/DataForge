import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Pipelines",
  description: "O operador >> com sift, morph e distill — transformação de dados como sintaxe.",
};

const blocos: Bloco[] = [
  {"h2": "O operador >>"},
  {"p": "Pipelines não são uma biblioteca: `>>`, `sift`, `morph` e `distill` fazem parte da gramática da linguagem."},
  { code: `nums := [1, 2, 3, 4, 5, 6]

out nums >> sift n: n % 2 is 0        # [2, 4, 6]      — filtra
out nums >> morph n: n * n            # [1, 4, ...]    — transforma
out nums >> distill acc, v: acc + v 0 # 21             — reduz` },
  {"h2": "sift — filtrar"},
  { code: `pessoas := [
    {"nome": "Ana", "idade": 30},
    {"nome": "Bruno", "idade": 17},
    {"nome": "Carla", "idade": 45}
]

adultos := pessoas >> sift p: p["idade"] bigger_eq 18
out adultos >> morph p: p["nome"]` },
  { code: `[Ana, Carla]`, lang: 'text', title: `saída` },
  {"h2": "morph — transformar"},
  { code: `precos := [100, 200, 300]
out precos >> morph p: round(p * 1.15, 2)

nomes := ["ana", "bruno"]
out nomes >> morph n: n.capitalize()` },
  {"h2": "distill — reduzir"},
  {"p": "A forma é `distill acumulador, valor: expressão valor_inicial`:"},
  { code: `nums := [1, 2, 3, 4, 5]

out nums >> distill acc, v: acc + v 0      # 15  — soma
out nums >> distill acc, v: acc * v 1      # 120 — produto

palavras := ["Data", "Forge"]
out palavras >> distill acc, v: acc + v ""  # DataForge` },
  {"p": "Sem valor inicial, `distill` usa o primeiro elemento como acumulador."},
  {"h2": "Encadeando"},
  { code: `vendas := [120, 45, 300, 80, 500, 15, 250]

total := vendas
    >> sift v: v bigger_eq 100
    >> morph v: v * 1.1
    >> distill acc, v: acc + v 0

out $"total das vendas grandes com 10%: {round(total, 2)}"` },
  {"p": "Uma linha que **começa** com `>>` continua a expressão anterior. Isso permite quebrar pipelines longos sem ruído."},
  {"h2": "Com ações nomeadas"},
  {"p": "Em vez da lambda inline, você pode passar o nome de uma ação:"},
  { code: `action eh_primo(n):
    given n smaller 2:
        yield no
    i := 2
    persist i * i smaller_eq n:
        given n % i is 0:
            yield no
        i += 1
    yield yes

action ao_quadrado(n):
    yield n * n

nums := [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
out nums >> sift eh_primo                       # [2, 3, 5, 7, 11]
out nums >> sift eh_primo >> morph ao_quadrado  # [4, 9, 25, 49, 121]` },
  {"p": "A ação nomeada é preferível quando a lógica tem mais de uma linha, ou quando ela é reutilizada — e ainda pode ser testada isoladamente."},
  {"h2": "Pipeline, compreensão ou laço?"},
  {"p": "As três formas resolvem o mesmo problema. A escolha é de legibilidade:"},
  { code: `# pipeline — vários estágios encadeados
nums >> sift n: n % 2 is 1 >> morph n: n * 2

# compreensão — um filtro e uma transformação
[n * 2 cycle n in nums given n % 2 is 1]

# métodos — quando já se tem a lista na mão
nums.filter(lambda n: n % 2 is 1).map(lambda n: n * 2)` },
  {"table": {"head": ["Situação", "Prefira"], "rows": [["um filtro e uma transformação", "[compreensão](/docs/fundamentos/compreensoes)"], ["três ou mais estágios", "pipeline"], ["termina com uma redução", "pipeline (`distill`)"], ["duas fontes combinadas", "compreensão"], ["lógica com vários passos ou efeitos", "laço `cycle`"]]}},
  {"h2": "Um relatório completo"},
  { code: `vendas := [
    {"vendedor": "Ana", "valor": 1200},
    {"vendedor": "Bruno", "valor": 800},
    {"vendedor": "Ana", "valor": 300},
    {"vendedor": "Carla", "valor": 2000}
]

valores := vendas >> morph v: v["valor"]

out $"faturamento:  {sum(valores)}"
out $"ticket medio: {round(mean(valores), 2)}"
out $"acima de 1000: {vendas >> sift v: v["valor"] bigger 1000 >> morph v: v["vendedor"]}"` },
  { code: `faturamento:  4300
ticket medio: 1075.0
acima de 1000: [Ana, Carla]`, lang: 'text', title: `saída` },
  {"h2": "Duas coisas que pegam"},
  {"callout": {"tipo": "atencao", "titulo": "Dentro de `lambda`, com parênteses", "texto": "O corpo do lambda liga **mais forte** que `>>`. Sem parênteses, `lambda => xs >> morph x: x * 2` canaliza o **lambda** — não `xs`. Escreva `lambda => (xs >> morph x: x * 2)`."}},
  {"callout": {"tipo": "atencao", "titulo": "O valor inicial do `distill` vem depois do corpo", "texto": "`>> distill a, v: a + v 0 / len(x)` divide o **zero**, não a soma — o `0 / len(x)` inteiro é o valor inicial. O resultado fica errado sem nada denunciar. Ponha a divisão fora do pipeline."}},
  {"p": "A fonte precisa ser uma coleção: `Cluster`, `Vault` (as chaves), `String` (os caracteres), `range`, ou qualquer iterável — inclusive um que venha da ponte para o Python. `void` é recusado com a saída: `(x ?? []) >> morph …`."},
  {"h2": "Com streams"},
  {"p": "Pipelines operam sobre listas em memória. Para fonte infinita ou arquivo grande, use [generators](/docs/fundamentos/generators) — que avaliam sob demanda e depois entregam a lista ao pipeline:"},
  { code: `stream action naturais():
    n := 1
    persist yes:
        emit n
        n += 1

primeiros := naturais().take(20)
out primeiros >> sift n: n % 3 is 0` },
  {"h2": "Métodos que completam o pipeline"},
  {"p": "`sift`, `morph` e `distill` filtram, transformam e reduzem. Para as perguntas que vêm depois — o maior por uma chave, a contagem por categoria, o acumulado passo a passo —, os métodos de cluster encaixam no fim:"},
  { code: `vendas := [
    {"loja": "Centro", "valor": 120},
    {"loja": "Norte", "valor": 340},
    {"loja": "Centro", "valor": 80},
    {"loja": "Sul", "valor": 15},
]

relevantes := vendas >> sift v: v["valor"] bigger 50
assert relevantes.count_by(lambda v: v["loja"]) is {"Centro": 2, "Norte": 1}
assert relevantes.max_by(lambda v: v["valor"])["loja"] is "Norte"

acumulado := (vendas >> morph v: v["valor"]).scan(lambda a, b: a + b, 0)
assert acumulado is [0, 120, 460, 540, 555]` },
  {"table": {"head": ["Método", "Devolve"], "rows": [["`max_by(f)` · `min_by(f)`", "o **item** do extremo"], ["`count_by(f)`", "`{chave: quantos}`"], ["`distinct_by(f)`", "o primeiro item de cada chave"], ["`index_by(f)`", "`{chave: item}` — recusa chave repetida"], ["`scan(f, inicial)`", "todos os acumulados pelo caminho"], ["`take_while(f)` · `drop_while(f)`", "corta no primeiro que falha"], ["`flat_map(f)`", "um item vira vários, numa lista só"]]}},
];

const headings = [{ id: 'o-operador', text: "O operador >>", level: 2 as const }, { id: 'sift-filtrar', text: "sift — filtrar", level: 2 as const }, { id: 'morph-transformar', text: "morph — transformar", level: 2 as const }, { id: 'distill-reduzir', text: "distill — reduzir", level: 2 as const }, { id: 'encadeando', text: "Encadeando", level: 2 as const }, { id: 'com-acoes-nomeadas', text: "Com ações nomeadas", level: 2 as const }, { id: 'pipeline-compreensao-ou-laco', text: "Pipeline, compreensão ou laço?", level: 2 as const }, { id: 'um-relatorio-completo', text: "Um relatório completo", level: 2 as const }, { id: 'duas-coisas-que-pegam', text: "Duas coisas que pegam", level: 2 as const }, { id: 'com-streams', text: "Com streams", level: 2 as const }, { id: 'metodos-que-completam-o-pipeline', text: "Métodos que completam o pipeline", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Pipelines"}
      description={"O operador >> com sift, morph e distill — transformação de dados como sintaxe."}
      href={"/docs/pipelines"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
