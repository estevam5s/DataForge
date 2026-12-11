"""Arcane.Zynio — a API do Zynio, contra o que é de verdade.

As assinaturas são conferidas contra **vetores gerados pelo código do
próprio Zynio** (`api_externa._assinar` e o conferidor de ganchos):
comparar a implementação com ela mesma não prova nada. O cliente é
testado contra um servidor HTTP local que responde como a API (Bearer,
`/api`, `{"detail": …}`, 409/424/429 com Retry-After, MCP em JSON-RPC),
e o simulador é conferido pelos mesmos caminhos do cliente de verdade.
"""
import http.server
import json
import os
import sys
import threading

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)

from dataforge.stdlib import get_module  # noqa: E402

Z = get_module("Arcane.Zynio")


# ── Webhooks de saída ───────────────────────────────────────────

CORPO = '{"evento":"ar.ligado","dados":{"aparelho_id":8}}'
VETOR = "t=1765400000,v1=d9d593dfda9754568ce5a10d2ab8416e3ac59efee031e4f1e151d5321d8d3fc9"


def test_a_assinatura_bate_com_o_vetor_do_zynio():
    assert Z["assinatura_webhook"]("zws_teste", CORPO, 1765400000) == VETOR


def test_conferir_aceita_dentro_do_prazo_e_recusa_velha():
    assert Z["conferir_webhook"]("zws_teste", CORPO, VETOR, 300, 1765400100)
    # reenviada 10 minutos depois: a mesma assinatura não serve mais
    assert not Z["conferir_webhook"]("zws_teste", CORPO, VETOR, 300, 1765400600)


def test_corpo_alterado_segredo_errado_ou_sem_cabecalho_nao_confere():
    assert not Z["conferir_webhook"]("zws_teste", CORPO.replace("8", "9"), VETOR, 300, 1765400000)
    assert not Z["conferir_webhook"]("outro", CORPO, VETOR, 300, 1765400000)
    assert not Z["conferir_webhook"]("zws_teste", CORPO, "", 300, 1765400000)
    assert not Z["conferir_webhook"]("zws_teste", CORPO, "t=abc,v1=00", 300, 1765400000)
    assert not Z["conferir_webhook"]("", CORPO, VETOR, 300, 1765400000)


def test_um_vault_no_lugar_do_corpo_e_recusado_com_o_motivo():
    with pytest.raises(Exception) as e:
        Z["assinatura_webhook"]("s", {"evento": "x"})
    assert "BYTES" in str(e.value.nota)


def test_evento_de_webhook_devolve_evento_entrega_e_dados():
    corpo = json.dumps({"evento": "ar.desligado", "criado_em": 1, "dados": {"aparelho_id": 3}})
    cab = {"x-zynio-assinatura": Z["assinatura_webhook"]("seg", corpo), "X-Zynio-Entrega": "ent_42"}
    ev = Z["evento_de_webhook"](cab, corpo.encode(), "seg")
    assert ev == {"evento": "ar.desligado", "entrega": "ent_42", "criado_em": 1, "dados": {"aparelho_id": 3}}


def test_evento_de_webhook_forjado_e_recusado_com_401():
    with pytest.raises(Exception) as e:
        Z["evento_de_webhook"]({"X-Zynio-Assinatura": "t=1,v1=00"}, CORPO, "seg")
    assert e.value.status == 401
    with pytest.raises(Exception) as e:
        Z["evento_de_webhook"]({}, CORPO, "seg")
    assert "não trouxe" in e.value.nota


# ── Ganchos ─────────────────────────────────────────────────────

def test_a_assinatura_do_gancho_bate_com_o_conferidor_do_zynio():
    assert Z["assinatura_gancho"]("zws_gancho", b'{"ligado":true}') == \
        "sha256=82a2853c7b52767378c25dbe8a55fb4c2026a99873bb5421160e6d2a80d9b64a"


def test_gancho_assina_os_mesmos_bytes_que_manda():
    visto = {}

    def transporte(metodo, url, cab, dados, prazo):
        visto.update(metodo=metodo, url=url, cab=cab, dados=dados)
        return 200, b'{"ok": true}', {}

    r = Z["gancho"]("zgh_abc", {"ligado": True}, "zws_gancho", _transporte=transporte)
    assert r == {"ok": True}
    assert visto["url"] == "https://app.zynio.com.br/api/ganchos/zgh_abc"
    assert visto["dados"] == b'{"ligado":true}'
    assert visto["cab"]["X-Zynio-Assinatura"] == Z["assinatura_gancho"]("zws_gancho", visto["dados"])


def test_gancho_sem_prefixo_e_recusado_antes_da_rede():
    with pytest.raises(Exception) as e:
        Z["gancho"]("abc", {}, _transporte=lambda *a: pytest.fail("não devia pedir"))
    assert "zgh_" in str(e.value)


