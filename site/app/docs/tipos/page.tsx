import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Tipos",
  description: "Os tipos primitivos, typeof, cast e as anotações opcionais verificadas.",
};

const blocos: Bloco[] = [
  {"h2": "Os tipos primitivos"},
  {"table": {"head": ["Tipo", "Exemplos", "`typeof` devolve"], "rows": [["Inteiro", "`42`, `0xFF`, `0b1010`, `1_000_000`", "`\"Integer\"`"], ["Decimal", "`3.14`, `1.5e3`", "`\"Float\"`"], ["Texto", "`\"a\"`, `'b'`, `\"\"\"várias linhas\"\"\"`", "`\"String\"`"], ["Booleano", "`yes`, `no`", "`\"Boolean\"`"], ["Nulo", "`void`", "`\"Void\"`"], ["Lista", "`[1, 2, 3]`", "`\"Cluster\"`"], ["Dicionário", "`{\"k\": 1}`", "`\"Vault\"`"]]}},
  {"p": "Os nomes **Cluster** e **Vault** valem uma explicação: são lista e dicionário, com nomes que descrevem o uso — um agrupamento de itens e um cofre de pares chave-valor."},
  {"h2": "typeof"},
  {"p": "`typeof x` devolve **o mesmo nome que você usaria numa anotação**. Isso não é detalhe: significa que as duas formas falam a mesma língua."},
  { code: `idade: Integer := 30
out typeof(idade)          # Integer

record Ponto:
    x: Integer
    y: Integer

enum Cor:
    Vermelho

out typeof(42), typeof(3.14), typeof("a"), typeof(yes), typeof(void)
out typeof([1]), typeof({"k": 1})
out typeof(Ponto(1, 2))    # Ponto — o próprio nome do record
out typeof(Cor.Vermelho)   # Cor — o nome do enum` },
  {"h2": "Conversão"},
  {"p": "`cast valor as Tipo` converte explicitamente:"},
  { code: `out cast "42" as Integer      # 42
out cast 3.9 as Integer       # 3   — trunca, não arredonda
out cast 42 as String         # "42"
out cast "3.5" as Float       # 3.5

out str(42), int("7"), float("2.5"), bool(1)` },
  {"callout": {"tipo": "atencao", "texto": "`cast 3.9 as Integer` dá `3`, não `4`. Truncar é a regra; para arredondar use `round(3.9)`."}},
  {"p": "Uma conversão impossível dispara erro em vez de devolver lixo:"},
  { code: `monitor:
    cast "abc" as Integer
handle e:
    out e.message` },
  {"h2": "Anotações de tipo"},
  {"p": "Opcionais, mas **verificadas** — tanto em tempo de execução quanto pelo [analisador estático](/docs/tecnicas/analise-estatica):"},
  { code: `idade: Integer := 30
nome: String := "Ana"
notas: Cluster := [8, 9, 10]
config: Vault := {"tema": "escuro"}

# recusado:
# quantidade: Integer := 3.5` },
  {"p": "Os nomes aceitos, com seus sinônimos:"},
  {"table": {"head": ["Canônico", "Também aceita"], "rows": [["`Integer`", "`integer`, `int`"], ["`Float`", "`float`"], ["`Number`", "`number` — aceita `Integer` **ou** `Float`"], ["`String`", "`string`, `str`, `text`"], ["`Boolean`", "`boolean`, `bool`"], ["`Cluster`", "`cluster`, `list`, `array`"], ["`Vault`", "`vault`, `dict`, `map`"], ["`Void`", "`void`, `none`"], ["`Action`", "`action`, `function`"], ["`Any`", "`any` — desliga a checagem"]]}},
  {"p": "Qualquer outro nome é tratado como nome de record, enum ou blueprint, e a checagem percorre a cadeia de herança."},
  {"h3": "A regra de alargamento"},
  {"p": "Há uma única flexibilização, e ela existe porque é matematicamente segura:"},
  { code: `media: Float := 8          # ok: todo inteiro é um decimal válido
# quantidade: Integer := 3.5   # erro: 3.5 não é inteiro` },
  {"p": "Um `Integer` entra onde se espera `Float`. O contrário perderia informação, e por isso é recusado."},
  {"h2": "Tipagem gradual com Any"},
  {"p": "`Any` diz explicitamente \"qualquer tipo serve\". É diferente de **não anotar**:"},
  {"table": {"head": ["Forma", "Significa"], "rows": [["`action f(x):`", "não pensei sobre o tipo"], ["`action f(x: Any):`", "pensei, e qualquer tipo serve"]]}},
  {"p": "A segunda comunica intenção. Aceitar `Any` não significa tratar tudo igual — o padrão é estreitar logo na entrada com [pattern matching](/docs/fundamentos/pattern-matching):"},
  { code: `action descrever(v: Any) -> String:
    match v:
        point Integer as n:
            yield $"inteiro {n}"
        point String as s:
            yield $"texto de {len(s)} letras"
        point Cluster as c:
            yield $"lista com {len(c)} itens"
        default:
            yield "outro"` },
  {"h2": "Decimal: dinheiro sem erro de arredondamento"},
  {"p": "`19.99` é um `Float`, guardado em binário — e `0.1 + 0.2` não dá exatamente `0.3`. Com o sufixo `d`, o número é construído a partir do **texto** e fica exato:"},
  { code: `assert 0.1 + 0.2 isnt 0.3
assert 0.1d + 0.2d is 0.3d
assert typeof(19.99d) is "Decimal"

total: Decimal := 0d
cycle preco in [19.90d, 5.10d, 0.99d]:
    total += preco
assert total is 25.99d` },
  {"p": "Misturar `Decimal` com `Float` numa conta é **recusado**: o resultado seria aproximado, com cara de exato. Por isso `Decimal` não é um `Number`."},
  {"h2": "Tupla e conjunto"},
  {"table": {"head": ["Tipo", "Literal", "É"], "rows": [["`Tuple`", "`(1, \"a\")`", "uma forma fixa, com um tipo por posição; não muda"], ["`Set`", "`{1, 2, 3}`", "sem repetidos e sem ordem; `{}` continua sendo vault vazio, e o conjunto vazio é `set()`"], ["`Frozen`", "`freeze([1, 2])`", "uma lista que não muda"]]}},
  { code: `ponto := (3, "norte")
assert typeof(ponto) is "Tuple"
assert ponto[1] is "norte"

tags := {"novo", "promo", "novo"}
assert typeof(tags) is "Set"
assert len(tags) is 2
assert typeof(set()) is "Set"
assert typeof({}) is "Vault"` },
  {"h2": "Tipos com nome: `type`"},
  {"p": "`type` dá nome a um tipo — um apelido, uma união, uma lista fechada de valores ou uma regra. O tipo é cobrado em toda fronteira: declaração, parâmetro, retorno e campo."},
  { code: `type Estado := "ativo" | "inativo" | "suspenso"
type Positivo := Integer where valor bigger 0

action mudar(e: Estado) -> String: yield e
assert mudar("ativo") is "ativo"

recusado := no
monitor:
    mudar("apagado")
handle TypeError:
    recusado := yes
assert recusado

estoque: Positivo := 5
assert estoque is 5` },
  {"p": "Os detalhes estão em [Tipos literais](/docs/tipos/literais), [Tuplas](/docs/tipos/tuplas), [Genéricos](/docs/tipos/genericos) e na [referência de tipos](/docs/referencia/tipos)."},
];

const headings = [{ id: 'os-tipos-primitivos', text: "Os tipos primitivos", level: 2 as const }, { id: 'typeof', text: "typeof", level: 2 as const }, { id: 'conversao', text: "Conversão", level: 2 as const }, { id: 'anotacoes-de-tipo', text: "Anotações de tipo", level: 2 as const }, { id: 'a-regra-de-alargamento', text: "A regra de alargamento", level: 3 as const }, { id: 'tipagem-gradual-com-any', text: "Tipagem gradual com Any", level: 2 as const }, { id: 'decimal-dinheiro-sem-erro-de-arredondamento', text: "Decimal: dinheiro sem erro de arredondamento", level: 2 as const }, { id: 'tupla-e-conjunto', text: "Tupla e conjunto", level: 2 as const }, { id: 'tipos-com-nome-type', text: "Tipos com nome: `type`", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Tipos"}
      description={"Os tipos primitivos, typeof, cast e as anotações opcionais verificadas."}
      href={"/docs/tipos"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
