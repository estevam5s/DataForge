# -*- coding: utf-8 -*-
"""Arcane.Zynio — controlar o escritório do Zynio (Clima Escritório) pela API.

    adopt Arcane.Zynio as Zynio

    z := Zynio.cliente()                 // lê ZYNIO_CHAVE do ambiente
    cycle ar in z.ares():
        out $"{ar['nome']}: {Zynio.descrever(ar)}"
    z.ligar(8, 23, "frio")

A API é a de https://zynio.com.br/desenvolvedores: chave `zyn_…` no
cabeçalho `Authorization: Bearer`, rotas em `/api`, erros como
`{"detail": "…"}` em português. Quatro frentes, cada uma com o defeito que
o módulo existe para evitar:

**Comandos.** O ar não confirma o que recebeu (infravermelho só vai num
sentido), e a API diz por status o que deu errado: 409 é a trava que
protege o compressor, 424 é o transmissor ou o agente do escritório que não
respondeu. Tratar tudo como "erro" esconde a diferença entre "tente daqui a
pouco" e "ninguém está no escritório". Aqui cada status vira uma mensagem
com a dica certa, e o erro carrega `status` e `detalhe`.

**Webhooks de saída.** O Zynio assina com
`X-Zynio-Assinatura: t=<epoch>,v1=<hmac>` sobre `"<epoch>.<corpo>"`. O
erro clássico é conferir contra o JSON já decodificado (os bytes mudam) e
esquecer o `t` (uma entrega antiga reenviada passa). `evento_de_webhook`
confere os bytes originais, em tempo constante, e recusa o que tem mais de
5 minutos.

**Ganchos (webhook de entrada).** `POST /api/ganchos/<token>` manda o ar
obedecer sem chave; com segredo, exige `sha256=<hmac do corpo>`.
`gancho()` assina o corpo exatamente como ele vai no fio.

**MCP.** O mesmo servidor que Claude e Cursor usam: `ferramentas()` e
`chamar(nome, argumentos)` falam JSON-RPC 2.0 em `/api/mcp`.

E `simulador()`: o mesmo cliente com um escritório de mentira na memória,
para testar sem chave e sem rede (os testes da linguagem usam ele).

O que ele **não** é: não guarda a chave em lugar nenhum (ela vem do
ambiente) e não reenvia comando sozinho — um "ligar" repetido conta duas
vezes na trava do compressor.
"""

import hashlib
import hmac as _hmac
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = "https://app.zynio.com.br"
VARIAVEL_CHAVE = "ZYNIO_CHAVE"
PREFIXO_CHAVE = "zyn_"

MODOS = ("frio", "quente", "ventilar", "seco", "auto")
VENTILACOES = ("auto", "baixa", "media", "alta")
#: As ações de cada tipo de aparelho além do ar (dispositivos.ACOES no Zynio).
#: "destrancar" fica de fora: o painel pede a senha da pessoa a cada vez.
DISPOSITIVOS = {
    "luz": ("ligar", "desligar", "brilho", "cor", "branco", "cena"),
    "persiana": ("abrir", "fechar", "parar", "posicao"),
    "cafeteira": ("ligar", "desligar"),
    "fechadura": ("trancar",),
}
#: As cenas de luz prontas (dispositivos.CENAS_LUZ no Zynio).
CENAS_LUZ = ("foco", "leitura", "reuniao", "apresentacao", "relaxar", "noite", "marca")
#: Formatos de GET /api/relatorios/exportar.
FORMATOS_RELATORIO = ("pdf", "docx", "xlsx", "csv", "json", "md", "html", "xml")
#: Os que vêm como arquivo (o csv é um .zip, com uma planilha por tabela).
FORMATOS_BINARIOS = ("pdf", "docx", "xlsx", "csv")
#: Dias da semana na agenda do Zynio: 0 = domingo.
DIAS = ("domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado")

#: Os eventos que um webhook de saída recebe (os mesmos da tela
#: Desenvolvedores → Webhooks).
EVENTOS = {
    "ar.ligado": "Um ar foi ligado (painel, API, Alexa, agenda, automação…).",
    "ar.desligado": "Um ar foi desligado.",
    "ar.ajustado": "Temperatura, modo ou ventilação mudou com o ar ligado.",
    "ar.falha": "Um comando para um ar falhou.",
    "atividade.nova": "Qualquer linha nova na Atividade.",
    "notificacao.nova": "Aviso novo na central de notificações.",
    "teste.ping": "Enviado pelo botão Testar do webhook.",
}

#: O que cada nível de chave alcança.
NIVEIS = {
    "leitura": "Consulta ares, salas, transmissores, atividade e relatórios. Não muda nada.",
    "controle": "Leitura e também ligar, desligar e ajustar os ares, executar cenas, zonas e fluxos.",
    "completo": "Tudo o que a conta pode, menos contas, segurança, backup, infraestrutura e chaves.",
}

_DICAS = {
    400: "o pedido veio mal formado — confira o corpo enviado.",
    401: "a chave está errada, foi revogada ou venceu. Crie outra em "
         "Desenvolvedores → Chaves de API.",
    403: "o nível da chave (ou a sala a que ela está presa) não deixa fazer "
         "isso. Comandos pedem nível 'controle'.",
    404: "não existe — ou a chave não enxerga esse ar ou sala.",
    409: "trava de segurança: o ar foi ligado e desligado muitas vezes em pouco "
         "tempo, e o sistema protege o compressor. Espere alguns minutos.",
    422: "a API recusou os dados (temperatura fora da faixa, modo inválido…).",
    424: "o comando não chegou ao ar: o transmissor ou o agente do escritório "
         "não respondeu. Confira Infra → Agentes no painel.",
    429: "passou do limite de pedidos por minuto da chave. Espere o tempo do "
         "'Retry-After' e tente de novo.",
}


def _erro(mensagem, nota="", dica="", status=0, detalhe=""):
    from ..errors import RuntimeError_
    e = RuntimeError_(str(mensagem), 0, 0, nota=nota, dica=dica,
                      doc="biblioteca/zynio")
    # quem trata o erro decide pelo número, e não pelo texto
    e.status = status
    e.detalhe = detalhe
    return e


def _opcional(v):
    """`void` chega como None; string vazia também conta como "não mandar"."""
    return None if v is None or v == "" else v


def _instante(v):
    """Segundos desde 1970, vindos de número ou de um DateTime da linguagem."""
    v = _opcional(v)
    if v is None:
        return None
    if hasattr(v, "timestamp"):
        return int(v.timestamp())
    try:
        return int(v)
    except (TypeError, ValueError):
        raise _erro(f"'{v}' não é um instante: use segundos (Tempo.timestamp()) ou um DateTime.")


# ═══════════════════════════════════════════════════════════
#  Validação local — o erro sai antes de gastar um pedido
# ═══════════════════════════════════════════════════════════

def _validar_estado(ligado=None, temperatura=None, modo=None, ventilador=None):
    corpo = {}
    if ligado is not None:
        corpo["ligado"] = bool(ligado)
    if temperatura is not None:
        try:
            t = int(temperatura)
        except (TypeError, ValueError):
            raise _erro(f"temperatura '{temperatura}' não é um número inteiro.")
        if t != temperatura and not isinstance(temperatura, str):
            raise _erro(f"temperatura {temperatura} precisa ser inteira (o ar só tem graus inteiros).")
        if not 10 <= t <= 35:
            raise _erro(f"temperatura {t}° fora do que a API aceita (10° a 35°).",
                        dica="cada ar ainda tem a própria faixa (temp_min a temp_max).")
        corpo["temperatura"] = t
    if modo is not None:
        m = str(modo).lower()
        if m not in MODOS:
            raise _erro(f"'{modo}' não é um modo. Use um de: {', '.join(MODOS)}.")
        corpo["modo"] = m
    if ventilador is not None:
        v = str(ventilador).lower().replace("é", "e")
        if v not in VENTILACOES:
            raise _erro(f"'{ventilador}' não é uma ventilação. Use uma de: {', '.join(VENTILACOES)}.")
        corpo["ventilador"] = v
    return corpo


def descrever(ar):
    """`"frio em 23°"`, `"desligado"` — a frase curta de um ar."""
    if not isinstance(ar, dict):
        raise _erro("descrever espera o vault de um ar (o que z.ares() devolve).")
    if not ar.get("ligado"):
        return "desligado"
    modo = ar.get("modo") or "ligado"
    t = ar.get("temperatura")
    return f"{modo} em {t}°" if t is not None else modo


# ═══════════════════════════════════════════════════════════
#  O cliente
# ═══════════════════════════════════════════════════════════

def _transporte_http(metodo, url, cabecalhos, dados, prazo):
    pedido = urllib.request.Request(url, data=dados, method=metodo, headers=cabecalhos)
    try:
        with urllib.request.urlopen(pedido, timeout=prazo) as r:
            return r.status, r.read(), dict(r.headers)
    except urllib.error.HTTPError as e:
        return e.code, e.read(), dict(e.headers or {})