# ── O cliente contra um servidor HTTP local ─────────────────────

class _ApiFalsa(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _responder(self, status, valor, extra=None):
        b = json.dumps(valor).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def _corpo(self):
        n = int(self.headers.get("Content-Length") or 0)
        return json.loads(self.rfile.read(n) or b"{}")

    def do_GET(self):  # noqa: N802
        self.server.vistos.append(("GET", self.path, self.headers.get("Authorization")))
        if self.headers.get("Authorization") != "Bearer zyn_certa":
            return self._responder(401, {"detail": "Chave de API inválida."})
        if self.path == "/api/aparelhos":
            return self._responder(200, [{"id": 8, "nome": "Ar do diretor", "ligado": False},
                                         {"id": 9, "nome": "Ar servidor", "ligado": True, "modo": "frio", "temperatura": 22},
                                         {"id": 10, "nome": "Ar Servidor 2", "ligado": False}])
        if self.path.startswith("/api/atividade"):
            return self._responder(200, [{"path": self.path}])
        self._responder(404, {"detail": "Não encontrado."})

    def do_POST(self):  # noqa: N802
        corpo = self._corpo()
        self.server.vistos.append(("POST", self.path, corpo))
        if self.path == "/api/aparelhos/8/estado":
            return self._responder(200, {"id": 8, "nome": "Ar do diretor", **corpo})
        if self.path == "/api/aparelhos/9/estado":
            return self._responder(409, {"detail": "Trava de segurança: espere 5 minutos."})
        if self.path == "/api/aparelhos/10/estado":
            return self._responder(424, {"detail": "O agente do escritório não respondeu."})
        if self.path == "/api/aparelhos/11/estado":
            return self._responder(429, {"detail": "Limite de pedidos."}, {"Retry-After": "17"})
        if self.path == "/api/mcp":
            if corpo["method"] == "tools/list":
                return self._responder(200, {"jsonrpc": "2.0", "id": corpo["id"], "result": {"tools": [{"name": "listar_ares"}]}})
            if corpo["params"]["name"] == "quebrada":
                return self._responder(200, {"jsonrpc": "2.0", "id": corpo["id"],
                                             "result": {"content": [{"type": "text", "text": "HTTP 403: sem permissão"}], "isError": True}})
            return self._responder(200, {"jsonrpc": "2.0", "id": corpo["id"],
                                         "result": {"content": [{"type": "text", "text": "{}"}], "structuredContent": {"ok": True, "args": corpo["params"]["arguments"]}}})
        self._responder(404, {"detail": "Não encontrado."})


@pytest.fixture
def api():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _ApiFalsa)
    srv.vistos = []
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    yield srv, f"http://127.0.0.1:{srv.server_address[1]}"
    srv.shutdown()


def test_manda_bearer_e_poe_o_api_na_frente(api):
    srv, base = api
    z = Z["cliente"]("zyn_certa", base)
    assert [a["id"] for a in z.ares()] == [8, 9, 10]
    assert srv.vistos[-1] == ("GET", "/api/aparelhos", "Bearer zyn_certa")
    assert z.ultimo["status"] == 200


def test_a_chave_vem_do_ambiente(api, monkeypatch):
    srv, base = api
    monkeypatch.setenv("ZYNIO_CHAVE", "zyn_certa")
    assert len(Z["cliente"]("", base).ares()) == 3


def test_sem_chave_o_erro_diz_como_passar(api, monkeypatch):
    srv, base = api
    monkeypatch.delenv("ZYNIO_CHAVE", raising=False)
    with pytest.raises(Exception) as e:
        Z["cliente"]("", base).ares()
    assert e.value.status == 401 and "ZYNIO_CHAVE" in e.value.dica


def test_chave_que_nao_e_zyn_e_recusada_na_hora():
    with pytest.raises(Exception) as e:
        Z["cliente"]("eyJhbGciOi...")
    assert "zyn_" in str(e.value)


def test_cada_status_vira_a_dica_certa(api):
    srv, base = api
    z = Z["cliente"]("zyn_certa", base)
    casos = {9: (409, "compressor"), 10: (424, "agente"), 11: (429, "Retry-After: 17")}
    for aid, (status, trecho) in casos.items():
        with pytest.raises(Exception) as e:
            z.ligar(aid)
        assert e.value.status == status
        assert trecho in e.value.dica
    with pytest.raises(Exception) as e:
        Z["cliente"]("zyn_errada", base).ares()
    assert e.value.status == 401 and e.value.detalhe == "Chave de API inválida."


