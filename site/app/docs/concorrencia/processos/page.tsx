// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/concorrencia_mais.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Processos",
  description: "O único caminho para mais de um núcleo no CPython — o que atravessa, o que custa, e o pool que paga a partida uma vez.",
};

const blocos: Bloco[] = [
  {"p": "Duas threads do CPython nunca executam código Python ao mesmo tempo — o **GIL** alterna entre elas. Para conta pesada, threads não ajudam: 8 blocos de CPU em 10 núcleos levaram 1607 ms em série e 1654 ms em threads. Em **processos**, 466 ms: 3,45× mais rápido."},
  { code: `adopt Arcane.Concurrent as P

action pesado(n):
    total := 0
    cycle i from 1 to n:
        total += i * i
    yield total

resultados := P.map_processos(pesado, [1000, 2000, 3000])
assert resultados[0] is 333833500                  // na ordem da entrada`, lang: 'df' },
  {"h2": "`parallel processos:` — a mesma forma do parallel"},
  {"p": "O `parallel:` comum põe cada instrução numa thread, e para conta isso não ajuda. Com uma palavra a mais, cada linha roda num **processo**, e o bloco espera todas:"},
  { code: `action pesado(de, ate):
    total := 0
    cycle i from de to ate:
        total += i * i
    yield total

parallel processos:
    a := pesado(1, 200000)
    b := pesado(200001, 400000)
out a + b
assert a + b is pesado(1, 400000)`, lang: 'df' },
  {"table": {"head": ["Regra", "Por quê"], "rows": [["cada linha é `nome := acao(args)` ou `acao(args)` (inclusive `M.acao(args)` de um módulo)", "o que atravessa é a declaração da ação; uma instrução solta é recusada na leitura"], ["os argumentos são avaliados antes, em ordem", "um argumento com efeito não depende de qual processo chegou primeiro"], ["os nomes valem depois do bloco", "como no `parallel` de threads"], ["um erro chega ao `handle`, os outros em `e.outros`", "o mesmo contrato do `parallel` de threads"], ["`processos` é contextual", "só conta entre `parallel` e `:` — `processos := 3` continua valendo"]]}},
  {"p": "Medido, quatro faixas de números primos até 240 mil em 10 núcleos: **3,9 s** contra **11,5 s** em série. O exercício [459](/docs/exercicios/63-processos-e-pontes) confere a conta."},
  {"h2": "O que atravessa"},
  {"p": "Um processo não vê a memória do outro. O que vai é a **declaração** da ação — a árvore, os parâmetros, os records e blueprints que ela usa — e os dados, copiados. Uma conexão de banco ou um arquivo aberto não atravessam: abra do lado de lá."},
  {"table": {"head": ["Use", "Quando"], "rows": [["`P.map`", "trabalho que **espera** (rede, disco): threads bastam"], ["`parallel processos:`", "poucas chamadas diferentes, cada uma pesada"], ["`P.map_processos`", "a mesma ação sobre muitos itens, uma vez"], ["`P.pool_processos()`", "conta pesada **repetida**: a partida (~100 ms) é paga uma vez"], ["nada disso", "trabalho pequeno: a partida de um processo custa mais que a conta"]]}},
  {"p": "O detalhe completo — o que é copiado, a nota de erro que diz que ele aconteceu no outro processo, o `forkserver` — está em [Paralelismo](/docs/tecnicas/processos)."},
];

const headings = [{ id: 'parallel-processos-a-mesma-forma-do-parallel', text: "`parallel processos:` — a mesma forma do parallel", level: 2 as const }, { id: 'o-que-atravessa', text: "O que atravessa", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Processos"}
      description={"O único caminho para mais de um núcleo no CPython — o que atravessa, o que custa, e o pool que paga a partida uma vez."}
      href={"/docs/concorrencia/processos"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
