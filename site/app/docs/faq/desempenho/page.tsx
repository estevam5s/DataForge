import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Desempenho",
  description: "O que é lento, por quê, e o que fazer a respeito.",
};

const blocos: Bloco[] = [
  {"h2": "O que esperar"},
  {"p": "DataForge é um **interpretador de árvore** escrito em Python. Isso o torna mais lento que Python — que já é lento perto de uma linguagem compilada. Um `fib(25)` leva 1,28 s onde o CPython leva 0,03 s."},
  {"p": "Para scripts, ferramentas de terminal e processamento de alguns milhares de registros, isso não aparece. Para laços de milhões de iterações, aparece."},
  {"h3": "O que já foi feito"},
  {"p": "O corpo das ações e do programa é **compilado para fechamentos** na primeira execução: a árvore é percorrida uma vez e vira funções Python, o que tira a tabela de despacho do caminho quente."},
  {"table": {"head": ["Carga", "Antes", "Depois", ""], "rows": [
    ["`fib(24)`, recursão", "0,735 s", "0,459 s", "1,60×"],
    ["laço de 300 mil", "0,270 s", "0,174 s", "1,55×"],
    ["200 mil chamadas de método", "0,962 s", "0,535 s", "1,80×"],
    ["200 mil `append` + `distill`", "1,032 s", "0,838 s", "1,23×"]]}},
  {"callout": {"tipo": "nota", "titulo": "Por que não uma VM de bytecode", "texto": "Ela foi **medida** antes de descartada: um protótipo em Python deu 7,9×, e o de fechamentos preservando a semântica inteira deu 6,5×. Mesma ordem de grandeza — a VM não é o salto que o nome sugere, porque ela também rodaria em Python. Fechar uma diferença de 40× exigiria sair do Python, e isso custaria a promessa de zero dependências."}},
  {"h2": "Meça antes de otimizar"},
  { code: `adopt Arcane.Time as Time

action trabalho_pesado():
    yield sum([n * n cycle n in range(0, 200000)])

medida := Time.measure(trabalho_pesado)
out $"{medida.result} em {round(medida.ms, 2)} ms"` },
  {"p": "A intuição sobre o que é lento erra com frequência. Uma medição isolada também é ruído — o **mínimo** de várias execuções é mais informativo que a média."},
  {"h2": "Escolher o algoritmo certo"},
  {"p": "Vale mais que qualquer micro-otimização:"},
  { code: `action com_laco(n):          # O(n)
    total := 0
    cycle i from 1 to n:
        total += i
    yield total

action com_formula(n):       # O(1)
    yield n * (n + 1) ~/ 2` },
  {"p": "As duas dão o mesmo resultado. Para `n = 100000`, a segunda é milhares de vezes mais rápida."},
  {"h2": "Streams para dados grandes"},
  {"p": "A diferença não é de velocidade, é de **memória** — e às vezes de trabalho evitado:"},
  { code: `adopt Arcane.IO as IO

IO.write("app.log", "2026-09-01 INFO subiu\\n2026-09-01 ERROR disco cheio\\n2026-09-01 INFO fim")

stream action linhas_do_log():
    cycle l in IO.read("app.log").lines():
        emit l

stream action interpretar(fonte):
    cycle linha in fonte:
        partes := linha.split(" ")
        emit {"data": partes[0], "nivel": partes[1]}

stream action apenas(fonte, nivel):
    cycle registro in fonte:
        given registro["nivel"] is nivel:
            emit registro

# carrega tudo três vezes
linhas := IO.read("app.log").lines()
registros := linhas >> morph l: {"nivel": l.split(" ")[1]}
erros := registros >> sift e: e["nivel"] is "ERROR"

# lê até o primeiro erro e para
out apenas(interpretar(linhas_do_log()), "ERROR").first()` },
  {"p": "Veja [Streams](/docs/tecnicas/streams)."},
  {"h2": "Índice em vez de busca linear"},
  { code: `pessoas := [{"id": n, "nome": $"pessoa {n}"} cycle n in range(1, 101)]

# O(n) a cada consulta
achado := pessoas >> sift p: p["id"] is 20

# O(n) uma vez, O(1) depois
por_id := {p["id"]: p cycle p in pessoas}
achado := por_id[20]
out achado["nome"]` },
  {"h2": "Banco: execute_many e índices"},
  { code: `DB.execute_many(conn, "INSERT INTO t VALUES (?, ?)", lote)  # uma ida
DB.execute(conn, "CREATE INDEX idx_nome ON produtos(nome)")` },
  {"h2": "Recursão tem limite"},
  {"p": "O interpretador aborta em **1000 quadros** com `StackOverflowError_`. Recursão sobre listas grandes deve virar `>> distill` ou um laço."},
  {"h2": "O que está no roadmap"},
  {"list": ["Cachear a resolução de nomes por nó da AST", "Uma IR e uma VM de bytecode com máquina de pilha", "Cache de compilação entre execuções"]},
  {"p": "Nada disso é urgente enquanto ninguém tiver um caso real onde o desempenho impede o uso. Se você tiver, [abra uma issue](/docs/contribuir) com o código — é a melhor forma de priorizar."},
];

const headings = [{ id: 'o-que-esperar', text: "O que esperar", level: 2 as const }, { id: 'o-que-ja-foi-feito', text: "O que já foi feito", level: 3 as const }, { id: 'meca-antes-de-otimizar', text: "Meça antes de otimizar", level: 2 as const }, { id: 'escolher-o-algoritmo-certo', text: "Escolher o algoritmo certo", level: 2 as const }, { id: 'streams-para-dados-grandes', text: "Streams para dados grandes", level: 2 as const }, { id: 'indice-em-vez-de-busca-linear', text: "Índice em vez de busca linear", level: 2 as const }, { id: 'banco-executemany-e-indices', text: "Banco: execute_many e índices", level: 2 as const }, { id: 'recursao-tem-limite', text: "Recursão tem limite", level: 2 as const }, { id: 'o-que-esta-no-roadmap', text: "O que está no roadmap", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Desempenho"}
      description={"O que é lento, por quê, e o que fazer a respeito."}
      href={"/docs/faq/desempenho"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
