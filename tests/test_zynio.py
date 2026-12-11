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
    assert a["ligado"] == 1 and a["temperatura"] == 22
    assert Z["descrever"](a) == "frio em 22°"
    assert z.desligar_sala(1) == {"desligados": 2, "falhas": []}
    # o texto da ação é o que a API grava ("Desligar", "Ligar: Frio 22° · …")
    assert z.atividade()[0]["acao"] == "Desligar"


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
    assert linhas == ["424", "Transmissor offline: o comando não chegou ao ar."]


def test_um_programa_df_lista_filtra_e_comanda():
    linhas = _rodar(
        'adopt Arcane.Zynio as Zynio\n'
        'z := Zynio.simulador()\n'
        'z.ligar(z.procurar("reunião")["id"], 21)\n'
        'ligados := z.ares() >> sift a: a["ligado"]\n'
        'cycle a in ligados:\n'
        '    out $"{a[\'nome\']}: {Zynio.descrever(a)}"\n')
    assert linhas == ["Ar do escritório: frio em 23°", "Ar da reunião: frio em 21°", "Ar dos devs: seco em 25°"]


# ── O simulador tem a forma da API de verdade ───────────────────
#
# Um dublê com outros nomes de campo aprova o programa que quebra no
# escritório: o exemplo '04-relatorio' lia l['aparelho'], que só o
# simulador tinha, e imprimia '-' no lugar do nome de cada ar contra a
# API real. Os campos abaixo foram conferidos contra app.zynio.com.br.

CAMPOS_DA_ATIVIDADE = {"id", "quando", "aparelho_id", "aparelho_nome", "origem",
                       "acao", "ok", "detalhe", "usuario_id", "usuario"}


def test_a_linha_da_atividade_tem_os_campos_da_api():
    z = Z["simulador"]()
    z.ligar(2, 21, "frio")
    linha = z.atividade()[0]
    assert set(linha) == CAMPOS_DA_ATIVIDADE
    assert linha["aparelho_nome"] == "Ar do diretor"
    assert linha["acao"] == "Ligar: Frio 21° · ventilação auto"


def test_a_atividade_aplica_os_filtros_da_api():
    z = Z["simulador"]()
    z.ligar(2)
    z.desligar(1)
    z.desconectar(3)
    with pytest.raises(Exception):
        z.ligar(3)
    assert [l["aparelho_id"] for l in z.atividade(10, 2)] == [2]
    assert [l["aparelho_id"] for l in z.atividade(10, falhas=True)] == [3]
    assert len(z.atividade(10, busca="diretor")) == 1
    assert len(z.atividade(1)) == 1
    assert z.atividade(10, de=10**10) == []


def test_limites_da_atividade_e_das_falhas_sao_os_da_api():
    z = Z["simulador"]()
    for ruim in (0, 501):
        with pytest.raises(Exception, match="1 a 500"):
            z.atividade(ruim)
    with pytest.raises(Exception, match="1 a 90"):
        z.falhas(91)


def test_falhas_agrupa_e_usa_a_dica_da_api():
    z = Z["simulador"]()
    z.desconectar(1)
    for _ in range(2):
        with pytest.raises(Exception):
            z.desligar(1)
    f = z.falhas(7)
    assert f["total"] == 2 and len(f["grupos"]) == 1
    g = f["grupos"][0]
    assert g["vezes"] == 2 and g["ares"] == ["Ar do escritório"]
    # a mesma tabela de DICAS_FALHA do backend: "offline" -> transmissores
    assert g["rota"] == "/transmissores"


def test_ligado_desde_e_hub_online_acompanham_o_estado():
    z = Z["simulador"]()
    assert z.ar(1)["ligado_desde"] and z.ar(2)["ligado_desde"] is None
    z.ligar(2)
    assert z.ar(2)["ligado_desde"]
    z.desligar(1)
    assert z.ar(1)["ligado_desde"] is None
    z.desconectar(4)
    assert z.ar(4)["hub_online"] == 0
    z.reconectar(4)
    assert z.ar(4)["hub_online"] == 1


def test_ultima_ligada_acha_quem_ligou():
    z = Z["simulador"]()
    assert z.ultima_ligada(2) is None
    z.ligar(2)
    assert z.ultima_ligada(2)["aparelho_nome"] == "Ar do diretor"


def test_o_painel_traz_os_totais_da_api():
    z = Z["simulador"]()
    t = z.painel()["totais"]
    assert set(t) == {"aparelhos", "ligados", "hubs", "hubs_online", "agendamentos",
                      "comandos_24h", "falhas_24h"}
    assert t["aparelhos"] == 4 and t["ligados"] == 2