def test_ligar_manda_so_o_que_veio(api):
    srv, base = api
    z = Z["cliente"]("zyn_certa", base)
    z.ligar(8, 23, "FRIO")
    assert srv.vistos[-1] == ("POST", "/api/aparelhos/8/estado", {"ligado": True, "temperatura": 23, "modo": "frio"})
    z.desligar(8)
    assert srv.vistos[-1][2] == {"ligado": False}


def test_valores_invalidos_sao_recusados_sem_gastar_pedido(api):
    srv, base = api
    z = Z["cliente"]("zyn_certa", base)
    antes = len(srv.vistos)
    for args in [(8, 50), (8, 22.5), (8, 22, "gelado"), (8, None, None, "turbo")]:
        with pytest.raises(Exception):
            z.ligar(*args)
    with pytest.raises(Exception) as e:
        z.estado(8, {"temp": 20})
    assert "temp" in str(e.value)
    with pytest.raises(Exception):
        z.estado(8, {})
    assert len(srv.vistos) == antes


def test_procurar_recusa_o_ambiguo_e_prefere_o_exato(api):
    srv, base = api
    z = Z["cliente"]("zyn_certa", base)
    assert z.procurar("diretor")["id"] == 8
    assert z.procurar("ar servidor")["id"] == 9
    with pytest.raises(Exception) as e:
        z.procurar("servidor")
    assert "2 ares" in str(e.value)


def test_atividade_monta_a_consulta(api):
    srv, base = api
    z = Z["cliente"]("zyn_certa", base)
    r = z.atividade(5, 8, None, True)
    assert r[0]["path"] == "/api/atividade?limite=5&aparelho_id=8&falhas=1"


def test_mcp_lista_e_chama(api):
    srv, base = api
    z = Z["cliente"]("zyn_certa", base)
    assert z.ferramentas() == [{"name": "listar_ares"}]
    assert z.chamar("ligar_ar", {"aparelho_id": 8}) == {"ok": True, "args": {"aparelho_id": 8}}
    with pytest.raises(Exception) as e:
        z.chamar("quebrada")
    assert "403" in str(e.value)


def test_sem_servidor_o_erro_diz_a_url(monkeypatch):
    with pytest.raises(Exception) as e:
        Z["cliente"]("zyn_x", "http://127.0.0.1:9", 2).ares()
    assert "127.0.0.1:9" in str(e.value)


# ── O simulador ─────────────────────────────────────────────────

def test_simulador_responde_como_a_api_sem_rede():
    z = Z["simulador"]()
    assert len(z.ares()) == 4 and len(z.salas()) == 3
    a = z.ligar(2, 22)
    assert a["ligado"] is True and a["temperatura"] == 22
    assert Z["descrever"](a) == "frio em 22°"
    assert z.desligar_sala(1) == {"desligados": 2, "falhas": []}
    assert z.atividade()[0]["acao"] == "desligou"


def test_simulador_tem_424_422_e_a_trava_do_compressor():
    z = Z["simulador"]()
    z.desconectar(3)
    with pytest.raises(Exception) as e:
        z.ligar(3)
    assert e.value.status == 424
    z.reconectar(3)
    with pytest.raises(Exception) as e:
        z.ligar(3, 34)
    assert e.value.status == 422
    for _ in range(2):
        z.ligar(3)
        z.desligar(3)
    with pytest.raises(Exception) as e:
        z.ligar(3)
    assert e.value.status == 409


# ── Dentro da linguagem ─────────────────────────────────────────

def _rodar(codigo):
    from dataforge.lexer import Lexer
    from dataforge.parser import Parser
    from dataforge.interpreter import Interpreter
    import io
    import contextlib
    saida = io.StringIO()
    with contextlib.redirect_stdout(saida):
        Interpreter().run(Parser(Lexer(codigo).tokenize()).parse())
    return saida.getvalue().splitlines()


def test_o_erro_capturado_mostra_status_e_detalhe():
    linhas = _rodar(
        'adopt Arcane.Zynio as Zynio\n'
        'z := Zynio.simulador()\n'
        'z.desconectar(1)\n'
        'monitor:\n'
        '    z.desligar(1)\n'
        'handle e:\n'
        '    out e.status\n'
        '    out e.detalhe\n')
    assert linhas == ["424", "O transmissor deste ar não respondeu."]


def test_um_programa_df_lista_filtra_e_comanda():
    linhas = _rodar(
        'adopt Arcane.Zynio as Zynio\n'
        'z := Zynio.simulador()\n'
        'z.ligar(z.procurar("reunião")["id"], 21)\n'
        'ligados := z.ares() >> sift a: a["ligado"]\n'
        'cycle a in ligados:\n'
        '    out $"{a[\'nome\']}: {Zynio.descrever(a)}"\n')
    assert linhas == ["Ar do escritório: frio em 23°", "Ar da reunião: frio em 21°", "Ar dos devs: seco em 25°"]
