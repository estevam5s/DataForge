// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Módulos e pacotes",
  description: "Um programa de cem linhas cabe num arquivo.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 18 · Parte II · Estruturando programas* — do livro [DataForge: a linguagem de programação](/docs/livro), página 263 do PDF."},
  {"p": "Um programa de cem linhas cabe num arquivo. Um sistema de cem mil linhas, não: ele precisa ser dividido em partes com responsabilidades claras, que possam ser lidas, testadas e modificadas separadamente. Em DataForge, cada arquivo `.df` é um **módulo**; `adopt` traz um módulo para dentro de outro, e `relay` declara o que um módulo oferece. Este capítulo apresenta o sistema de módulos, a organização de projetos grandes, os pacotes de terceiros e a ponte para bibliotecas Python."},
  {"h2": "Usar a biblioteca padrão"},
  {"p": "A biblioteca padrão é um conjunto de módulos que acompanha a linguagem, com nomes começando por `Arcane.`. `adopt` traz um módulo, em geral com um apelido curto:"},
  { code: `adopt Arcane.Math as M
adopt Arcane.Time as Tempo

out M.sqrt(2)
out M.gcd(84, 36)
out Tempo.weekday_name(Tempo.date(2026, 12, 5))`, lang: 'df' },
  {"p": "Quando se usam poucos nomes de um módulo, eles podem ser trazidos diretamente, sem o prefixo, numa **importação seletiva**. Há duas grafias equivalentes, e cada nome pode receber um apelido:"},
  { code: `adopt Arcane.Math.{sqrt, floor}
adopt {gcd as mdc, lcm as mmc} from Arcane.Math

out sqrt(81), floor(7.9)
out mdc(84, 36), mmc(4, 6)`, lang: 'df' },
  {"p": "A importação com prefixo (`M.sqrt`) deixa claro, em cada uso, de onde o nome vem; a seletiva é mais curta. Num arquivo que usa um módulo em dezenas de lugares, a seletiva lê melhor; num que usa muitos módulos, o prefixo evita confusão."},
  {"p": "O apêndice E lista os mais de noventa módulos da biblioteca, e `dataforge doc Arcane.Math` mostra as funções de um deles."},
  {"h2": "Seus próprios módulos"},
  {"p": "Qualquer arquivo `.df` pode ser adotado por outro, pelo caminho relativo (sem a extensão). Os arquivos a seguir formam um programa: os dois primeiros são módulos, gravados lado a lado, e o terceiro é o programa principal."},
  { code: `// geometria.df: formas e áreas
steady PI_APROX := 3.14159

record Ponto:
    x: Float
    y: Float

action distancia(a: Ponto, b: Ponto) -> Float:
    yield sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)

action area_circulo(raio: Float) -> Float:
    yield PI_APROX * raio * raio

action _arredondar(x):
    yield round(x, 2)

relay Ponto, distancia, area_circulo`, lang: 'df', title: `geometria.df` },
  { code: `// relatorio.df: formatação de saídas
action linha(rotulo, valor):
    yield $"{rotulo:.<24}{valor:>10.2f}"`, lang: 'df', title: `relatorio.df` },
  { code: `adopt ./geometria as G
adopt ./relatorio as R

a := G.Ponto(0.0, 0.0)
b := G.Ponto(3.0, 4.0)
out R.linha("distância", G.distancia(a, b))
out R.linha("área do círculo", G.area_circulo(2.0))`, lang: 'df', title: `main.df` },
  {"p": "Três coisas a observar:"},
  {"list": ["O caminho começa com `./` (a mesma pasta do arquivo que adota) ou `../` (a pasta de cima). Ele é resolvido a partir do arquivo que escreveu o `adopt`, e não da pasta em que o programa foi iniciado, então um módulo pode ser movido junto com os seus vizinhos sem quebrar nada.", "Um módulo é executado **uma vez**, na primeira vez que alguém o adota. Adotá-lo de novo, de outro arquivo, devolve o mesmo módulo já carregado.", "Um módulo **não enxerga** as variáveis de quem o adotou, nem pode sobrescrevê-las: cada arquivo tem o seu escopo."]},
  {"h2": "relay: o que o módulo oferece"},
  {"p": "Sem nenhum `relay`, um módulo exporta tudo o que declara no nível de topo. Com pelo menos um, exporta **só** os nomes listados. É assim que um módulo separa a sua interface pública dos detalhes internos:"},
  { code: `adopt ./geometria as G

out G.area_circulo(1.0)
monitor:
    out G._arredondar(3.14159)
handle Error as e:
    out "não exportado:", e.mensagem`, lang: 'df' },
  {"p": "`_arredondar` existe dentro de `geometria.df`, mas não foi listado no `relay`, e por isso não está disponível para quem adota. Isso permite mudar ou remover `_arredondar` amanhã sem quebrar nenhum outro arquivo. A convenção de começar nomes internos com sublinhado reforça a intenção para quem lê."},
  {"p": "`relay nome as outro` exporta com outro nome, o que permite renomear uma função sem quebrar quem usa o nome antigo: `relay novo_nome, novo_nome as nome_antigo` exporta os dois."},
  {"h2": "O analisador atravessa os arquivos"},
  {"p": "O `dataforge check` lê os módulos adotados (sem executá-los) e confere as chamadas que atravessam a fronteira: nomes que o módulo não exporta, aridade, tipos dos parâmetros e campos de records."},
  { code: `adopt ./geometria as G

p := G.Ponto(1.0, 2.0)
out p.z
out G.distancia(p)
out G.perimetro(3.0)
out G.area_circulo("dois")`, lang: 'df', title: `uso_errado.df` },
  { code: `$ dataforge check uso_errado.df`, lang: 'bash' },
  {"p": "Num sistema grande, a maioria das chamadas atravessa módulos. Sem essa conferência, cada uma delas seria um erro esperando a primeira execução daquele caminho para aparecer."},
  {"h2": "Organizando um projeto grande"},
  {"p": "Um projeto com muitos arquivos se organiza em pastas, e quatro formas de `adopt` e `relay` ajudam a manter a organização legível."},
  {"h3": "A raiz do projeto: @/"},
  {"p": "Caminhos relativos ficam longos e frágeis em pastas profundas (`../../../lib/util`). Um caminho começando com `@/` parte da **raiz do projeto**, a pasta onde está o `forge.toml`:"},
  { code: `[project]
name = "loja"
version = "0.1.0"`, lang: 'toml', title: `forge.toml` },
  { code: `action com_imposto(valor):
    yield round(valor * 1.18, 2)

action com_desconto(valor, porcentagem):
    yield round(valor * (1 - porcentagem / 100), 2)

action tabela_interna():
    yield {"icms": 0.18}`, lang: 'df', title: `lib/precos/regras.df` },
  {"h3": "A fachada: relay … from"},
  {"p": "Um pacote de módulos costuma ter um arquivo de entrada, a **fachada**, que reexporta o que é público dos arquivos internos. `relay {…} from` faz isso, escolhendo nomes e, se quiser, renomeando:"},
  { code: `// a fachada do pacote de preços: o resto da pasta é interno
relay {com_imposto, com_desconto as desconto} from ./regras`, lang: 'df', title: `lib/precos/main.df` },
  {"p": "Quem usa o pacote adota a **pasta**: `adopt @/lib/precos` encontra o `main.df` dentro dela."},
  { code: `adopt @/lib/precos as Precos

out Precos.com_imposto(100)
out Precos.desconto(250, 10)`, lang: 'df', title: `app.df` },
  {"p": "O arquivo `regras.df` pode ser dividido em dez, renomeado ou reescrito; enquanto a fachada continuar oferecendo os mesmos nomes, nenhum arquivo de fora precisa mudar."},
  {"h3": "Trazer tudo: adopt * from"},
  {"p": "`adopt * from modulo` traz todos os nomes exportados para o escopo atual, sem prefixo. Nomes começando com sublinhado nunca vêm:"},
  { code: `adopt * from ./geometria

out area_circulo(1.0)
out distancia(Ponto(0.0, 0.0), Ponto(1.0, 1.0))`, lang: 'df' },
  {"p": "É conveniente em testes e em arquivos pequenos. Num arquivo grande, esconde de onde cada nome vem; prefira o prefixo."},
  {"h3": "Carregar em execução: adopt(…)"},
  {"p": "Às vezes o módulo a carregar só é conhecido durante a execução: um plugin escolhido por configuração, um formato de exportação escolhido pelo usuário. `adopt(caminho)` é uma **expressão** que devolve o módulo:"},
  { code: `action exportar(linhas):
    yield "\\n".join([", ".join([str(c) cycle c in l]) cycle l in linhas])`, lang: 'df', title: `plugins/csv.df` },
  { code: `action exportar(linhas):
    celulas := [" | ".join([str(c) cycle c in l]) cycle l in linhas]
    yield "\\n".join(["| " + c + " |" cycle c in celulas])`, lang: 'df', title: `plugins/markdown.df` },
  { code: `dados := [["produto", "qtd"], ["café", 3], ["pão", 12]]
cycle formato in ["csv", "markdown"]:
    plugin := adopt("./plugins/" + formato)
    out "--", formato
    out plugin.exportar(dados)`, lang: 'df' },
  {"h2": "Ciclos de importação"},
  {"p": "Se `a.df` adota `b.df` e `b.df` adota `a.df`, nenhum dos dois pode terminar de carregar antes do outro. Isso é um **ciclo de importação**, e o DataForge o recusa, mostrando a cadeia inteira:"},
  { code: `adopt ./ciclo_b as B
action f(): yield 1`, lang: 'df', title: `ciclo_a.df` },
  { code: `adopt ./ciclo_a as A
action g(): yield 2`, lang: 'df', title: `ciclo_b.df` },
  { code: `$ dataforge check ciclo_a.df`, lang: 'bash' },
  {"p": "Um ciclo quase sempre indica que as responsabilidades estão misturadas. A saída é extrair o que os dois arquivos compartilham para um terceiro, que ambos adotam."},
  {"h2": "O projeto e o forge.toml"},
  {"p": "Um projeto tem um **manifesto**, o `forge.toml`, que diz o nome, a versão, a versão do DataForge exigida, o arquivo de entrada e as dependências:"},
  { code: `[project]
name = "loja"
version = "1.2.0"
entry = "src/main.df"
dataforge = ">=1.1"

[dependencies]
validador = "^1.0"
datas = "~0.3"`, lang: 'toml' },
  {"p": "O campo `dataforge` é cobrado: um projeto que exige uma versão mais nova que a instalada se recusa a rodar com uma mensagem clara, em vez de falhar de forma misteriosa num recurso que não existe."},
  {"h2": "Pacotes de terceiros"},
  {"p": "Um **pacote** é um projeto publicado para ser usado por outros. O gerenciador de pacotes do DataForge resolve versões, baixa, confere a integridade e instala:"},
  { code: `$ dataforge add validador        # acrescenta ao forge.toml e instala
$ dataforge install              # instala tudo o que o manifesto pede
$ dataforge update               # versões novas, dentro das faixas
$ dataforge outdated             # mostra o que há de novo
$ dataforge remove validador
$ dataforge search data          # procura no registro`, lang: 'text' },
  {"p": "As faixas de versão seguem o **versionamento semântico**: uma versão é `MAIOR.MENOR.CORREÇÃO`, e a regra é que só uma mudança de MAIOR pode quebrar quem usa o pacote."},
  {"table": {"head": ["Faixa", "Aceita", "Exemplo"], "rows": [["`^1.2.0`", "qualquer 1.x a partir de 1.2.0", "1.2.0, 1.9.3 (não 2.0)"], ["`~1.2.0`", "qualquer 1.2.x", "1.2.0, 1.2.7 (não 1.3)"], ["`>=1.2`", "1.2 ou maior", "qualquer"], ["`1.2.3`", "exatamente essa", "1.2.3"]]}},
  {"p": "Os pacotes instalados ficam em `forge_modules/`, e são adotados pelo nome, como um módulo da biblioteca: `adopt validador`. A versão exata instalada de cada um, com o resumo criptográfico (sha256) do arquivo baixado, fica no `forge.lock`. O lock deve ser versionado junto com o código: é ele que garante que duas pessoas, em dias diferentes, instalem exatamente os mesmos pacotes, e que um pacote adulterado no caminho seja recusado."},
  {"p": "Publicar é o caminho inverso:"},
  { code: `$ dataforge pack                 # gera o .tar.gz reprodutível
$ dataforge publish              # envia ao registro`, lang: 'text' },
  {"h2": "A ponte para o Python"},
  {"p": "O ecossistema Python tem centenas de milhares de bibliotecas, e o DataForge roda sobre o Python. O espaço de nomes `Python.` dá acesso a qualquer uma delas, sem conversão: um objeto Python continua sendo o objeto Python, e funciona por protocolo (métodos, índices, operadores, iteração)."},
  { code: `adopt Python.math as pymath
adopt Python.statistics as stats
adopt Python.datetime as dt

out pymath.factorial(20)
out stats.median([3, 1, 4, 1, 5, 9, 2, 6])
out dt.date(2026, 12, 5).isoformat()`, lang: 'df' },
  {"p": "Com bibliotecas instaladas no Python (como `numpy` ou `pandas`), o mesmo vale: `adopt Python.numpy as np`. Se a biblioteca não estiver instalada, a mensagem diz o comando exato para instalá-la **no Python que o DataForge usa**, que pode não ser o mesmo do seu terminal."},
  {"p": "O [capítulo 28, “Conversando com outras linguagens”](/docs/livro/28-interop) apresenta as pontes para JavaScript, TypeScript, Rust, Go, C, C++ e Java, que funcionam pelo mesmo `adopt`."},
  {"h2": "Na prática: separar regra, entrada e saída"},
  {"p": "Um programa pequeno cabe num arquivo. Quando cresce, a primeira divisão que vale a pena fazer é por **responsabilidade**: a regra de negócio num módulo que não lê nem escreve nada, a entrada e a saída em outro, e o programa principal só ligando os dois. A regra, isolada, pode ser testada sem arquivos e reaproveitada por uma API ou um painel."},
  { code: `// só regra: nenhum adopt de IO, nenhum out
steady FAIXAS := [[0.0, 0.0], [2259.20, 0.075], [2826.65, 0.15],
                  [3751.05, 0.225], [4664.68, 0.275]]

action aliquota(base: Float) -> Float:
    taxa := 0.0
    cycle f in FAIXAS:
        given base bigger f[0]:
            taxa := f[1]
    yield taxa

relay aliquota`, lang: 'df', title: `regras.df` },
  { code: `// só apresentação
action linha(nome: String, base: Float, taxa: Float) -> String:
    yield $"{nome:<8} base R$ {base:>9.2f}   alíquota {taxa:>6.1%}"

relay linha`, lang: 'df', title: `apresentacao.df` },
  { code: `adopt ./regras as R
adopt ./apresentacao as Rel

funcionarios := {"Ana": 2100.0, "Bia": 3200.0, "Caio": 5400.0}
cycle nome, base in funcionarios:
    out Rel.linha(nome, base, R.aliquota(base))`, lang: 'df', title: `folha.df` },
  {"p": "As faixas da tabela são um exemplo didático. O que importa é a forma: se a tabela mudar, muda um arquivo; se o relatório virar uma página web, troca-se outro; e o `dataforge check` confere, antes de rodar, que `folha.df` chama `R.aliquota` com o número certo de argumentos, mesmo estando em outro arquivo."},
  {"h2": "Resumo"},
  {"list": ["`adopt Arcane.X as A`, `adopt Arcane.X.{a, b}` e `adopt {a as b} from X` importam da biblioteca padrão.", "`adopt ./arquivo as M` adota um módulo local; o caminho é relativo ao arquivo que adota.", "`relay` declara o que o módulo exporta; o resto é interno.", "`@/` parte da raiz do projeto; `relay {…} from` monta fachadas; `adopt * from` traz tudo; `adopt(expr)` carrega em execução.", "Ciclos de importação são erro, com a cadeia mostrada.", "`forge.toml` declara o projeto; `dataforge add` instala pacotes; `forge.lock` fixa as versões.", "`adopt Python.x` usa qualquer biblioteca Python."]},
  {"h2": "Para revisar"},
  {"list": ["Por que separar a regra de negócio da entrada e da saída?", "O que `relay` declara?", "Que erro entre arquivos o `dataforge check` consegue achar sem executar?"]},
  {"h2": "Exercícios"},
  {"list": ["Separe o sistema de biblioteca do [capítulo 13, “Blueprints: objetos e classes”](/docs/livro/13-blueprints) em três módulos: `itens.df`, `biblioteca.df` e `main.df`.", "Crie um módulo `validacao.df` com ações públicas e uma auxiliar interna, use `relay`, e confirme que a interna não é acessível.", "Monte uma pasta `lib/formatos/` com dois arquivos internos e uma fachada `main.df` que reexporte um nome de cada.", "Escreva um programa que escolha um módulo de \"tema\" (`claro.df` ou `escuro.df`) com `adopt(...)` a partir de uma variável.", "Use `adopt Python.random` para sortear um número entre 1 e 60."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 11 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 17", "desc": "Sequências preguiçosas", "href": "/docs/livro/17-generators"}, {"title": "Capítulo 19 →", "desc": "O analisador, o formatador e o linter", "href": "/docs/livro/19-ferramentas"}]},
];

const headings = [{ id: 'usar-a-biblioteca-padrao', text: "Usar a biblioteca padrão", level: 2 as const }, { id: 'seus-proprios-modulos', text: "Seus próprios módulos", level: 2 as const }, { id: 'relay-o-que-o-modulo-oferece', text: "relay: o que o módulo oferece", level: 2 as const }, { id: 'o-analisador-atravessa-os-arquivos', text: "O analisador atravessa os arquivos", level: 2 as const }, { id: 'organizando-um-projeto-grande', text: "Organizando um projeto grande", level: 2 as const }, { id: 'a-raiz-do-projeto', text: "A raiz do projeto: @/", level: 3 as const }, { id: 'a-fachada-relay-from', text: "A fachada: relay … from", level: 3 as const }, { id: 'trazer-tudo-adopt-from', text: "Trazer tudo: adopt * from", level: 3 as const }, { id: 'carregar-em-execucao-adopt', text: "Carregar em execução: adopt(…)", level: 3 as const }, { id: 'ciclos-de-importacao', text: "Ciclos de importação", level: 2 as const }, { id: 'o-projeto-e-o-forgetoml', text: "O projeto e o forge.toml", level: 2 as const }, { id: 'pacotes-de-terceiros', text: "Pacotes de terceiros", level: 2 as const }, { id: 'a-ponte-para-o-python', text: "A ponte para o Python", level: 2 as const }, { id: 'na-pratica-separar-regra-entrada-e-saida', text: "Na prática: separar regra, entrada e saída", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Módulos e pacotes"}
      description={"Um programa de cem linhas cabe num arquivo."}
      href={"/docs/livro/18-modulos"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
