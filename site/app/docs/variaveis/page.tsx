import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Variáveis",
  description: "Declaração com :=, constantes com steady, escopo e a variável local com shadow.",
};

const blocos: Bloco[] = [
  {"h2": "Declarar"},
  {"p": "O operador de atribuição é `:=`. Ele cria a variável se ela não existir e atualiza se existir."},
  { code: `nome := "DataForge"
idade := 30
altura := 1.75
ativo := yes
vazio := void

out nome, idade, altura, ativo, vazio` },
  { code: `DataForge 30 1.75 yes void`, lang: 'text', title: `saída` },
  {"callout": {"tipo": "nota", "texto": "`:=` em vez de `=` não é capricho: elimina a confusão clássica entre atribuição e comparação. Em DataForge, `=` sozinho não existe."}},
  {"h2": "Constantes"},
  {"p": "`steady` declara um valor imutável. Reatribuir é erro — detectado inclusive pelo [analisador estático](/docs/tecnicas/analise-estatica), antes de executar."},
  { code: `steady PI := 3.14159
steady LIMITE := 100

out PI, LIMITE

monitor:
    PI := 0
handle e:
    out e.message` },
  { code: `3.14159 100
Cannot reassign steady (constant) 'PI'`, lang: 'text', title: `saída` },
  {"h2": "Escopo"},
  {"p": "Uma ação enxerga as variáveis do escopo onde foi definida. Atribuir a um nome que já existe fora **atualiza** o de fora:"},
  { code: `contador := 0

action incrementar():
    contador := contador + 1     # atualiza o de fora
    yield contador

incrementar()
incrementar()
out contador` },
  { code: `2`, lang: 'text', title: `saída` },
  {"h3": "shadow — uma cópia local"},
  {"p": "Quando você quer um nome local que **não** afeta o de fora, use `shadow`:"},
  { code: `x := 10

action le():
    yield x                  # enxerga o de fora: 10

action sombreia():
    shadow x := 99           # cria uma cópia local
    yield x                  # 99

out le(), sombreia(), x` },
  { code: `10 99 10`, lang: 'text', title: `saída` },
  {"p": "A terceira saída é o ponto: `x` continua valendo 10. `shadow` diz explicitamente \"este nome é meu, aqui dentro\"."},
  {"h2": "Nomes válidos"},
  {"list": ["Começam com letra ou `_`, seguidos de letras, dígitos ou `_`", "São **sensíveis à caixa**: `total` e `Total` são nomes diferentes", "Não podem ser uma das [81 palavras reservadas](/docs/referencia/palavras-reservadas)"]},
  {"callout": {"tipo": "atencao", "titulo": "Cuidado em português", "texto": "As palavras reservadas que mais pegam quem escreve em português: `no`, `in`, `is`, `to`, `from`, `as`, `step`, `point`, `default`. Já `range`, `cluster` e `vault` **são funções**, não reservadas — pode usá-las como nome."}},
  { code: `// nao := 1     # erro: 'no' faz parte de 'nao'? Não — 'nao' é válido.
no := 1         # ERRO: 'no' é palavra reservada (o literal falso)
resposta := no  # certo: usa 'no' como valor` },
  {"h2": "Apagar"},
  {"p": "`delete` remove um nome do escopo:"},
  { code: `temporario := "vai sumir"
out temporario
delete temporario

monitor:
    out temporario
handle e:
    out e.message` },
  { code: `vai sumir
Undefined name: 'temporario'`, lang: 'text', title: `saída` },
  {"h2": "Desestruturar"},
  {"p": "Vários nomes recebem de uma vez as partes de uma lista. `...resto` junta o que sobrar:"},
  { code: `a, b := [10, 20]
assert a is 10 and b is 20

primeiro, ...resto := [1, 2, 3, 4]
assert primeiro is 1
assert resto is [2, 3, 4]

// trocar sem variavel auxiliar
a, b := b, a
assert a is 20 and b is 10` },
  {"h2": "Anotar o tipo"},
  {"p": "`nome: Tipo := valor` declara o que o nome pode guardar, e a anotação **vale depois**: uma atribuição posterior de outro tipo é recusada, na execução e no `dataforge check` (`tipo-na-reatribuicao`)."},
  { code: `idade: Integer := 30
idade := 31                     // ok: continua Integer

recusado := no
monitor:
    idade := "trinta"
handle TypeError:
    recusado := yes
assert recusado
assert idade is 31` },
  {"callout": {"tipo": "atencao", "titulo": "Palavras que não podem ser nome", "texto": "As que mais pegam em português: `no`, `in`, `is`, `to`, `from`, `as`, `step`, `point`, `default`, `frame`, `stream`, `emit`, `forge`, `record`, `enum`, `when`. `nodo := 1` funciona; `no := 1` é erro de sintaxe, com a sugestão de outro nome."}},
  {"h2": "Onde o nome existe depois do bloco"},
  {"table": {"head": ["Bloco", "O nome criado dentro…", "Porque"], "rows": [["`given` / `orif` / `otherwise`", "existe depois", "é como se decide um valor por dois caminhos"], ["`monitor` / `handle`", "existe depois", "como o `try` de Python, Java e JavaScript"], ["`cycle` / `persist`", "**não** existe depois", "cada volta tem o seu escopo; é o que faz um `lambda` lembrar a volta em que nasceu"], ["`action`", "não existe fora", "é local da ação, salvo se o nome já existia fora"]]}},
  { code: `given 10 bigger 5:
    rotulo := "maior"
otherwise:
    rotulo := "menor"
assert rotulo is "maior"

guardadas := []
cycle i in [1, 2, 3]:
    guardadas.append(lambda => i)
assert guardadas.map(lambda f: f()) is [1, 2, 3]` },
];

const headings = [{ id: 'declarar', text: "Declarar", level: 2 as const }, { id: 'constantes', text: "Constantes", level: 2 as const }, { id: 'escopo', text: "Escopo", level: 2 as const }, { id: 'shadow-uma-copia-local', text: "shadow — uma cópia local", level: 3 as const }, { id: 'nomes-validos', text: "Nomes válidos", level: 2 as const }, { id: 'apagar', text: "Apagar", level: 2 as const }, { id: 'desestruturar', text: "Desestruturar", level: 2 as const }, { id: 'anotar-o-tipo', text: "Anotar o tipo", level: 2 as const }, { id: 'onde-o-nome-existe-depois-do-bloco', text: "Onde o nome existe depois do bloco", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Variáveis"}
      description={"Declaração com :=, constantes com steady, escopo e a variável local com shadow."}
      href={"/docs/variaveis"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
