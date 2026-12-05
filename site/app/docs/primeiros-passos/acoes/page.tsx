// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/primeiros_passos_avancado.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Ações — dar nome a um pedaço de código",
  description: "action, parâmetros e yield: escrever uma vez, usar em qualquer lugar.",
};

const blocos: Bloco[] = [
  {"p": "Quando o mesmo pedaço de código aparece duas vezes, ele merece um nome. Uma **ação** (a *função* de outras linguagens) recebe valores, faz algo com eles, e devolve um resultado com `yield`."},
  { code: `action imc(peso, altura):
    yield peso / (altura ** 2)

action classificar(valor):
    given valor smaller 18.5:
        yield "abaixo do peso"
    given valor smaller 25:
        yield "normal"
    yield "acima do peso"

meu := imc(70, 1.75)
out $"IMC {round(meu, 1)}: {classificar(meu)}"
assert classificar(imc(70, 1.75)) is "normal"`, lang: 'df' },
  {"callout": {"tipo": "atencao", "titulo": "`yield` devolve **e sai**", "texto": "Assim que um `yield` roda, a ação termina — o que vem depois não é executado. É o que permite escrever `classificar` sem `otherwise`: se a primeira condição valer, a ação já saiu."}},
  {"h2": "Valor padrão e tipos"},
  { code: `action saudar(nome: String, cumprimento := "Ola") -> String:
    yield $"{cumprimento}, {nome}!"

assert saudar("Ana") is "Ola, Ana!"
assert saudar("Bia", "Bom dia") is "Bom dia, Bia!"
// saudar(42) e acusado pelo 'dataforge check' antes de rodar`, lang: 'df' },
  {"h2": "Ação de uma linha"},
  {"p": "Uma ação cujo corpo é só o `yield` pode ficar numa linha:"},
  { code: `action dobro(x): yield x * 2
action eh_par(n): yield n % 2 is 0
assert dobro(21) is 42
assert eh_par(10)`, lang: 'df' },
  {"h2": "Devolver mais de uma coisa"},
  {"p": "Uma ação devolve um valor só — mas esse valor pode ser uma lista, e quem chama a reparte em nomes:"},
  { code: `action dividir(a, b):
    yield [a ~/ b, a % b]

quociente, resto := dividir(17, 5)
assert quociente is 3 and resto is 2`, lang: 'df' },
  {"h2": "Chamar pelo nome do parâmetro"},
  { code: `action parcela(total, vezes := 1, juros := 0.0):
    yield round(total * (1 + juros) / vezes, 2)

assert parcela(300) is 300.0
assert parcela(300, vezes := 3) is 100.0
assert parcela(300, juros := 0.1, vezes := 2) is 165.0`, lang: 'df' },
  {"h2": "Uma ação que chama a si mesma"},
  {"p": "Alguns problemas são definidos por uma versão menor de si mesmos — o fatorial de 5 é 5 vezes o fatorial de 4. A ação pode chamar a si mesma, desde que haja um caso que pare:"},
  { code: `action fatorial(n):
    given n smaller_eq 1: yield 1
    yield n * fatorial(n - 1)

assert fatorial(5) is 120`, lang: 'df' },
  {"h2": "Ação sem nome: `lambda`"},
  {"p": "Para passar uma regra curta a outra ação — ordenar, filtrar —, não é preciso declarar uma ação inteira:"},
  { code: `nomes := ["bia", "ana", "caio"]
assert nomes.map(lambda n: n.upper()) is ["BIA", "ANA", "CAIO"]
assert nomes.filter(lambda n: len(n) is 3) is ["bia", "ana"]`, lang: 'df' },
  {"h2": "Arrumar a casa na saída: `defer`"},
  {"p": "`defer` agenda uma instrução para rodar quando a ação terminar — mesmo que ela termine por erro. É como se fecha o que foi aberto:"},
  { code: `log := []
action trabalhar():
    log.append("abre")
    defer log.append("fecha")
    log.append("trabalha")

trabalhar()
assert log is ["abre", "trabalha", "fecha"]`, lang: 'df' },
  {"p": "Próximo: [O primeiro programa completo](/docs/primeiros-passos/primeiro-programa)."},
];

const headings = [{ id: 'valor-padrao-e-tipos', text: "Valor padrão e tipos", level: 2 as const }, { id: 'acao-de-uma-linha', text: "Ação de uma linha", level: 2 as const }, { id: 'devolver-mais-de-uma-coisa', text: "Devolver mais de uma coisa", level: 2 as const }, { id: 'chamar-pelo-nome-do-parametro', text: "Chamar pelo nome do parâmetro", level: 2 as const }, { id: 'uma-acao-que-chama-a-si-mesma', text: "Uma ação que chama a si mesma", level: 2 as const }, { id: 'acao-sem-nome-lambda', text: "Ação sem nome: `lambda`", level: 2 as const }, { id: 'arrumar-a-casa-na-saida-defer', text: "Arrumar a casa na saída: `defer`", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Ações — dar nome a um pedaço de código"}
      description={"action, parâmetros e yield: escrever uma vez, usar em qualquer lugar."}
      href={"/docs/primeiros-passos/acoes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