def test_o_mcp_do_simulador_responde_como_o_servidor():
    z = Z["simulador"]()
    nomes = [f["name"] for f in z.ferramentas()]
    assert nomes == ["listar_ares", "ver_ar", "ligar_ar", "desligar_ar", "listar_salas"]
    assert len(z.chamar("listar_ares")) == 4
    assert z.chamar("ligar_ar", {"aparelho_id": 2, "temperatura": 20})["temperatura"] == 20
    with pytest.raises(Exception, match="HTTP 404"):
        z.chamar("ver_ar", {"aparelho_id": 99})
    with pytest.raises(Exception, match="Ferramenta desconhecida"):
        z.chamar("temporizador")


def test_o_simulador_diz_que_e_simulador():
    z = Z["simulador"]()
    assert z.simulado is True
    assert "simulador" in repr(z) and "com chave" not in repr(z)
    assert Z["cliente"]("zyn_" + "a" * 43).simulado is False


def test_do_ambiente_escolhe_pela_variavel(monkeypatch):
    monkeypatch.delenv("ZYNIO_CHAVE", raising=False)
    assert Z["do_ambiente"]().simulado is True
    monkeypatch.setenv("ZYNIO_CHAVE", "zyn_" + "b" * 43)
    z = Z["do_ambiente"]()
    assert z.simulado is False and z.base == Z["BASE"]


def test_a_varredura_acha_as_chaves_do_zynio():
    from dataforge.stdlib.arcane_seguranca import _PADROES
    import re
    corpo = "x" * 43
    for prefixo in ("zyn_", "zgh_", "zws_"):
        assert any(re.search(r, f'chave := "{prefixo}{corpo}"') for _, r, _ in _PADROES), prefixo
    # o texto de exemplo da própria API do Zynio não é segredo
    for inocente in ("zgh_cole_o_token_do_gancho", "zyn_simulador", "zws_exemplo"):
        assert not any(n.startswith("Zynio") and re.search(r, inocente) for n, r, _ in _PADROES), inocente


def test_ligado_e_inteiro_como_na_api():
    """A API devolve 0/1; um booleano no simulador mudaria o 'is' da linguagem."""
    z = Z["simulador"]()
    assert {a["ligado"] for a in z.ares()} == {0, 1}
    assert z.ligar(2)["ligado"] == 1 and type(z.ar(2)["ligado"]) is int
    assert z.desligar_sala(1) and z.ar(1)["ligado"] == 0


def test_o_escritorio_proprio_e_completado():
    z = Z["simulador"]({"salas": [{"id": 9, "nome": "Loja"}],
                        "ares": [{"id": 5, "nome": "Ar da loja", "projeto_id": 9}]})
    a = z.ar(5)
    assert a["projeto_nome"] == "Loja" and a["temp_min"] == 16 and a["ligado"] == 0
    assert z.ligar(5, 20)["temperatura"] == 20
    with pytest.raises(Exception, match="precisa de 'nome'"):
        Z["simulador"]({"ares": [{"id": 1}]})


# ── 1.x: transmissores, agenda, dispositivos, relatórios e coleção ─────
# Os formatos foram conferidos contra a API de produção (só leitura) em
# 11/12/2026: /hubs, /dispositivos (envelopado em "dispositivos"),
# /relatorios/exportar?formato=csv (um .zip com 20 tabelas), /temporizadores.

def test_transmissores_agrupam_os_ares_e_mostram_quem_responde_junto():
    z = Z["simulador"]()
    hubs = {t["id"]: t for t in z.transmissores()}
    assert hubs["sim1"]["aparelhos"] == 2 and hubs["sim1"]["juntos"] == [[1, 2]]
    assert z.transmissor("reunião")["id"] == "sim2"
    with pytest.raises(Exception, match="nenhum transmissor"):
        z.transmissor("garagem")


def test_transmissor_fora_da_rede_aparece_fora_e_falha_no_todos():
    z = Z["simulador"]()
    z.desconectar(1)
    t = z.transmissor("sim1")
    assert t["online"] == 0 and t["problema"]
    r = z.todos_do_transmissor("sim1", False)
    assert r["feitos"] == [2] and r["falhas"][0]["id"] == 1
    assert z.testar_transmissor("sim1")["etapa"] == "rede"
    assert z.testar_transmissor("sim3")["ok"] is True


def test_temporizador_valida_e_substitui_o_anterior():
    z = Z["simulador"]()
    z.temporizador(1, 30)
    z.temporizador(1, 60, ligado=True, temperatura=22)
    lista = z.temporizadores()
    assert len(lista) == 1 and lista[0]["acao"] == {"ligado": True, "temperatura": 22}
    for ruim in (0, 1441):
        with pytest.raises(Exception, match="1 a 1440"):
            z.temporizador(1, ruim)
    z.cancelar_temporizador(1)
    assert z.temporizadores() == []


