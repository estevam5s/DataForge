// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Modelando dados com classes",
  description: "Os capítulos de dados até aqui trataram os registros como vaults — um dicionário por linha — e as tabelas como Quadros.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 38 · Parte V · Dados, matemática e ciência* — do livro [DataForge: a linguagem de programação](/docs/livro), página 540 do PDF."},
  {"p": "Os capítulos de dados até aqui trataram os registros como vaults — um dicionário por linha — e as tabelas como Quadros. É o jeito certo de **explorar**: rápido, flexível, sem cerimônia. Mas quando a análise vira um programa que roda todo dia, com regras de negócio e com gente nova mexendo nele, o vault solto começa a cobrar: uma chave escrita errado vira `void` calado, uma linha suja atravessa o programa inteiro, e a regra de \"o que é uma venda válida\" fica espalhada por dez lugares."},
  {"p": "Os exemplos deste capítulo leem os arquivos `vendas.csv`, mostrados mais abaixo. O bloco a seguir os grava, e cada exemplo roda depois dele."},
  { code: `adopt Arcane.IO as ArquivosDaPagina
ArquivosDaPagina.write("vendas.csv", """data,loja,produto,quantidade,preco
2026-03-01,Centro,café,3,18.90
2026-03-01,Centro,chá,2,12.50
2026-03-01,Norte,café,5,18.90
2026-03-02,Norte,bolo,,9.00
2026-03-02,Centro,café,-1,18.90
2026-03-02,Sul,pão,10,0.80
2026-03-03,Norte,chá,4,12.50
2026-03-03,Sul,café,2,abc
2026-03-03,Centro,bolo,1,9.00
""")`, lang: 'df', title: `contexto desta página` },
  {"p": "Este capítulo junta as duas metades do livro: as **classes** da Parte II e os **dados** da Parte V. O resultado é um programa de dados em que o formato de cada registro é declarado, a sujeira é recusada na entrada com o motivo, e cada etapa do processamento é um objeto que se testa sozinho."},
  {"h2": "Os dados"},
  {"p": "Um arquivo de vendas com os defeitos de sempre: uma quantidade vazia, uma negativa e um preço que não é número."},
  { code: `data,loja,produto,quantidade,preco
2026-03-01,Centro,café,3,18.90
2026-03-01,Centro,chá,2,12.50
2026-03-01,Norte,café,5,18.90
2026-03-02,Norte,bolo,,9.00
2026-03-02,Centro,café,-1,18.90
2026-03-02,Sul,pão,10,0.80
2026-03-03,Norte,chá,4,12.50
2026-03-03,Sul,café,2,abc
2026-03-03,Centro,bolo,1,9.00`, lang: 'text', title: `vendas.csv` },
  {"h2": "O modelo: o que é uma venda"},
  {"p": "O primeiro passo é dizer, **em código**, o que é uma venda. Um `record` (capítulo {cap:11-records-e-enums}) declara os campos e os tipos; o método `total` mora junto do dado que ele usa. E um segundo record, `Rejeitada`, dá à linha ruim um lugar para ir — com o número da linha e o motivo — em vez de ela sumir:"},
  { code: `// O modelo: o que é uma venda, e o que torna uma venda válida.
record Venda:
    data: String
    loja: String
    produto: String
    quantidade: Integer
    preco: Float

    action total():
        yield round(self.quantidade * self.preco, 2)

// Um problema numa linha: guardado, e não jogado fora em silêncio.
record Rejeitada:
    linha: Integer
    motivo: String

// O CSV chega como TEXTO. Converter é onde a sujeira aparece, e uma
// conversão que falha vira void, para a regra decidir o que fazer.
action como_inteiro(texto):
    monitor:
        yield int(texto)
    handle Error:
        yield void

action como_decimal(texto):
    monitor:
        yield float(texto)
    handle Error:
        yield void

action venda_de(linha, numero):
    q := como_inteiro(linha["quantidade"])
    p := como_decimal(linha["preco"])
    given q is void:
        bruto := linha["quantidade"]
        yield Rejeitada(numero, $"quantidade inválida: '{bruto}'")
    orif p is void:
        yield Rejeitada(numero, $"preço inválido: '{linha['preco']}'")
    orif q smaller_eq 0:
        yield Rejeitada(numero, $"quantidade precisa ser positiva: {q}")
    otherwise:
        yield Venda(str(linha["data"]), linha["loja"], linha["produto"],
                    q, p)

relay Venda, Rejeitada, venda_de`, lang: 'df', title: `modelo.df` },
  {"p": "A conversão é onde a sujeira aparece. O CSV chega como texto, e `int(\"\")` ou `float(\"abc\")` levantam erro; `como_inteiro` e `como_decimal` trocam a falha por `void`, e a regra decide o que fazer com ela. `venda_de` devolve **ou** uma `Venda` **ou** uma `Rejeitada`, nunca uma venda pela metade."},
  { code: `adopt Arcane.IO as IO
adopt ./modelo as M

linhas := IO.read_csv("vendas.csv", yes)
vendas := []
rejeitadas := []
cycle i in range(len(linhas)):
    r := M.venda_de(linhas[i], i + 2)
    given typeof r is "Venda":
        vendas.append(r)
    otherwise:
        rejeitadas.append(r)

out $"{len(vendas)} vendas válidas, {len(rejeitadas)} rejeitadas"
cycle r in rejeitadas:
    out $"  linha {r.linha}: {r.motivo}"
out vendas[0], vendas[0].total()`, lang: 'df' },
  {"p": "As três linhas ruins foram recusadas, cada uma com o motivo e o número da linha no arquivo (a linha 1 é o cabeçalho, por isso a contagem começa em 2). Num relatório de qualidade, essa lista é tão importante quanto as vendas: é ela que diz ao time da loja o que corrigir na origem."},
  {"h2": "Uma coleção que responde perguntas"},
  {"p": "Com as vendas validadas, as perguntas de negócio cabem numa classe que guarda a lista e sabe responder sobre ela:"},
  { code: `// Uma coleção que sabe responder perguntas sobre as vendas que guarda.
blueprint Vendas(itens):
    action tamanho():
        yield len(self.itens)

    action total():
        yield round(sum([v.total() cycle v in self.itens]), 2)

    // devolve uma coleção NOVA: quem filtra não estraga a original
    action onde(condicao):
        yield Vendas([v cycle v in self.itens given condicao(v)])

    // o total por grupo; quem chama diz qual é a chave do grupo
    action total_por(chave):
        grupos := {}
        cycle v in self.itens:
            k := chave(v)
            grupos[k] := round((grupos[k] ?? 0) + v.total(), 2)
        yield grupos

    action campeao(chave):
        totais := self.total_por(chave)
        yield max(keys(totais), lambda k: totais[k])

relay Vendas`, lang: 'df', title: `colecao.df` },
  {"p": "Duas decisões merecem atenção. `onde` devolve uma coleção **nova**, e a original não muda — o mesmo princípio dos verbos do Quadro, que permite fazer várias perguntas sobre os mesmos dados sem que uma estrague a outra. E `total_por` recebe uma **ação** que diz qual é a chave do grupo: a coleção não precisa conhecer os campos de antemão, e a mesma ação serve para agrupar por loja, por produto ou por qualquer coisa que se calcule."},
  { code: `adopt Arcane.IO as IO
adopt ./modelo as M
adopt ./colecao as C

linhas := IO.read_csv("vendas.csv", yes)
lidas := [M.venda_de(linhas[i], i + 2) cycle i in range(len(linhas))]
vendas := C.Vendas([r cycle r in lidas given typeof r is "Venda"])

out $"{vendas.tamanho()} vendas, R$ {vendas.total():.2f}"
out "por loja:   ", vendas.total_por(lambda v: v.loja)
out "por produto:", vendas.total_por(lambda v: v.produto)
out "loja campeã:", vendas.campeao(lambda v: v.loja)

cafe := vendas.onde(lambda v: v.produto is "café")
out $"só café: {cafe.tamanho()} vendas, R$ {cafe.total():.2f}"
out $"a coleção original continua com {vendas.tamanho()}"
assert vendas.total() is 243.2`, lang: 'df' },
  {"h2": "Um pipeline de objetos"},
  {"p": "Um processamento de dados costuma ser uma sequência de etapas: filtrar, transformar, agregar. Quando cada etapa é um objeto com o mesmo **contrato** (capítulo {cap:14-oop-avancada}), a sequência vira uma lista, e o pipeline só a percorre — registrando quantos registros entraram e saíram de cada etapa, que é a primeira coisa que se olha quando o resultado parece errado:"},
  { code: `adopt Arcane.IO as IO
adopt Arcane.Quadro as Q
adopt ./modelo as M
adopt ./colecao as C

// Cada etapa recebe uma coleção e devolve outra.
contract Etapa:
    action nome()
    action executar(vendas)

blueprint DaLoja(loja) with Etapa:
    action nome():
        yield $"só a loja {self.loja}"
    action executar(vendas):
        yield vendas.onde(lambda v: v.loja is self.loja)

blueprint AcimaDe(valor) with Etapa:
    action nome():
        yield $"vendas acima de R$ {self.valor:.2f}"
    action executar(vendas):
        yield vendas.onde(lambda v: v.total() bigger self.valor)

blueprint Pipeline(etapas):
    registro := []

    action rodar(vendas):
        atual := vendas
        cycle e in self.etapas:
            antes := atual.tamanho()
            atual := e.executar(atual)
            depois := atual.tamanho()
            self.registro.append($"{e.nome():<26} {antes} → {depois}")
        yield atual

linhas := IO.read_csv("vendas.csv", yes)
lidas := [M.venda_de(linhas[i], i + 2) cycle i in range(len(linhas))]
todas := C.Vendas([r cycle r in lidas given typeof r is "Venda"])

p := Pipeline([DaLoja("Norte"), AcimaDe(50.0)])
resultado := p.rodar(todas)
cycle linha in p.registro:
    out linha
out $"resultado: {resultado.tamanho()} venda(s), R$ {resultado.total():.2f}"

// a etapa testada sozinha, sem arquivo nenhum
amostra := C.Vendas([M.Venda("d", "Sul", "pão", 1, 0.8),
                     M.Venda("d", "Norte", "café", 1, 18.9)])
assert DaLoja("Norte").executar(amostra).tamanho() is 1

// quando a pergunta é de TABELA, a coleção vira um Quadro
linhas_da_tabela := [{"loja": v.loja, "total": v.total()}
                     cycle v in todas.itens]
tabela := Q.de_vaults(linhas_da_tabela)
out tabela >> agrupar loja >> resumir {"total": "soma"}`, lang: 'df' },
  {"p": "Três vantagens aparecem juntas. **Cada etapa se testa sozinha**, com duas vendas escritas à mão e nenhum arquivo — o `assert` da amostra faz isso. **O registro conta a história** do processamento: \"6 → 2 → 1\" mostra onde os dados foram embora. E **a pergunta de tabela continua com o Quadro**: quando o que se quer é agrupar e resumir, a coleção vira um Quadro em uma linha, e os verbos do capítulo {cap:24-quadro} fazem o resto."},
  {"h2": "Quando usar cada forma"},
  {"table": {"head": ["Situação", "Forma"], "rows": [["explorar um arquivo novo, responder uma pergunta hoje", "vault e Quadro"], ["o formato de cada registro precisa ser garantido", "`record`, com conversão na entrada"], ["linhas ruins precisam de motivo e de destino", "um record de rejeição, e não `void`"], ["regras de negócio sobre os registros", "métodos no record ou na coleção"], ["um processamento em etapas que roda todo dia", "etapas com contrato, e um pipeline"], ["agrupar, juntar e resumir grandes tabelas", "Quadro"]]}},
  {"p": "A regra geral: comece com vault e Quadro, e mude para classes quando o programa passar a ser **mantido**, e não só executado. O custo das classes é escrever o modelo; o ganho é que o erro aparece na entrada, com nome e linha, e não três etapas depois, como um número estranho no relatório."},
  {"h2": "Resumo"},
  {"list": ["Um `record` declara o formato de um registro; métodos moram junto do dado que usam.", "A conversão de texto é onde a sujeira aparece: transforme a falha em `void` e deixe a regra decidir.", "Uma linha ruim vai para um record de rejeição, com a linha e o motivo, e nunca some calada.", "Uma coleção como classe responde perguntas de negócio; filtrar devolve uma coleção nova.", "Etapas com um contrato comum formam um pipeline que se testa por partes e registra quantos registros passam por cada etapa.", "Para agrupar e resumir tabelas, a coleção vira um Quadro."]},
  {"h2": "Para revisar"},
  {"list": ["Por que `venda_de` devolve um `Rejeitada` em vez de `void`?", "Por que `onde` devolve uma coleção nova, em vez de mudar a lista?", "Que vantagem `total_por(lambda v: v.loja)` tem sobre um `total_por_loja()`?", "O que o registro \"6 → 2 → 1\" do pipeline ajuda a descobrir?", "Quando um vault solto é suficiente, e quando vale escrever o modelo?"]},
  {"h2": "Exercícios"},
  {"list": ["Acrescente ao modelo uma validação de data (no formato `AAAA-MM-DD`) e uma rejeição para datas inválidas.", "Escreva uma etapa `SemDuplicadas` que remova vendas repetidas (mesma data, loja e produto) e registre quantas removeu.", "Acrescente à coleção um método `media_por(chave)`, e use-o para a venda média por loja.", "Escreva uma etapa `ComImposto(aliquota)` que devolva uma coleção com o total de cada venda acrescido do imposto, sem mudar as vendas originais.", "Grave as rejeitadas num arquivo `rejeitadas.csv`, com a linha e o motivo, para ser enviado à loja."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 3 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 37", "desc": "Séries temporais", "href": "/docs/livro/37-series-temporais"}, {"title": "Capítulo 39 →", "desc": "Por dentro do interpretador", "href": "/docs/livro/39-interpretador"}]},
];

const headings = [{ id: 'os-dados', text: "Os dados", level: 2 as const }, { id: 'o-modelo-o-que-e-uma-venda', text: "O modelo: o que é uma venda", level: 2 as const }, { id: 'uma-colecao-que-responde-perguntas', text: "Uma coleção que responde perguntas", level: 2 as const }, { id: 'um-pipeline-de-objetos', text: "Um pipeline de objetos", level: 2 as const }, { id: 'quando-usar-cada-forma', text: "Quando usar cada forma", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Modelando dados com classes"}
      description={"Os capítulos de dados até aqui trataram os registros como vaults — um dicionário por linha — e as tabelas como Quadros."}
      href={"/docs/livro/38-dados-com-classes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
