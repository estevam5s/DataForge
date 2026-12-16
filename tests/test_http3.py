# -*- coding: utf-8 -*-
"""HTTP/3 do Kiln: a criptografia contra os vetores OFICIAIS, e o protocolo
contra um cliente de outra implementação.

Criptografia escrita à mão só vale conferida por fora: cada peça aqui é
comparada com um vetor publicado (FIPS-197, NIST GCM, RFC 7748, RFC 9001)
ou verificada pelo OpenSSL. Conferir uma implementação contra ela mesma
não prova nada.

O teste de ponta a ponta usa o `aioquic` como cliente quando ele está
instalado — e pula quando não está: o DataForge não depende dele, e o CI
não o instala. Ele foi rodado na máquina de desenvolvimento.
"""

import os
import shutil
import subprocess
import sys

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)

from dataforge.stdlib import kiln_http3 as H       # noqa: E402
from dataforge.stdlib import quic_cripto as Q      # noqa: E402


# ═══ a criptografia, contra os vetores ═══

def test_aes128_fips197():
    chave = bytes.fromhex("000102030405060708090a0b0c0d0e0f")
    claro = bytes.fromhex("00112233445566778899aabbccddeeff")
    assert Q.AES128(chave).cifrar_bloco(claro).hex() == \
        "69c4e0d86a7b0430d8cdb78070b4c55a"


def test_gcm_caso_3_do_nist():
    chave = bytes.fromhex("feffe9928665731c6d6a8f9467308308")
    nonce = bytes.fromhex("cafebabefacedbaddecaf888")
    claro = bytes.fromhex(
        "d9313225f88406e5a55909c5aff5269a86a7a9531534f7da2e4c303d8a318a72"
        "1c3c0c95956809532fcf0e2449a6b525b16aedf5aa0de657ba637b391aafd255")
    esperado = (
        "42831ec2217774244b7221b784d0d49ce3aa212f2c02a4e035c17e2329aca12e"
        "21d514b25466931c7d8f6a5aac84aa051ba30b396a0aac973d58e091473f5985"
        "4d5c2af327cd64a62cf35abd2ba6fab4")
    gcm = Q.AESGCM(chave)
    assert gcm.cifrar(nonce, claro, b"").hex() == esperado
    assert gcm.decifrar(nonce, bytes.fromhex(esperado), b"") == claro


def test_gcm_recusa_um_bit_trocado():
    gcm = Q.AESGCM(bytes(16))
    selado = bytearray(gcm.cifrar(bytes(12), b"dados", b"aad"))
    selado[0] ^= 1
    with pytest.raises(ValueError):
        gcm.decifrar(bytes(12), bytes(selado), b"aad")
    with pytest.raises(ValueError):
        gcm.decifrar(bytes(12), gcm.cifrar(bytes(12), b"x", b"a"), b"b")


def test_x25519_rfc7748():
    escalar = bytes.fromhex(
        "a546e36bf0527c9d3b16154b82465edd62144c0ac1fc5a18506a2244ba449ac4")
    u = bytes.fromhex(
        "e6db6867583030db3594c1a424b15f7c726624ec26b3353b10a903a6d0ab1c4c")
    assert Q.x25519(escalar, u).hex() == \
        "c3da55379de9c6908e94ea4df28d084f32eccf03491c71f754b4075577a28552"
    a, pa = Q.x25519_par()
    b, pb = Q.x25519_par()
    assert Q.x25519(a, pb) == Q.x25519(b, pa)


def test_chaves_iniciais_rfc9001_apendice_a():
    dcid = bytes.fromhex("8394c8f03e515708")
    inicial = Q.hkdf_extrair(H.SAL_INICIAL, dcid)
    cliente = Q.hkdf_rotulo(inicial, b"client in", b"", 32)
    servidor = Q.hkdf_rotulo(inicial, b"server in", b"", 32)
    assert cliente.hex() == \
        "c00cf151ca5be075ed0ebfb5c80323c42d6b7db67881289af4008f1f6c357aea"
    for segredo, chave, iv, hp in (
            (cliente, "1f369613dd76d5467730efcbe3b1a22d",
             "fa044b2f42a3fd3b46fb255c", "9f50449e04a0e810283a1e9933adedd2"),
            (servidor, "cf3a5331653c364c88f0f379b6067e37",
             "0ac1493ca1905853b0bba03e", "c206b8d9b9f0f37644430b490eeaa314")):
        assert Q.hkdf_rotulo(segredo, b"quic key", b"", 16).hex() == chave
        assert Q.hkdf_rotulo(segredo, b"quic iv", b"", 12).hex() == iv
        assert Q.hkdf_rotulo(segredo, b"quic hp", b"", 16).hex() == hp


