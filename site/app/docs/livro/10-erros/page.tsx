// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Erros",
  description: "Programas falham.",
};

const blocos: Bloco[] = [
  {"p": "*Capítulo 10 · Parte I · Fundamentos* — do livro [DataForge: a linguagem de programação](/docs/livro), página 161 do PDF."},
  {"p": "Programas falham. Um arquivo não existe, a rede cai, o usuário digita letras onde se esperava um número, uma conta divide por zero. A pergunta não é se um programa vai encontrar erros, mas o que ele faz quando encontra. Este capítulo mostra como o DataForge representa erros, como capturá-los e tratá-los, como levantar os seus próprios, e como garantir que recursos sejam liberados mesmo quando tudo dá errado."},
  {"h2": "O que acontece quando algo falha"},
  {"p": "Quando uma operação não pode ser feita, o interpretador **levanta** um erro: interrompe o que estava fazendo e começa a subir pela pilha de chamadas, procurando quem saiba tratá-lo. Se ninguém tratar, o programa termina, imprime a mensagem e devolve um código de saída diferente de zero, que sinaliza a falha para quem o executou (um terminal, um script, um servidor de integração contínua)."},
  { code: `action media(valores):
    yield sum(valores) / len(valores)

action relatorio(turma):
    out "média da turma:", media(turma)

relatorio([8, 9, 7])
relatorio([])`, lang: 'df', title: `encerra com 1` },
  {"p": "A mensagem mostra onde o erro nasceu e a **pilha de chamadas**: a sequência de ações que levou até ali, da mais recente para a mais antiga. Ler a pilha de baixo para cima conta a história: o programa chamou `relatorio`, que chamou `media`, que dividiu por zero."},
  {"h2": "Capturar: monitor e handle"},
  {"p": "Para tratar um erro em vez de deixar o programa terminar, o trecho que pode falhar vai dentro de um `monitor`, e o tratamento num `handle`:"},
  { code: `action media(valores):
    yield sum(valores) / len(valores)

monitor:
    out media([])
handle DivisionByZeroError:
    out "Não há notas para calcular a média."
out "O programa continua."`, lang: 'df' },
  {"p": "Se o bloco do `monitor` termina sem erro, o `handle` é ignorado. Se um erro acontece, o resto do bloco é abandonado, e o `handle` correspondente roda. Depois, a execução segue normalmente abaixo de tudo."},
  {"h3": "Capturar pelo tipo"},
  {"p": "Cada erro tem um **tipo**, e um `handle` captura só os erros do tipo que nomeia. Vários `handle` podem seguir um `monitor`, e vence o **primeiro** que casar, como os `point` de um `match`:"},
  { code: `action ler_preco(tabela, produto, quantidade):
    monitor:
        yield tabela[produto] / quantidade
    handle KeyError:
        yield "produto desconhecido"
    handle DivisionByZeroError:
        yield "quantidade zero"

tabela := {"café": 18.9}
out ler_preco(tabela, "café", 2)
out ler_preco(tabela, "chá", 2)
out ler_preco(tabela, "café", 0)`, lang: 'df' },
  {"p": "Os tipos formam uma hierarquia. `Error` (ou `Any`) captura qualquer erro, e por isso deve vir por último: um `handle Error` no topo tornaria os de baixo inalcançáveis, e o analisador estático avisa."},
  {"table": {"head": ["Tipo", "Quando"], "rows": [["`DivisionByZeroError`", "divisão ou resto por zero"], ["`KeyError`", "chave ausente num vault"], ["`IndexError`", "posição fora do alcance"], ["`TypeError`", "tipo incompatível, aridade errada"], ["`NameError`", "nome não definido"], ["`ConversionError`", "`int(\"abc\")` e semelhantes"], ["`TriggerError`", "levantado por `trigger`, `guard`, `validate`"], ["`RuntimeError`", "`assert` falso e outras falhas de execução"], ["`StackOverflowError`", "recursão além do limite"], ["`ImportError`", "módulo não encontrado"]]}},
  {"h3": "O objeto de erro"},
  {"p": "Com `as nome`, o `handle` recebe o erro como um objeto, com informações sobre ele:"},
  { code: `monitor:
    v := {"a": 1}
    out v["b"]
handle KeyError as erro:
    out "tipo:", erro.type
    out "código:", erro.codigo
    out "linha:", erro.line
    out "message:", erro.message
    out "mensagem:", erro.mensagem`, lang: 'df' },
  {"p": "Há dois campos de texto, e a diferença entre eles importa. `erro.message` é a mensagem **original**, sempre na mesma forma (em inglês, para os erros do interpretador), porque é ela que um programa pode comparar com segurança: ela não muda quando o idioma muda. `erro.mensagem` é o mesmo texto no idioma configurado (o português, por padrão), e é o que se mostra a uma pessoa. O resto do livro usa `.mensagem` para exibir erros. Os campos mais usados:"},
  {"table": {"head": ["Campo", "Contém"], "rows": [["`.type`", "o nome do tipo, como texto"], ["`.message`", "a mensagem original, estável, para comparar"], ["`.mensagem`", "a mensagem no idioma configurado, para mostrar"], ["`.line`, `.column`", "onde o erro nasceu"], ["`.codigo`", "o código `DFxxxx`, para `dataforge explain`"], ["`.nota`, `.dica`", "as explicações da mensagem"], ["`.pilha`", "os quadros de chamada, como lista de vaults"], ["`.causa`", "o erro que estava sendo tratado quando este nasceu"]]}},
  {"h3": "ensure: o que roda sempre"},
  {"p": "Um bloco `ensure` depois dos `handle` roda **sempre**: quando não houve erro, quando houve e foi tratado, e quando houve e não foi tratado (antes de o erro continuar subindo). É o lugar de liberar o que foi adquirido:"},
  { code: `action processar(dados):
    out "abrindo conexão"
    monitor:
        out "resultado:", 100 / dados
    handle DivisionByZeroError:
        out "dados inválidos"
    ensure:
        out "fechando conexão"

processar(4)
processar(0)`, lang: 'df' },
  {"callout": {"tipo": "nota", "titulo": "Um monitor sem handle não engole o erro", "texto": "Ele só garante que o `ensure` rode. O erro continua subindo depois. Isso é proposital: um bloco que silencia erros sem dizer quais esconde defeitos."}},
  {"h2": "Levantar: trigger"},
  {"p": "Seus próprios programas também detectam situações que não podem continuar: um saque maior que o saldo, um CPF inválido, um estado impossível. `trigger` levanta um erro com uma mensagem:"},
  { code: `action sacar(saldo, valor):
    given valor bigger saldo:
        trigger $"saldo insuficiente: faltam {valor - saldo}"
    yield saldo - valor

out sacar(100, 30)
monitor:
    out sacar(100, 250)
handle TriggerError as e:
    out "recusado:", e.mensagem`, lang: 'df' },
  {"p": "O erro de `trigger` tem o tipo `TriggerError`. Ele **não** é um `RuntimeError`, e um `handle RuntimeError` não o captura; para capturar qualquer coisa, `handle Error`."},
  {"h3": "Erros com dados: levantar um record"},
  {"p": "Uma mensagem de texto serve para um humano ler. Um programa que trata o erro precisa de **dados**: quanto faltou, qual conta estava bloqueada. A forma é levantar um **record** ([capítulo 11, “Records e enums”](/docs/livro/11-records-e-enums)), que carrega campos e pode ser capturado pelo nome:"},
  { code: `record SaldoInsuficiente:
    saldo: Float
    pedido: Float
    action falta():
        yield self.pedido - self.saldo

record ContaBloqueada:
    conta: String

action sacar(conta, saldo, valor, bloqueadas):
    given conta in bloqueadas:
        trigger ContaBloqueada(conta)
    given valor bigger saldo:
        trigger SaldoInsuficiente(saldo, valor)
    yield saldo - valor

action tentar(conta, valor):
    monitor:
        yield $"novo saldo: {sacar(conta, 100.0, valor, ["X9"])}"
    handle ContaBloqueada as e:
        yield $"a conta {e.value.conta} está bloqueada"
    handle SaldoInsuficiente as e:
        yield $"faltam {e.value.falta()}"

out tentar("A1", 40.0)
out tentar("X9", 10.0)
out tentar("A1", 250.0)`, lang: 'df' },
  {"p": "O record levantado fica em `e.value`, com os seus campos e métodos. Cada `handle` captura só o seu tipo, e `handle Error` continua capturando todos."},
  {"h3": "Validar entradas: guard, validate, assert"},
  {"p": "Três formas curtas para as verificações mais comuns:"},
  { code: `action cadastrar(nome, idade):
    guard nome isnt "", "o nome é obrigatório"
    validate idade bigger_eq 0, "idade não pode ser negativa"
    yield $"{nome} ({idade})"

out cadastrar("Ana", 31)
cycle caso in [["", 20], ["Bruno", -1]]:
    monitor:
        out cadastrar(caso[0], caso[1])
    handle Error as e:
        out "recusado:", e.mensagem`, lang: 'df' },
  {"p": "`guard` e `validate` levantam `TriggerError` quando a condição falha. `assert` é diferente no propósito: ele afirma algo que **deve** ser verdade se o programa estiver correto, e serve para testes e para documentar suposições. Uma falha de `assert` é um defeito do programa, e não uma entrada inválida."},
  { code: `total := 2 + 2
assert total is 4, "a soma está errada"
assert total is 5, "esta afirmação é falsa de propósito"`, lang: 'df', title: `encerra com 1` },
  {"h2": "Repassar: propagate e a causa"},
  {"p": "Às vezes um `handle` faz alguma coisa (registra o erro, desfaz uma operação) e depois quer que o erro continue subindo. `propagate` relança o erro:"},
  { code: `monitor:
    monitor:
        trigger "falha interna"
    handle Error as e:
        out "registrando no log:", e.mensagem
        propagate e
handle Error as e:
    out "o chamador também viu:", e.mensagem`, lang: 'df' },
  {"p": "Mais comum ainda é **embrulhar**: capturar um erro técnico e levantar um erro do domínio, com uma mensagem que faz sentido para quem chamou. Um `trigger` escrito dentro de um `handle` guarda o erro original em `.causa`, e a mensagem final mostra a cadeia inteira:"},
  { code: `action carregar_cliente(id):
    banco := {"7": {"nome": "Ana"}}
    monitor:
        yield banco[id]["nome"]
    handle Error as e:
        trigger $"não foi possível carregar o cliente {id}"

out carregar_cliente("7")
out carregar_cliente("8")`, lang: 'df', title: `encerra com 1` },
  {"p": "A mensagem de fora diz **o que** falhou; a causa, embaixo, diz **por quê**. Sem a causa, quem depura veria apenas a camada de cima."},
  {"h2": "Tentar de novo: retry"},
  {"p": "Algumas falhas são **passageiras**: um servidor ocupado, uma conexão que caiu e volta. `retry n:` tenta o bloco até `n` vezes, e só desiste se todas falharem:"},
  { code: `tentativa := 0
retry 4:
    tentativa += 1
    out "tentativa", tentativa
    given tentativa smaller 3:
        trigger "servidor ocupado"
    out "conectado"
handle e:
    out "desisti depois de 4 tentativas:", e`, lang: 'df' },
  {"p": "O `handle` depois do `retry` roda só se **todas** as tentativas falharem, com o último erro. Use `retry` para falhas passageiras, nunca para erros de lógica: repetir uma divisão por zero quatro vezes dá quatro divisões por zero."},
  {"h2": "Liberar recursos: defer"},
  {"p": "Um programa que abre um arquivo, uma conexão ou uma trava precisa fechá-la **sempre**, inclusive quando algo dá errado no meio. O `ensure` resolve, mas afasta o fechamento da abertura. `defer` agenda uma instrução para rodar quando a **ação** terminar, por qualquer caminho:"},
  { code: `action trabalhar(falhar):
    out "abre o arquivo"
    defer out "fecha o arquivo"
    out "abre a conexão"
    defer out "fecha a conexão"
    given falhar:
        trigger "algo quebrou no meio"
    out "trabalho concluído"

trabalhar(no)
out "---"
monitor:
    trabalhar(yes)
handle Error as e:
    out "erro tratado:", e.mensagem`, lang: 'df' },
  {"p": "Três regras fazem do `defer` uma ferramenta confiável:"},
  {"list": ["**Os `defer` rodam em ordem inversa** (o último agendado roda primeiro), como se desfaz uma pilha: a conexão, aberta depois, é fechada antes do arquivo.", "**Rodam na saída da ação**, onde quer que tenham sido escritos: dentro de um laço, de um `given`, no topo do programa (aí rodam no fim do programa).", "**Um erro dentro de um `defer` não se perde.** Se a ação já estava falhando, o erro original continua sendo o principal e o do `defer` vai junto, em `.outros`; isso evita que \"não consegui fechar o arquivo\" esconda o motivo real da falha."]},
  {"p": "O `defer` com bloco também existe, para várias instruções:"},
  { code: `action exemplo():
    defer:
        out "limpeza 1"
        out "limpeza 2"
    out "corpo"

exemplo()`, lang: 'df' },
  {"h2": "Estratégia: onde tratar erros"},
  {"p": "Saber a sintaxe é a parte fácil. A parte difícil é decidir **onde** tratar cada erro. Algumas regras práticas:"},
  {"list": ["**Trate onde houver o que fazer.** Uma ação de baixo nível que lê um arquivo raramente sabe o que fazer se ele não existir; quem chama sabe (criar um padrão, avisar o usuário, abortar). Deixe o erro subir até lá.", "**Não silencie.** Um `handle Error:` vazio transforma um defeito visível num comportamento estranho invisível. Se for preciso ignorar um erro, ignore o tipo específico, e escreva por quê.", "**Valide nas fronteiras.** Tudo o que vem de fora (usuário, arquivo, rede) deve ser conferido assim que entra, com `guard` e `validate`. Dentro do programa, `assert` documenta as suposições.", "**Use erros com dados** para o que o programa vai tratar, e mensagens de texto para o que um humano vai ler.", "**Libere recursos com `defer`**, logo abaixo de quem os adquiriu."]},
  {"h2": "Na prática: processar um arquivo que pode estar ruim"},
  {"p": "Um arquivo de dados com dez mil linhas e uma linha defeituosa não deveria derrubar o processamento das outras 9.999, nem passar calado. O padrão correto é tratar o erro **por linha**, guardar o que falhou com o motivo, e decidir no fim."},
  { code: `linhas := ["2026-03-01;Ana;120.50", "2026-03-01;Bia;abc", "2026-03-02;Caio",
           "2026-03-02;Davi;89.90", ";Eva;10.00", "2026-03-03;Fábio;45.00"]

boas := []
ruins := []
cycle numero, texto in enumerate(linhas):
    monitor:
        partes := texto.split(";")
        given len(partes) isnt 3:
            trigger $"esperava 3 campos, vieram {len(partes)}"
        given partes[0] is "":
            trigger "data vazia"
        boas.append({"data": partes[0], "nome": partes[1],
                     "valor": float(partes[2])})
    handle Error as e:
        ruins.append($"linha {numero + 1}: {e.mensagem}")

total := sum([b["valor"] cycle b in boas])
out $"{len(boas)} linha(s) boa(s), total R$ {total:.2f}"
cycle r in ruins:
    out "  rejeitada: " + r
given len(ruins) bigger len(linhas) / 2:
    trigger "mais da metade do arquivo é inválida; algo mudou na origem"`, lang: 'df' },
  {"p": "O `monitor` fica **dentro** do laço: um erro encerra só aquela volta. O motivo vem de `e.mensagem`, no idioma em vigor. E a última linha é uma decisão de projeto importante: se a maior parte das linhas falha, o problema não é de algumas linhas, é do arquivo inteiro (mudou o separador, mudou a ordem das colunas), e o programa deve parar em vez de entregar um resultado com meia dúzia de linhas como se estivesse tudo bem."},
  {"h2": "Resumo"},
  {"list": ["Um erro não tratado termina o programa com a mensagem e a pilha de chamadas.", "`monitor` / `handle Tipo as e` / `ensure` capturam, tratam e garantem a limpeza; vence o primeiro `handle` que casar.", "`trigger` levanta `TriggerError`; levantar um record leva dados, em `e.value`.", "`guard` e `validate` conferem entradas; `assert` afirma o que deve ser verdade.", "`propagate` relança; `trigger` dentro de `handle` guarda a causa.", "`retry n:` repete falhas passageiras; `defer` libera recursos na saída da ação, em ordem inversa."]},
  {"h2": "Para revisar"},
  {"list": ["Por que o `monitor` do exemplo fica dentro do laço, e não fora?", "Qual a diferença entre `e.message` e `e.mensagem`?", "Em que situação um programa de dados deve parar em vez de seguir com as linhas boas?"]},
  {"h2": "Exercícios"},
  {"list": ["Escreva `dividir_seguro(a, b)` que devolva `void` quando `b` for zero, usando `monitor`.", "Escreva uma ação que converta uma lista de textos em números, ignorando os que não forem números e contando quantos foram ignorados.", "Crie um record `EstoqueInsuficiente` com produto e quantidade disponível, levante-o numa ação `vender`, e capture-o mostrando quanto havia.", "Simule um serviço que falha nas duas primeiras chamadas e funciona na terceira, e use `retry` para chamá-lo.", "Escreva uma ação com três `defer` e um erro no meio, e preveja a ordem da saída antes de rodar."]},
  {"callout": {"tipo": "dica", "titulo": "Os exemplos rodam", "texto": "Os 15 programas deste capítulo foram executados pela construção do livro, e a saída impressa no PDF é a real. Aqui no site, cada bloco foi executado de novo — é o que diz o selo **testado** — e o botão **Executar** roda no seu navegador."}},
  {"cards": [{"title": "← Capítulo 9", "desc": "Ações", "href": "/docs/livro/09-acoes"}, {"title": "Capítulo 11 →", "desc": "Records e enums", "href": "/docs/livro/11-records-e-enums"}]},
];