class ClienteZynio:
    """Fala com a API do Zynio. Ver `cliente`."""

    def __init__(self, chave="", base=BASE, prazo=20.0, _transporte=None):
        self._chave = str(chave or os.environ.get(VARIAVEL_CHAVE, "")).strip()
        self.base = str(base or BASE).rstrip("/")
        self.prazo = float(prazo)
        self._transporte = _transporte or _transporte_http
        #: o último pedido: {metodo, caminho, status, ms}
        self.ultimo = None
        #: `yes` só no cliente de `simulador()`: nada sai da máquina
        self.simulado = False
        if self._chave and not self._chave.startswith(PREFIXO_CHAVE) and _transporte is None:
            raise _erro("a chave do Zynio começa com 'zyn_'.",
                        nota="parece que foi colado outro valor (o token de login do "
                             "painel não serve aqui).",
                        dica="crie uma chave em Desenvolvedores → Chaves de API.")

    def __repr__(self):
        if self.simulado:
            return "<Zynio simulador (escritório de exemplo, nada sai da máquina)>"
        tem = "com chave" if self._chave else "sem chave"
        return f"<Zynio {self.base} ({tem})>"

    __str__ = __repr__

    # ── o pedido cru ─────────────────────────────────────────

    def pedir(self, metodo, caminho, corpo=None, consulta=None, cru=False):
        """Qualquer rota. Devolve `{status, corpo, cabecalhos}`.

        `cru := yes` devolve o corpo em bytes, sem decodificar (arquivos).

        `caminho` pode vir com ou sem `/api` na frente. Não levanta por
        status (um 404 é resposta); levanta só sem resposta nenhuma.
        """
        c = "/" + str(caminho).lstrip("/")
        if not c.startswith("/api/") and c != "/api" and not c.startswith("/saude"):
            c = "/api" + c
        if consulta:
            q = {k: v for k, v in dict(consulta).items() if v is not None}
            if q:
                c += ("&" if "?" in c else "?") + urllib.parse.urlencode(q)
        cab = {"Accept": "application/json", "User-Agent": "dataforge-arcane-zynio"}
        if self._chave:
            cab["Authorization"] = f"Bearer {self._chave}"
        dados = None
        if corpo is not None:
            dados = json.dumps(corpo, ensure_ascii=False).encode("utf-8")
            cab["Content-Type"] = "application/json"
        inicio = time.monotonic()
        try:
            status, bruto, cabecalhos = self._transporte(str(metodo).upper(), self.base + c,
                                                         cab, dados, self.prazo)
        except urllib.error.URLError as e:
            raise _erro(f"não alcancei {self.base}: {e.reason}",
                        dica="confira a internet e a URL base.")
        except TimeoutError:
            raise _erro(f"{self.base} não respondeu em {self.prazo:g} s.",
                        dica="um comando de ar pode levar até 8 s; aumente o prazo.")
        self.ultimo = {"metodo": str(metodo).upper(), "caminho": c, "status": status,
                       "ms": round((time.monotonic() - inicio) * 1000)}
        if cru and 200 <= status < 300:
            return {"status": status, "corpo": bytes(bruto or b""), "cabecalhos": cabecalhos}
        texto = bruto.decode("utf-8", "replace") if isinstance(bruto, (bytes, bytearray)) else str(bruto or "")
        try:
            valor = json.loads(texto) if texto.strip() else None
        except ValueError:
            valor = texto
        return {"status": status, "corpo": valor, "cabecalhos": cabecalhos}

    def _exigir(self, r, o_que):
        if 200 <= r["status"] < 300:
            return r["corpo"]
        corpo = r["corpo"]
        detalhe = corpo.get("detail", "") if isinstance(corpo, dict) else str(corpo or "")
        if isinstance(detalhe, list):        # 422 do FastAPI: lista de campos
            detalhe = "; ".join(str(d.get("msg", d)) if isinstance(d, dict) else str(d) for d in detalhe)
        if not self._chave and r["status"] == 401:
            raise _erro(f"{o_que}: falta a chave de API.",
                        dica=f"rode  export {VARIAVEL_CHAVE}=zyn_...  ou use Zynio.cliente(\"zyn_...\").",
                        status=401, detalhe=detalhe)
        dica = _DICAS.get(r["status"], "erro do servidor; tente de novo em instantes."
                          if r["status"] >= 500 else "")
        espera = (r["cabecalhos"] or {}).get("Retry-After")
        if espera and r["status"] in (429, 503):
            dica += f" (Retry-After: {espera} s)"
        raise _erro(f"{o_que}: o Zynio respondeu {r['status']}" + (f" — {detalhe}" if detalhe else ""),
                    dica=dica, status=r["status"], detalhe=detalhe)

    def _get(self, caminho, o_que, consulta=None):
        return self._exigir(self.pedir("GET", caminho, consulta=consulta), o_que)

    def _post(self, caminho, o_que, corpo=None):
        return self._exigir(self.pedir("POST", caminho, corpo if corpo is not None else {}), o_que)

    # ── leitura ──────────────────────────────────────────────

    def ares(self):
        """Todos os ares que a chave enxerga."""
        return self._get("/aparelhos", "listar os ares") or []

    def ar(self, id_):
        return self._get(f"/aparelhos/{int(id_)}", f"ler o ar {id_}")

    def procurar(self, texto):
        """O ar cujo nome contém `texto` (sem diferença de maiúscula).

        Recusa quando há mais de um: "ligar o ar da sala" não pode
        escolher sozinho qual dos dois.
        """
        alvo = str(texto).strip().lower()
        achados = [a for a in self.ares() if alvo in str(a.get("nome", "")).lower()]
        if not achados:
            raise _erro(f"nenhum ar com '{texto}' no nome.", status=404)
        exatos = [a for a in achados if str(a.get("nome", "")).lower() == alvo]
        if len(exatos) == 1:
            return exatos[0]
        if len(achados) > 1:
            nomes = ", ".join(str(a.get("nome")) for a in achados)
            raise _erro(f"'{texto}' casa com {len(achados)} ares: {nomes}.",
                        dica="use um trecho mais específico, ou o id.")
        return achados[0]

    def ligados(self):
        return [a for a in self.ares() if a.get("ligado")]

    def salas(self):
        """As salas (projetos)."""
        return self._get("/projetos", "listar as salas") or []

    def cenas(self):
        return self._get("/cenas", "listar as cenas") or []

    def zonas(self):
        return self._get("/zonas", "listar as zonas") or []

    def fluxos(self):
        return self._get("/fluxos", "listar os fluxos") or []

    def atividade(self, limite=50, aparelho=None, origem=None, falhas=False,
                  de=None, ate=None, busca=None):
        """As últimas linhas da Atividade, da mais nova para a mais velha.

        Cada linha: `{id, quando, aparelho_id, aparelho_nome, origem, acao,
        ok, detalhe, usuario}` — `quando` em segundos desde 1970, `ok` 1 ou
        0. `de`/`ate` são instantes (segundos), `busca` procura no texto
        da ação, do detalhe, do nome do ar e da origem. A API devolve no
        máximo 500 linhas por pedido.
        """
        limite = int(limite)
        if not 1 <= limite <= 500:
            raise _erro(f"limite {limite} fora do que a API devolve (1 a 500).")
        consulta = {"limite": limite, "aparelho_id": _opcional(aparelho),
                    "origem": _opcional(origem), "falhas": 1 if falhas else None,
                    "de": _instante(de), "ate": _instante(ate), "q": _opcional(busca)}
        return self._get("/atividade", "ler a atividade", consulta) or []

    def falhas(self, dias=30):
        """As falhas dos últimos `dias`, agrupadas pelo motivo.

        Devolve `{dias, total, grupos}`; cada grupo traz `motivo`, `vezes`,
        `ultima`, `ares`, `origens` e — quando o Zynio reconhece o caso —
        `dica` e `rota` (a tela do painel onde se resolve).
        """
        dias = int(dias)
        if not 1 <= dias <= 90:
            raise _erro(f"{dias} dias fora do que a API agrupa (1 a 90).")
        return self._get("/atividade/falhas", "ler as falhas", {"dias": dias})

    def ultima_ligada(self, id_):
        """A última vez que este ar foi LIGADO com sucesso, ou `void`.

        É a linha da Atividade (com `quando`, `usuario` e `origem`), e
        responde "desde quando está ligado, e quem ligou". Olha as últimas
        100 ações do ar: um ar ligado há mais tempo que isso devolve `void`.
        """
        for linha in self.atividade(100, id_):
            if str(linha.get("acao", "")).startswith("Ligar") and linha.get("ok"):
                return linha
        return None

    def painel(self):
        """O resumo do painel inicial (ares, gasto, semana…)."""
        return self._get("/painel", "ler o painel")

    # ── comandos (chave de nível 'controle') ─────────────────

    def estado(self, id_, opcoes=None):
        """Muda um ar: `{ligado, temperatura, modo, ventilador}` — só o que vier."""
        o = dict(opcoes or {})
        desconhecidas = set(o) - {"ligado", "temperatura", "modo", "ventilador"}
        if desconhecidas:
            raise _erro(f"chave(s) que o estado não tem: {', '.join(sorted(desconhecidas))}.",
                        dica="use ligado, temperatura, modo e ventilador.")
        corpo = _validar_estado(o.get("ligado"), _opcional(o.get("temperatura")),
                                _opcional(o.get("modo")), _opcional(o.get("ventilador")))
        if not corpo:
            raise _erro("nada para mudar: mande ao menos ligado, temperatura, modo ou ventilador.")
        return self._post(f"/aparelhos/{int(id_)}/estado", f"mudar o ar {id_}", corpo)

    def ligar(self, id_, temperatura=None, modo=None, ventilador=None):
        """Liga um ar. Sem temperatura/modo, usa o último ajuste."""
        return self.estado(id_, {"ligado": True, "temperatura": temperatura,
                                 "modo": modo, "ventilador": ventilador})

    def desligar(self, id_):
        return self.estado(id_, {"ligado": False})

    def temperatura(self, id_, graus):
        return self.estado(id_, {"temperatura": graus})

    def botao(self, id_, chave):
        """Aperta um botão gravado do ar (ex.: 'extra_swing')."""
        return self._post(f"/aparelhos/{int(id_)}/botoes/{urllib.parse.quote(str(chave))}/enviar",
                          f"apertar '{chave}' no ar {id_}")

    def ligar_sala(self, sala_id):
        return self._post(f"/projetos/{int(sala_id)}/ligar", f"ligar a sala {sala_id}")

    def desligar_sala(self, sala_id):
        """Desliga todos os ares de uma sala. Devolve `{desligados, falhas}`."""
        return self._post(f"/projetos/{int(sala_id)}/desligar", f"desligar a sala {sala_id}")

    def zona(self, zona_id, opcoes):
        """Um sinal para a zona inteira (ares iguais à vista do mesmo transmissor)."""
        o = dict(opcoes or {})
        corpo = _validar_estado(o.get("ligado"), _opcional(o.get("temperatura")),
                                _opcional(o.get("modo")), _opcional(o.get("ventilador")))
        return self._post(f"/zonas/{urllib.parse.quote(str(zona_id))}/estado",
                          f"mudar a zona {zona_id}", corpo)

    def executar_cena(self, cena_id):
        return self._post(f"/cenas/{int(cena_id)}/executar", f"executar a cena {cena_id}")

    def executar_fluxo(self, fluxo_id, dados=None):
        """Roda um fluxo (Rotinas → Fluxos); `dados` chega ao gatilho manual."""
        return self._post(f"/fluxos/{int(fluxo_id)}/executar", f"executar o fluxo {fluxo_id}",
                          {"dados": dict(dados or {})})

    def _put(self, caminho, o_que, corpo=None):
        return self._exigir(self.pedir("PUT", caminho, corpo if corpo is not None else {}), o_que)

    def _delete(self, caminho, o_que):
        return self._exigir(self.pedir("DELETE", caminho), o_que)

    # ── ar: detalhes, temporizador, estado real ──────────────

    def botoes(self, id_):
        """Os botões gravados do ar: `[{chave, rotulo, descricao, criado_em}]`.

        `modo_temp_vent` (ex.: `frio_23_auto`) é um ajuste; `desligar` e os
        `extra_…` (swing, turbo…) se apertam com `botao(id, chave)`.
        """
        return (self.ar(id_) or {}).get("codigos") or []

    def pronto_para_gravar(self, id_):
        """Antes de gravar: o ar tem transmissor? ele responde? há agente?"""
        return self._get(f"/aparelhos/{int(id_)}/pronto-para-gravar", f"conferir o ar {id_}")

    def temporizador(self, id_, minutos, ligado=False, temperatura=None):
        """Daqui a `minutos` (1 a 1440), desliga (ou liga) o ar. Devolve `{id}`.

        Um temporizador por ar: um novo substitui o anterior.
        """
        minutos = int(minutos)
        if not 1 <= minutos <= 1440:
            raise _erro(f"{minutos} minutos fora do que o temporizador aceita (1 a 1440, ou seja, 24 h).")
        corpo = {"minutos": minutos, "ligado": bool(ligado)}
        if _opcional(temperatura) is not None:
            corpo.update(_validar_estado(temperatura=temperatura))
        return self._post(f"/aparelhos/{int(id_)}/temporizador", f"programar o ar {id_}", corpo)

    def cancelar_temporizador(self, id_):
        return self._delete(f"/aparelhos/{int(id_)}/temporizador", f"cancelar o temporizador do ar {id_}")

    def temporizadores(self):
        """Os temporizadores pendentes: `[{id, aparelho_id, aparelho_nome, acao, executar_em}]`."""
        return self._get("/temporizadores", "listar os temporizadores") or []

    def estado_real(self, id_, opcoes):
        """Corrige o que o sistema ACHA do ar, sem mandar sinal.

        Para quando alguém mexeu no controle remoto: o infravermelho só vai
        num sentido, e o Zynio não tem como saber sozinho.
        """
        o = dict(opcoes or {})
        corpo = _validar_estado(o.get("ligado"), _opcional(o.get("temperatura")),
                                _opcional(o.get("modo")), _opcional(o.get("ventilador")))
        if not corpo:
            raise _erro("nada para corrigir: mande ligado, temperatura, modo ou ventilador.")
        return self._post(f"/aparelhos/{int(id_)}/estado-real", f"corrigir o estado do ar {id_}", corpo)

    # ── transmissores (Smart IR) ─────────────────────────────

    def transmissores(self):
        """Os transmissores infravermelho: `[{id, nome, ip, online, visto_em,
        projeto_nome, problema, aparelhos, ares, zonas, juntos, limite_recomendado}]`.

        `online` 1/0 é a última vez que o agente do escritório o enxergou;
        `ares` traz `{id, nome, ligado, botoes}` de cada ar que ele atende.
        """
        return self._get("/hubs", "listar os transmissores") or []

    def transmissor(self, id_ou_nome):
        """Um transmissor pelo id, ou pelo trecho do nome."""
        alvo = str(id_ou_nome).strip().lower()
        lista = self.transmissores()
        for t in lista:
            if str(t.get("id", "")).lower() == alvo:
                return t
        achados = [t for t in lista if alvo in str(t.get("nome", "")).lower()]
        if not achados:
            raise _erro(f"nenhum transmissor '{id_ou_nome}'.", status=404,
                        dica="veja os nomes com z.transmissores().")
        if len(achados) > 1:
            raise _erro(f"'{id_ou_nome}' casa com {len(achados)} transmissores: "
                        + ", ".join(str(t.get("nome")) for t in achados) + ".",
                        dica="use um trecho mais específico, ou o id.")
        return achados[0]

    def todos_do_transmissor(self, id_, ligado, modo=None, temperatura=None):
        """Liga ou desliga todos os ares de um transmissor, um de cada vez.

        O transmissor manda um sinal por vez (1,2 s entre eles): com 5 ares,
        a resposta leva ~6 s. Devolve `{feitos: [ids], falhas: [{id, erro}]}`.
        """
        corpo = _validar_estado(bool(ligado), _opcional(temperatura), _opcional(modo))
        return self._post(f"/hubs/{urllib.parse.quote(str(id_))}/todos",
                          f"mudar os ares do transmissor {id_}", corpo)

    def testar_transmissor(self, id_):
        """Teste de conexão pelo agente: `{ok, etapa, mensagem, ms}`.

        `etapa` diz onde parou (agente, ip, rede, chave, protocolo). Exige
        chave de nível completo, e os transmissores só mudam pelo dono.
        """
        return self._post(f"/hubs/{urllib.parse.quote(str(id_))}/testar", f"testar o transmissor {id_}")

    # ── salas ────────────────────────────────────────────────

    def visao_salas(self):
        """Tudo da tela de Projetos: ares ao vivo, transmissores, custo do mês,
        projeção, comandos e falhas dos últimos 14 dias de cada sala."""
        return self._get("/projetos/visao", "ler a visão das salas") or []

    # ── agenda e automações ──────────────────────────────────

    def agendamentos(self):
        """`[{id, aparelho_id, aparelho_nome, nome, dias, hora, acao, ativo}]`;
        `dias` 0 = domingo … 6 = sábado (horário de Brasília)."""
        return self._get("/agendamentos", "listar a agenda") or []

    @staticmethod
    def _agenda(ar, nome, dias, hora, ligado, modo, temperatura, ventilador, ativo):
        dias = sorted({int(d) for d in (dias or [])})
        if not dias or any(d not in range(7) for d in dias):
            raise _erro("escolha os dias de 0 (domingo) a 6 (sábado).", dica="ex.: [1, 2, 3, 4, 5] = segunda a sexta.")
        if not re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", str(hora)):
            raise _erro(f"'{hora}' não é uma hora: use HH:MM, de 00:00 a 23:59.")
        nome = str(nome or "").strip()
        if not 1 <= len(nome) <= 60:
            raise _erro("o agendamento precisa de um nome (até 60 letras).")
        corpo = {"aparelho_id": int(ar), "nome": nome, "dias": dias, "hora": str(hora),
                 "ligado": bool(ligado), "ativo": bool(ativo)}
        corpo.update({k: v for k, v in _validar_estado(None, _opcional(temperatura), _opcional(modo),
                                                       _opcional(ventilador)).items()})
        return corpo

    def criar_agendamento(self, ar, nome, dias, hora, ligado=True, modo=None, temperatura=None,
                          ventilador=None, ativo=True):
        """Agenda fixa: nos `dias`, na `hora`, liga (com o ajuste) ou desliga o ar. Devolve `{id}`."""
        corpo = self._agenda(ar, nome, dias, hora, ligado, modo, temperatura, ventilador, ativo)
        return self._post("/agendamentos", f"criar o agendamento '{corpo['nome']}'", corpo)

    def editar_agendamento(self, id_, ar, nome, dias, hora, ligado=True, modo=None, temperatura=None,
                           ventilador=None, ativo=True):
        corpo = self._agenda(ar, nome, dias, hora, ligado, modo, temperatura, ventilador, ativo)
        return self._put(f"/agendamentos/{int(id_)}", f"editar o agendamento {id_}", corpo)

    def apagar_agendamento(self, id_):
        return self._delete(f"/agendamentos/{int(id_)}", f"apagar o agendamento {id_}")

    def automacoes(self):
        """`[{id, nome, ativo, gatilho, condicoes, acoes, disparos, ultimo_disparo}]`."""
        return self._get("/automacoes", "listar as automações") or []

    def executar_automacao(self, id_):
        return self._post(f"/automacoes/{int(id_)}/executar", f"executar a automação {id_}")

    # ── luzes, persianas, cafeteira e fechadura ──────────────

    def dispositivos(self, tipo=None):
        """Os outros aparelhos: `[{id, tipo, nome, projeto_nome, online, conectado, resumo}]`.

        `tipo`: luz, persiana, cafeteira ou fechadura. `resumo` é o estado
        legível (`ligada`, `brilho`, `posicao`, `trancada`…).
        """
        if tipo is not None and tipo not in DISPOSITIVOS:
            raise _erro(f"tipo '{tipo}' desconhecido.", dica="use " + ", ".join(DISPOSITIVOS) + ".")
        r = self._get("/dispositivos", "listar os dispositivos") or {}
        lista = r.get("dispositivos", []) if isinstance(r, dict) else list(r)
        return [d for d in lista if tipo is None or d.get("tipo") == tipo]

    def comandar(self, id_, acao, valor=None, cor=None, cena=None):
        """Manda um comando a uma luz, persiana, cafeteira ou fechadura.

        Ações por tipo — luz: ligar, desligar, brilho (valor 0–100), cor
        (`cor` "#RRGGBB"), branco (valor 0 quente – 100 frio), cena
        (foco, leitura, reuniao, apresentacao, relaxar, noite, marca);
        persiana: abrir, fechar, parar, posicao (0–100); cafeteira: ligar,
        desligar; fechadura: trancar. Destrancar pede a senha da pessoa no
        painel: nenhuma chave de API abre a porta.
        """
        acao = str(acao)
        validas = set().union(*DISPOSITIVOS.values())
        if acao == "destrancar":
            raise _erro("destrancar a porta não é possível pela API.",
                        nota="o painel pede a senha da pessoa a cada vez.",
                        dica="abra https://app.zynio.com.br/fechadura.")
        if acao not in validas:
            raise _erro(f"ação '{acao}' desconhecida.", dica="use " + ", ".join(sorted(validas)) + ".")
        corpo = {"acao": acao}
        if acao in ("brilho", "posicao", "branco"):
            if valor is None or not 0 <= int(valor) <= 100:
                raise _erro(f"'{acao}' precisa de um valor de 0 a 100.")
            corpo["valor"] = int(valor)
        if acao == "cor":
            if not re.fullmatch(r"#[0-9a-fA-F]{6}", str(cor or "")):
                raise _erro("a cor vai em #RRGGBB (ex.: \"#ff8a3d\").")
            corpo["cor"] = str(cor)
        if acao == "cena":
            if cena not in CENAS_LUZ:
                raise _erro(f"cena de luz '{cena}' desconhecida.", dica="use " + ", ".join(CENAS_LUZ) + ".")
            corpo["cena"] = cena
        return self._post(f"/dispositivos/{int(id_)}/comando", f"'{acao}' no dispositivo {id_}", corpo)

    # ── avisos, números e relatórios ─────────────────────────

    def notificacoes(self):
        """A central de avisos (o sino): `{itens, contagem, total}`."""
        return self._get("/notificacoes", "ler as notificações")

    def marcar_lida(self, id_):
        return self._post(f"/notificacoes/{int(id_)}/lida", f"marcar o aviso {id_}")

    def metricas(self):
        """Um registro por dia: `[{dia, comandos, falhas, pela_alexa, pela_agenda, pelo_painel, aparelhos_ligados}]`."""
        return self._get("/metricas", "ler as métricas") or []

    def mapa_de_calor(self, dias=30):
        """Uso por dia da semana × hora: `{dias, grade (7 × 24), total, max}`."""
        return self._get("/atividade/calor", "ler o mapa de calor", {"dias": int(dias)})

    def tempo_la_fora(self):
        """O tempo em Florianópolis agora e as próximas horas e dias."""
        return self._get("/clima-externo", "ler o tempo lá fora")

    def relatorio(self, dias=30, sala=None, ar=None):
        """O relatório completo do período: `{resumo, por_aparelho, por_projeto, por_transmissor, …}`.

        `resumo` tem horas ligado, kWh, custo, comparação com o período
        anterior, fora do expediente e projeção do mês.
        """
        dias = int(dias)
        if not 1 <= dias <= 366:
            raise _erro(f"{dias} dias fora do período do relatório (1 a 366).")
        return self._get("/relatorios/completo", "gerar o relatório",
                         {"dias": dias, "projeto_id": _opcional(sala), "aparelho_id": _opcional(ar)})

    def exportar_relatorio(self, formato="pdf", dias=30, arquivo=None, sala=None, ar=None):
        """O relatório num arquivo: pdf, docx, xlsx, csv, json, md, html ou xml.

        Com `arquivo`, grava e devolve o caminho; sem, devolve o texto (só
        em json, md, html e xml). O `csv` vem num .zip com uma planilha por
        tabela (resumo, aparelhos, projetos, por_dia…): para ler as tabelas
        sem gravar nada, use `tabelas_relatorio()`.
        """
        formato = str(formato).lower()
        if formato not in FORMATOS_RELATORIO:
            raise _erro(f"formato '{formato}' desconhecido.", dica="use " + ", ".join(FORMATOS_RELATORIO) + ".")
        r = self.pedir("GET", "/relatorios/exportar", consulta={
            "formato": formato, "dias": int(dias), "projeto_id": _opcional(sala),
            "aparelho_id": _opcional(ar)}, cru=True)
        self._exigir(r if r["status"] >= 300 else {**r, "corpo": b""}, f"exportar o relatório em {formato}")
        dados = r["corpo"] or b""
        if arquivo is None:
            if formato in FORMATOS_BINARIOS:
                ext = "zip" if formato == "csv" else formato
                raise _erro(f"{formato} é um arquivo binário: passe arquivo := \"relatorio.{ext}\".",
                            dica="para ler as tabelas do CSV direto, use tabelas_relatorio().")
            return dados.decode("utf-8", "replace")
        with open(str(arquivo), "wb") as f:
            f.write(dados)
        return str(arquivo)

    def tabelas_relatorio(self, dias=30, sala=None, ar=None):
        """As tabelas do relatório (as do CSV), sem gravar arquivo: `{nome: [linhas]}`.

        A primeira linha de cada tabela é o cabeçalho. Nomes: resumo,
        comparativo, conclusoes, aparelhos, projetos, por_dia, por_hora,
        transmissores, rotinas, falhas, motivos_falha, sucesso_por_origem…
        """
        import csv as _csv
        import io as _io
        import zipfile as _zip
        r = self.pedir("GET", "/relatorios/exportar", consulta={
            "formato": "csv", "dias": int(dias), "projeto_id": _opcional(sala),
            "aparelho_id": _opcional(ar)}, cru=True)
        self._exigir(r if r["status"] >= 300 else {**r, "corpo": b""}, "ler as tabelas do relatório")
        tabelas = {}
        with _zip.ZipFile(_io.BytesIO(r["corpo"])) as z:
            for nome in sorted(z.namelist()):
                if not nome.endswith(".csv"):
                    continue
                texto = z.read(nome).decode("utf-8-sig")
                chave = re.sub(r"^\d+_", "", nome[:-4])
                tabelas[chave] = [linha for linha in _csv.reader(_io.StringIO(texto), delimiter=";")]
        return tabelas

    # ── MCP ──────────────────────────────────────────────────

    def _rpc(self, metodo, params=None):
        msg = {"jsonrpc": "2.0", "id": int(time.time() * 1000) % 10**9, "method": metodo,
               "params": dict(params or {})}
        r = self._exigir(self.pedir("POST", "/mcp", msg), f"MCP {metodo}")
        if isinstance(r, dict) and r.get("error"):
            raise _erro(f"MCP {metodo}: {r['error'].get('message', r['error'])}")
        return (r or {}).get("result")

    def ferramentas(self):
        """As ferramentas do servidor MCP: `[{name, description, inputSchema}]`."""
        return (self._rpc("tools/list") or {}).get("tools", [])

    def chamar(self, nome, argumentos=None):
        """Chama uma ferramenta MCP. Devolve o dado estruturado, ou o texto."""
        r = self._rpc("tools/call", {"name": str(nome), "arguments": dict(argumentos or {})}) or {}
        texto = " ".join(c.get("text", "") for c in r.get("content", []) if isinstance(c, dict))
        if r.get("isError"):
            raise _erro(f"a ferramenta '{nome}' falhou: {texto}")
        if "structuredContent" in r:
            return r["structuredContent"]
        try:
            return json.loads(texto)
        except ValueError:
            return texto