@pytest.mark.skipif(not shutil.which("openssl"), reason="sem openssl")
@pytest.mark.parametrize("gerar", [
    ["genpkey", "-algorithm", "RSA", "-pkeyopt", "rsa_keygen_bits:2048"],
    ["genpkey", "-algorithm", "EC", "-pkeyopt", "ec_paramgen_curve:P-256"],
])
def test_a_assinatura_e_aceita_pelo_openssl(tmp_path, gerar):
    """A assinatura do CertificateVerify, conferida por OUTRA implementação."""
    chave = tmp_path / "chave.pem"
    publica = tmp_path / "pub.pem"
    r = subprocess.run(["openssl", *gerar, "-out", str(chave)],
                       capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        pytest.skip(f"o openssl desta máquina não gera a chave: {r.stderr[-200:]}")
    subprocess.run(["openssl", "pkey", "-in", str(chave), "-pubout", "-out",
                    str(publica)], check=True, capture_output=True)
    privada = Q.chave_privada(chave.read_text(encoding="utf-8"))
    mensagem = b" " * 64 + b"TLS 1.3, server CertificateVerify\x00" + os.urandom(32)
    (tmp_path / "msg").write_bytes(mensagem)
    (tmp_path / "sig").write_bytes(privada.assinar(mensagem))
    comando = ["openssl", "dgst", "-sha256", "-verify", str(publica),
               "-signature", str(tmp_path / "sig")]
    if isinstance(privada, Q.ChaveRSA):
        comando[3:3] = ["-sigopt", "rsa_padding_mode:pss",
                        "-sigopt", "rsa_pss_saltlen:32"]
    r = subprocess.run(comando + [str(tmp_path / "msg")], capture_output=True,
                       text=True, encoding="utf-8", errors="replace")
    assert "Verified OK" in r.stdout, r.stdout + r.stderr


# ═══ o protocolo, peça por peça ═══

@pytest.mark.parametrize("v", [0, 37, 63, 64, 15293, 16383, 16384,
                               494878333, 2 ** 30, 151288809941952652])
def test_varint_ida_e_volta(v):
    assert H.ler_varint(H.varint(v), 0) == (v, len(H.varint(v)))


def test_qpack_ida_e_volta_e_a_tabela_estatica():
    assert len(H.ESTATICA) == 99
    campos = [(":status", "200"), ("content-type", "application/json"),
              ("x-proprio", "valor com acentuação"), ("set-cookie", "s=1")]
    assert H.qpack_decodificar(H.qpack_codificar(campos)) == campos


def test_qpack_recusa_a_tabela_dinamica():
    with pytest.raises(H.ErroQuic):
        H.qpack_decodificar(bytes([0x01, 0x00, 0x80]))


def test_o_pacote_selado_abre_com_as_chaves_do_outro_lado():
    """O servidor sela com as chaves dele; um cliente com as MESMAS
    derivações (as do Apêndice A) abre, e um bit trocado é recusado."""
    class _Falso:
        chave = None
        certificados = []
    con = H.Conexao(_Falso(), ("127.0.0.1", 1), os.urandom(8), os.urandom(8))
    pacote = con._selar(H.INICIAL, b"\x01" + bytes(30), [b"\x01"])
    # o "cliente" abre com as chaves de servidor do lado dele
    leitor = H.Conexao(_Falso(), ("127.0.0.1", 1), con.dcid_original,
                       con.cid_do_cliente)
    leitor.espacos[H.INICIAL].ler = leitor.espacos[H.INICIAL].escrever
    recebidos = []
    leitor._quadros = lambda espaco, dados: recebidos.append(bytes(dados))
    leitor._pacote_longo(pacote, 0)
    assert recebidos and recebidos[0].startswith(b"\x01")
    estragado = bytearray(pacote)
    estragado[-1] ^= 1
    recebidos.clear()
    leitor.espacos[H.INICIAL].recebidos.clear()
    leitor._pacote_longo(bytes(estragado), 0)
    assert not recebidos


def test_http3_exige_https_antes(tmp_path):
    from dataforge.errors import DataForgeError
    from dataforge.stdlib.kiln_https import ligar_http3

    class _App:
        config = {}
    with pytest.raises(DataForgeError) as erro:
        ligar_http3(_App())
    assert "HTTPS" in str(erro.value)


# ═══ de ponta a ponta, contra o aioquic ═══

def _par(tmp_path, ec=False):
    if not shutil.which("openssl"):
        pytest.skip("sem openssl")
    chave, cert = tmp_path / "chave.pem", tmp_path / "cert.pem"
    gerar = (["genpkey", "-algorithm", "EC", "-pkeyopt", "ec_paramgen_curve:P-256"]
             if ec else ["genpkey", "-algorithm", "RSA", "-pkeyopt",
                         "rsa_keygen_bits:2048"])
    subprocess.run(["openssl", *gerar, "-out", str(chave)], check=True,
                   capture_output=True)
    subprocess.run(["openssl", "req", "-x509", "-key", str(chave), "-out",
                    str(cert), "-days", "1", "-subj", "/CN=localhost"],
                   check=True, capture_output=True)
    return str(cert), str(chave)


_CLIENTE = r'''
import asyncio, ssl, sys, json
from aioquic.asyncio import connect
from aioquic.asyncio.protocol import QuicConnectionProtocol
from aioquic.quic.configuration import QuicConfiguration
from aioquic.h3.connection import H3Connection, H3_ALPN
from aioquic.h3.events import HeadersReceived, DataReceived

class P(QuicConnectionProtocol):
    def __init__(s, *a, **k):
        super().__init__(*a, **k)
        s.h3 = H3Connection(s._quic); s.res = {}; s.fut = {}
    def quic_event_received(s, ev):
        for e in s.h3.handle_event(ev):
            r = s.res.setdefault(e.stream_id, {"h": [], "b": b""})
            if isinstance(e, HeadersReceived): r["h"] = e.headers
            elif isinstance(e, DataReceived): r["b"] += e.data
            if getattr(e, "stream_ended", False): s.fut[e.stream_id].set_result(r)
    async def pedir(s, metodo, caminho, corpo=b""):
        sid = s._quic.get_next_available_stream_id()
        s.h3.send_headers(sid, [(b":method", metodo.encode()), (b":scheme", b"https"),
                                (b":authority", b"localhost"), (b":path", caminho.encode())],
                          end_stream=not corpo)
        if corpo: s.h3.send_data(sid, corpo, end_stream=True)
        s.fut[sid] = asyncio.get_event_loop().create_future(); s.transmit()
        r = await asyncio.wait_for(s.fut[sid], 20)
        return {"h": {a.decode(): b.decode() for a, b in r["h"]},
                "b": r["b"].decode("utf-8", "replace")}

async def main(porta):
    cfg = QuicConfiguration(is_client=True, alpn_protocols=H3_ALPN)
    cfg.verify_mode = ssl.CERT_NONE
    async with connect("127.0.0.1", porta, configuration=cfg, create_protocol=P) as p:
        varios = await asyncio.gather(*[p.pedir("GET", f"/oi?nome=n{i}") for i in range(20)])
        post = await p.pedir("POST", "/eco", b"x" * 50000)
        print(json.dumps({"varios": varios, "post": post}))
asyncio.run(main(int(sys.argv[1])))
'''


@pytest.mark.parametrize("ec", [False, True], ids=["rsa", "ec-p256"])
def test_uma_rota_do_kiln_responde_por_http3(tmp_path, ec):
    pytest.importorskip("aioquic")
    import json
    from dataforge.interpreter import Interpreter
    from dataforge.lexer import tokenize
    from dataforge.parser import parse
    cert, chave = _par(tmp_path, ec)
    fonte = f'''
adopt Kiln
server loja on 0:
    route GET "/oi":
        respond text $"olá {{query["nome"] ?? "mundo"}}"
    route POST "/eco":
        respond json {{"tamanho": len(body ?? "")}}
Kiln.https(loja, {cert!r}, {chave!r})
Kiln.http3(loja)
porta := Kiln.serve(loja, 0)
'''.replace("'", '"')
    interp = Interpreter()
    interp.run(parse(tokenize(fonte, "h3.df"), "h3.df"))
    porta = interp.global_env.get("porta")
    app = interp.global_env.get("loja")
    try:
        (tmp_path / "cliente.py").write_text(_CLIENTE, encoding="utf-8")
        r = subprocess.run([sys.executable, str(tmp_path / "cliente.py"), str(porta)],
                           capture_output=True, text=True, encoding="utf-8",
                           timeout=120)
        assert r.returncode == 0, r.stderr[-2000:]
        saida = json.loads(r.stdout)
        assert [v["b"] for v in saida["varios"]] == [f"olá n{i}" for i in range(20)]
        assert saida["varios"][0]["h"][":status"] == "200"
        assert saida["varios"][0]["h"]["alt-svc"] == f'h3=":{porta}"; ma=86400'
        assert json.loads(saida["post"]["b"]) == {"tamanho": 50000}
    finally:
        app.servidor.shutdown()
        app.servidor.server_close()
