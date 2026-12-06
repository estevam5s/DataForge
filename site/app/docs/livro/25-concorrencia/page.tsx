// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Concorrência e paralelismo",
  description: "Até aqui, todo programa fez uma coisa de cada vez.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 25 · Parte IV · A biblioteca e as aplicações* — do livro [DataForge: a linguagem de programação](/docs/livro), página 352 do PDF."},
  {"p": "Até aqui, todo programa fez uma coisa de cada vez. Mas muitas tarefas passam a maior parte do tempo **esperando**: a resposta de um servidor, a leitura de um disco, o resultado de um banco. Enquanto uma espera, outra poderia avançar. E um computador moderno tem vários núcleos, que um programa sequencial usa um de cada vez. Este capítulo apresenta as ferramentas do DataForge para fazer várias coisas ao mesmo tempo, e os cuidados que isso exige."},
  {"h2": "Concorrência e paralelismo não são a mesma coisa"},
  {"p": "**Concorrência** é lidar com várias tarefas cujas execuções se sobrepõem no tempo: enquanto uma espera a rede, outra avança. Ela é sobre **estrutura**, e funciona até num processador de um núcleo."},
  {"p": "**Paralelismo** é executar várias tarefas **literalmente ao mesmo tempo**, em núcleos diferentes. Ele é sobre **velocidade** em trabalho de cálculo."},
  {"p": "A distinção importa no DataForge porque ele roda sobre o Python, que tem uma trava global (o GIL) permitindo que só uma thread execute código Python por vez. Na prática:"},
  {"table": {"head": ["Tipo de trabalho", "Ferramenta", "Ganha tempo?"], "rows": [["esperar rede, disco, banco, `wait`", "`async`/`await`, `thread`, `parallel`", "sim"], ["calcular (CPU)", "`parallel` com threads", "não: o GIL serializa"], ["calcular (CPU)", "processos (`map_processos`)", "sim, até o número de núcleos"]]}},
  {"h2": "async e await"},
  {"p": "Uma ação marcada `async` não roda e devolve o resultado: ela **começa** o trabalho em segundo plano e devolve imediatamente uma **tarefa**. `await` espera a tarefa terminar e entrega o resultado."},
  { code: `adopt Arcane.Time as T

async action consultar(servico, demora_ms):
    wait demora_ms
    yield $"{servico}: ok"

inicio := T.monotonic()
a := consultar("estoque", 300)
b := consultar("pagamento", 300)
c := consultar("frete", 300)
out await [a, b, c]
decorrido := T.monotonic() - inicio
out "levou menos de 0,6 s:", decorrido smaller 0.6`, lang: 'df' },
  {"p": "`wait 300` dorme 300 milissegundos, simulando a espera por um serviço. As três consultas começaram quase juntas, cada uma esperando 300 ms, e por isso o total ficou perto de 300 ms, e não de 900. `await [a, b, c]` espera **todas** e devolve a lista de resultados, na ordem."},
  {"p": "O ganho vem de sobrepor esperas. Num servidor web que consulta três serviços para montar uma página, isso divide o tempo de resposta por três."},
  {"h2": "parallel: várias tarefas, e esperar todas"},
  {"p": "`parallel` roda cada instrução do bloco numa thread própria e espera **todas** terminarem antes de seguir. Um nome criado por uma das tarefas fica disponível depois do bloco:"},
  { code: `action carregar(nome):
    wait 100
    yield [nome + "-1", nome + "-2"]

parallel:
    vendas := carregar("venda")
    clientes := carregar("cliente")
    produtos := carregar("produto")

out vendas
out clientes
out produtos`, lang: 'df' },
  {"p": "Se alguma tarefa falha, o `parallel` espera as outras e então levanta o erro **na linha do bloco**, com os demais erros em `.outros`; um `monitor` em volta o captura normalmente. Para agrupar várias instruções numa mesma tarefa, use um `thread:` dentro do `parallel`."},
  {"h2": "thread: em segundo plano"},
  {"p": "`thread:` roda um bloco em segundo plano e **não espera**: o programa segue para a linha seguinte imediatamente. É a forma de iniciar um trabalho de fundo, como um produtor que alimenta uma fila."},
  {"h2": "Canais: comunicar em vez de compartilhar"},
  {"p": "Quando duas tarefas precisam trocar dados, a forma mais segura é um **canal**: uma fila em que uma tarefa põe valores (`send`) e outra os tira (`receive`), na ordem. O canal cuida da sincronização."},
  { code: `channel pedidos

thread:
    cycle n from 1 to 4:
        pedidos.send($"pedido {n}")
        wait 20
    pedidos.send(void)

processados := []
persist yes:
    p := pedidos.receive(1000)
    given p is void: halt
    processados.append(p.upper())
out processados`, lang: 'df' },
  {"p": "`receive(ms)` espera até `ms` milissegundos pelo próximo item, e devolve `void` se o tempo acabar. Sem argumento, `receive()` **não espera**: se a fila está vazia, devolve `void` na hora. O produtor enviou `void` no fim como sinal de \"acabou\", uma convenção comum."},
  {"p": "Esse estilo, em que as tarefas se comunicam por mensagens em vez de mexerem nas mesmas variáveis, é o mais fácil de acertar. O ditado da linguagem Go resume: *não comunique compartilhando memória; compartilhe memória comunicando*."},
  {"h2": "O perigo: condições de corrida"},
  {"p": "Quando duas threads escrevem na mesma variável, o resultado pode estar errado, sem nenhuma mensagem. `total := total + 1` são três passos (ler, somar, escrever), e a execução pode trocar de thread entre eles:"},
  { code: `thread A lê total (vale 10)
thread B lê total (vale 10)
thread A escreve 11
thread B escreve 11      ← uma soma se perdeu`, lang: 'text' },
  {"p": "Isso se chama **condição de corrida**. No DataForge, quatro threads somando 20 mil vezes cada na mesma variável entregaram, numa medição, 40.425 em vez de 80.000: metade das somas perdida, em silêncio, e um número diferente a cada execução. O analisador estático avisa (`escrita-concorrente`) quando um bloco `thread`, `parallel` ou uma rota web escreve num nome de fora, como neste caso:"},
  { code: `total := 0

parallel:
    thread:
        cycle i from 1 to 1000:
            total := total + 1
    thread:
        cycle i from 1 to 1000:
            total := total + 1

out total`, lang: 'df', title: `corrida.df` },
  { code: `$ dataforge check corrida.df`, lang: 'bash' },
  {"p": "A análise olha o que está escrito **dentro** do bloco. Uma escrita feita por uma ação chamada de dentro dele não é seguida (seria preciso montar o grafo inteiro de chamadas, e o aviso ficaria impreciso nos dois sentidos), e por isso o aviso é uma ajuda, não uma garantia."},
  {"p": "Há três correções, em `Arcane.Concurrent`, e cada uma serve a um caso:"},
  {"p": "**Um contador atômico**, para somar:"},
  { code: `adopt Arcane.Concurrent as Conc

total := Conc.contador()

action somar_muito():
    cycle i from 1 to 2000:
        total.somar(1)

parallel:
    somar_muito()
    somar_muito()
    somar_muito()

out total.valor()`, lang: 'df' },
  {"p": "**Uma trava** (*mutex*), para proteger um trecho inteiro. Só uma thread por vez passa entre `acquire` e `release`, e o `defer` garante que a trava seja solta mesmo se algo falhar no meio:"},
  { code: `adopt Arcane.Concurrent as Conc

trava := Conc.mutex()
estoque := {"café": 100}

action vender(qtd):
    trava.acquire()
    defer trava.release()
    atual := estoque["café"]
    given atual bigger_eq qtd:
        estoque["café"] := atual - qtd

parallel:
    vender(30)
    vender(30)
    vender(30)
    vender(30)

out estoque["café"]`, lang: 'df' },
  {"p": "Sem a trava, duas vendas poderiam ler o mesmo estoque de 100 e ambas vender, deixando o estoque inconsistente. Com ela, as quatro vendas acontecem uma de cada vez: três passam, a quarta encontra estoque insuficiente, e sobram 10."},
  {"p": "**Um canal**, para passar valores, como na seção anterior."},
  {"p": "A regra geral: **evite estado compartilhado mutável**. Tarefas que recebem tudo pelos parâmetros e devolvem tudo pelo resultado (as funções puras do [capítulo 16, “Pipelines e programação funcional”](/docs/livro/16-funcional)) não têm condições de corrida, porque não há nada compartilhado para disputar."},
  {"h2": "Processos: paralelismo de verdade"},
  {"p": "Para trabalho de **cálculo**, threads não ajudam por causa do GIL. A saída são **processos**: cópias independentes do interpretador, cada uma no seu núcleo. `map_processos(acao, itens)` aplica a ação a cada item em processos separados e devolve os resultados na ordem:"},
  { code: `adopt Arcane.Concurrent as Conc

action primos_ate(n):
    contagem := 0
    cycle k from 2 to n:
        e_primo := yes
        d := 2
        persist d * d smaller_eq k:
            given k % d is 0:
                e_primo := no
                halt
            d += 1
        given e_primo: contagem += 1
    yield contagem

resultados := Conc.map_processos(primos_ate, [2000, 4000, 6000, 8000])
out resultados`, lang: 'df' },
  {"p": "Cada processo recebe uma cópia da ação e dos dados que ela usa; por isso a ação deve ser **autocontida**: o que ela precisa de fora (outros records, outras ações) é enviado junto, mas uma conexão de banco aberta ou um arquivo aberto não atravessam a fronteira entre processos. Iniciar um processo custa dezenas de milissegundos, então o ganho só aparece quando cada item dá trabalho de verdade. Para servidores que repetem o paralelismo a cada pedido, `Conc.pool_processos()` mantém os processos vivos entre as chamadas."},
  {"p": "Medido num computador de dez núcleos, oito blocos de cálculo levaram 1,6 s em série, 1,65 s com threads (o GIL impediu qualquer ganho) e 0,47 s com processos."},
  {"h3": "parallel processos:"},
  {"p": "Quando o trabalho não é **a mesma ação sobre muitos itens**, mas algumas chamadas diferentes, cada uma pesada, há a forma que lembra o `parallel` comum. Com uma palavra a mais, cada linha do bloco roda num processo, e o bloco espera todas:"},
  { code: `action soma_dos_quadrados(de, ate):
    total := 0
    cycle n from de to ate:
        total += n * n
    yield total

action contar_multiplos(de, ate, divisor):
    yield len([n cycle n in range(de, ate + 1) given n % divisor is 0])

parallel processos:
    quadrados := soma_dos_quadrados(1, 300000)
    multiplos := contar_multiplos(1, 300000, 7)

out quadrados
out multiplos`, lang: 'df' },
  {"p": "Cada linha precisa ser a **chamada de uma ação** — `nome := acao(…)` ou só `acao(…)` —, porque o que atravessa para o outro processo é a declaração da ação e os argumentos. Uma linha qualquer, como um `out`, é recusada já na leitura do arquivo, com a explicação. Os argumentos são avaliados antes de qualquer processo começar, na ordem em que aparecem; os nomes passam a valer depois do bloco; e um erro numa das chamadas chega ao `handle` como no `parallel` comum, com os demais em `e.outros`. A palavra `processos` só tem esse sentido entre `parallel` e os dois-pontos: fora dali, continua um nome livre."},
  {"h2": "Outras ferramentas"},
  {"p": "`Arcane.Concurrent` traz também:"},
  {"table": {"head": ["Ferramenta", "Para"], "rows": [["`semaforo(n)`", "limitar a `n` o número de tarefas simultâneas (por exemplo, conexões a uma API)"], ["`barreira(n)`", "fazer `n` tarefas esperarem umas pelas outras num ponto"], ["`evento()`", "uma tarefa avisar outras de que algo aconteceu"], ["`trava_leitura_escrita()`", "muitos leitores ao mesmo tempo, ou um escritor sozinho"], ["`com_prazo(acao, s)`", "desistir de uma tarefa que demora demais"], ["`ator`", "um objeto que processa mensagens de uma fila, uma por vez"]]}},
  {"p": "E para servidores que precisam de milhares de conexões simultâneas, `Arcane.Laco` oferece um laço de eventos que atende todas numa única thread."},
  {"h2": "Na prática: buscar várias fontes ao mesmo tempo"},
  {"p": "Um painel que consulta três sistemas lentos, um depois do outro, demora a soma dos três. Se as consultas forem independentes, elas podem esperar **juntas**. O exemplo simula as esperas de rede com `sleep` e compara as duas formas:"},
  { code: `adopt Arcane.Time as T

action buscar(fonte: String, ms: Integer) -> Vault:
    sleep(ms)       // em milissegundos: 300 é 0,3 s
    yield {"fonte": fonte, "registros": len(fonte) * 100}

inicio := T.monotonic()
a := buscar("vendas", 300)
b := buscar("estoque", 300)
c := buscar("clientes", 300)
em_serie := T.monotonic() - inicio

inicio := T.monotonic()
parallel:
    x := buscar("vendas", 300)
    y := buscar("estoque", 300)
    z := buscar("clientes", 300)
juntas := T.monotonic() - inicio

out $"registros: {x["registros"] + y["registros"] + z["registros"]}"
out $"em série levou cerca de {em_serie:.1f} s"
out $"juntas levou menos da metade disso: {juntas smaller em_serie / 2}"`, lang: 'df' },
  {"p": "`parallel` espera as três tarefas terminarem e publica os nomes que cada uma criou (`x`, `y` e `z`) para o resto do programa. O ganho vem de as tarefas passarem o tempo **esperando**: com rede, disco e banco, as esperas se sobrepõem. Com contas pesadas, que ocupam o processador, as threads não ajudam no DataForge, e a ferramenta certa são os processos de `map_processos`."},
  {"h2": "Resumo"},
  {"list": ["Concorrência sobrepõe esperas; paralelismo usa vários núcleos.", "`async action` começa o trabalho e devolve uma tarefa; `await` espera (uma tarefa ou uma lista delas).", "`parallel:` roda cada instrução numa thread e espera todas; `thread:` roda em segundo plano sem esperar.", "`channel` com `send`/`receive(ms)` passa valores entre tarefas com segurança.", "Escrever na mesma variável de várias threads perde atualizações; use `contador`, `mutex` ou canais.", "Para cálculo pesado, `map_processos` usa processos e vários núcleos."]},
  {"h2": "Para revisar"},
  {"list": ["Por que as três buscas terminam mais depressa juntas?", "Em que tipo de trabalho as threads não ajudam, e qual a alternativa?", "O que `parallel` faz com um erro numa das tarefas?"]},
  {"h2": "Exercícios"},
  {"list": ["Simule o download de cinco arquivos com tempos diferentes usando `async`, e meça o tempo total.", "Escreva um produtor que envie os números de 1 a 20 por um canal e dois consumidores que somem os que recebem; confira que a soma total é 210.", "Rode o exemplo da condição de corrida sem proteção várias vezes e observe os resultados. Depois corrija-o com um contador.", "Use `map_processos` para calcular o fatorial de vários números grandes em paralelo.", "Explique por que threads aceleram um programa que faz cem requisições HTTP, mas não um que calcula cem fatoriais."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 9 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 24", "desc": "Tabelas de dados: o Quadro", "href": "/docs/livro/24-quadro"}, {"title": "Capítulo 26 →", "desc": "Web com o Kiln", "href": "/docs/livro/26-kiln"}]},
];

const headings = [{ id: 'concorrencia-e-paralelismo-nao-sao-a-mesma-coisa', text: "Concorrência e paralelismo não são a mesma coisa", level: 2 as const }, { id: 'async-e-await', text: "async e await", level: 2 as const }, { id: 'parallel-varias-tarefas-e-esperar-todas', text: "parallel: várias tarefas, e esperar todas", level: 2 as const }, { id: 'thread-em-segundo-plano', text: "thread: em segundo plano", level: 2 as const }, { id: 'canais-comunicar-em-vez-de-compartilhar', text: "Canais: comunicar em vez de compartilhar", level: 2 as const }, { id: 'o-perigo-condicoes-de-corrida', text: "O perigo: condições de corrida", level: 2 as const }, { id: 'processos-paralelismo-de-verdade', text: "Processos: paralelismo de verdade", level: 2 as const }, { id: 'parallel-processos', text: "parallel processos:", level: 3 as const }, { id: 'outras-ferramentas', text: "Outras ferramentas", level: 2 as const }, { id: 'na-pratica-buscar-varias-fontes-ao-mesmo-tempo', text: "Na prática: buscar várias fontes ao mesmo tempo", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Concorrência e paralelismo"}
      description={"Até aqui, todo programa fez uma coisa de cada vez."}
      href={"/docs/livro/25-concorrencia"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