def cliente(chave="", base=BASE, prazo=20.0):
    """Um cliente da API. Sem `chave`, usa `ZYNIO_CHAVE` do ambiente."""
    return ClienteZynio(chave, base, prazo)


def do_ambiente(base=BASE, prazo=20.0):
    """O cliente de verdade se `ZYNIO_CHAVE` existe; senão, o simulador.

    É a escolha que todo exemplo faz à mão. O resultado diz qual dos dois
    é (`z.simulado`, e o texto de `out z`): cair no simulador sem saber
    faria um "desliguei os ares" acontecer num escritório de mentira.
    """
    chave = os.environ.get(VARIAVEL_CHAVE, "").strip()
    return ClienteZynio(chave, base, prazo) if chave else simulador()


# ═══════════════════════════════════════════════════════════
#  Coleção: o "Cliente de API" do painel, em código
# ═══════════════════════════════════════════════════════════

_MODELO = re.compile(r"\{\{\s*(?:_\.)?([A-Za-z_][\w]*)\s*\}\}|\{%\s*resposta\s+'([^']+)'\s*,\s*'([^']*)'\s*%\}")


def caminho_json(valor, expr):
    """Lê um pedaço de um valor por um caminho JSON simples: `$.a.b[0].c`, `$[0].id`, `$.itens.length`."""
    e = str(expr or "$").strip()
    if not e.startswith("$"):
        e = "$." + e
    atual = valor
    for parte in re.findall(r"\.([^.\[\]]+)|\[(\d+)\]", e[1:]):
        chave, indice = parte
        if indice:
            chave = indice
        if chave == "length" and isinstance(atual, (list, dict, str)):
            atual = len(atual)
        elif isinstance(atual, list) and str(chave).lstrip("-").isdigit():
            i = int(chave)
            if not -len(atual) <= i < len(atual):
                raise _erro(f"o caminho {expr} pede o item {i}, e a lista tem {len(atual)}.")
            atual = atual[i]
        elif isinstance(atual, dict) and chave in atual:
            atual = atual[chave]
        else:
            raise _erro(f"o caminho {expr} não existe na resposta (parou em '{chave}').")
    return atual


