// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/primeiros_passos_avancado.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Listas, vaults e conjuntos",
  description: "Guardar muitos valores: a lista em ordem, o vault por nome, o conjunto sem repetição.",
};

const blocos: Bloco[] = [
  {"p": "Uma variável guarda um valor. Para guardar muitos, há três coleções, e cada uma responde uma pergunta diferente."},
  {"table": {"head": ["Coleção", "Escreve", "Responde"], "rows": [["**Cluster** (lista)", "`[10, 20, 30]`", "*qual é o terceiro?* — pela posição, a partir de 0"], ["**Vault** (dicionário)", "`{\"nome\": \"Ana\"}`", "*qual é o nome?* — pela chave"], ["**Set** (conjunto)", "`{\"azul\", \"verde\"}`", "*isto está aqui?* — sem repetição e sem ordem"]]}},
  { code: `notas := [7.5, 9, 6]
notas.append(10)
out notas[0], notas[-1], len(notas)     // o primeiro, o ultimo, quantos
assert notas[1] is 9

aluna := {"nome": "Ana", "idade": 20}
aluna["curso"] := "Matematica"
out aluna["nome"], "cursa", aluna["curso"]
assert "idade" in aluna

cores := {"azul", "verde", "azul"}       // a repeticao some
assert len(cores) is 2 and "verde" in cores
assert set([1, 1, 2]) is {1, 2}`, lang: 'df' },
  {"callout": {"tipo": "atencao", "titulo": "A lista começa no zero", "texto": "`notas[0]` é o **primeiro** item, e `notas[1]` o segundo. É a convenção de quase toda linguagem, e o erro mais comum de quem começa. `notas[-1]` é o último, sem precisar saber o tamanho."}},
  {"h2": "Percorrer"},
  { code: `produtos := {"cafe": 18.5, "pao": 7.0, "leite": 5.2}
total := 0
cycle nome in produtos:
    out $"{nome}: R$ {produtos[nome]}"
    total += produtos[nome]
assert total is 30.7`, lang: 'df' },
  {"h2": "Mexer numa lista"},
  { code: `compras := ["pao", "leite"]
compras.append("cafe")          // acrescenta no fim
compras.insert(0, "manteiga")   // acrescenta na posicao 0
compras.remove("leite")         // tira pelo valor
assert compras is ["manteiga", "pao", "cafe"]
assert len(compras) is 3
assert compras[0] is "manteiga"
assert compras[-1] is "cafe"     // -1 e o ultimo`, lang: 'df' },
  {"h2": "Pegar um pedaço"},
  { code: `nums := [10, 20, 30, 40, 50]
assert nums[1:3] is [20, 30]      // do 1 ate antes do 3
assert nums[:2] is [10, 20]       // os dois primeiros
assert nums[::-1] is [50, 40, 30, 20, 10]`, lang: 'df' },
  {"h2": "Transformar e filtrar"},
  {"p": "Montar uma lista nova a partir de outra cabe numa linha — a **compreensão**:"},
  { code: `precos := [12, 45, 8, 30]
com_desconto := [p * 0.9 cycle p in precos]
caros := [p cycle p in precos given p bigger 20]
assert caros is [45, 30]
assert precos.sorted() is [8, 12, 30, 45]`, lang: 'df' },
  {"h2": "Perguntas sobre uma lista de registros"},
  {"p": "Com uma lista de vaults, os métodos `_by` respondem perguntas devolvendo o **item** inteiro:"},
  { code: `pedidos := [
    {"cliente": "Ana", "valor": 120},
    {"cliente": "Bia", "valor": 340},
    {"cliente": "Ana", "valor": 80},
]
maior := pedidos.max_by(lambda p: p["valor"])
assert maior["cliente"] is "Bia"
assert pedidos.count_by(lambda p: p["cliente"]) is {"Ana": 2, "Bia": 1}`, lang: 'df' },
  {"h2": "Conjunto: sem repetidos"},
  { code: `visitantes := {"ana", "bia", "ana", "caio"}
assert len(visitantes) is 3
assert "bia" in visitantes`, lang: 'df' },
  {"p": "A lista completa de métodos está em [Coleções](/docs/colecoes)."},
  {"p": "Próximo: [Ações](/docs/primeiros-passos/acoes)."},
];

const headings = [{ id: 'percorrer', text: "Percorrer", level: 2 as const }, { id: 'mexer-numa-lista', text: "Mexer numa lista", level: 2 as const }, { id: 'pegar-um-pedaco', text: "Pegar um pedaço", level: 2 as const }, { id: 'transformar-e-filtrar', text: "Transformar e filtrar", level: 2 as const }, { id: 'perguntas-sobre-uma-lista-de-registros', text: "Perguntas sobre uma lista de registros", level: 2 as const }, { id: 'conjunto-sem-repetidos', text: "Conjunto: sem repetidos", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Listas, vaults e conjuntos"}
      description={"Guardar muitos valores: a lista em ordem, o vault por nome, o conjunto sem repetição."}
      href={"/docs/primeiros-passos/colecoes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