def test_agenda_valida_antes_de_enviar_e_faz_o_ciclo_completo():
    z = Z["simulador"]()
    g = z.criar_agendamento(1, "Entrada", [5, 1, 1], "08:00", True, "frio", 23)
    item = z.agendamentos()[0]
    assert item["dias"] == [1, 5] and item["acao"] == {"ligado": True, "modo": "frio", "temperatura": 23}
    z.editar_agendamento(g["id"], 1, "Entrada", [1], "07:30", False)
    assert z.agendamentos()[0]["hora"] == "07:30" and z.agendamentos()[0]["acao"] == {"ligado": False}
    z.apagar_agendamento(g["id"])
    assert z.agendamentos() == []
    for args, erro in ((([7], "08:00"), "0 \\(domingo\\)"), (([1], "8h"), "HH:MM"), (([], "08:00"), "0 \\(domingo\\)")):
        with pytest.raises(Exception, match=erro):
            z.criar_agendamento(1, "x", *args)


def test_dispositivos_por_tipo_e_comandos_validados():
    z = Z["simulador"]()
    assert [d["nome"] for d in z.dispositivos("luz")] == ["Luz do escritório", "Luz dos devs"]
    assert z.comandar(2, "cena", cena="apresentacao")["resumo"]["brilho"] == 25
    assert z.comandar(3, "posicao", 30)["resumo"]["posicao"] == 30
    with pytest.raises(Exception, match="não é possível pela API"):
        z.comandar(5, "destrancar")
    with pytest.raises(Exception, match="0 a 100"):
        z.comandar(1, "brilho", 101)
    with pytest.raises(Exception, match="#RRGGBB"):
        z.comandar(1, "cor", cor="azul")
    with pytest.raises(Exception, match="tipo 'tv'"):
        z.dispositivos("tv")
    # a ação existe, mas não vale para o tipo: quem recusa é a API (400)
    with pytest.raises(Exception, match="400"):
        z.comandar(4, "brilho", 50)


def test_relatorio_csv_e_um_zip_de_tabelas_como_no_zynio(tmp_path):
    z = Z["simulador"]()
    t = z.tabelas_relatorio(7)
    assert {"resumo", "aparelhos", "projetos"} <= set(t)
    assert t["aparelhos"][0][:3] == ["Aparelho", "Projeto", "Comandos"]
    with pytest.raises(Exception, match="relatorio.zip"):
        z.exportar_relatorio("csv")
    caminho = z.exportar_relatorio("csv", 7, str(tmp_path / "r.zip"))
    assert open(caminho, "rb").read(2) == b"PK"
    assert z.exportar_relatorio("md", 7).startswith("| Aparelho")
    assert z.relatorio(7)["resumo"]["aparelhos"] == 4


def test_colecao_encadeia_respostas_e_mantem_o_tipo():
    z = Z["simulador"]()
    c = Z["colecao"](z)
    c.ambiente("Calor", {"t": 21}).usar("Calor")
    c.requisicao("Lista", "GET", "/aparelhos")
    c.requisicao("Ligar", "POST", "/aparelhos/{% resposta 'Lista', '$[1].id' %}/estado",
                 {"ligado": True, "temperatura": "{{ _.t }}", "nota": "id {% resposta 'Lista', '$[1].id' %}"})
    m = c.montar("Ligar")
    assert m["caminho"] == "/aparelhos/2/estado"
    assert m["corpo"]["temperatura"] == 21 and m["corpo"]["nota"] == "id 2"
    assert c.enviar("Ligar")["corpo"]["temperatura"] == 21
    assert [h["nome"] for h in c.historico()] == ["Lista", "Ligar"]
    assert "$ZYNIO_CHAVE" in c.curl("Ligar") and "zyn_" not in c.curl("Ligar")
    copia = Z["colecao"](z).importar(c.exportar())
    assert copia.montar("Ligar")["caminho"] == "/aparelhos/2/estado"


def test_colecao_recusa_variavel_ausente_e_ciclo():
    z = Z["simulador"]()
    c = Z["colecao"](z)
    c.requisicao("A", "GET", "/aparelhos/{{ _.nada }}")
    with pytest.raises(Exception, match="'nada' não existe"):
        c.montar("A")
    c.requisicao("B", "GET", "/aparelhos/{% resposta 'C', '$.id' %}")
    c.requisicao("C", "GET", "/aparelhos/{% resposta 'B', '$.id' %}")
    with pytest.raises(Exception, match="depende de si mesma"):
        c.enviar("B")
    assert Z["caminho_json"]({"a": [{"b": 7}]}, "$.a[0].b") == 7
    assert Z["caminho_json"]([1, 2, 3], "$.length") == 3


def test_colecao_pronta_tem_a_pasta_controle_do_ar():
    c = Z["colecao"](Z["simulador"](), pronta=True)
    nomes = [r["nome"] for r in c.requisicoes()]
    assert "Desligar em 30 min" in nomes and "Transmissores" in nomes
    assert c.enviar("Transmissores")["status"] == 200
