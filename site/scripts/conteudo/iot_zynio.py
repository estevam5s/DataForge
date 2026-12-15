# -*- coding: utf-8 -*-
"""IoT → Zynio — onze páginas sobre `Arcane.Zynio`, o escritório pela API.

O Zynio (Clima Escritório) liga ares-condicionados por infravermelho e
expõe uma API REST, webhooks, ganchos e um servidor MCP. Esta seção ensina
a falar com ele pela linguagem.

Todo bloco `df` sem título "precisa de …" roda contra `Zynio.simulador()`,
que responde com os mesmos campos, status e textos da API de verdade —
conferidos contra app.zynio.com.br, e não supostos. É o que deixa a seção
inteira ser executada no CI sem chave e sem rede.

Onde um número vem do escritório de verdade (as 35 ferramentas MCP, os
campos de um ar), ele foi lido da API; onde vem do simulador, o texto diz.
"""

_RAIZ = "/docs/iot/zynio"

PAGINAS = [
# ══════════════════════════════════════════════════════════════
{
"href": _RAIZ,
"title": "Zynio: o ar-condicionado pela API",
"description": "Arcane.Zynio liga a linguagem ao Zynio (Clima Escritório): ler os ares, comandar, receber avisos, e testar tudo sem escritório.",
"blocos": [
 {"p": "O [Zynio](https://zynio.com.br) controla os ares-condicionados de um escritório por **infravermelho**: um transmissor em cada sala aprende os botões do controle original e os repete quando alguém pede, pelo painel, pela Alexa, por uma agenda ou pela API. `Arcane.Zynio` é a API dele dentro da linguagem."},
 {"p": "É IoT de um jeito diferente do resto desta seção. Com `Arcane.IoT` o programa fala com uma **placa** pelo cabo; aqui ele fala com um **serviço** pela internet, e o serviço fala com o hardware. Não há porta serial, firmware nem pino — há chave de API, status HTTP e um escritório que pode estar sem rede."},
 {"table": {
   "head": ["", "Arcane.IoT", "Arcane.Zynio"],
   "rows": [
     ["do outro lado", "uma placa no cabo USB", "a API de app.zynio.com.br"],
     ["o hardware", "o que você ligou nos pinos", "ares de verdade, por infravermelho"],
     ["confirmação", "o pino tem valor para ler", "**nenhuma**: o infravermelho só vai num sentido"],
     ["sem o hardware", "`IoT.conectar_simulada`", "`Zynio.simulador()`"]]}},
 {"h2": "O primeiro programa"},
 {"code": '''adopt Arcane.Zynio as Zynio

// Sem chave, um escritório de mentira na memória: nada sai da máquina.
z := Zynio.simulador()
out z

cycle ar in z.ares():
    out $"{ar['nome']}: {Zynio.descrever(ar)}"

assert len(z.ligados()) is 2''', "lang": "df"},
 {"p": "Para o escritório de verdade, troque `Zynio.simulador()` por `Zynio.cliente()`, que lê a chave da variável `ZYNIO_CHAVE`. Ou use `Zynio.do_ambiente()`, que escolhe sozinho: o cliente real quando a variável existe, o simulador quando não existe — e **diz qual escolheu**, no `out z` e em `z.simulado`."},
 {"code": '''adopt Arcane.Zynio as Zynio

z := Zynio.do_ambiente()
given z.simulado:
    out "sem ZYNIO_CHAVE: usando o simulador"
otherwise:
    out $"falando com {z.base}"''', "lang": "df"},
 {"callout": {"tipo": "atencao", "titulo": "Por que dizer qual escolheu", "texto": "Um programa que cai no simulador **calado** faz um \"desliguei os ares às 19h\" acontecer num escritório de mentira, todo dia, com a saída certinha. Por isso o simulador se apresenta como simulador, e nunca como um cliente \"com chave\"."}},
 {"h2": "O que o módulo cobre"},
 {"table": {
   "head": ["Frente", "O que é", "Página"],
   "rows": [
     ["Leitura", "ares, salas, painel, atividade, falhas agrupadas", "[Ler o escritório](/docs/iot/zynio/ler)"],
     ["Comandos", "ligar, desligar, ajustar, sala, zona, cena, fluxo", "[Comandar os ares](/docs/iot/zynio/comandar)"],
     ["Webhooks de saída", "o Zynio avisa o seu servidor, com assinatura", "[Receber avisos](/docs/iot/zynio/webhooks)"],
     ["Ganchos", "uma URL que manda o ar obedecer, sem chave", "[Ganchos](/docs/iot/zynio/ganchos)"],
     ["MCP", "as mesmas ferramentas que Claude e Cursor usam", "[MCP](/docs/iot/zynio/mcp)"],
     ["Simulador", "o mesmo cliente, sem rede, para teste e CI", "[Testar sem escritório](/docs/iot/zynio/testar)"]]}},
 {"h2": "Por onde começar"},
 {"cards": [
   {"title": "A chave de API", "desc": "Criar, os três níveis, onde guardar — e o erro mais comum.", "href": "/docs/iot/zynio/chave"},
   {"title": "Quais ares estão ligados", "desc": "O programa completo: desde quando, quem ligou, e o transmissor fora da rede.", "href": "/docs/iot/zynio/ler"},
   {"title": "Esquecido ligado", "desc": "Uma rotina que desliga o que ficou ligado depois do expediente.", "href": "/docs/iot/zynio/rotinas"},
   {"title": "Os limites", "desc": "O que a API não pode saber, e o que este módulo não faz.", "href": "/docs/iot/zynio/limites"}]},
]},

# ══════════════════════════════════════════════════════════════
{
"href": f"{_RAIZ}/chave",
"title": "A chave de API do Zynio",
"description": "Criar a chave zyn_, escolher o nível, guardá-la fora do código e entender o 401 e o 403.",
"blocos": [
 {"p": "Toda chamada leva uma chave `zyn_…` no cabeçalho `Authorization: Bearer`. Ela se cria no painel, em **Desenvolvedores → Chaves de API**, e aparece **uma vez só**: o Zynio guarda apenas o SHA-256 dela, e quem perde a chave cria outra."},
 {"h2": "Os três níveis"},
 {"p": "O nível é a primeira decisão, e a regra é a de sempre: o menor que resolve. Um relatório não precisa poder desligar o ar do diretor."},
 {"table": {
   "head": ["Nível", "Alcança"],
   "rows": [
     ["`leitura`", "Consulta ares, salas, transmissores, atividade e relatórios. Não muda nada."],
     ["`controle`", "Leitura e também ligar, desligar e ajustar os ares, executar cenas, zonas e fluxos."],
     ["`completo`", "Tudo o que a conta pode, menos contas, segurança, backup, infraestrutura e chaves."]]}},
 {"code": '''adopt Arcane.Zynio as Zynio

// A tabela acima sai do próprio módulo:
cycle nivel in ["leitura", "controle", "completo"]:
    out $"{nivel}: {Zynio.NIVEIS[nivel]}"
assert "Não muda nada" in Zynio.NIVEIS["leitura"]''', "lang": "df"},
 {"p": "Além do nível, a chave pode ser **presa a salas** (só enxerga os ares delas), ter **validade** em dias e um **limite de pedidos por minuto** — o padrão do Zynio é 120. Passar do limite responde 429."},
 {"h2": "Onde ela mora: no ambiente"},
 {"code": '''$ export ZYNIO_CHAVE="zyn_…"          # macOS e Linux
PS> $env:ZYNIO_CHAVE = "zyn_…"        # Windows (PowerShell)
$ dataforge run relatorio.df''', "lang": "bash"},
 {"p": "`Zynio.cliente()` lê `ZYNIO_CHAVE` sozinho. Passar a chave como argumento também funciona (`Zynio.cliente(\"zyn_…\")`), e serve para um programa que atende duas contas — mas aí o valor vem de outro lugar seguro, e não de um literal no arquivo."},
 {"callout": {"tipo": "perigo", "titulo": "O erro mais comum: a chave no lugar do NOME", "texto": "`OS.env()[\"zyn_t30O…\"]` procura uma variável **chamada** como a chave, que nunca existe: o `??` devolve o padrão, e o programa roda contra o simulador para sempre, sem erro nenhum. O certo é `OS.env()[\"ZYNIO_CHAVE\"]`. E a chave ficou escrita no arquivo, que é o segundo problema."}},
 {"h2": "A varredura acha a chave esquecida"},
 {"p": "`dataforge seguranca` reconhece os três formatos do Zynio — a chave `zyn_`, o token de gancho `zgh_` e o segredo de webhook `zws_` — e acusa cada um escrito num arquivo, com gravidade alta:"},
 {"code": '''$ dataforge seguranca .
ALTO  exemplo.df:10:20  [segredo-no-codigo]
        Zynio (chave de API) escrito no arquivo (zyn_************).
        dica: Leia de 'OS.env' e ROTACIONE a chave que ja esteve aqui.''', "lang": "text"},
 {"p": "O valor de exemplo da própria API (`zgh_cole_o_token_do_gancho`) e os do simulador (`zyn_simulador`) não são acusados: o formato real tem pelo menos 32 caracteres depois do prefixo."},
 {"callout": {"tipo": "atencao", "titulo": "Esteve num arquivo? Rotacione", "texto": "Apagar a linha não desfaz nada: o arquivo pode ter ido para um backup, um commit ou um anexo. Revogue a chave no painel e crie outra — é um clique, e é a única garantia."}},
 {"h2": "401 e 403: dois problemas diferentes"},
 {"table": {
   "head": ["Status", "Quer dizer", "O que fazer"],
   "rows": [
     ["401", "a chave está errada, foi revogada ou venceu", "criar outra em Desenvolvedores → Chaves de API"],
     ["403", "a chave existe, mas o **nível** (ou a sala a que está presa) não deixa", "comandos pedem nível `controle`"]]}},
 {"code": '''adopt Arcane.Zynio as Zynio

// Colar o token de login do painel no lugar da chave é recusado na hora.
monitor:
    Zynio.cliente("token-do-login-do-painel")
handle Error as e:
    out e.message
    assert "zyn_" in e.message''', "lang": "df"},
 {"p": "A última recusa acontece **antes** de qualquer pedido: um valor que não começa com `zyn_` não é uma chave de API — quase sempre é o token de login do painel, colado por engano."},
]},

# ══════════════════════════════════════════════════════════════
{
"href": f"{_RAIZ}/ler",
"title": "Ler o escritório",
"description": "Os ares e seus campos, as salas, o painel — e o programa que diz quais estão ligados, desde quando e por quem.",
"blocos": [
 {"p": "Tudo aqui funciona com uma chave de nível `leitura`. Nada muda no escritório."},
 {"table": {
   "head": ["Método", "Devolve"],
   "rows": [
     ["`z.ares()`", "todos os ares que a chave enxerga"],
     ["`z.ar(id)`", "um ar (404 se não existe ou a chave não o enxerga)"],
     ["`z.procurar(texto)`", "o ar cujo nome contém o texto — e recusa quando casa com mais de um"],
     ["`z.ligados()`", "só os ligados"],
     ["`z.salas()`", "as salas (no painel, *projetos*)"],
     ["`z.cenas()` · `z.zonas()` · `z.fluxos()`", "o que existe para executar"],
     ["`z.painel()`", "o resumo da tela inicial, com os totais"],
     ["`z.atividade(…)` · `z.falhas(dias)`", "ver [Atividade e falhas](/docs/iot/zynio/atividade)"]]}},
 {"h2": "Os campos de um ar"},
 {"p": "Os que um programa usa — a API devolve mais (marca, ids da Alexa, quantos botões gravados):"},
 {"table": {
   "head": ["Campo", "O que é"],
   "rows": [
     ["`id`, `nome`", "o ar"],
     ["`projeto_id`, `projeto_nome`", "a sala"],
     ["`ligado`", "**0 ou 1** — o último comando que saiu, não uma leitura do aparelho"],
     ["`modo`, `temperatura`, `ventilador`", "o último ajuste"],
     ["`temp_min`, `temp_max`", "a faixa que **este** ar aceita"],
     ["`ligado_desde`", "segundos desde 1970, ou `void` se desligado"],
     ["`hub_online`", "se o transmissor da sala está na rede agora"],
     ["`potencia_w`", "a potência cadastrada, para estimar consumo"]]}},
 {"callout": {"tipo": "atencao", "titulo": "`ligado` é inteiro", "texto": "A API devolve `0` e `1`, e o simulador também. Escreva `given ar[\"ligado\"]:` — e não `ar[\"ligado\"] is yes`, que é sempre falso, porque em DataForge `1 is yes` é `no`."}},
 {"code": '''adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
ar := z.procurar("diretor")
out $"{ar['nome']} na sala {ar['projeto_nome']}: {Zynio.descrever(ar)}"
out $"aceita de {ar['temp_min']}° a {ar['temp_max']}°"
assert ar["ligado"] is 0 and ar["ligado_desde"] is void

// "ar d" casa com os quatro: procurar() recusa em vez de escolher.
monitor:
    z.procurar("ar d")
handle Error as e:
    out e.message''', "lang": "df"},
 {"h2": "O programa: quais estão ligados"},
 {"p": "A pergunta mais comum, respondida inteira: quais estão ligados, desde quando, quem ligou — e quais estão com o transmissor fora da rede, onde \"ligado\" pode não ser verdade."},
 {"code": '''adopt Arcane.Zynio as Zynio
adopt Arcane.Time as Tempo
adopt Arcane.Collections as Col

z := Zynio.do_ambiente()
out z

action desde_quando(ar):
    given ar["ligado_desde"] is void:
        yield "sem registro de quando foi ligado"
    ha := Tempo.humanize(Tempo.timestamp() - ar["ligado_desde"])
    quando := Tempo.format(Tempo.from_timestamp(ar["ligado_desde"]), "%d/%m %H:%M")
    linha := z.ultima_ligada(ar["id"])
    quem := (linha["usuario"] ?? linha["origem"]) given linha isnt void otherwise "?"
    yield $"ligado em {quando} (há {ha}) por {quem}"

ares := z.ares()
ligados := ares >> sift a: a["ligado"]
out $"== {len(ligados)} de {len(ares)} ares ligados =="
cycle ar in ligados:
    out $"  {ar['nome']} ({ar['projeto_nome']}): {Zynio.descrever(ar)}"
    out $"      {desde_quando(ar)}"
    given ar["hub_online"] is 0:
        out "      ! transmissor fora da rede: o estado pode não ser o real"

out "== por sala =="
por_sala := Col.group_by(ares, "projeto_nome")
cycle sala in sorted(por_sala.keys()):
    n := len(por_sala[sala] >> sift a: a["ligado"])
    out $"  {sala}: {n} de {len(por_sala[sala])}"

assert len(ligados) is len(z.ligados())''', "lang": "df", "title": "ares_ligados.df"},
 {"p": "Contra o escritório de verdade, a saída tem esta forma (dados reais, nomes de pessoas omitidos):"},
 {"code": '''== 4 de 9 ares ligados ==
  Ar dos devs (Devs): frio em 16°
      ligado em 18/11 15:25 (há 22d 7h) por painel
      ! transmissor fora da rede: o estado pode não ser o real
  Ar servidor (Sala Bancada): frio em 22°
      ligado em 02/12 16:29 (há 8d 6h) por …''', "lang": "text"},
 {"callout": {"tipo": "nota", "titulo": "Ligado há 22 dias?", "texto": "Provavelmente não. Alguém desligou pelo controle remoto — o infravermelho do controle não passa pelo Zynio —, e o transmissor da sala saiu da rede, então nem um comando novo corrigiria o estado. É exatamente o caso que o aviso de `hub_online` existe para mostrar."}},
 {"h2": "O painel"},
 {"code": '''adopt Arcane.Zynio as Zynio

t := Zynio.simulador().painel()["totais"]
out $"{t['ligados']} de {t['aparelhos']} ares ligados"
out $"{t['hubs_online']} de {t['hubs']} transmissores na rede"
out $"{t['comandos_24h']} comandos e {t['falhas_24h']} falhas nas últimas 24 h"
assert t["aparelhos"] is 4''', "lang": "df"},
 {"h2": "Quanto já gastou"},
 {"p": "`potencia_w` e `ligado_desde` dão uma **estimativa** — a potência nominal vezes o tempo ligado. O compressor não trabalha o tempo todo na potência cheia, então o número real costuma ser menor; para conta de luz, use os relatórios do painel, que usam a tarifa cadastrada."},
 {"code": '''adopt Arcane.Zynio as Zynio
adopt Arcane.Time as Tempo

z := Zynio.simulador()
steady TARIFA := 0.85                      // R$ por kWh: a sua tarifa
total := 0.0
cycle ar in z.ligados():
    horas := (Tempo.timestamp() - ar["ligado_desde"]) / 3600
    kwh := ar["potencia_w"] / 1000 * horas
    total += kwh * TARIFA
    out $"{ar['nome']}: {horas:.1f} h, até {kwh:.1f} kWh"
out $"no máximo R$ {total:.2f} desde que foram ligados"
assert total bigger 0''', "lang": "df"},
]},

# ══════════════════════════════════════════════════════════════
{
"href": f"{_RAIZ}/comandar",
"title": "Comandar os ares",
"description": "Ligar, desligar e ajustar; a sala, a zona, a cena e o fluxo — e cada status com o que fazer.",
"blocos": [
 {"p": "Comandos pedem chave de nível `controle`. Cada um é um `POST` que o Zynio transforma em infravermelho, e pode levar **até 8 segundos**: o pedido só volta quando o transmissor respondeu."},
 {"table": {
   "head": ["Método", "Faz"],
   "rows": [
     ["`z.ligar(id, temperatura, modo, ventilador)`", "liga; o que não vier, usa o último ajuste"],
     ["`z.desligar(id)`", "desliga"],
     ["`z.temperatura(id, graus)`", "só a temperatura"],
     ["`z.estado(id, {…})`", "qualquer combinação de `ligado`, `temperatura`, `modo`, `ventilador`"],
     ["`z.botao(id, \"extra_swing\")`", "aperta um botão gravado do controle"],
     ["`z.ligar_sala(id)` · `z.desligar_sala(id)`", "todos os ares de uma sala"],
     ["`z.zona(id, {…})`", "um sinal só para ares iguais à vista do mesmo transmissor"],
     ["`z.executar_cena(id)` · `z.executar_fluxo(id, dados)`", "o que foi montado no painel"]]}},
 {"code": '''adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
ar := z.procurar("reunião")
r := z.ligar(ar["id"], 22, "frio", "alta")
out Zynio.descrever(r)
assert r["ligado"] is 1 and r["temperatura"] is 22

z.temperatura(ar["id"], 24)
z.estado(ar["id"], {"modo": "seco"})
assert Zynio.descrever(z.ar(ar["id"])) is "seco em 24°"

feito := z.desligar_sala(1)
out $"{feito['desligados']} desligado(s) na sala 1, {len(feito['falhas'])} falha(s)"''', "lang": "df"},
 {"h2": "Recusado antes de sair da máquina"},
 {"p": "Valor impossível não gasta pedido: o módulo confere o modo (`frio`, `quente`, `ventilar`, `seco`, `auto`), a ventilação (`auto`, `baixa`, `media`, `alta`) e a temperatura (inteira, de 10° a 35°) antes de chamar a API. A faixa de **cada ar** (`temp_min` a `temp_max`) quem confere é o Zynio, e responde 422."},
 {"code": '''adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
cycle ruim in [lambda: z.ligar(1, 50), lambda: z.ligar(1, 22, "gelado"), lambda: z.estado(1, {})]:
    monitor:
        ruim()
    handle Error as e:
        out $"recusado: {e.message}"

// 31° passa na conferência local, e o ar (16° a 30°) recusa:
monitor:
    z.ligar(1, 31)
handle Error as e:
    assert e.status is 422
    out $"422: {e.detalhe}"''', "lang": "df"},
 {"h2": "Cada status, com o que fazer"},
 {"p": "Tratar tudo como \"erro\" esconde a diferença entre *tente daqui a pouco* e *ninguém está no escritório*. O erro traz `e.status` e `e.detalhe` (o texto do Zynio), e a mensagem já vem com a dica:"},
 {"table": {
   "head": ["Status", "Quer dizer", "O que fazer"],
   "rows": [
     ["400", "pedido mal formado", "conferir o corpo"],
     ["401", "chave errada, revogada ou vencida", "criar outra"],
     ["403", "o nível ou a sala não deixa", "chave de nível `controle`"],
     ["404", "o ar não existe, ou a chave não o enxerga", "conferir o id e as salas da chave"],
     ["409", "**trava do compressor**: liga e desliga demais em pouco tempo", "esperar alguns minutos — **não** repetir"],
     ["422", "valor fora da faixa do ar", "ver `temp_min`/`temp_max`"],
     ["424", "**o comando não chegou ao ar**: transmissor ou agente sem resposta", "conferir Infra → Agentes no painel"],
     ["429", "limite de pedidos da chave", "esperar o `Retry-After`, que vai na dica"]]}},
 {"code": '''adopt Arcane.Zynio as Zynio

z := Zynio.simulador()

action tentar(descricao, comando):
    monitor:
        ar := comando()
        yield $"ok     {descricao}: {Zynio.descrever(ar)}"
    handle Error as e:
        match e.status:
            point 409:
                yield $"trava  {descricao}: espere ({e.detalhe})"
            point 424:
                yield $"longe  {descricao}: não chegou ao ar ({e.detalhe})"
            default:
                yield $"erro   {descricao}: {e.message}"

// O simulador tem a trava: a quinta troca em 10 minutos é recusada.
cycle i from 1 to 5:
    out tentar($"troca {i}", lambda: (z.ligar(2) given i % 2 is 1 otherwise z.desligar(2)))

z.desconectar(3)
out tentar("ligar a reunião", lambda: z.ligar(3))''', "lang": "df"},
 {"callout": {"tipo": "perigo", "titulo": "Não repita um comando sozinho", "texto": "O ar não confirma o que recebeu, e cada \"ligar\" repetido conta na trava do compressor. Um laço de retentativa em volta de um 409 é exatamente o que a trava existe para impedir. O módulo **não** reenvia nada por conta própria, e um programa seu também não deveria."}},
 {"h2": "Sala, zona, cena ou um ar por vez?"},
 {"table": {
   "head": ["Use", "Quando"],
   "rows": [
     ["um ar por vez", "você precisa saber, ar a ar, o que falhou"],
     ["`desligar_sala`", "fim do dia numa sala; devolve `{desligados, falhas}`"],
     ["`zona`", "vários ares **iguais** que o mesmo transmissor enxerga: um sinal só, todos obedecem juntos"],
     ["`executar_cena`", "um conjunto fixo montado no painel (\"reunião começando\")"],
     ["`executar_fluxo`", "uma rotina com lógica, montada em Rotinas → Fluxos; `dados` chega ao gatilho"]]}},
]},

# ══════════════════════════════════════════════════════════════
{
"href": f"{_RAIZ}/atividade",
"title": "Atividade e falhas",
"description": "Quem fez o quê e se deu certo: os filtros da Atividade, as falhas agrupadas com a dica do Zynio, e um relatório do dia.",
"blocos": [
 {"p": "Toda ação no escritório vira uma linha na Atividade — do painel, da Alexa, da agenda, da API. É dela que saem as respostas a *quem ligou*, *o que falhou hoje* e *por que este ar não obedece*."},
 {"table": {
   "head": ["Campo", "O que é"],
   "rows": [
     ["`quando`", "segundos desde 1970"],
     ["`aparelho_id`, `aparelho_nome`", "o ar (vazio em ações que não são de ar)"],
     ["`acao`", "o texto, como `Ligar: Frio 21° · ventilação auto` ou `Desligar`"],
     ["`ok`", "1 deu certo, 0 falhou"],
     ["`detalhe`", "o motivo da falha"],
     ["`origem`, `usuario`", "de onde veio (`painel`, `api`, `alexa`, `agenda`…) e quem"]]}},
 {"h2": "Os filtros"},
 {"code": '''adopt Arcane.Zynio as Zynio
adopt Arcane.Time as Tempo

z := Zynio.simulador()
z.ligar(2, 21, "frio")
z.desligar(1)
z.desconectar(3)
monitor:
    z.ligar(3)
handle Error as e:
    out $"falhou: {e.detalhe}"

hoje := Tempo.timestamp() - 86400
out len(z.atividade(50))                                // as últimas 50
out z.atividade(10, 2)[0]["acao"]                       // só o ar 2
out len(z.atividade(50, falhas := yes))                 // só as que falharam
out len(z.atividade(50, busca := "diretor"))            // texto, ar ou origem
out len(z.atividade(50, de := hoje, origem := "api"))   // de ontem para cá, pela API

assert z.atividade(10, 2)[0]["acao"] is "Ligar: Frio 21° · ventilação auto"
assert len(z.atividade(50, falhas := yes)) is 1''', "lang": "df"},
 {"p": "`de` e `ate` aceitam segundos ou um `DateTime` da linguagem. A API devolve no máximo **500** linhas por pedido, e o módulo recusa um limite fora disso em vez de deixá-lo ser cortado em silêncio."},
 {"h2": "Quem ligou este ar"},
 {"code": '''adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
assert z.ultima_ligada(2) is void           // nunca foi ligado aqui
z.ligar(2)
linha := z.ultima_ligada(2)
out $"{linha['aparelho_nome']}: {linha['acao']} por {linha['usuario'] ?? linha['origem']}"''', "lang": "df"},
 {"p": "No escritório de exemplo, os dois ares que começam ligados já têm a linha de quem os ligou (a agenda). `ultima_ligada` olha as últimas 100 ações do ar e devolve a última que **ligou com sucesso**. Para *desde quando*, prefira o campo `ligado_desde` do próprio ar — ele não depende de a ação estar entre as 100."},
 {"h2": "As falhas, agrupadas"},
 {"p": "Cem linhas de falha com o mesmo motivo são um problema só. `z.falhas(dias)` pede ao Zynio o agrupamento que a tela de Atividade mostra: o motivo, quantas vezes, os ares afetados — e, quando o Zynio reconhece o caso, a **dica** e a tela do painel onde se resolve."},
 {"code": '''adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
z.desconectar(1)
cycle _ from 1 to 3:
    monitor:
        z.desligar(1)
    handle Error as e:
        pass_ := e

f := z.falhas(7)
out $"{f['total']} falhas em {f['dias']} dias"
cycle g in f["grupos"]:
    out $"{g['vezes']}x  {g['motivo']}  ({', '.join(g['ares'])})"
    given g["dica"] isnt void:
        out $"     → {g['dica']} (painel: {g['rota']})"
assert f["grupos"][0]["rota"] is "/transmissores"''', "lang": "df"},
 {"p": "No escritório de verdade, as três mais comuns costumam ser *Nenhum botão gravado para o modo frio* (falta gravar o controle), *o agente não respondeu a tempo* e *transmissor fora da rede local*."},
 {"h2": "O relatório do dia"},
 {"code": '''adopt Arcane.Zynio as Zynio
adopt Arcane.Time as Tempo
adopt Arcane.Collections as Col

z := Zynio.simulador()
z.ligar(2)
z.desligar(4)
z.ligar(3, 20)

linhas := z.atividade(500, de := Tempo.timestamp() - 86400)
falhas := linhas >> sift l: not l["ok"]
out $"{len(linhas)} ações nas últimas 24 h, {len(falhas)} com falha"

por_ar := Col.group_by(linhas >> sift l: l["aparelho_nome"] isnt void, "aparelho_nome")
cycle nome in sorted(por_ar.keys()):
    out $"  {nome}: {len(por_ar[nome])}"
// as 3 de agora, mais as 2 com que o escritório de exemplo começa
assert len(linhas) is 5 and len(falhas) is 0''', "lang": "df"},
]},

# ══════════════════════════════════════════════════════════════
{
"href": f"{_RAIZ}/rotinas",
"title": "Rotinas: o ar esquecido ligado",
"description": "Um programa que desliga o que ficou ligado depois do expediente — e quando é melhor deixar a agenda do próprio Zynio fazer isso.",
"blocos": [
 {"p": "O caso que justifica automação num escritório: alguém sai às 18h e o ar da sala de reunião fica ligado até a manhã seguinte. Há dois jeitos de resolver, e a escolha não é de gosto."},
 {"table": {
   "head": ["", "Agenda do Zynio", "Um programa DataForge"],
   "rows": [
     ["onde roda", "no servidor do Zynio", "numa máquina sua, por cron ou systemd"],
     ["se a máquina desligar", "continua", "**não roda**"],
     ["lógica", "horário fixo", "qualquer uma: há quanto tempo, quem ligou, feriado, sala vazia"],
     ["chave", "nenhuma", "`controle`"]]}},
 {"p": "Para \"desligar tudo às 19h nos dias úteis\", use **Rotinas → Agenda** no painel: não depende de computador nenhum ligado. O programa vale quando a regra pede julgamento — por exemplo, desligar só o que está ligado há mais de duas horas fora do expediente."},
 {"h2": "O programa"},
 {"code": '''adopt Arcane.Zynio as Zynio
adopt Arcane.Time as Tempo

z := Zynio.do_ambiente()
steady LIMITE_HORAS := 2
steady FIM_DO_EXPEDIENTE := 18

agora := Tempo.timestamp()
hora := int(Tempo.format(Tempo.from_timestamp(agora), "%H"))
fora_do_horario := hora bigger_eq FIM_DO_EXPEDIENTE or hora smaller 7

esquecidos := z.ligados() >> sift a: a["ligado_desde"] isnt void and (agora - a["ligado_desde"]) / 3600 bigger_eq LIMITE_HORAS

given not fora_do_horario:
    out $"{hora}h: dentro do expediente, nada a fazer."
orif len(esquecidos) is 0:
    out "nada esquecido ligado."
otherwise:
    desligados := 0
    cycle ar in esquecidos:
        monitor:
            z.desligar(ar["id"])
            desligados += 1
            out $"desligado: {ar['nome']} (ligado há {Tempo.humanize(agora - ar['ligado_desde'])})"
        handle Error as e:
            out $"não chegou a {ar['nome']}: {e.status} {e.detalhe}"
    out $"{desligados} de {len(esquecidos)} desligados."''', "lang": "df", "title": "esquecidos.df"},
 {"p": "Sem `ZYNIO_CHAVE` o programa roda contra o simulador — é assim que ele é conferido antes de ganhar uma chave de verdade. Um erro num ar não para os outros: o `monitor` fica **dentro** do laço."},
 {"h2": "Agendar"},
 {"code": '''# crontab -e — a cada 30 minutos, das 18h às 23h, nos dias úteis
*/30 18-23 * * 1-5  ZYNIO_CHAVE="zyn_…" /usr/local/bin/dataforge run /opt/zynio/esquecidos.df >> /var/log/esquecidos.log 2>&1''', "lang": "bash"},
 {"p": "O cron tem um `PATH` mínimo: escreva o caminho inteiro do `dataforge` (`which dataforge`). E a chave no crontab é um segredo num arquivo — num servidor, prefira um `EnvironmentFile=` do systemd com permissão 600 (`dataforge devops systemd` gera a unidade)."},
 {"callout": {"tipo": "atencao", "titulo": "Cuidado com a trava", "texto": "Uma rotina que roda a cada 5 minutos e desliga um ar que alguém acabou de religar vira um cabo de guerra — e cada troca conta na trava do compressor (409). O limite de horas no programa existe para isso: ele só age no que está ligado há tempo."}},
]},

# ══════════════════════════════════════════════════════════════
{
"href": f"{_RAIZ}/webhooks",
"title": "Receber os avisos do Zynio",
"description": "Webhooks de saída: os eventos, a assinatura t=…,v1=…, um receptor no Kiln testado sem rede, e as entregas repetidas.",
"blocos": [
 {"p": "Em vez de perguntar ao Zynio de minuto em minuto, o seu servidor recebe um `POST` quando algo acontece. Configure em **Desenvolvedores → Webhooks** com o endereço público do servidor e os eventos que quiser; o segredo `zws_…` aparece uma vez só."},
 {"code": '''adopt Arcane.Zynio as Zynio

cycle evento in sorted(Zynio.EVENTOS.keys()):
    out $"{evento}: {Zynio.EVENTOS[evento]}"
assert "ar.falha" in Zynio.EVENTOS''', "lang": "df"},
 {"h2": "A assinatura"},
 {"p": "Cada entrega traz `X-Zynio-Assinatura: t=<instante>,v1=<hmac>`, o HMAC-SHA256 do segredo sobre `\"<instante>.<corpo>\"`. Conferir exige duas coisas que quase todo receptor esquece:"},
 {"list": [
   "**Os bytes originais.** Ler o JSON e serializar de novo muda espaços e ordem das chaves, e nada mais confere. No Kiln, o corpo cru é `req[\"raw_body\"]`.",
   "**O instante.** Sem ele, uma entrega gravada e reenviada uma semana depois passa. O módulo recusa o que tem mais de 5 minutos.",
   ]},
 {"code": '''adopt Arcane.Zynio as Zynio

steady SEGREDO := "zws_exemplo"
corpo := "{\\"evento\\":\\"ar.ligado\\",\\"dados\\":{\\"aparelho_id\\":8}}"
assinatura := Zynio.assinatura_webhook(SEGREDO, corpo)
out assinatura

assert Zynio.conferir_webhook(SEGREDO, corpo, assinatura)
assert not Zynio.conferir_webhook("outro", corpo, assinatura)
assert not Zynio.conferir_webhook(SEGREDO, corpo + " ", assinatura)          // um byte a mais
assert not Zynio.conferir_webhook(SEGREDO, corpo, "t=1,v1=" + assinatura.split("v1=")[1])  // velha''', "lang": "df"},
 {"h2": "Um receptor no Kiln"},
 {"p": "`evento_de_webhook` confere e devolve `{evento, entrega, criado_em, dados}` — ou levanta com status 401, e aí a resposta é 401 sem processar nada. O teste abaixo usa `Kiln.test`, que executa a rota sem abrir porta:"},
 {"code": '''adopt Kiln
adopt Arcane.Zynio as Zynio

steady SEGREDO := "zws_exemplo"
vistas := {}

server avisos on 8080:
    route POST "/zynio":
        monitor:
            ev := Zynio.evento_de_webhook(headers, req["raw_body"], SEGREDO)
        handle Error as e:
            respond 401 json {"erro": "assinatura não confere"}
        // O Zynio tenta de novo quando não recebe 2xx: a mesma entrega
        // pode chegar duas vezes, e processar duas vezes é o defeito.
        given vistas[ev["entrega"]] ?? no:
            respond json {"ok": yes, "repetida": yes}
        vistas[ev["entrega"]] := yes  // df: permitir escrita-concorrente
        respond json {"ok": yes, "evento": ev["evento"]}

corpo := "{\\"evento\\":\\"ar.falha\\",\\"dados\\":{\\"aparelho_id\\":3}}"
cab := {"X-Zynio-Assinatura": Zynio.assinatura_webhook(SEGREDO, corpo), "X-Zynio-Entrega": "ent_1"}

r := Kiln.test(avisos, "POST", "/zynio", corpo, cab)
assert r["status"] is 200
r2 := Kiln.test(avisos, "POST", "/zynio", corpo, cab)
out r2["body"]
r3 := Kiln.test(avisos, "POST", "/zynio", corpo, {"X-Zynio-Assinatura": "t=1,v1=00"})
assert r3["status"] is 401''', "lang": "df", "title": "receptor.df"},
 {"p": "Para subir de verdade, acrescente `ignite avisos at \"0.0.0.0\"` e ponha o servidor atrás de HTTPS. As tentativas de entrega espaçam (1 min, 5 min, 30 min…) enquanto o servidor não responde 2xx — então responda rápido e deixe o trabalho pesado para depois."},
 {"callout": {"tipo": "nota", "titulo": "Por que o `permitir` no `vistas`", "texto": "Cada pedido roda numa thread, e o `check` avisa quando uma rota escreve num nome de fora (`escrita-concorrente`). Aqui a escrita é uma chave por entrega — duas threads não disputam a mesma chave pelo mesmo motivo. Num servidor com vários processos, a memória não é compartilhada: guarde as entregas vistas num banco."}},
]},

# ══════════════════════════════════════════════════════════════
{
"href": f"{_RAIZ}/ganchos",
"title": "Ganchos: uma URL que manda o ar obedecer",
"description": "O webhook de entrada do Zynio: token zgh_, ação fixa, sem chave — e a assinatura sha256= quando o gancho tem segredo.",
"blocos": [
 {"p": "Um gancho é o contrário do webhook: **o seu sistema chama o Zynio**. Cada gancho tem uma ação fixa (ligar um ar, executar uma cena…), configurada em **Desenvolvedores → Ganchos**, e uma URL com um token `zgh_…`. Quem tem a URL dispara a ação — sem chave de API."},
 {"p": "Serve para o que não sabe guardar chave: um botão físico, um formulário, uma automação de outro serviço. E por isso o gancho pode ter um **segredo**: com ele, o Zynio exige `X-Zynio-Assinatura: sha256=<hmac do corpo>`, e uma URL vazada sozinha não basta."},
 {"code": '''adopt Arcane.Zynio as Zynio

// A assinatura que um gancho com segredo exige: HMAC-SHA256 do corpo.
corpo := "{\\"temperatura\\":23}"
out Zynio.assinatura_gancho("zws_exemplo", corpo)
assert Zynio.assinatura_gancho("zws_exemplo", corpo).startswith("sha256=")

// Um token que não é de gancho é recusado antes de qualquer pedido.
monitor:
    Zynio.gancho("zyn_isto_e_uma_chave_de_api")
handle Error as e:
    out e.message''', "lang": "df"},
 {"code": '''adopt Arcane.Zynio as Zynio
adopt Arcane.OS as OS

env := OS.env()
r := Zynio.gancho(env["ZYNIO_GANCHO"], {"temperatura": 23}, env["ZYNIO_GANCHO_SEGREDO"] ?? "")
out r''', "lang": "df", "title": "precisa de um gancho de verdade"},
 {"p": "`gancho()` serializa o corpo **uma vez** e assina esses bytes — os mesmos que vão no fio. Montar o JSON, assinar, e deixar a biblioteca HTTP serializar de novo é a forma clássica de uma assinatura correta não conferir."},
 {"callout": {"tipo": "atencao", "titulo": "Gancho sem segredo é uma senha na URL", "texto": "Uma URL de gancho aparece em log de proxy, em histórico de navegador, em print de tela. Para qualquer ação que custe algo — ligar um ar à noite —, crie o gancho **com** segredo."}},
]},

# ══════════════════════════════════════════════════════════════
{
"href": f"{_RAIZ}/mcp",
"title": "MCP: as ferramentas do Zynio",
"description": "O servidor MCP do Zynio pela linguagem: listar as 35 ferramentas, chamar uma, e a diferença entre erro da ferramenta e erro do protocolo.",
"blocos": [
 {"p": "O Zynio tem um servidor [MCP](https://modelcontextprotocol.io) em `/api/mcp` — o mesmo que Claude, Cursor e outros assistentes usam para operar o escritório. Ele fala JSON-RPC 2.0, e `Arcane.Zynio` o expõe com dois métodos: `z.ferramentas()` e `z.chamar(nome, argumentos)`."},
 {"p": "A chave decide o que cada ferramenta pode fazer: com nível `leitura`, `ligar_ar` responde 403 como a API responderia."},
 {"code": '''adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
cycle f in z.ferramentas():
    so_le := f["annotations"]["readOnlyHint"]
    out $"{f['name']}{' (só lê)' given so_le otherwise ''}: {f['description']}"

ares := z.chamar("listar_ares")
out $"{len(ares)} ares"
ar := z.chamar("ligar_ar", {"aparelho_id": 2, "temperatura": 22})
assert ar["ligado"] is 1''', "lang": "df"},
 {"p": "O servidor de verdade tem **35 ferramentas**; o simulador responde as cinco acima, com o mesmo esquema. As do escritório real, por assunto:"},
 {"table": {
   "head": ["Assunto", "Ferramentas"],
   "rows": [
     ["ares", "`listar_ares`, `ver_ar`, `ligar_ar`, `desligar_ar`, `ajustar_ar`, `apertar_botao`, `temporizador`, `cancelar_temporizador`, `corrigir_estado`"],
     ["salas e zonas", "`listar_salas`, `desligar_sala`, `listar_zonas`, `mudar_zona`"],
     ["transmissores", "`listar_transmissores`, `todos_do_transmissor`"],
     ["rotinas", "`listar_cenas`, `executar_cena`, `listar_fluxos`, `executar_fluxo`, `listar_agendamentos`, `criar_agendamento`, `listar_automacoes`, `executar_automacao`"],
     ["outros aparelhos", "`listar_dispositivos`, `comandar_dispositivo`, `musica`"],
     ["consulta", "`atividade`, `painel`, `relatorio`, `notificacoes`, `tempo_la_fora`, `buscar`"],
     ["a própria API", "`descobrir_api`, `chamar_api`, `relatar_bug`"]]}},
 {"h2": "Dois tipos de erro"},
 {"p": "O MCP separa a ferramenta que **rodou e falhou** (`isError`, com o texto do problema) do pedido que **nem chegou a rodar** (um erro JSON-RPC, como ferramenta desconhecida). O módulo levanta nos dois casos, com mensagens diferentes:"},
 {"code": '''adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
monitor:
    z.chamar("ver_ar", {"aparelho_id": 99})
handle Error as e:
    out e.message                       // a ferramenta falhou: HTTP 404
    assert "HTTP 404" in e.message

monitor:
    z.chamar("ver_ar", {"id": 2})       // o argumento se chama aparelho_id
handle Error as e:
    out e.message

monitor:
    z.chamar("nao_existe")
handle Error as e:
    out e.message                       // o protocolo recusou
    assert "desconhecida" in e.message''', "lang": "df"},
 {"callout": {"tipo": "dica", "titulo": "API ou MCP?", "texto": "Para um programa, os métodos diretos (`z.ligar`, `z.ares`) são mais simples e têm validação local. O MCP vale quando o programa precisa do que só ele oferece — `temporizador`, `relatorio`, `tempo_la_fora` — ou para conferir o que um assistente vai enxergar."}},
]},

# ══════════════════════════════════════════════════════════════
{
"href": f"{_RAIZ}/testar",
"title": "Testar sem escritório",
"description": "O simulador: um escritório na memória com a forma da API, falhas provocadas, escritório próprio e testes no Crucible.",
"blocos": [
 {"p": "`Zynio.simulador()` devolve o **mesmo cliente** de `Zynio.cliente()`, com um transporte que responde da memória em vez da rede. Todo método funciona igual, e nada sai da máquina — é o que torna um programa de automação testável no CI."},
 {"h2": "O que ele imita"},
 {"table": {
   "head": ["Da API", "No simulador"],
   "rows": [
     ["os campos de um ar", "os mesmos, com `ligado` em 0/1, `ligado_desde` e `hub_online`"],
     ["a linha da Atividade", "os mesmos campos e o mesmo texto de ação"],
     ["os filtros da Atividade", "`aparelho`, `origem`, `falhas`, `de`, `ate`, `busca`, `limite`"],
     ["falhas agrupadas", "com a mesma tabela de dicas do Zynio"],
     ["409, 422, 424", "trava (4 trocas em 10 min), faixa do ar, transmissor fora"],
     ["o painel", "os totais"],
     ["MCP", "cinco das 35 ferramentas, com o mesmo esquema e os mesmos erros"]]}},
 {"p": "Os campos foram conferidos contra a API de verdade — e a conferência achou três diferenças que um programa sentiria: o nome do ar na Atividade (`aparelho_nome`), o `ligado` booleano onde a API devolve inteiro, e a ausência de `ligado_desde`. Um dublê que diverge do original aprova o programa que quebra no escritório; os testes da linguagem agora travam essa forma."},
 {"h2": "Provocar falha"},
 {"code": '''adopt Arcane.Zynio as Zynio

z := Zynio.simulador()
z.desconectar(4)                       // o transmissor do ar 4 sai da rede
assert z.ar(4)["hub_online"] is 0
monitor:
    z.desligar(4)
handle Error as e:
    assert e.status is 424
    out $"424: {e.detalhe}"
z.reconectar(4)
assert z.desligar(4)["ligado"] is 0''', "lang": "df"},
 {"h2": "Um escritório próprio"},
 {"p": "Passe só o que importa ao teste; o resto (faixa, transmissor, `ligado_desde`…) vem com os padrões do escritório de exemplo:"},
 {"code": '''adopt Arcane.Zynio as Zynio

z := Zynio.simulador({
    "salas": [{"id": 1, "nome": "Loja"}, {"id": 2, "nome": "Estoque"}],
    "ares": [
        {"id": 10, "nome": "Ar da vitrine", "projeto_id": 1, "ligado": yes},
        {"id": 11, "nome": "Ar do caixa", "projeto_id": 1},
        {"id": 20, "nome": "Ar do estoque", "projeto_id": 2, "ligado": yes}]})

assert len(z.ligados()) is 2
assert z.ar(11)["temp_min"] is 16 and z.ar(10)["projeto_nome"] is "Loja"
z.desligar_sala(1)
assert [a["nome"] cycle a in z.ligados()] is ["Ar do estoque"]''', "lang": "df"},
 {"h2": "No Crucible"},
 {"p": "A regra de negócio mora numa ação que **recebe** o cliente; o teste passa o simulador, e a produção passa `Zynio.cliente()`. É o mesmo princípio da placa simulada em [Testar IoT sem placa](/docs/iot/sem-placa)."},
 {"code": '''adopt Arcane.Zynio as Zynio
adopt Arcane.Crucible as Crucible

// A regra: desligar o que está ligado há mais de 'horas' horas.
action desligar_esquecidos(z, horas, agora):
    feitos := []
    cycle ar in z.ligados():
        given ar["ligado_desde"] isnt void and (agora - ar["ligado_desde"]) / 3600 bigger_eq horas:
            z.desligar(ar["id"])
            feitos.append(ar["nome"])
    yield feitos

crucible "Esquecidos ligados":
    trial "desliga só o que passou do limite":
        z := Zynio.simulador()
        // no escritório de exemplo, o ar 1 foi ligado há 1 h e o 4 há 4 h
        agora := z.ar(1)["ligado_desde"] + 3600
        expect desligar_esquecidos(z, 2, agora) is ["Ar dos devs"]
        expect z.ar(1)["ligado"] is 1

    trial "um transmissor fora não para os outros":
        z := Zynio.simulador()
        z.desconectar(4)
        expect_raises := no
        monitor:
            desligar_esquecidos(z, 0, z.ar(1)["ligado_desde"] + 99999)
        handle Error as e:
            expect_raises := e.status is 424
        expect expect_raises

r := Crucible.run()
assert r["verde"]''', "lang": "df"},
 {"p": "O segundo teste mostra um defeito de verdade: um `desligar` que falha no meio do laço **para** a ação, e os ares seguintes ficam ligados. A versão em [Rotinas](/docs/iot/zynio/rotinas) põe o `monitor` dentro do laço por isso."},
 {"h2": "O que o simulador não cobre"},
 {"list": [
   "as 30 ferramentas MCP fora das cinco principais (respondem *ferramenta desconhecida*);",
   "zonas e fluxos (listas vazias), temporizadores, agendamentos e relatórios;",
   "o limite por minuto (429) e a demora real de um comando (até 8 s);",
   "o próprio infravermelho — que, no escritório, também não confirma nada."]},
]},

# ══════════════════════════════════════════════════════════════
{
"href": f"{_RAIZ}/limites",
"title": "Zynio: os limites, e o que não fingir",
"description": "O que a API não tem como saber, o que o módulo deliberadamente não faz, e as armadilhas que custam tempo.",
"blocos": [
 {"h2": "O que a API não tem como saber"},
 {"table": {
   "head": ["Limite", "Porque", "O que fazer"],
   "rows": [
     ["se o ar está **mesmo** ligado", "infravermelho só vai num sentido; o ar não responde", "`ligado` é o último comando. Quem usa o controle remoto não avisa ninguém"],
     ["o estado com o transmissor fora", "sem rede, nenhum comando chega — nem um que corrija", "olhe `hub_online` antes de confiar no `ligado`"],
     ["o consumo exato", "a potência é nominal; o compressor cicla", "`potencia_w` × horas é um teto, não a conta"]]}},
 {"h2": "O que o módulo não faz, de propósito"},
 {"list": [
   "**Não reenvia comando.** Um \"ligar\" repetido conta duas vezes na trava do compressor. Retentativa é decisão de quem escreve o programa.",
   "**Não guarda a chave.** Ela vem do ambiente, ou de quem chama; nada é escrito em disco.",
   "**Não cai no simulador escondido.** `do_ambiente()` escolhe, mas `out z` e `z.simulado` dizem qual.",
   "**Não implementa as 35 ferramentas como métodos.** As que não têm método próprio estão a um `z.chamar(nome, {…})` de distância, com o esquema que `z.ferramentas()` descreve."]},
 {"h2": "Armadilhas que custam tempo"},
 {"table": {
   "head": ["Sintoma", "Causa"],
   "rows": [
     ["o programa sempre mostra o escritório de exemplo", "`ZYNIO_CHAVE` não chega ao processo — ou a chave foi escrita no lugar do **nome** da variável. Ver [A chave](/docs/iot/zynio/chave)"],
     ["`ar[\"ligado\"] is yes` é sempre falso", "`ligado` é 0/1; use `given ar[\"ligado\"]:`"],
     ["o webhook nunca confere", "a assinatura foi calculada sobre o JSON relido, e não sobre `req[\"raw_body\"]`"],
     ["`Módulo 'Arcane.Zynio' não encontrado`", "o `dataforge` do PATH é uma instalação anterior ao módulo; `dataforge --version` e `which dataforge` dizem qual roda"],
     ["409 seguidos numa rotina", "a rotina disputa o ar com uma pessoa, ou repete o comando; espere minutos, não segundos"],
     ["424 em todos os ares de uma sala", "o transmissor ou o agente do escritório caiu — Infra → Agentes no painel"]]}},
 {"cards": [
   {"title": "Biblioteca: Arcane.Zynio", "desc": "Todas as funções e métodos, com as assinaturas.", "href": "/docs/biblioteca/zynio"},
   {"title": "Segurança da informação", "desc": "Segredo no código, rotação, e a varredura.", "href": "/docs/seguranca/mapa"}]},
]},
]