class Colecao:
    """Requisições salvas, ambientes e variáveis — a aba "Cliente de API" do painel.

        c := Zynio.colecao(z)
        c.variavel("ar", 8)
        c.requisicao("Ver ar", "GET", "/aparelhos/{{ _.ar }}")
        c.requisicao("Ligar", "POST", "/aparelhos/{% resposta 'Ver ar', '$.id' %}/estado",
                     {"ligado": yes, "temperatura": 23})
        r := c.enviar("Ligar")

    `{{ _.nome }}` (ou `{{ nome }}`) é uma variável; `{% resposta 'Nome',
    '$.caminho' %}` é um pedaço da última resposta de outra requisição
    (enviada sozinha antes, se ainda não foi). Um texto que é SÓ um modelo
    vira o valor com o tipo dele (o id continua número).
    """

    def __init__(self, cliente_, nome="Minha coleção"):
        if not isinstance(cliente_, ClienteZynio):
            raise _erro("a coleção precisa de um cliente: Zynio.colecao(Zynio.do_ambiente()).")
        self.cliente = cliente_
        self.nome = str(nome)
        self._vars = {}
        self._ambientes = {}
        self.ambiente_atual = None
        self._reqs = {}
        self._respostas = {}
        self._historico = []

    def __repr__(self):
        amb = f", ambiente {self.ambiente_atual}" if self.ambiente_atual else ""
        return f"<Coleção '{self.nome}': {len(self._reqs)} requisições{amb}>"

    __str__ = __repr__

    # variáveis e ambientes
    def variavel(self, nome, valor=None):
        """Define (com valor) ou lê (sem valor) uma variável da coleção."""
        if valor is None:
            return self._valor(str(nome))
        self._vars[str(nome)] = valor
        return valor

    def variaveis(self):
        """Todas as variáveis valendo agora: as da coleção por cima das do ambiente."""
        base = dict(self._ambientes.get(self.ambiente_atual) or {})
        base.update(self._vars)
        return base

    def ambiente(self, nome, valores):
        """Um conjunto de variáveis com nome (ex.: "Escritório", "Testes")."""
        self._ambientes[str(nome)] = dict(valores or {})
        return self

    def usar(self, nome):
        if str(nome) not in self._ambientes:
            raise _erro(f"não há ambiente '{nome}'.", dica="crie com c.ambiente(nome, {…}).")
        self.ambiente_atual = str(nome)
        return self

    def _valor(self, nome):
        v = self.variaveis()
        if nome not in v:
            raise _erro(f"a variável '{nome}' não existe.",
                        dica="defina com c.variavel(nome, valor) ou num ambiente.")
        return v[nome]

    # requisições
    def requisicao(self, nome, metodo, caminho, corpo=None, consulta=None, pasta=None, descricao=""):
        metodo = str(metodo).upper()
        if metodo not in ("GET", "POST", "PUT", "PATCH", "DELETE"):
            raise _erro(f"método '{metodo}' desconhecido.", dica="use GET, POST, PUT, PATCH ou DELETE.")
        self._reqs[str(nome)] = {"nome": str(nome), "metodo": metodo, "caminho": str(caminho),
                                 "corpo": corpo, "consulta": consulta, "pasta": pasta,
                                 "descricao": str(descricao or "")}
        return self

    def requisicoes(self):
        return [dict(r) for r in self._reqs.values()]

    def _resolver(self, valor, pilha):
        if isinstance(valor, dict):
            return {k: self._resolver(v, pilha) for k, v in valor.items()}
        if isinstance(valor, (list, tuple)):
            return [self._resolver(v, pilha) for v in valor]
        if not isinstance(valor, str):
            return valor

        def um(m):
            if m.group(1):
                return self._valor(m.group(1))
            nome, expr = m.group(2), m.group(3)
            if nome not in self._respostas:
                if nome in pilha:
                    raise _erro(f"'{nome}' depende de si mesma: " + " → ".join(pilha + [nome]) + ".")
                self.enviar(nome, _pilha=pilha + [nome])
            return caminho_json(self._respostas[nome]["corpo"], expr)

        inteiro = _MODELO.fullmatch(valor.strip())
        if inteiro:
            return um(inteiro)
        return _MODELO.sub(lambda m: str(um(m)), valor)

    def montar(self, nome):
        """A requisição com as variáveis e respostas já trocadas (sem enviar)."""
        r = self._reqs.get(str(nome))
        if r is None:
            raise _erro(f"não há requisição '{nome}'.", dica="veja c.requisicoes().")
        return {**r, "caminho": str(self._resolver(r["caminho"], [str(nome)])),
                "corpo": self._resolver(r["corpo"], [str(nome)]),
                "consulta": self._resolver(r["consulta"], [str(nome)])}

    def enviar(self, nome, _pilha=None):
        """Envia e devolve `{status, corpo, ms}`. Não levanta por status: compare `r['status']`."""
        m = self.montar(nome) if _pilha is None else {
            **self._reqs[nome], "caminho": str(self._resolver(self._reqs[nome]["caminho"], _pilha)),
            "corpo": self._resolver(self._reqs[nome]["corpo"], _pilha),
            "consulta": self._resolver(self._reqs[nome]["consulta"], _pilha)}
        r = self.cliente.pedir(m["metodo"], m["caminho"], m["corpo"], m["consulta"])
        ms = (self.cliente.ultimo or {}).get("ms", 0)
        resposta = {"status": r["status"], "corpo": r["corpo"], "ms": ms}
        self._respostas[str(nome)] = resposta
        self._historico.append({"nome": str(nome), "metodo": m["metodo"], "caminho": m["caminho"],
                                "status": r["status"], "ms": ms, "quando": int(time.time())})
        return resposta

    def resposta(self, nome):
        """A última resposta de uma requisição, ou `void`."""
        return self._respostas.get(str(nome))

    def historico(self):
        return list(self._historico)

    def curl(self, nome):
        """O comando cURL da requisição (a chave fica em $ZYNIO_CHAVE, nunca no texto)."""
        m = self.montar(nome)
        url = self.cliente.base + ("/api" + m["caminho"] if not m["caminho"].startswith("/api") else m["caminho"])
        if m["consulta"]:
            q = {k: v for k, v in dict(m["consulta"]).items() if v is not None}
            if q:
                url += "?" + urllib.parse.urlencode(q)
        partes = [f"curl -X {m['metodo']} '{url}'", "-H \"Authorization: Bearer $ZYNIO_CHAVE\""]
        if m["corpo"] is not None:
            partes += ["-H 'Content-Type: application/json'",
                       "-d '" + json.dumps(m["corpo"], ensure_ascii=False).replace("'", "'\\''") + "'"]
        return " \\\n  ".join(partes)

    def exportar(self):
        """A coleção em JSON (requisições, ambientes, variáveis) para guardar ou levar a outra máquina."""
        return {"nome": self.nome, "requisicoes": self.requisicoes(), "ambientes": dict(self._ambientes),
                "variaveis": dict(self._vars), "ambiente_atual": self.ambiente_atual}

    def importar(self, dados):
        d = dict(dados or {})
        for r in d.get("requisicoes") or []:
            self.requisicao(r["nome"], r["metodo"], r["caminho"], r.get("corpo"), r.get("consulta"),
                            r.get("pasta"), r.get("descricao", ""))
        for n, v in (d.get("ambientes") or {}).items():
            self.ambiente(n, v)
        self._vars.update(d.get("variaveis") or {})
        if d.get("ambiente_atual") in self._ambientes:
            self.ambiente_atual = d["ambiente_atual"]
        return self


def colecao(cliente_, nome="Minha coleção", pronta=False):
    """Uma coleção nova. `pronta := yes` já vem com as requisições principais
    (as mesmas da pasta "Controle do ar" do Insomnia), usando a variável `ar`."""
    c = Colecao(cliente_, nome)
    if pronta:
        c.variavel("ar", (cliente_.ares() or [{}])[0].get("id", 1))
        for nome_, metodo, caminho, corpo in (
            ("Listar ares", "GET", "/aparelhos", None),
            ("Ver ar", "GET", "/aparelhos/{{ _.ar }}", None),
            ("Ligar", "POST", "/aparelhos/{{ _.ar }}/estado", {"ligado": True}),
            ("Frio 23", "POST", "/aparelhos/{{ _.ar }}/estado", {"ligado": True, "modo": "frio", "temperatura": 23}),
            ("Desligar", "POST", "/aparelhos/{{ _.ar }}/estado", {"ligado": False}),
            ("Desligar em 30 min", "POST", "/aparelhos/{{ _.ar }}/temporizador", {"minutos": 30, "ligado": False}),
            ("Salas", "GET", "/projetos", None),
            ("Transmissores", "GET", "/hubs", None),
            ("Painel", "GET", "/painel", None),
            ("Atividade", "GET", "/atividade", None),
        ):
            c.requisicao(nome_, metodo, caminho, corpo, pasta="Controle do ar")
    return c


# ═══════════════════════════════════════════════════════════
#  Webhooks de saída — o Zynio avisa o seu programa
# ═══════════════════════════════════════════════════════════

def _bytes(corpo):
    if isinstance(corpo, (bytes, bytearray)):
        return bytes(corpo)
    if isinstance(corpo, str):
        return corpo.encode("utf-8")
    raise _erro("o corpo precisa ser o TEXTO que chegou, e não um vault.",
                nota="a assinatura é sobre os BYTES originais: ler o JSON e "
                     "serializar de novo muda espaços e a ordem das chaves.",
                dica="no Kiln, use req[\"raw_body\"], e não body.")


def _cabecalho(cabecalhos, nome):
    alvo = nome.lower()
    for k, v in dict(cabecalhos or {}).items():
        if str(k).lower() == alvo:
            return v
    return None


def assinatura_webhook(segredo, corpo, momento=None):
    """O valor de `X-Zynio-Assinatura` para um corpo: `t=…,v1=…`.

    É o que o Zynio manda. Serve para testar o seu receptor sem esperar
    um evento de verdade.
    """
    ts = int(momento if momento is not None else time.time())
    v1 = _hmac.new(str(segredo).encode(), str(ts).encode() + b"." + _bytes(corpo),
                   hashlib.sha256).hexdigest()
    return f"t={ts},v1={v1}"


