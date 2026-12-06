"""HTTPS e HTTP/2 no Kiln.

O HPACK é conferido contra os VETORES da RFC 7541 (Apêndice C) — não
contra ele mesmo — e o servidor contra clientes de verdade: o 'ssl' do
Python para HTTP/1.1 sobre TLS, e o 'curl' (com nghttp2) para HTTP/2,
quando a máquina tem.
"""
import json
import os
import shutil
import socket
import ssl
import subprocess
import time
import http.client

import pytest

from dataforge.stdlib import kiln_http2 as H
from dataforge.stdlib.kiln import ArcaneKiln, App


# ── HPACK: os vetores da RFC 7541 ──────────────────────────────

def test_huffman_do_exemplo_da_rfc():
    # C.4.1: "www.example.com" em Huffman
    assert H.huffman_codificar(b"www.example.com").hex() == "f1e3c2e5f23a6ba0ab90f4ff"
    assert H.huffman_decodificar(bytes.fromhex("f1e3c2e5f23a6ba0ab90f4ff")) == b"www.example.com"


def test_huffman_ida_e_volta_de_todos_os_bytes():
    todos = bytes(range(256)) * 3
    assert H.huffman_decodificar(H.huffman_codificar(todos)) == todos


def test_pedidos_da_rfc_com_tabela_dinamica():
    # C.4.1, C.4.2 e C.4.3: três pedidos na MESMA conexão; o segundo e o
    # terceiro dependem do que o primeiro pôs na tabela dinâmica.
    d = H.Decodificador()
    assert d.decodificar(bytes.fromhex("828684418cf1e3c2e5f23a6ba0ab90f4ff")) == [
        (":method", "GET"), (":scheme", "http"), (":path", "/"),
        (":authority", "www.example.com")]
    assert d.decodificar(bytes.fromhex("828684be5886a8eb10649cbf")) == [
        (":method", "GET"), (":scheme", "http"), (":path", "/"),
        (":authority", "www.example.com"), ("cache-control", "no-cache")]
    assert d.decodificar(bytes.fromhex(
        "828785bf408825a849e95ba97d7f8925a849e95bb8e8b4bf")) == [
        (":method", "GET"), (":scheme", "https"), (":path", "/index.html"),
        (":authority", "www.example.com"), ("custom-key", "custom-value")]


def test_codificar_e_decodificar_concordam():
    cabecalhos = [(":status", "200"), ("content-type", "application/json"),
                  ("x-texto", "olá, ação"), ("set-cookie", "a=1; Path=/")]
    assert H.Decodificador().decodificar(H.codificar(cabecalhos)) == cabecalhos


def test_hpack_malformado_e_erro_de_compressao():
    with pytest.raises(H.ErroH2):
        H.Decodificador().decodificar(bytes([0x80]))      # índice 0
    with pytest.raises(H.ErroH2):
        H.Decodificador().decodificar(bytes([0xff, 0x80]))  # inteiro truncado


# ── o servidor de verdade ──────────────────────────────────────

@pytest.fixture
def certificado(tmp_path):
    if not shutil.which("openssl"):
        pytest.skip("sem openssl para gerar o certificado de teste")
    return ArcaneKiln._certificado_local(str(tmp_path / "certs"))


def _subir(app, tls=None):
    if tls:
        ArcaneKiln._https(app, tls["certificado"], tls["chave"])
    porta = ArcaneKiln._serve(app, 0)
    time.sleep(0.2)
    return porta


def _app_com_rotas():
    from dataforge.stdlib.kiln import resposta
    app = App("loja")
    app.rota("GET", "/", lambda req: resposta("olá, com cadeado", 200))
    app.rota("GET", "/grande", lambda req: resposta("x" * 200000, 200))
    app.rota("POST", "/eco", lambda req: resposta({"recebi": req["body"]}, 201))
    return app


def _tem_rotas():
    return hasattr(App, "rota")


@pytest.mark.skipif(not _tem_rotas(), reason="App sem 'adicionar'")
def test_https_responde_em_http1(certificado):
    app = _app_com_rotas()
    porta = _subir(app, certificado)
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    conn = http.client.HTTPSConnection("127.0.0.1", porta, context=ctx, timeout=10)
    conn.request("GET", "/")
    r = conn.getresponse()
    assert r.status == 200 and r.read().decode() == "olá, com cadeado"
    ArcaneKiln._stop(app)


@pytest.mark.skipif(not _tem_rotas(), reason="App sem 'adicionar'")
def test_https_oferece_h2_pelo_alpn(certificado):
    app = _app_com_rotas()
    porta = _subir(app, certificado)
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    ctx.set_alpn_protocols(["h2", "http/1.1"])
    with socket.create_connection(("127.0.0.1", porta), timeout=10) as bruto:
        with ctx.wrap_socket(bruto, server_hostname="localhost") as s:
            assert s.selected_alpn_protocol() == "h2"
    ArcaneKiln._stop(app)


def _curl_http2():
    curl = shutil.which("curl")
    if not curl:
        return None
    versao = subprocess.run([curl, "--version"], capture_output=True,
                            text=True, encoding="utf-8").stdout
    return curl if "HTTP2" in versao or "nghttp2" in versao else None


@pytest.mark.skipif(not _tem_rotas() or not _curl_http2(),
                    reason="sem curl com HTTP/2")
def test_http2_de_ponta_a_ponta_com_curl(certificado):
    app = _app_com_rotas()
    porta = _subir(app, certificado)
    curl = _curl_http2()
    base = f"https://127.0.0.1:{porta}"

    def pedir(*args):
        r = subprocess.run([curl, "-sk", "--http2", "-w", "\n%{http_version} %{http_code}",
                            *args], capture_output=True, text=True,
                           encoding="utf-8", timeout=30)
        corpo, _, fim = r.stdout.rpartition("\n")
        return corpo, fim

    corpo, fim = pedir(base + "/")
    assert corpo == "olá, com cadeado" and fim == "2 200"
    corpo, fim = pedir("-X", "POST", "-H", "content-type: application/json",
                       "-d", '{"a": 1}', base + "/eco")
    assert json.loads(corpo) == {"recebi": {"a": 1}} and fim == "2 201"
    # maior que a janela inicial de 64 KB: só chega inteiro se o controle
    # de fluxo (WINDOW_UPDATE) funcionar
    corpo, fim = pedir(base + "/grande")
    assert len(corpo) == 200000 and fim == "2 200"
    ArcaneKiln._stop(app)


@pytest.mark.skipif(not _tem_rotas() or not _curl_http2(),
                    reason="sem curl com HTTP/2")
def test_h2c_com_conhecimento_previo_e_http1_na_mesma_porta():
    app = _app_com_rotas()
    porta = _subir(app)
    curl = _curl_http2()
    url = f"http://127.0.0.1:{porta}/"
    for opcao, versao in (("--http2-prior-knowledge", "2"), ("--http1.1", "1")):
        r = subprocess.run([curl, "-s", opcao, "-w", "\n%{http_version}", url],
                           capture_output=True, text=True, encoding="utf-8",
                           timeout=30)
        corpo, _, v = r.stdout.rpartition("\n")
        assert corpo == "olá, com cadeado" and v.split(".")[0] == versao
    ArcaneKiln._stop(app)


def test_certificado_que_nao_existe_e_recusado_na_hora():
    from dataforge.errors import ValueError_
    with pytest.raises(ValueError_):
        ArcaneKiln._https(App("x"), "/nao/existe.pem", "/nao/existe-chave.pem")