const headings = [{ id: 'o-que-acontece-quando-algo-falha', text: "O que acontece quando algo falha", level: 2 as const }, { id: 'capturar-monitor-e-handle', text: "Capturar: monitor e handle", level: 2 as const }, { id: 'capturar-pelo-tipo', text: "Capturar pelo tipo", level: 3 as const }, { id: 'o-objeto-de-erro', text: "O objeto de erro", level: 3 as const }, { id: 'ensure-o-que-roda-sempre', text: "ensure: o que roda sempre", level: 3 as const }, { id: 'levantar-trigger', text: "Levantar: trigger", level: 2 as const }, { id: 'erros-com-dados-levantar-um-record', text: "Erros com dados: levantar um record", level: 3 as const }, { id: 'validar-entradas-guard-validate-assert', text: "Validar entradas: guard, validate, assert", level: 3 as const }, { id: 'repassar-propagate-e-a-causa', text: "Repassar: propagate e a causa", level: 2 as const }, { id: 'tentar-de-novo-retry', text: "Tentar de novo: retry", level: 2 as const }, { id: 'liberar-recursos-defer', text: "Liberar recursos: defer", level: 2 as const }, { id: 'estrategia-onde-tratar-erros', text: "Estratégia: onde tratar erros", level: 2 as const }, { id: 'na-pratica-processar-um-arquivo-que-pode-estar-ruim', text: "Na prática: processar um arquivo que pode estar ruim", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'para-revisar', text: "Para revisar", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Erros"}
      description={"Programas falham."}
      href={"/docs/livro/10-erros"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