def conferir_webhook(segredo, corpo, assinatura, tolerancia=300, agora=None):
    """`yes` se a assinatura confere e não é velha demais.

    Compara em tempo constante e recusa entrega com mais de `tolerancia`
    segundos (uma entrega gravada e reenviada depois não passa).
    """
    if not segredo or not assinatura:
        return False
    partes = {}
    for p in str(assinatura).split(","):
        k, _, v = p.strip().partition("=")
        partes.setdefault(k, v)
    try:
        ts = int(partes.get("t", ""))
    except ValueError:
        return False
    momento = time.time() if agora is None else float(agora)
    if abs(momento - ts) > float(tolerancia):
        return False
    esperado = assinatura_webhook(segredo, corpo, ts).split("v1=", 1)[1]
    return _hmac.compare_digest(esperado, partes.get("v1", ""))


def evento_de_webhook(cabecalhos, corpo, segredo, tolerancia=300):
    """Confere e devolve `{evento, entrega, criado_em, dados}` — ou recusa.

    Guarde `entrega`: o Zynio tenta de novo (1 min, 5 min, 30 min…) quando
    o seu servidor não responde 2xx, e processar duas vezes é o defeito
    seguinte.
    """
    cab = _cabecalho(cabecalhos, "X-Zynio-Assinatura")
    if not conferir_webhook(segredo, corpo, cab, tolerancia):
        raise _erro("a assinatura do webhook não confere.",
                    nota="o pedido não trouxe 'X-Zynio-Assinatura'." if not cab else
                         "o segredo está errado, o corpo mudou, ou a entrega é "
                         "mais velha que a tolerância.",
                    dica="responda 401 e não processe nada.", status=401)
    texto = _bytes(corpo).decode("utf-8")
    carga = json.loads(texto) if texto.strip() else {}
    if not isinstance(carga, dict):
        carga = {"dados": carga}
    return {
        "evento": carga.get("evento") or _cabecalho(cabecalhos, "X-Zynio-Evento") or "",
        "entrega": _cabecalho(cabecalhos, "X-Zynio-Entrega") or "",
        "criado_em": carga.get("criado_em"),
        "dados": carga.get("dados") or {},
    }


# ═══════════════════════════════════════════════════════════
#  Ganchos — o seu programa manda o Zynio agir, sem chave
# ═══════════════════════════════════════════════════════════

def assinatura_gancho(segredo, corpo):
    """`sha256=<hmac do corpo>` — o cabeçalho que um gancho com segredo exige."""
    return "sha256=" + _hmac.new(str(segredo).encode(), _bytes(corpo), hashlib.sha256).hexdigest()


