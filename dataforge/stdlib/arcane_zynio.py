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
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = "https://app.zynio.com.br"
VARIAVEL_CHAVE = "ZYNIO_CHAVE"
PREFIXO_CHAVE = "zyn_"

MODOS = ("frio", "quente", "ventilar", "seco", "auto")
VENTILACOES = ("auto", "baixa", "media", "alta")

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
        if self._chave and not self._chave.startswith(PREFIXO_CHAVE) and _transporte is None:
            raise _erro("a chave do Zynio começa com 'zyn_'.",
                        nota="parece que foi colado outro valor (o token de login do "
                             "painel não serve aqui).",
                        dica="crie uma chave em Desenvolvedores → Chaves de API.")

    def __repr__(self):
        tem = "com chave" if self._chave else "sem chave"
        return f"<Zynio {self.base} ({tem})>"

    __str__ = __repr__

    # ── o pedido cru ─────────────────────────────────────────

    def pedir(self, metodo, caminho, corpo=None, consulta=None):
        """Qualquer rota. Devolve `{status, corpo, cabecalhos}`.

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

    def atividade(self, limite=50, aparelho=None, origem=None, falhas=False):
        """As últimas linhas da Atividade (quem fez o quê, e se deu certo)."""
        consulta = {"limite": int(limite), "aparelho_id": _opcional(aparelho),
                    "origem": _opcional(origem), "falhas": 1 if falhas else None}
        return self._get("/atividade", "ler a atividade", consulta) or []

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
    for a in ares:
        a.update({"ventilador": "auto", "temp_min": 16, "temp_max": 30, "hub_online": 1,
                  "projeto_nome": next(s["nome"] for s in salas if s["id"] == a["projeto_id"])})
    return {"salas": salas, "ares": ares, "cenas": [{"id": 1, "nome": "Fim do expediente"}],
            "atividade": [], "fora": set(), "trava": {}}


class _Simulador:
    """Responde como a API, com um escritório na memória."""

    def __init__(self, escritorio=None):
        self.e = escritorio or _escritorio_exemplo()

    def _registrar(self, ar, acao, ok=True, detalhe=""):
        self.e["atividade"].insert(0, {"id": len(self.e["atividade"]) + 1, "aparelho_id": ar["id"],
                                       "aparelho": ar["nome"], "acao": acao, "ok": 1 if ok else 0,
                                       "detalhe": detalhe, "origem": "api", "criado_em": int(time.time())})

    def __call__(self, metodo, url, cabecalhos, dados, prazo):
        caminho = urllib.parse.urlsplit(url).path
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
            return self._r(200, self.e["atividade"][:50])
        if metodo == "POST" and len(partes) == 3 and partes[0] == "aparelhos" and partes[2] == "estado":
            a = ares.get(int(partes[1]))
            if not a:
                return self._r(404, {"detail": "Aparelho não encontrado."})
            if a["id"] in self.e["fora"]:
                self._registrar(a, "comando", False, "transmissor sem resposta")
                return self._r(424, {"detail": "O transmissor deste ar não respondeu."})
            t = corpo.get("temperatura")
            if t is not None and not a["temp_min"] <= t <= a["temp_max"]:
                return self._r(422, {"detail": f"Temperatura fora da faixa do ar ({a['temp_min']}° a {a['temp_max']}°)."})
            if "ligado" in corpo and bool(corpo["ligado"]) != bool(a["ligado"]):
                trocas = [t for t in self.e["trava"].get(a["id"], []) if time.time() - t < 600]
                if len(trocas) >= 4:
                    return self._r(409, {"detail": "Trava de segurança: muitas trocas de liga/desliga em 10 minutos."})
                # pedido recusado não conta como troca
                self.e["trava"][a["id"]] = trocas + [time.time()]
            for k in ("ligado", "modo", "temperatura", "ventilador"):
                if corpo.get(k) is not None:
                    a[k] = corpo[k]
            self._registrar(a, "ligou" if a["ligado"] else "desligou")
            return self._r(200, a)
        if metodo == "POST" and len(partes) == 3 and partes[0] == "projetos" and partes[2] in ("ligar", "desligar"):
            sid, liga = int(partes[1]), partes[2] == "ligar"
            feitos = []
            for a in self.e["ares"]:
                if a["projeto_id"] == sid and bool(a["ligado"]) != liga:
                    a["ligado"] = liga
                    feitos.append(a["id"])
                    self._registrar(a, "ligou" if liga else "desligou")
            return self._r(200, {("ligados" if liga else "desligados"): len(feitos), "falhas": []})
        if metodo == "POST" and len(partes) == 3 and partes[0] == "cenas" and partes[2] == "executar":
            return self._r(200, {"ok": True, "cena": int(partes[1])})
        return self._r(404, {"detail": f"Rota não simulada: {metodo} {caminho}"})

    @staticmethod
    def _r(status, valor):
        return status, json.dumps(valor, ensure_ascii=False).encode("utf-8"), {"Content-Type": "application/json"}


def simulador(escritorio=None):
    """Um cliente igual ao de verdade, com um escritório de exemplo na memória.

    Quatro ares em três salas; o ar marcado com `desconectar(id)` responde
    424, e a trava do compressor (409) também existe. Nada sai da máquina.
    """
    sim = _Simulador(escritorio)
    c = ClienteZynio("zyn_simulador", "https://simulador.zynio.local", 1.0, _transporte=sim)
    c.desconectar = lambda id_: sim.e["fora"].add(int(id_))
    c.reconectar = lambda id_: sim.e["fora"].discard(int(id_))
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
            "descrever": descrever,
            "ClienteZynio": ClienteZynio,
            # webhooks de saída
            "assinatura_webhook": assinatura_webhook,
            "conferir_webhook": conferir_webhook,
            "evento_de_webhook": evento_de_webhook,
            # ganchos
            "assinatura_gancho": assinatura_gancho,
            "gancho": gancho,
        }
