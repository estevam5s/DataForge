// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Armadilhas",
  description: "Toda linguagem tem pontos em que o comportamento surpreende quem vem de outra, ou quem escreve com pressa.",
};

const blocos: Bloco[] = [
  {"p": "*Apêndice C* — do livro [DataForge: a linguagem de programação](/docs/livro), página 591 do PDF."},
  {"p": "Toda linguagem tem pontos em que o comportamento surpreende quem vem de outra, ou quem escreve com pressa. Este apêndice reúne os do DataForge, cada um com um exemplo executado que mostra o comportamento real e a forma certa. Vale relê-lo de tempos em tempos: são os erros que custam mais tempo justamente porque o código parece certo."},
  {"h2": "yield devolve; emit produz"},
  {"p": "`yield` **encerra** a ação. Para produzir uma sequência item a item, use `stream action` com `emit` ([capítulo 17, “Sequências preguiçosas”](/docs/livro/17-generators))."},
  { code: `action primeiros():
    yield 1
    yield 2

stream action sequencia():
    emit 1
    emit 2

out primeiros()
out sequencia().to_cluster()`, lang: 'df' },
  {"h2": "// é comentário, e às vezes divisão"},
  {"p": "`//` abre um comentário, **exceto** quando o contexto indica divisão inteira. O lexer decide por estas regras, nesta ordem:"},
  {"table": {"head": ["#", "Situação", "Lê como"], "rows": [["1", "o token anterior não termina uma expressão (início de linha, `:=`, `,`)", "comentário"], ["2", "dentro de `(`, `[` ou `{` que a própria linha fecha", "divisão"], ["3", "dois ou mais espaços antes do `//`", "comentário"], ["4", "depois vem uma data ou hora (`07/09/2026`, `08:30`)", "comentário"], ["5", "depois vem um número e, em seguida, outro número", "comentário"], ["6", "depois vem um número seguido de letra, aspas ou vírgula e palavra", "comentário"], ["7", "depois da vírgula vem um nome, um espaço e um operador", "divisão"], ["8", "depois vem número, `(`, `-` número, ou chamada/índice/membro", "divisão"], ["9", "qualquer outra coisa", "comentário"]]}},
  { code: `a := 17
out a // 5                # divisão: 3
out a  // cinco espaços antes, então comentário
out [a // 4, a // 3]      # dentro dos colchetes: divisão`, lang: 'df' },
  {"p": "A recomendação é não depender disso: use **`~/`** para divisão inteira, que nunca é ambíguo."},
  {"h2": "Um comentário que é só um número"},
  {"p": "Quando o que vem depois do `//` é só um número, as regras acima o leem como divisão, e não como comentário. Se a intenção era anotar \"3 parcelas\", o número virou divisor, sem nenhum erro:"},
  { code: `total := 90
out total // 3
out total // 3 parcelas`, lang: 'df' },
  {"p": "Na segunda linha, o número seguido de uma palavra é reconhecido como comentário (regra 6). Comece o comentário com uma palavra, deixe dois espaços antes do `//`, ou use `#`."},
  {"h2": "Só espaços na indentação"},
  {"p": "Um caractere de tabulação é erro. Configure o editor para inserir espaços, quatro por nível."},
  {"h2": "Uma linha sem recuo depois dos dois-pontos é erro"},
  {"p": "O corpo de um bloco ou fica na mesma linha (`given x: out 1`) ou vem nas linhas de baixo, recuado. Uma linha sem recuo não é aceita como corpo:"},
  { code: `given 1 bigger 0:
out "sem recuo"`, lang: 'df', title: `encerra com 1` },
  {"h2": "Palavras reservadas que parecem nomes"},
  {"p": "`no`, `in`, `is`, `to`, `from`, `as`, `step`, `point`, `default`, `frame`, `stream`, `emit`, `forge`, `record`, `enum` e `when` são reservadas, e as que mais pegam são as curtas em português:"},
  { code: `// erro: "no" é palavra reservada, e não pode ser parâmetro
action avaliar(no):
    yield no`, lang: 'df', title: `encerra com 1` },
  {"h2": "cycle from … to inclui o fim"},
  {"p": "`cycle i from 1 to 3` passa por 1, 2 **e** 3. O `range(1, 3)`, que segue o Python, exclui o fim."},
  { code: `out [i cycle i in range(1, 3)]
cycle i from 1 to 3:
    out i`, lang: 'df' },
  {"h2": ":= numa ação escreve o nome de fora"},
  {"p": "Se o nome já existe no topo do arquivo, `:=` dentro de uma ação o **atualiza**, em vez de criar um local. Use `shadow` para um local ([capítulo 9, “Ações”](/docs/livro/09-acoes)):"},
  { code: `total := 100

action calcular():
    total := 0
    yield total

calcular()
out total`, lang: 'df' },
  {"h2": "O corpo de um laço tem escopo próprio"},
  {"p": "Um nome criado no corpo de um `cycle`, `persist` ou `perform` não existe fora dele, nem na condição do `persist` de um `perform`. Crie o nome antes do laço:"},
  { code: `achado := void
cycle x in [3, 8, 12]:
    given x bigger 5:
        achado := x
        halt
out achado`, lang: 'df' },
  {"h2": "?? tem a precedência mais baixa"},
  {"p": "`x ?? 0 bigger 5` é `x ?? (0 bigger 5)`. Numa condição, use parênteses:"},
  { code: `x := 10
out x ?? 0 bigger 5
out (x ?? 0) bigger 5`, lang: 'df' },
  {"h2": "void não vira texto com +"},
  {"p": "`\"Olá, \" + nome` com `nome` valendo `void` é um erro, de propósito. Escolha um padrão (`nome ?? \"\"`) ou interpole (`$\"Olá, {nome}\"`)."},
  {"h2": "/ sempre devolve Float"},
  {"p": "`8 / 2` é `4.0`. Para inteiro, `~/`."},
  {"h2": "Divisão inteira e resto arredondam para baixo"},
  {"p": "`-7 ~/ 2` é `-4`, e `-7 % 2` é `1`, como na matemática e no Python, e diferente de C e JavaScript."},
  { code: `out -7 ~/ 2, -7 % 2, int(-7 / 2)`, lang: 'df' },
  {"h2": "round arredonda o empate para o par"},
  { code: `out round(0.5), round(1.5), round(2.5)`, lang: 'df' },
  {"p": "Para o arredondamento comercial, use `Arcane.Decimal`."},
  {"h2": "Float não é exato"},
  {"p": "`0.1 + 0.2` não é `0.3`. Para dinheiro, `Decimal` (sufixo `d`) ou centavos inteiros; para comparar `Float`, uma tolerância."},
  { code: `out 0.1 + 0.2 is 0.3
out abs((0.1 + 0.2) - 0.3) smaller 0.000001
out 0.1d + 0.2d is 0.3d`, lang: 'df' },
  {"h2": "Coleções são passadas por referência"},
  {"p": "`b := a` não copia uma lista: as duas variáveis apontam para a mesma."},
  { code: `a := [1, 2]
b := a
b.append(3)
out a
c := a.copy()
c.append(4)
out a, c`, lang: 'df' },
  {"h2": "sort muda a lista; sorted devolve outra"},
  { code: `xs := [3, 1, 2]
ys := sorted(xs)
out xs, ys
xs.sort()
out xs`, lang: 'df' },
  {"h2": "remove e pop mudam de sentido conforme a coleção"},
  {"p": "Num cluster, o argumento é o **valor**; num vault, a **chave**. `remove` é silencioso quando não acha; `pop` devolve o valor e por isso exige que ele exista."},
  {"h2": "Padrão de sequência não casa com vault"},
  {"p": "`point [a, b]` só casa com listas; `point {\"k\": v}` só com vaults, records e objetos."},
  {"h2": "A ordem dos point importa"},
  {"p": "Do mais específico ao mais geral: uma captura (`point n`) no topo torna tudo abaixo inalcançável, e o analisador avisa."},
  {"h2": "No onde, a coluna vence a variável"},
  {"p": "Dentro de um verbo de tabela, `onde loja is loja` compara a coluna com ela mesma. Dê à variável um nome que não seja de coluna ([capítulo 24, “Tabelas de dados: o Quadro”](/docs/livro/24-quadro))."},
  {"h2": "O valor inicial do distill vem depois do corpo"},
  {"p": "`>> distill a, v: a + v 0` começa do zero. Em `>> distill a, v: a + v 0 / 2`, o que é dividido é o zero. Opere sobre o resultado com parênteses em volta do pipeline."},
  {"h2": "Um ternário dentro de sift, morph ou distill precisa de parênteses"},
  { code: `xs := [3, 9, 4]
out xs >> morph x: ("grande" given x bigger 5 otherwise "pequeno")`, lang: 'df' },
  {"h2": "Um pipeline dentro de lambda precisa de parênteses"},
  {"p": "O corpo de uma lambda liga mais forte que `>>`:"},
  { code: `dobrar_todos := lambda xs: (xs >> morph x: x * 2)
out dobrar_todos([1, 2, 3])`, lang: 'df' },
  {"h2": "Records são imutáveis"},
  {"p": "`p.x := 1` num record é um erro. Use `p with {\"x\": 1}`."},
  {"h2": "self é obrigatório dentro de métodos"},
  {"p": "Sem `self.`, o nome é procurado fora do objeto."},
  {"h2": "trigger não é RuntimeError"},
  {"p": "O erro de `trigger` é `TriggerError`; `handle RuntimeError` não o captura. Para qualquer erro, `handle Error`."},
  { code: `monitor:
    trigger "falhou"
handle RuntimeError:
    out "não chega aqui"
handle Error as e:
    out "capturado como", e.type`, lang: 'df' },
  {"h2": "monitor sem handle não engole o erro"},
  {"p": "Ele só garante o `ensure`; o erro continua subindo."},
  {"h2": "halt numa ação não interrompe o laço de quem chamou"},
  {"p": "Um salto vale só dentro da ação em que foi escrito. Para a ação pedir que o laço pare, ela devolve um valor, e o laço decide."},
  {"h2": "A recursão tem limite; a cauda não"},
  {"p": "Mil quadros de recursão comum é o teto. `yield f(…)` como retorno inteiro é uma chamada de cauda, sem limite ([capítulo 9, “Ações”](/docs/livro/09-acoes))."},
  {"h2": "receive() sem prazo não espera"},
  {"p": "Num canal vazio, `receive()` devolve `void` na hora. Para esperar, `receive(milissegundos)`."},
  {"h2": "Threads escrevendo na mesma variável perdem atualizações"},
  {"p": "A linguagem não sincroniza sozinha. Use `contador`, `mutex` ou canais ([capítulo 25, “Concorrência e paralelismo”](/docs/livro/25-concorrencia)), inclusive em rotas web, que rodam cada pedido numa thread."},
  {"h2": "Query, corpo e cabeçalhos podem não vir"},
  {"p": "Numa rota, `query[\"x\"]` sem `??` dá erro 500 quando o parâmetro falta. O `params` é a exceção: se a rota casou, ele existe."},
  {"h2": "int de um texto inválido é erro, e não zero"},
  { code: `entrada := "doze"
out int(entrada) given isdigit(entrada) otherwise 0`, lang: 'df' },
  {"h2": "typeof devolve texto"},
  {"p": "`typeof(1) is Integer` compara um texto com um tipo. A forma é `typeof(1) is \"Integer\"`, ou um padrão de tipo num `match`."},
  { code: `out typeof(1) is "Integer"`, lang: 'df' },
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 19 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Apêndice B", "desc": "Gramática", "href": "/docs/livro/b-gramatica"}, {"title": "Apêndice D →", "desc": "Funções embutidas", "href": "/docs/livro/d-embutidas"}]},
];