def gancho(token, corpo=None, segredo="", base=BASE, prazo=20.0, _transporte=None):
    """Dispara um gancho (`POST /api/ganchos/<token>`). Devolve o que a ação devolveu.

    O corpo é serializado UMA vez, e a assinatura é desses bytes — os
    mesmos que vão no fio.
    """
    t = str(token).strip()
    if not t.startswith("zgh_"):
        raise _erro("o token de gancho começa com 'zgh_'.",
                    dica="copie em Desenvolvedores → Ganchos (aparece uma vez só).")
    dados = json.dumps(dict(corpo or {}), ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    cab = {"Content-Type": "application/json", "User-Agent": "dataforge-arcane-zynio"}
    if segredo:
        cab["X-Zynio-Assinatura"] = assinatura_gancho(segredo, dados)
    status, bruto, _ = (_transporte or _transporte_http)(
        "POST", f"{str(base).rstrip('/')}/api/ganchos/{urllib.parse.quote(t)}", cab, dados, float(prazo))
    texto = bruto.decode("utf-8", "replace") if isinstance(bruto, (bytes, bytearray)) else str(bruto or "")
    try:
        valor = json.loads(texto) if texto.strip() else None
    except ValueError:
        valor = texto
    if not 200 <= status < 300:
        detalhe = valor.get("detail", "") if isinstance(valor, dict) else str(valor or "")
        raise _erro(f"o gancho respondeu {status}" + (f" — {detalhe}" if detalhe else ""),
                    dica=_DICAS.get(status, ""), status=status, detalhe=detalhe)
    return valor


# ═══════════════════════════════════════════════════════════
#  Simulador — o mesmo cliente, sem chave e sem rede
# ═══════════════════════════════════════════════════════════

def _escritorio_exemplo():
    salas = [{"id": 1, "nome": "Escritório"}, {"id": 2, "nome": "Sala de reunião"},
             {"id": 3, "nome": "Devs"}]
    ares = [
        {"id": 1, "nome": "Ar do escritório", "projeto_id": 1, "ligado": True, "modo": "frio", "temperatura": 23},
        {"id": 2, "nome": "Ar do diretor", "projeto_id": 1, "ligado": False, "modo": "frio", "temperatura": 24},
        {"id": 3, "nome": "Ar da reunião", "projeto_id": 2, "ligado": False, "modo": "frio", "temperatura": 22},
        {"id": 4, "nome": "Ar dos devs", "projeto_id": 3, "ligado": True, "modo": "seco", "temperatura": 25},
    ]
    dispositivos = [
        {"id": 1, "tipo": "luz", "nome": "Luz do escritório", "projeto_id": 1, "resumo": {"ligada": True, "brilho": 80}},
        {"id": 2, "tipo": "luz", "nome": "Luz dos devs", "projeto_id": 3, "resumo": {"ligada": False, "brilho": 100}},
        {"id": 3, "tipo": "persiana", "nome": "Persiana da reunião", "projeto_id": 2, "resumo": {"posicao": 100, "movimento": None}},
        {"id": 4, "tipo": "cafeteira", "nome": "Cafeteira", "projeto_id": 1, "resumo": {"ligada": False, "potencia_w": 0}},
        {"id": 5, "tipo": "fechadura", "nome": "Porta de entrada", "projeto_id": 1,
         "resumo": {"trancada": True, "porta_aberta": False, "bateria": 87}},
    ]
    automacoes = [{"id": 1, "nome": "Desligar o ar esquecido", "ativo": 1,
                   "gatilho": {"tipo": "ligado_ha", "aparelho_id": None, "minutos": 600},
                   "condicoes": {}, "acoes": [{"tipo": "aparelho", "ligado": False}],
                   "disparos": 0, "ultimo_disparo": None, "criado_em": int(time.time()) - 86400 * 30}]
    avisos = [{"id": 1, "chave": "transmissor:sim2", "tipo": "transmissor", "gravidade": "media",
               "titulo": "Transmissor da Sala de reunião sem resposta há 12 min",
               "detalhe": "Confira a tomada e o Wi-Fi 2,4 GHz.", "link": "/transmissores"}]
    e = _completar({"salas": salas, "ares": ares, "cenas": [{"id": 1, "nome": "Fim do expediente"}],
                    "dispositivos": dispositivos, "automacoes": automacoes, "notificacoes": avisos})
    # Os ares que já nascem ligados foram ligados por alguém: sem a linha
    # na Atividade, "quem ligou?" não teria resposta no simulador — e o
    # programa que a pergunta não teria como ser testado.
    for ar in sorted((a for a in e["ares"] if a["ligado"]), key=lambda a: a["ligado_desde"]):
        e["atividade"].insert(0, {
            "id": len(e["atividade"]) + 1, "quando": ar["ligado_desde"],
            "aparelho_id": ar["id"], "aparelho_nome": ar["nome"], "origem": "agenda",
            "acao": _Simulador._acao(ar), "ok": 1, "detalhe": None,
            "usuario_id": None, "usuario": None})
    return e


def _completar(escritorio):
    """Põe num escritório o que falta para ele responder como a API.

    Quem monta o próprio escritório escreve só o que importa ao teste
    (`{"salas": […], "ares": [{id, nome, projeto_id, ligado}]}`); o resto —
    faixa de temperatura, transmissor, `ligado_desde` — vem com os
    mesmos padrões do escritório de exemplo.
    """
    if not isinstance(escritorio, dict):
        raise _erro("o escritório do simulador é um vault com 'salas' e 'ares'.")
    e = {"salas": list(escritorio.get("salas") or []), "ares": [dict(a) for a in escritorio.get("ares") or []],
         "cenas": list(escritorio.get("cenas") or []), "atividade": list(escritorio.get("atividade") or []),
         "fora": set(escritorio.get("fora") or []), "trava": dict(escritorio.get("trava") or {}),
         "dispositivos": [dict(d) for d in escritorio.get("dispositivos") or []],
         "agenda": [dict(g) for g in escritorio.get("agenda") or []],
         "automacoes": [dict(a) for a in escritorio.get("automacoes") or []],
         "notificacoes": [dict(n) for n in escritorio.get("notificacoes") or []],
         "temporizadores": []}
    salas, ares = e["salas"], e["ares"]
    nomes = {s.get("id"): s.get("nome") for s in salas}
    agora = int(time.time())
    for i, a in enumerate(ares):
        for campo in ("id", "nome"):
            if campo not in a:
                raise _erro(f"todo ar do simulador precisa de '{campo}' (o {i + 1}º não tem).")
        a.setdefault("projeto_id", salas[0]["id"] if salas else None)
        # 0/1, e não yes/no: é o que a API devolve (a coluna é inteira).
        # Com booleano aqui, 'ar["ligado"] is yes' passaria no simulador e
        # seria sempre falso no escritório de verdade.
        a["ligado"] = 1 if a.get("ligado") else 0
        a.setdefault("modo", "frio")
        a.setdefault("temperatura", 23)
        sala = nomes.get(a["projeto_id"])
        # Os mesmos campos que GET /api/aparelhos devolve (os que um
        # programa usa): 'ligado_desde' responde "desde quando", e
        # 'hub_online' diz se o transmissor está na rede — sem ele o
        # estado mostrado é só o do último comando.
        padrao = {"ventilador": "auto", "temp_min": 16, "temp_max": 30,
                  "modos": ",".join(MODOS), "marca": "Gree", "potencia_w": 1000,
                  "projeto_nome": sala, "comodo": sala, "zona": None,
                  "hub_id": f"sim{a['projeto_id']}", "hub_nome": sala, "hub_online": 1,
                  "ligado_desde": agora - 3600 * (i + 1) if a["ligado"] else None,
                  "atualizado_em": agora - 3600 * (i + 1)}
        for k, v in padrao.items():
            a.setdefault(k, v)
        # Os botões que um ar Gree tem depois de "Controle Gree → Gerar" (o desligar + os ajustes).
        a.setdefault("codigos", [{"id": a["id"] * 1000, "chave": "desligar", "rotulo": "Desligar",
                                  "criado_em": agora - 86400 * 30, "descricao": "gravado"}]
                     + [{"id": a["id"] * 1000 + t, "chave": f"frio_{t}_auto", "rotulo": f"Frio {t}°",
                         "criado_em": agora - 86400 * 30, "descricao": "gerado (Gree)"} for t in range(18, 27)]
                     + [{"id": a["id"] * 1000 + 99, "chave": "extra_swing", "rotulo": "Swing",
                         "criado_em": agora - 86400 * 30, "descricao": "gravado"}])
    for d in e["dispositivos"]:
        for campo in ("id", "tipo", "nome"):
            if campo not in d:
                raise _erro(f"todo dispositivo do simulador precisa de '{campo}'.")
        if d["tipo"] not in DISPOSITIVOS:
            raise _erro(f"tipo de dispositivo '{d['tipo']}' desconhecido: use " + ", ".join(DISPOSITIVOS) + ".")
        d.setdefault("projeto_id", None)
        d.setdefault("projeto_nome", nomes.get(d["projeto_id"]))
        d.setdefault("online", 1)
        d.setdefault("conectado", True)
        d.setdefault("driver", "tuya")
        d.setdefault("resumo", {})
        d.setdefault("config", {})
        d.setdefault("criado_em", agora - 86400 * 30)
    for i, n in enumerate(e["notificacoes"]):
        n.setdefault("id", i + 1)
        for k, v in {"chave": f"aviso:{i + 1}", "tipo": "sistema", "gravidade": "baixa", "detalhe": "",
                     "link": None, "acao": None, "criado_em": agora - 600 * (i + 1),
                     "atualizado_em": agora - 600 * (i + 1), "ocorrencias": 1, "lida": False,
                     "arquivada": False, "resolvida": False}.items():
            n.setdefault(k, v)
    return e


#: As dicas que a API dá às falhas dos ares (DICAS_FALHA em
#: backend/app/rotas/api.py do Zynio, a parte que fala de ar), na mesma
#: ordem: a primeira que casa vence.
_DICAS_DE_FALHA = [
    ("Nenhum botão gravado", "Grave os botões do controle original na tela do aparelho (Botões gravados).", "/aparelhos"),
    ("ainda não foi gravado", "Grave esse botão na tela do aparelho.", "/aparelhos"),
    ("não respondeu a tempo", "O agente do escritório estava offline ou ocupado. Confira em Infra → Agentes.", "/infra"),
    ("offline", "Transmissor fora da rede: confira a tomada e o Wi-Fi 2,4 GHz e use Reconectar agora.", "/transmissores"),
]


class _Simulador:
    """Responde como a API, com um escritório na memória."""

    def __init__(self, escritorio=None):
        self.e = _completar(escritorio) if escritorio is not None else _escritorio_exemplo()

    def _registrar(self, ar, acao, ok=True, detalhe=""):
        # O MESMO formato da API (SELECT t.*, a.nome AS aparelho_nome): um
        # dublê com outros nomes de campo aprova o programa que quebra no
        # escritório de verdade — foi assim que um relatório imprimiu '-'
        # no lugar do nome de cada ar.
        self.e["atividade"].insert(0, {
            "id": len(self.e["atividade"]) + 1, "quando": int(time.time()),
            "aparelho_id": ar["id"], "aparelho_nome": ar["nome"], "origem": "api",
            "acao": acao, "ok": 1 if ok else 0, "detalhe": detalhe or None,
            "usuario_id": None, "usuario": None})

    @staticmethod
    def _marcar(ar, antes):
        agora = int(time.time())
        ar["atualizado_em"] = agora
        if bool(ar["ligado"]) != antes:
            ar["ligado_desde"] = agora if ar["ligado"] else None

    def _painel(self):
        ares = self.e["ares"]
        dia = time.time() - 86400
        recentes = [l for l in self.e["atividade"] if l["quando"] >= dia]
        hubs = {a["hub_id"]: a["hub_online"] and a["id"] not in self.e["fora"] for a in ares}
        return {"totais": {"aparelhos": len(ares), "ligados": sum(1 for a in ares if a["ligado"]),
                           "hubs": len(hubs), "hubs_online": sum(1 for v in hubs.values() if v),
                           "agendamentos": 0, "comandos_24h": len(recentes),
                           "falhas_24h": sum(1 for l in recentes if not l["ok"])},
                "aparelhos": ares, "projetos": self.e["salas"], "atividade": self.e["atividade"][:8]}

    # As cinco ferramentas MCP que um programa mais usa, com o MESMO
    # esquema do servidor de verdade (que tem 35). Uma ferramenta que o
    # simulador não tem responde como o servidor responde a um nome
    # desconhecido: erro JSON-RPC -32602.
    _FERRAMENTAS = [
        {"name": "listar_ares", "description": "Lista os ares-condicionados que a chave enxerga, com sala e estado.",
         "inputSchema": {"type": "object", "properties": {}, "required": []},
         "annotations": {"readOnlyHint": True, "destructiveHint": False, "openWorldHint": False}},
        {"name": "ver_ar", "description": "Detalhes de um ar: estado, faixa de temperatura, zona.",
         "inputSchema": {"type": "object", "properties": {"aparelho_id": {"type": "integer", "description": "Id do ar (veja listar_ares)"}}, "required": ["aparelho_id"]},
         "annotations": {"readOnlyHint": True, "destructiveHint": False, "openWorldHint": False}},
        {"name": "ligar_ar", "description": "Liga um ar. Sem modo/temperatura, usa o último ajuste.",
         "inputSchema": {"type": "object", "properties": {
             "aparelho_id": {"type": "integer", "description": "Id do ar (veja listar_ares)"},
             "modo": {"type": "string", "enum": list(MODOS), "description": "Modo de operação"},
             "temperatura": {"type": "integer", "minimum": 16, "maximum": 30, "description": "Temperatura em °C"},
             "ventilador": {"type": "string", "enum": list(VENTILACOES), "description": "Velocidade da ventilação"}},
             "required": ["aparelho_id"]},
         "annotations": {"readOnlyHint": False, "destructiveHint": False, "openWorldHint": True}},
        {"name": "desligar_ar", "description": "Desliga um ar.",
         "inputSchema": {"type": "object", "properties": {"aparelho_id": {"type": "integer", "description": "Id do ar (veja listar_ares)"}}, "required": ["aparelho_id"]},
         "annotations": {"readOnlyHint": False, "destructiveHint": False, "openWorldHint": True}},
        {"name": "listar_salas", "description": "Salas (projetos) com os ares de cada uma e quantos estão ligados.",
         "inputSchema": {"type": "object", "properties": {}, "required": []},
         "annotations": {"readOnlyHint": True, "destructiveHint": False, "openWorldHint": False}},
    ]

    def _mcp(self, msg, cabecalhos):
        def resposta(**kw):
            return self._r(200, {"jsonrpc": "2.0", "id": msg.get("id"), **kw})
        metodo = msg.get("method")
        if metodo == "tools/list":
            return resposta(result={"tools": self._FERRAMENTAS})
        if metodo != "tools/call":
            return resposta(error={"code": -32601, "message": f"Método desconhecido: {metodo}"})
        nome = (msg.get("params") or {}).get("name")
        args = dict((msg.get("params") or {}).get("arguments") or {})
        if nome not in {f["name"] for f in self._FERRAMENTAS}:
            return resposta(error={"code": -32602, "message": f"Ferramenta desconhecida: {nome}"})

        def http(metodo_http, caminho, corpo=None):
            dados = json.dumps(corpo).encode() if corpo is not None else None
            st, bruto, _ = self(metodo_http, "https://simulador.zynio.local/api" + caminho, cabecalhos, dados, 1.0)
            return st, json.loads(bruto)

        if nome == "listar_ares":
            st, v = http("GET", "/aparelhos")
        elif nome == "listar_salas":
            v = [dict(s, aparelhos=sum(1 for a in self.e["ares"] if a["projeto_id"] == s["id"]),
                      ligados=sum(1 for a in self.e["ares"] if a["projeto_id"] == s["id"] and a["ligado"]))
                 for s in self.e["salas"]]
            st = 200
        elif nome == "ver_ar":
            st, v = http("GET", f"/aparelhos/{int(args.get('aparelho_id') or 0)}")
        else:
            corpo = {"ligado": nome == "ligar_ar"}
            corpo.update({k: args[k] for k in ("modo", "temperatura", "ventilador") if args.get(k) is not None})
            st, v = http("POST", f"/aparelhos/{int(args.get('aparelho_id') or 0)}/estado", corpo)
        if st >= 400:
            return resposta(result={"content": [{"type": "text", "text": f"HTTP {st}: {v.get('detail', v)}"}],
                                    "isError": True})
        return resposta(result={"content": [{"type": "text", "text": json.dumps(v, ensure_ascii=False)}],
                                "isError": False})

    @staticmethod
    def _acao(ar):
        if not ar["ligado"]:
            return "Desligar"
        return (f"Ligar: {str(ar.get('modo') or 'frio').capitalize()} {ar.get('temperatura')}° "
                f"· ventilação {ar.get('ventilador') or 'auto'}")

    def _atividade(self, q):
        def um(k):
            return (q.get(k) or [None])[0]
        linhas = list(self.e["atividade"])
        if um("aparelho_id"):
            linhas = [l for l in linhas if l["aparelho_id"] == int(um("aparelho_id"))]
        if um("origem"):
            o = um("origem")
            linhas = [l for l in linhas if l["origem"] == o or str(l["origem"]).startswith(o + ":")]
        if um("falhas") in ("1", "true", "True"):
            linhas = [l for l in linhas if not l["ok"]]
        if um("de"):
            linhas = [l for l in linhas if l["quando"] >= int(um("de"))]
        if um("ate"):
            linhas = [l for l in linhas if l["quando"] < int(um("ate"))]
        if um("q"):
            t = um("q").lower()
            linhas = [l for l in linhas if any(t in str(l.get(k) or "").lower()
                                                for k in ("acao", "detalhe", "aparelho_nome", "origem"))]
        return linhas[:min(int(um("limite") or 50), 500)]

    def _falhas(self, dias):
        desde = time.time() - dias * 86400
        grupos = {}
        ruins = [l for l in self.e["atividade"] if not l["ok"] and l["quando"] >= desde]
        for l in ruins:
            motivo = l["detalhe"] or l["acao"]
            g = grupos.setdefault(motivo, {"motivo": motivo, "exemplo": motivo, "vezes": 0,
                                           "ultima": l["quando"], "ares": set(), "origens": set()})
            g["vezes"] += 1
            g["ares"].add(l["aparelho_nome"])
            g["origens"].add(l["origem"])
        saida = []
        for g in sorted(grupos.values(), key=lambda x: -x["vezes"]):
            dica, rota = next(((d, r) for chave, d, r in _DICAS_DE_FALHA
                               if chave.lower() in g["exemplo"].lower()), (None, None))
            saida.append({**g, "ares": sorted(g["ares"]), "origens": sorted(g["origens"]),
                          "dica": dica, "rota": rota})
        return {"dias": dias, "total": len(ruins), "grupos": saida}

    # ── rotas além do ar (transmissores, agenda, dispositivos, relatórios…) ──

    def _hubs(self):
        hubs = {}
        for a in self.e["ares"]:
            h = hubs.setdefault(a["hub_id"], {
                "id": a["hub_id"], "nome": f"Smart IR · {a['hub_nome']}", "ip": f"192.168.0.{len(hubs) + 10}",
                "versao": "3.3", "control_type": 1, "funcoes_nuvem": [], "online": 1,
                "visto_em": int(time.time()) - 20, "criado_em": int(time.time()) - 86400 * 60,
                "projeto_id": a["projeto_id"], "projeto_nome": a["projeto_nome"], "problema": None,
                "reparado_em": None, "tem_chave": True, "aparelhos": 0, "ares": [], "outros_projetos": 0,
                "zonas": [], "juntos": [], "testado": False, "limite_recomendado": 6, "salas": []})
            h["aparelhos"] += 1
            h["ares"].append({"id": a["id"], "nome": a["nome"], "projeto_id": a["projeto_id"],
                              "projeto_nome": a["projeto_nome"], "ligado": a["ligado"],
                              "botoes": len(a.get("codigos") or [])})
            if a["projeto_nome"] not in h["salas"]:
                h["salas"].append(a["projeto_nome"])
            if not a["hub_online"] or a["id"] in self.e["fora"]:
                h["online"] = 0
                h["visto_em"] = int(time.time()) - 720
                h["problema"] = "sem resposta: confira a tomada e o Wi-Fi 2,4 GHz"
        for h in hubs.values():   # ares do mesmo modelo no mesmo transmissor respondem juntos
            if len(h["ares"]) > 1:
                h["juntos"] = [[x["id"] for x in h["ares"]]]
        return list(hubs.values())

    def _aplicar(self, a, corpo, origem="api"):
        """O mesmo caminho do POST /estado, para quem muda vários ares de uma vez."""
        if a["id"] in self.e["fora"]:
            self._registrar(a, "Comando", False, "Transmissor offline: o comando não chegou ao ar.")
            return False
        antes = bool(a["ligado"])
        for k in ("ligado", "modo", "temperatura", "ventilador"):
            if corpo.get(k) is not None:
                a[k] = corpo[k]
        a["ligado"] = 1 if a["ligado"] else 0
        self._marcar(a, antes)
        self._registrar(a, self._acao(a))
        return True

    def _horas(self, a):
        return round((time.time() - a["ligado_desde"]) / 3600, 2) if a["ligado"] and a["ligado_desde"] else 0.0

    def _relatorio(self, dias, sala=None, ar=None):
        tarifa = 0.85
        ares = [a for a in self.e["ares"] if (sala is None or a["projeto_id"] == sala) and (ar is None or a["id"] == ar)]
        desde = time.time() - dias * 86400
        linhas = [l for l in self.e["atividade"] if l["quando"] >= desde and l["aparelho_id"] in {a["id"] for a in ares}]
        por_ar = []
        for a in ares:
            mins = [l for l in linhas if l["aparelho_id"] == a["id"]]
            h = self._horas(a)
            kwh = round(h * a["potencia_w"] / 1000, 2)
            por_ar.append({"id": a["id"], "nome": a["nome"], "comodo": a["comodo"], "projeto": a["projeto_nome"],
                           "hub": a["hub_nome"], "comandos": len(mins), "falhas": sum(1 for l in mins if not l["ok"]),
                           "ligou": sum(1 for l in mins if str(l["acao"]).startswith("Ligar") and l["ok"]),
                           "horas_ligado": h, "kwh": kwh, "custo": round(kwh * tarifa, 2), "fora_expediente_h": 0.0,
                           "sessoes": 1 if h else 0, "sessao_media_h": h, "sessao_maior_h": h, "custo_anterior": 0.0,
                           "potencia_w": a["potencia_w"], "ultimo": max([l["quando"] for l in mins] or [0])})
        por_sala = {}
        for x, a in zip(por_ar, ares):
            g = por_sala.setdefault(a["projeto_id"], {"projeto": a["projeto_nome"], "projeto_id": a["projeto_id"],
                                                      "aparelhos": 0, "comandos": 0, "falhas": 0,
                                                      "horas_ligado": 0.0, "kwh": 0.0, "custo": 0.0})
            g["aparelhos"] += 1
            for k in ("comandos", "falhas", "horas_ligado", "kwh", "custo"):
                g[k] = round(g[k] + x[k], 2)
        soma = {k: round(sum(x[k] for x in por_ar), 2) for k in ("comandos", "falhas", "horas_ligado", "kwh", "custo")}
        custo_dia = round(soma["custo"] / max(dias, 1), 2)
        return {"titulo": "Relatório de uso dos ares", "marca": "Clima Escritório (simulador)",
                "gerado_em": int(time.time()), "inicio": int(desde), "fim": int(time.time()), "tarifa_kwh": tarifa,
                "filtros": {"projeto": sala, "aparelho": ar}, "expediente": "seg a sex, 08:00 às 18:00",
                "resumo": {**soma, "sucesso_pct": round(100 * (soma["comandos"] - soma["falhas"]) / soma["comandos"], 1)
                           if soma["comandos"] else 100.0, "aparelhos": len(ares), "dias": dias,
                           "custo_dia": custo_dia, "projecao_mes": round(custo_dia * 30, 2),
                           "fora_expediente_h": 0.0, "temperatura_media": round(
                               sum(a["temperatura"] for a in ares) / len(ares), 1) if ares else None},
                "por_aparelho": por_ar, "por_projeto": list(por_sala.values()),
                "por_transmissor": [{"transmissor": h["nome"], "aparelhos": h["aparelhos"]} for h in self._hubs()]}

    def _rotas_extra(self, metodo, partes, corpo, consulta, ares):
        um = lambda k, padrao=None: (consulta.get(k) or [padrao])[0]
        n = len(partes)
        # transmissores
        if metodo == "GET" and partes == ["hubs"]:
            return self._r(200, self._hubs())
        if n == 3 and partes[0] == "hubs" and metodo == "POST":
            hub = next((h for h in self._hubs() if h["id"] == partes[1]), None)
            if not hub:
                return self._r(404, {"detail": "Transmissor não encontrado."})
            if partes[2] == "testar":
                if not hub["online"]:
                    return self._r(200, {"ok": False, "etapa": "rede", "ms": 3000,
                                         "mensagem": "O transmissor não respondeu na porta 6668: confira a tomada e o Wi-Fi 2,4 GHz."})
                return self._r(200, {"ok": True, "etapa": "pronto", "ms": 180,
                                     "mensagem": "Transmissor respondeu (protocolo 3.3)."})
            if partes[2] == "todos":
                feitos, falhas = [], []
                for x in hub["ares"]:
                    a = ares[x["id"]]
                    if self._aplicar(a, corpo):
                        feitos.append(a["id"])
                    else:
                        falhas.append({"id": a["id"], "erro": "Transmissor offline: o comando não chegou ao ar."})
                return self._r(200, {"feitos": feitos, "falhas": falhas})
        # um ar: botões, gravação, temporizador, estado real
        if n >= 3 and partes[0] == "aparelhos" and partes[1].isdigit():
            a = ares.get(int(partes[1]))
            if not a:
                return self._r(404, {"detail": "Aparelho não encontrado."})
            if metodo == "GET" and partes[2] == "pronto-para-gravar":
                online = bool(a["hub_online"]) and a["id"] not in self.e["fora"]
                itens = [{"chave": "transmissor", "ok": True, "titulo": "Transmissor vinculado"},
                         {"chave": "online", "ok": online, "titulo": "Transmissor respondendo"},
                         {"chave": "agente", "ok": True, "titulo": "Agente do escritório no comando"}]
                return self._r(200, {"pronto": all(i["ok"] for i in itens), "itens": itens, "zona_outros": [],
                                     "botoes": len(a["codigos"]), "tem_desligar": True, "gree": True})
            if metodo == "POST" and n == 5 and partes[2] == "botoes" and partes[4] == "enviar":
                chave = urllib.parse.unquote(partes[3])
                if chave not in {c["chave"] for c in a["codigos"]}:
                    return self._r(400, {"detail": f"O botão '{chave}' ainda não foi gravado neste ar."})
                if a["id"] in self.e["fora"]:
                    return self._r(424, {"detail": "Transmissor offline: o comando não chegou ao ar."})
                self._registrar(a, f"Botão: {chave}")
                return self._r(200, {"via": "local"})
            if partes[2] == "temporizador":
                if metodo == "DELETE":
                    self.e["temporizadores"] = [t for t in self.e["temporizadores"] if t["aparelho_id"] != a["id"]]
                    self._registrar(a, "Temporizador cancelado")
                    return self._r(200, {"ok": True})
                if metodo == "POST":
                    minutos = int(corpo.get("minutos") or 0)
                    if not 1 <= minutos <= 1440:
                        return self._r(422, {"detail": "Confira o(s) campo(s): minutos."})
                    self.e["temporizadores"] = [t for t in self.e["temporizadores"] if t["aparelho_id"] != a["id"]]
                    novo = {"id": len(self.e["temporizadores"]) + 1 + int(time.time()) % 1000, "aparelho_id": a["id"],
                            "aparelho_nome": a["nome"], "origem": "api", "criado_em": int(time.time()),
                            "executar_em": int(time.time()) + minutos * 60,
                            "acao": {"ligado": bool(corpo.get("ligado"))} | (
                                {"temperatura": corpo["temperatura"]} if corpo.get("temperatura") else {})}
                    self.e["temporizadores"].append(novo)
                    self._registrar(a, f"Temporizador: {'ligar' if corpo.get('ligado') else 'desligar'} em {minutos} min")
                    return self._r(200, {"id": novo["id"]})
            if metodo == "POST" and partes[2] == "estado-real":
                for k in ("ligado", "modo", "temperatura", "ventilador"):
                    if corpo.get(k) is not None:
                        a[k] = corpo[k]
                a["ligado"] = 1 if a["ligado"] else 0
                self._registrar(a, "Estado corrigido (sem sinal)")
                return self._r(200, {**a, "juntos": []})
        if metodo == "GET" and partes == ["temporizadores"]:
            return self._r(200, sorted(self.e["temporizadores"], key=lambda t: t["executar_em"]))
        # salas
        if metodo == "GET" and partes == ["projetos", "visao"]:
            rel = self._relatorio(30)
            saida = []
            for s_ in self.e["salas"]:
                dela = [a for a in self.e["ares"] if a["projeto_id"] == s_["id"]]
                custo = sum(x["custo"] for x in rel["por_aparelho"] if x["id"] in {a["id"] for a in dela})
                saida.append({**s_, "aparelhos": dela,
                              "transmissores": [h for h in self._hubs() if h["projeto_id"] == s_["id"]],
                              "tx_estado": "ok" if all(a["hub_online"] for a in dela) else "fora",
                              "ares_sem_transmissor": [], "custo_mes": round(custo, 2),
                              "projecao_mes": round(custo, 2), "comandos_14d": sum(
                                  1 for l in self.e["atividade"] if l["aparelho_id"] in {a["id"] for a in dela}),
                              "falhas_14d": sum(1 for l in self.e["atividade"]
                                                if l["aparelho_id"] in {a["id"] for a in dela} and not l["ok"])})
            return self._r(200, saida)
        # agenda
        if partes and partes[0] == "agendamentos":
            if metodo == "GET" and n == 1:
                return self._r(200, sorted(self.e["agenda"], key=lambda g: g["hora"]))
            if metodo in ("POST", "PUT"):
                a = ares.get(int(corpo.get("aparelho_id") or 0))
                if not a:
                    return self._r(400, {"detail": "Aparelho não encontrado."})
                acao = {"ligado": bool(corpo.get("ligado"))}
                if acao["ligado"]:
                    acao.update({k: corpo[k] for k in ("modo", "temperatura", "ventilador") if corpo.get(k) is not None})
                dados = {"aparelho_id": a["id"], "aparelho_nome": a["nome"], "nome": corpo["nome"],
                         "dias": corpo["dias"], "hora": corpo["hora"], "acao": acao,
                         "ativo": 1 if corpo.get("ativo", True) else 0}
                if metodo == "POST" and n == 1:
                    gid = max([g["id"] for g in self.e["agenda"]] or [0]) + 1
                    self.e["agenda"].append({"id": gid, "ultima_exec": None, "criado_em": int(time.time()), **dados})
                    self._registrar(a, f"Agendamento criado: {corpo['nome']}")
                    return self._r(200, {"id": gid})
                g = next((g for g in self.e["agenda"] if n == 2 and g["id"] == int(partes[1])), None)
                if not g:
                    return self._r(404, {"detail": "Agendamento não encontrado."})
                g.update(dados)
                return self._r(200, {"ok": True})
            if metodo == "DELETE" and n == 2:
                antes = len(self.e["agenda"])
                self.e["agenda"] = [g for g in self.e["agenda"] if g["id"] != int(partes[1])]
                if len(self.e["agenda"]) == antes:
                    return self._r(404, {"detail": "Agendamento não encontrado."})
                return self._r(200, {"ok": True})
        # automações
        if metodo == "GET" and partes == ["automacoes"]:
            return self._r(200, self.e["automacoes"])
        if metodo == "POST" and n == 3 and partes[0] == "automacoes" and partes[2] == "executar":
            auto = next((x for x in self.e["automacoes"] if x["id"] == int(partes[1])), None)
            if not auto:
                return self._r(404, {"detail": "Automação não encontrada."})
            auto["disparos"] += 1
            auto["ultimo_disparo"] = int(time.time())
            return self._r(200, {"ok": True})
        # dispositivos
        if metodo == "GET" and partes == ["dispositivos"]:
            return self._r(200, {"dispositivos": self.e["dispositivos"]})
        if metodo == "POST" and n == 3 and partes[0] == "dispositivos" and partes[2] == "comando":
            d = next((x for x in self.e["dispositivos"] if x["id"] == int(partes[1])), None)
            if not d:
                return self._r(404, {"detail": "Dispositivo não encontrado."})
            acao = corpo.get("acao")
            if acao not in DISPOSITIVOS[d["tipo"]]:
                return self._r(400, {"detail": "Ação não vale para este aparelho."})
            if not d["online"]:
                return self._r(424, {"detail": "O aparelho não respondeu: confira a tomada e o Wi-Fi."})
            r = d["resumo"]
            if acao in ("ligar", "desligar"):
                r["ligada"] = acao == "ligar"
            elif acao == "brilho":
                r.update(ligada=True, brilho=corpo.get("valor"))
            elif acao == "cena":
                brilho = {"foco": 100, "leitura": 90, "reuniao": 80, "apresentacao": 25,
                          "relaxar": 40, "noite": 15, "marca": 70}.get(corpo.get("cena"), 100)
                r.update(ligada=True, cena=corpo.get("cena"), brilho=brilho)
            elif acao in ("cor", "branco"):
                r.update(ligada=True, **{acao: corpo.get("cor") if acao == "cor" else corpo.get("valor")
                                         if acao == "branco" else corpo.get("cena")})
            elif acao in ("abrir", "fechar"):
                r.update(posicao=100 if acao == "abrir" else 0, movimento=None)
            elif acao == "posicao":
                r.update(posicao=corpo.get("valor"), movimento=None)
            elif acao == "trancar":
                r["trancada"] = True
            return self._r(200, d)
        # avisos, números, tempo
        if metodo == "GET" and partes == ["notificacoes"]:
            itens = [x for x in self.e["notificacoes"] if not x["arquivada"]]
            return self._r(200, {"itens": itens, "total": len(itens), "contagem": {
                "todas": len(itens), "nao_lidas": sum(1 for x in itens if not x["lida"]),
                "importantes": sum(1 for x in itens if x["gravidade"] in ("alta", "critica"))}})
        if metodo == "POST" and n == 3 and partes[0] == "notificacoes" and partes[2] == "lida":
            x = next((x for x in self.e["notificacoes"] if x["id"] == int(partes[1])), None)
            if not x:
                return self._r(404, {"detail": "Notificação não encontrada."})
            x["lida"] = True
            return self._r(200, {"ok": True})
        if metodo == "GET" and partes == ["metricas"]:
            dias = {}
            for l in self.e["atividade"]:
                d = dias.setdefault(time.strftime("%Y-%m-%d", time.localtime(l["quando"])), {
                    "comandos": 0, "falhas": 0, "pela_alexa": 0, "pela_agenda": 0, "pelo_painel": 0})
                d["comandos"] += 1
                d["falhas"] += 0 if l["ok"] else 1
                for chave, origem in (("pela_alexa", "alexa"), ("pela_agenda", "agenda"), ("pelo_painel", "painel")):
                    d[chave] += 1 if str(l["origem"]).startswith(origem) else 0
            ligados = sum(1 for a in self.e["ares"] if a["ligado"])
            return self._r(200, [{"dia": k, **v, "aparelhos_ligados": ligados, "calculado_em": time.time()}
                                 for k, v in sorted(dias.items(), reverse=True)])
        if metodo == "GET" and partes == ["atividade", "calor"]:
            dias = int(um("dias", 30))
            grade = [[0] * 24 for _ in range(7)]
            for l in self.e["atividade"]:
                if l["quando"] >= time.time() - dias * 86400:
                    t = time.localtime(l["quando"])
                    grade[(t.tm_wday + 1) % 7][t.tm_hour] += 1
            return self._r(200, {"dias": dias, "grade": grade, "total": sum(map(sum, grade)),
                                 "max": max(map(max, grade))})
        if metodo == "GET" and partes == ["clima-externo"]:
            return self._r(200, {"disponivel": True, "cidade": "Florianópolis", "temperatura": 27.4, "sensacao": 29.1,
                                 "umidade": 71, "vento": 12.6, "dia": True, "condicao": "Parcialmente nublado",
                                 "codigo": 2, "nuvens": 45, "precipitacao": 0.0, "tipo": "nublado",
                                 "proximas": [{"hora": f"{(h % 24):02d}:00", "temperatura": 27.0 - i * 0.4,
                                               "chuva": 10 + i * 5, "codigo": 2, "condicao": "Parcialmente nublado",
                                               "nuvens": 45} for i, h in enumerate(range(13, 19))],
                                 "dias": [], "fonte": "simulador"})
        if metodo == "GET" and partes == ["relatorios", "completo"]:
            sala, ar = um("projeto_id"), um("aparelho_id")
            return self._r(200, self._relatorio(int(um("dias", 30)), int(sala) if sala else None,
                                                int(ar) if ar else None))
        if metodo == "GET" and partes == ["relatorios", "exportar"]:
            rel = self._relatorio(int(um("dias", 30)))
            formato = um("formato", "csv")
            if formato == "json":
                return self._r(200, rel)
            # o mesmo cabeçalho da tabela "aparelhos" do Zynio (relatorio._tabela_aparelhos)
            cab = ["Aparelho", "Projeto", "Comandos", "Falhas", "Sessões", "Horas", "Fora exped. (h)", "kWh", "Custo",
                   "Custo ant."]
            linhas = [[x["nome"], x["projeto"], x["comandos"], x["falhas"], x["sessoes"], x["horas_ligado"],
                       x["fora_expediente_h"], x["kwh"], f"R$ {x['custo']:.2f}".replace(".", ","),
                       f"R$ {x['custo_anterior']:.2f}".replace(".", ",")] for x in rel["por_aparelho"]]
            if formato == "csv":   # como o Zynio: um .zip com uma planilha por tabela
                import io as _io
                import zipfile as _zip
                s_ = rel["resumo"]
                tabelas = [("resumo", [["indicador", "valor"]] + [[k, s_[k]] for k in
                                                                  ("comandos", "falhas", "horas_ligado", "kwh", "custo")]),
                           ("aparelhos", [cab] + linhas),
                           ("projetos", [["projeto", "aparelhos", "comandos", "falhas", "horas", "kwh", "custo"]]
                            + [[x["projeto"], x["aparelhos"], x["comandos"], x["falhas"], x["horas_ligado"], x["kwh"],
                                x["custo"]] for x in rel["por_projeto"]])]
                buf = _io.BytesIO()
                with _zip.ZipFile(buf, "w") as zz:
                    for i, (nome, ls) in enumerate(tabelas, start=1):
                        zz.writestr(f"{i:02d}_{nome}.csv", "\ufeff" + "\n".join(";".join(map(str, l)) for l in ls))
                    zz.writestr("LEIA-ME.txt", "Relatório do simulador do Arcane.Zynio.")
                return 200, buf.getvalue(), {"Content-Type": "application/zip"}
            if formato == "md":
                texto = "| " + " | ".join(cab) + " |\n|" + "---|" * len(cab) + "\n" + "\n".join(
                    "| " + " | ".join(map(str, l)) + " |" for l in linhas)
                return 200, texto.encode("utf-8"), {"Content-Type": "text/markdown"}
            return 200, f"[relatório {formato} do simulador]".encode(), {"Content-Type": "application/octet-stream"}
        return None

    def __call__(self, metodo, url, cabecalhos, dados, prazo):
        partes_url = urllib.parse.urlsplit(url)
        caminho = partes_url.path
        consulta = urllib.parse.parse_qs(partes_url.query)
        auth = cabecalhos.get("Authorization", "")
        if not auth.startswith("Bearer "):
            return self._r(401, {"detail": "Faça login para continuar."})
        corpo = json.loads(dados) if dados else {}
        partes = [p for p in caminho.split("/") if p][1:]      # sem o "api"
        ares = {a["id"]: a for a in self.e["ares"]}
        if metodo == "GET" and partes == ["aparelhos"]:
            return self._r(200, self.e["ares"])
        if metodo == "GET" and len(partes) == 2 and partes[0] == "aparelhos":
            a = ares.get(int(partes[1]))
            return self._r(200, a) if a else self._r(404, {"detail": "Aparelho não encontrado."})
        if metodo == "GET" and partes == ["projetos"]:
            return self._r(200, self.e["salas"])
        if metodo == "GET" and partes == ["cenas"]:
            return self._r(200, self.e["cenas"])
        if metodo == "GET" and partes in (["zonas"], ["fluxos"]):
            return self._r(200, [])
        if metodo == "GET" and partes == ["atividade"]:
            return self._r(200, self._atividade(consulta))
        if metodo == "GET" and partes == ["painel"]:
            return self._r(200, self._painel())
        if metodo == "POST" and partes == ["mcp"]:
            return self._mcp(corpo, cabecalhos)
        if metodo == "GET" and partes == ["atividade", "falhas"]:
            return self._r(200, self._falhas(int((consulta.get("dias") or [30])[0])))
        if metodo == "POST" and len(partes) == 3 and partes[0] == "aparelhos" and partes[2] == "estado":
            a = ares.get(int(partes[1]))
            if not a:
                return self._r(404, {"detail": "Aparelho não encontrado."})
            if a["id"] in self.e["fora"]:
                self._registrar(a, "Ligar" if corpo.get("ligado") else "Comando", False,
                                "Transmissor offline: o comando não chegou ao ar.")
                return self._r(424, {"detail": "Transmissor offline: o comando não chegou ao ar."})
            t = corpo.get("temperatura")
            if t is not None and not a["temp_min"] <= t <= a["temp_max"]:
                return self._r(422, {"detail": f"Temperatura fora da faixa do ar ({a['temp_min']}° a {a['temp_max']}°)."})
            if "ligado" in corpo and bool(corpo["ligado"]) != bool(a["ligado"]):
                trocas = [t for t in self.e["trava"].get(a["id"], []) if time.time() - t < 600]
                if len(trocas) >= 4:
                    return self._r(409, {"detail": "Trava de segurança: muitas trocas de liga/desliga em 10 minutos."})
                # pedido recusado não conta como troca
                self.e["trava"][a["id"]] = trocas + [time.time()]
            antes = bool(a["ligado"])
            for k in ("ligado", "modo", "temperatura", "ventilador"):
                if corpo.get(k) is not None:
                    a[k] = corpo[k]
            a["ligado"] = 1 if a["ligado"] else 0
            self._marcar(a, antes)
            self._registrar(a, self._acao(a))
            return self._r(200, a)
        if metodo == "POST" and len(partes) == 3 and partes[0] == "projetos" and partes[2] in ("ligar", "desligar"):
            sid, liga = int(partes[1]), partes[2] == "ligar"
            feitos = []
            for a in self.e["ares"]:
                if a["projeto_id"] == sid and bool(a["ligado"]) != liga:
                    a["ligado"] = 1 if liga else 0
                    self._marcar(a, not liga)
                    feitos.append(a["id"])
                    self._registrar(a, self._acao(a))
            return self._r(200, {("ligados" if liga else "desligados"): len(feitos), "falhas": []})
        if metodo == "POST" and len(partes) == 3 and partes[0] == "cenas" and partes[2] == "executar":
            return self._r(200, {"ok": True, "cena": int(partes[1])})
        extra = self._rotas_extra(metodo, partes, corpo, consulta, ares)
        if extra is not None:
            return extra
        return self._r(404, {"detail": f"Rota não simulada: {metodo} {caminho}"})

    @staticmethod
    def _r(status, valor):
        return status, json.dumps(valor, ensure_ascii=False).encode("utf-8"), {"Content-Type": "application/json"}


def simulador(escritorio=None):
    """Um cliente igual ao de verdade, com um escritório de exemplo na memória.

    Quatro ares em três salas, com os campos de `GET /api/aparelhos`
    (`ligado_desde`, `hub_online`, `potencia_w`…). `desconectar(id)` tira o
    transmissor do ar da rede (comandos dão 424), e a trava do compressor
    (409) também existe. A Atividade tem o formato e os filtros da API, e
    o MCP responde as cinco ferramentas principais (o servidor real tem
    35). Nada sai da máquina.
    """
    sim = _Simulador(escritorio)
    c = ClienteZynio("zyn_simulador", "https://simulador.zynio.local", 1.0, _transporte=sim)
    c.simulado = True

    def desconectar(id_):
        """O transmissor deste ar sai da rede: comandos dão 424, e a lista o mostra fora."""
        sim.e["fora"].add(int(id_))
        for ar in sim.e["ares"]:
            if ar["id"] == int(id_):
                ar["hub_online"] = 0

    def reconectar(id_):
        sim.e["fora"].discard(int(id_))
        for ar in sim.e["ares"]:
            if ar["id"] == int(id_):
                ar["hub_online"] = 1

    c.desconectar = desconectar
    c.reconectar = reconectar
    return c


class ArcaneZynio:
    """Arcane.Zynio — a API do Zynio: ares, salas, cenas, fluxos, webhooks, ganchos e MCP."""

    def __new__(cls):
        return {
            "__name__": "Arcane.Zynio",
            "BASE": BASE,
            "MODOS": list(MODOS),
            "VENTILACOES": list(VENTILACOES),
            "EVENTOS": dict(EVENTOS),
            "NIVEIS": dict(NIVEIS),
            # cliente
            "cliente": cliente,
            "simulador": simulador,
            "do_ambiente": do_ambiente,
            "descrever": descrever,
            "ClienteZynio": ClienteZynio,
            "DISPOSITIVOS": {k: list(v) for k, v in DISPOSITIVOS.items()},
            "CENAS_LUZ": list(CENAS_LUZ),
            "FORMATOS_RELATORIO": list(FORMATOS_RELATORIO),
            "FORMATOS_BINARIOS": list(FORMATOS_BINARIOS),
            "DIAS": list(DIAS),
            # cliente de API (requisições salvas, ambientes, variáveis)
            "colecao": colecao,
            "Colecao": Colecao,
            "caminho_json": caminho_json,
            # webhooks de saída
            "assinatura_webhook": assinatura_webhook,
            "conferir_webhook": conferir_webhook,
            "evento_de_webhook": evento_de_webhook,
            # ganchos
            "assinatura_gancho": assinatura_gancho,
            "gancho": gancho,
        }