const headings = [{ id: 'yield-devolve-emit-produz', text: "yield devolve; emit produz", level: 2 as const }, { id: 'e-comentario-e-as-vezes-divisao', text: "// é comentário, e às vezes divisão", level: 2 as const }, { id: 'um-comentario-que-e-so-um-numero', text: "Um comentário que é só um número", level: 2 as const }, { id: 'so-espacos-na-indentacao', text: "Só espaços na indentação", level: 2 as const }, { id: 'uma-linha-sem-recuo-depois-dos-dois-pontos-e-erro', text: "Uma linha sem recuo depois dos dois-pontos é erro", level: 2 as const }, { id: 'palavras-reservadas-que-parecem-nomes', text: "Palavras reservadas que parecem nomes", level: 2 as const }, { id: 'cycle-from-to-inclui-o-fim', text: "cycle from … to inclui o fim", level: 2 as const }, { id: 'numa-acao-escreve-o-nome-de-fora', text: ":= numa ação escreve o nome de fora", level: 2 as const }, { id: 'o-corpo-de-um-laco-tem-escopo-proprio', text: "O corpo de um laço tem escopo próprio", level: 2 as const }, { id: 'tem-a-precedencia-mais-baixa', text: "?? tem a precedência mais baixa", level: 2 as const }, { id: 'void-nao-vira-texto-com', text: "void não vira texto com +", level: 2 as const }, { id: 'sempre-devolve-float', text: "/ sempre devolve Float", level: 2 as const }, { id: 'divisao-inteira-e-resto-arredondam-para-baixo', text: "Divisão inteira e resto arredondam para baixo", level: 2 as const }, { id: 'round-arredonda-o-empate-para-o-par', text: "round arredonda o empate para o par", level: 2 as const }, { id: 'float-nao-e-exato', text: "Float não é exato", level: 2 as const }, { id: 'colecoes-sao-passadas-por-referencia', text: "Coleções são passadas por referência", level: 2 as const }, { id: 'sort-muda-a-lista-sorted-devolve-outra', text: "sort muda a lista; sorted devolve outra", level: 2 as const }, { id: 'remove-e-pop-mudam-de-sentido-conforme-a-colecao', text: "remove e pop mudam de sentido conforme a coleção", level: 2 as const }, { id: 'padrao-de-sequencia-nao-casa-com-vault', text: "Padrão de sequência não casa com vault", level: 2 as const }, { id: 'a-ordem-dos-point-importa', text: "A ordem dos point importa", level: 2 as const }, { id: 'no-onde-a-coluna-vence-a-variavel', text: "No onde, a coluna vence a variável", level: 2 as const }, { id: 'o-valor-inicial-do-distill-vem-depois-do-corpo', text: "O valor inicial do distill vem depois do corpo", level: 2 as const }, { id: 'um-ternario-dentro-de-sift-morph-ou-distill-precisa-de-parenteses', text: "Um ternário dentro de sift, morph ou distill precisa de parênteses", level: 2 as const }, { id: 'um-pipeline-dentro-de-lambda-precisa-de-parenteses', text: "Um pipeline dentro de lambda precisa de parênteses", level: 2 as const }, { id: 'records-sao-imutaveis', text: "Records são imutáveis", level: 2 as const }, { id: 'self-e-obrigatorio-dentro-de-metodos', text: "self é obrigatório dentro de métodos", level: 2 as const }, { id: 'trigger-nao-e-runtimeerror', text: "trigger não é RuntimeError", level: 2 as const }, { id: 'monitor-sem-handle-nao-engole-o-erro', text: "monitor sem handle não engole o erro", level: 2 as const }, { id: 'halt-numa-acao-nao-interrompe-o-laco-de-quem-chamou', text: "halt numa ação não interrompe o laço de quem chamou", level: 2 as const }, { id: 'a-recursao-tem-limite-a-cauda-nao', text: "A recursão tem limite; a cauda não", level: 2 as const }, { id: 'receive-sem-prazo-nao-espera', text: "receive() sem prazo não espera", level: 2 as const }, { id: 'threads-escrevendo-na-mesma-variavel-perdem-atualizacoes', text: "Threads escrevendo na mesma variável perdem atualizações", level: 2 as const }, { id: 'query-corpo-e-cabecalhos-podem-nao-vir', text: "Query, corpo e cabeçalhos podem não vir", level: 2 as const }, { id: 'int-de-um-texto-invalido-e-erro-e-nao-zero', text: "int de um texto inválido é erro, e não zero", level: 2 as const }, { id: 'typeof-devolve-texto', text: "typeof devolve texto", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Armadilhas"}
      description={"Toda linguagem tem pontos em que o comportamento surpreende quem vem de outra, ou quem escreve com pressa."}
      href={"/docs/livro/c-armadilhas"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
