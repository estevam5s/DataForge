# -*- coding: utf-8 -*-
"""HTTP/3 para o Kiln: QUIC (RFC 9000/9001), TLS 1.3 por dentro, QPACK.

O HTTP/3 não corre sobre TCP: corre sobre o QUIC, que é UDP com as
garantias do TCP refeitas por cima — e com o TLS 1.3 embutido. O módulo
`ssl` do Python não serve aqui (ele só cifra um fluxo TCP inteiro), então
o aperto de mão e a proteção dos pacotes são feitos à mão, com as peças de
`quic_cripto.py`. A rota continua a mesma: o pedido passa por
`kiln.executar_pedido`, a MESMA função do HTTP/1.1 e do HTTP/2.

Como o navegador chega aqui: ele abre a página por HTTPS (TCP), lê o
cabeçalho `Alt-Svc: h3=":porta"` da resposta, e a partir dali tenta o
HTTP/3 na mesma porta, por UDP. Por isso o HTTP/3 exige o HTTPS ligado
(`Kiln.https`) — nenhum navegador fala HTTP/3 sem ter visto o anúncio.

O que existe:

- o aperto de mão do TLS 1.3 com X25519 e TLS_AES_128_GCM_SHA256, com
  certificado RSA (assinatura PSS) ou EC P-256;
- os três espaços de número de pacote, ACK com intervalos, retransmissão
  do que não foi confirmado (CRYPTO, STREAM, HANDSHAKE_DONE), controle de
  fluxo nos dois sentidos, negociação de versão e PATH_RESPONSE;
- HTTP/3 com SETTINGS, HEADERS, DATA e GOAWAY, e o QPACK só com a tabela
  ESTÁTICA (anunciamos tabela dinâmica de tamanho zero, que a RFC 9204
  permite e todo cliente aceita).

O que ficou de fora, de propósito, e o que acontece:

- **0-RTT e retomada de sessão**: o cliente faz o aperto de mão inteiro.
- **Troca de chave (key update)**: um cliente que a inicia perde a conexão
  e reabre; os clientes só a iniciam depois de muitos gigabytes.
- **Migração de conexão**: um cliente que troca de rede reabre.
- **SSE e streaming de resposta**: respondem 501 por HTTP/3; o HTTP/1.1 e
  o HTTP/2 continuam servindo os dois.
- **Controle de congestionamento**: não há (é uma rede local ou um
  serviço pequeno). Num link ruim, o recuo é só o da retransmissão.

E o aviso de `quic_cripto.py` vale aqui inteiro: é criptografia escrita à
mão, conferida por vetores oficiais, sem tempo constante. Para um serviço
exposto, termine o HTTP/3 num proxy.
"""

import hashlib
import hmac
import os
import select
import socket
import threading
import time

from . import quic_cripto as C

VERSAO_QUIC = 0x00000001
SAL_INICIAL = bytes.fromhex("38762cf7f55934b34d179ae6a4c80cadccbb7f0a")
TAMANHO_DO_CID = 8
DATAGRAMA = 1200
INICIAL, HANDSHAKE, APLICACAO = 0, 1, 2
_NOMES_DOS_ESPACOS = ("Initial", "Handshake", "1-RTT")

# HTTP/3 (RFC 9114)
H3_DATA, H3_HEADERS, H3_SETTINGS, H3_GOAWAY = 0x00, 0x01, 0x04, 0x07
H3_CONTROLE = 0x00
H3_SEM_ERRO, H3_ERRO_GERAL = 0x100, 0x101

# o que anunciamos ao cliente
_LIMITE_DE_DADOS = 16 * 1024 * 1024
_LIMITE_POR_STREAM = 4 * 1024 * 1024
_STREAMS = 1000
_OCIOSO = 30.0


class ErroQuic(Exception):
    """Erro de conexão: o servidor manda CONNECTION_CLOSE e esquece ela."""

    def __init__(self, codigo, motivo):
        super().__init__(motivo)
        self.codigo = codigo


# ═══ inteiros de tamanho variável (RFC 9000, 16) ═══

def ler_varint(dados, pos):
    primeiro = dados[pos]
    tamanho = 1 << (primeiro >> 6)
    valor = primeiro & 0x3F
    for i in range(1, tamanho):
        valor = (valor << 8) | dados[pos + i]
    return valor, pos + tamanho


def varint(v):
    if v < 0x40:
        return bytes([v])
    if v < 0x4000:
        return (v | 0x4000).to_bytes(2, "big")
    if v < 0x40000000:
        return (v | 0x80000000).to_bytes(4, "big")
    return (v | 0xC000000000000000).to_bytes(8, "big")


# ═══ as chaves de um sentido ═══

class _Chaves:
    def __init__(self, segredo):
        self.aead = C.AESGCM(C.hkdf_rotulo(segredo, b"quic key", b"", 16))
        self.iv = C.hkdf_rotulo(segredo, b"quic iv", b"", 12)
        self.hp = C.AES128(C.hkdf_rotulo(segredo, b"quic hp", b"", 16))

    def nonce(self, pn):
        return (int.from_bytes(self.iv, "big") ^ pn).to_bytes(12, "big")

    def mascara(self, amostra):
        return self.hp.cifrar_bloco(amostra)


def chaves_iniciais(dcid_original):
    """(do cliente, do servidor) para os pacotes Initial."""
    inicial = C.hkdf_extrair(SAL_INICIAL, dcid_original)
    return (_Chaves(C.hkdf_rotulo(inicial, b"client in", b"", 32)),
            _Chaves(C.hkdf_rotulo(inicial, b"server in", b"", 32)))


# ═══ QPACK (RFC 9204), só a tabela estática ═══

ESTATICA = [
    (":authority", ""), (":path", "/"), ("age", "0"),
    ("content-disposition", ""), ("content-length", "0"), ("cookie", ""),
    ("date", ""), ("etag", ""), ("if-modified-since", ""),
    ("if-none-match", ""), ("last-modified", ""), ("link", ""),
    ("location", ""), ("referer", ""), ("set-cookie", ""),
    (":method", "CONNECT"), (":method", "DELETE"), (":method", "GET"),
    (":method", "HEAD"), (":method", "OPTIONS"), (":method", "POST"),
    (":method", "PUT"), (":scheme", "http"), (":scheme", "https"),
    (":status", "103"), (":status", "200"), (":status", "304"),
    (":status", "404"), (":status", "503"), ("accept", "*/*"),
    ("accept", "application/dns-message"),
    ("accept-encoding", "gzip, deflate, br"), ("accept-ranges", "bytes"),
    ("access-control-allow-headers", "cache-control"),
    ("access-control-allow-headers", "content-type"),
    ("access-control-allow-origin", "*"), ("cache-control", "max-age=0"),
    ("cache-control", "max-age=2592000"), ("cache-control", "max-age=604800"),
    ("cache-control", "no-cache"), ("cache-control", "no-store"),
    ("cache-control", "public, max-age=31536000"),
    ("content-encoding", "br"), ("content-encoding", "gzip"),
    ("content-type", "application/dns-message"),
    ("content-type", "application/javascript"),
    ("content-type", "application/json"),
    ("content-type", "application/x-www-form-urlencoded"),
    ("content-type", "image/gif"), ("content-type", "image/jpeg"),
    ("content-type", "image/png"), ("content-type", "text/css"),
    ("content-type", "text/html; charset=utf-8"),
    ("content-type", "text/plain"), ("content-type", "text/plain;charset=utf-8"),
    ("range", "bytes=0-"), ("strict-transport-security", "max-age=31536000"),
    ("strict-transport-security", "max-age=31536000; includesubdomains"),
    ("strict-transport-security",
     "max-age=31536000; includesubdomains; preload"),
    ("vary", "accept-encoding"), ("vary", "origin"),
    ("x-content-type-options", "nosniff"),
    ("x-xss-protection", "1; mode=block"), (":status", "100"),
    (":status", "204"), (":status", "206"), (":status", "302"),
    (":status", "400"), (":status", "403"), (":status", "421"),
    (":status", "425"), (":status", "500"), ("accept-language", ""),
    ("access-control-allow-credentials", "FALSE"),
    ("access-control-allow-credentials", "TRUE"),
    ("access-control-allow-headers", "*"),
    ("access-control-allow-methods", "get"),
    ("access-control-allow-methods", "get, post, options"),
    ("access-control-allow-methods", "options"),
    ("access-control-expose-headers", "content-length"),
    ("access-control-request-headers", "content-type"),
    ("access-control-request-method", "get"),
    ("access-control-request-method", "post"), ("alt-svc", "clear"),
    ("authorization", ""),
    ("content-security-policy",
     "script-src 'none'; object-src 'none'; base-uri 'none'"),
    ("early-data", "1"), ("expect-ct", ""), ("forwarded", ""),
    ("if-range", ""), ("origin", ""), ("purpose", "prefetch"),
    ("server", ""), ("timing-allow-origin", "*"),
    ("upgrade-insecure-requests", "1"), ("user-agent", ""),
    ("x-forwarded-for", ""), ("x-frame-options", "deny"),
    ("x-frame-options", "sameorigin"),
]


def _qint(dados, pos, prefixo):
    limite = (1 << prefixo) - 1
    valor = dados[pos] & limite
    pos += 1
    if valor < limite:
        return valor, pos
    m = 0
    while True:
        b = dados[pos]
        pos += 1
        valor += (b & 0x7F) << m
        m += 7
        if not b & 0x80:
            return valor, pos


def _qint_escrever(valor, prefixo, bandeiras=0):
    limite = (1 << prefixo) - 1
    if valor < limite:
        return bytes([bandeiras | valor])
    saida = bytearray([bandeiras | limite])
    valor -= limite
    while valor >= 0x80:
        saida.append((valor & 0x7F) | 0x80)
        valor >>= 7
    saida.append(valor)
    return bytes(saida)


def _qtexto(dados, pos, prefixo):
    huffman = dados[pos] & (1 << prefixo)
    tamanho, pos = _qint(dados, pos, prefixo)
    bruto = bytes(dados[pos:pos + tamanho])
    if huffman:
        from .kiln_http2 import huffman_decodificar
        bruto = huffman_decodificar(bruto)
    return bruto.decode("utf-8", "replace"), pos + tamanho


def qpack_decodificar(bloco):
    """Uma seção de campos → [(nome, valor)]. Recusa a tabela dinâmica."""
    insercoes, pos = _qint(bloco, 0, 8)
    _base, pos = _qint(bloco, pos, 7)
    if insercoes:
        raise ErroQuic(0x200, "QPACK: a tabela dinâmica está desligada")
    campos = []
    while pos < len(bloco):
        b = bloco[pos]
        if b & 0x80:                                   # linha indexada
            if not b & 0x40:
                raise ErroQuic(0x200, "QPACK: referência dinâmica")
            i, pos = _qint(bloco, pos, 6)
            campos.append(ESTATICA[i])
        elif b & 0x40:                                 # nome por referência
            if not b & 0x10:
                raise ErroQuic(0x200, "QPACK: referência dinâmica")
            i, pos = _qint(bloco, pos, 4)
            valor, pos = _qtexto(bloco, pos, 7)
            campos.append((ESTATICA[i][0], valor))
        elif b & 0x20:                                 # nome literal
            nome, pos = _qtexto(bloco, pos, 3)
            valor, pos = _qtexto(bloco, pos, 7)
            campos.append((nome.lower(), valor))
        else:
            raise ErroQuic(0x200, "QPACK: referência pós-base dinâmica")
    return campos


def qpack_codificar(campos):
    """[(nome, valor)] → seção de campos, sem tabela dinâmica e sem Huffman."""
    indices = {par: i for i, par in enumerate(ESTATICA)}
    nomes = {}
    for i, (nome, _v) in enumerate(ESTATICA):
        nomes.setdefault(nome, i)
    saida = bytearray(b"\x00\x00")
    for nome, valor in campos:
        nome, valor = str(nome).lower(), str(valor)
        if (nome, valor) in indices:
            saida += _qint_escrever(indices[(nome, valor)], 6, 0xC0)
            continue
        v = valor.encode("utf-8")
        if nome in nomes:
            saida += _qint_escrever(nomes[nome], 4, 0x50)
        else:
            n = nome.encode("utf-8")
            saida += _qint_escrever(len(n), 3, 0x20) + n
        saida += _qint_escrever(len(v), 7) + v
    return bytes(saida)


# ═══ TLS 1.3 por dentro do QUIC ═══

def _transcrito(mensagens):
    return hashlib.sha256(b"".join(mensagens)).digest()


def _derivar(segredo, rotulo, mensagens):
    return C.hkdf_rotulo(segredo, rotulo, _transcrito(mensagens), 32)


def _mensagem(tipo, corpo):
    return bytes([tipo]) + len(corpo).to_bytes(3, "big") + corpo


def _extensao(tipo, dados):
    return tipo.to_bytes(2, "big") + len(dados).to_bytes(2, "big") + dados


def ler_client_hello(dados):
    """O que interessa de um ClientHello: chave, ALPN, assinaturas, QUIC."""
    if dados[0] != 1:
        raise ErroQuic(0x10A, "a primeira mensagem não é um ClientHello")
    pos = 4 + 2 + 32
    pos += 1 + dados[pos]                                # session id
    n = int.from_bytes(dados[pos:pos + 2], "big")
    suites = [int.from_bytes(dados[pos + 2 + i:pos + 4 + i], "big")
              for i in range(0, n, 2)]
    pos += 2 + n
    pos += 1 + dados[pos]                                # compressão
    fim = pos + 2 + int.from_bytes(dados[pos:pos + 2], "big")
    pos += 2
    info = {"suites": suites, "chaves": {}, "alpn": [], "assinaturas": [],
            "parametros": None, "versoes": []}
    while pos < fim:
        tipo = int.from_bytes(dados[pos:pos + 2], "big")
        n = int.from_bytes(dados[pos + 2:pos + 4], "big")
        corpo = dados[pos + 4:pos + 4 + n]
        pos += 4 + n
        if tipo == 51:                                   # key_share
            p = 2
            while p < len(corpo):
                grupo = int.from_bytes(corpo[p:p + 2], "big")
                k = int.from_bytes(corpo[p + 2:p + 4], "big")
                info["chaves"][grupo] = corpo[p + 4:p + 4 + k]
                p += 4 + k
        elif tipo == 16:                                 # ALPN
            p = 2
            while p < len(corpo):
                k = corpo[p]
                info["alpn"].append(corpo[p + 1:p + 1 + k].decode("ascii", "replace"))
                p += 1 + k
        elif tipo == 13:                                 # signature_algorithms
            info["assinaturas"] = [int.from_bytes(corpo[i:i + 2], "big")
                                   for i in range(2, len(corpo), 2)]
        elif tipo == 43:                                 # supported_versions
            info["versoes"] = [int.from_bytes(corpo[i:i + 2], "big")
                               for i in range(1, len(corpo), 2)]
        elif tipo == 0x39:                               # quic_transport_parameters
            info["parametros"] = ler_parametros(corpo)
    return info


def ler_parametros(dados):
    parametros, pos = {}, 0
    while pos < len(dados):
        ident, pos = ler_varint(dados, pos)
        n, pos = ler_varint(dados, pos)
        valor = dados[pos:pos + n]
        pos += n
        if ident in (0x01, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0e) and valor:
            valor = ler_varint(valor, 0)[0]
        parametros[ident] = valor
    return parametros


def _parametros_do_servidor(dcid_original, scid):
    def num(ident, valor):
        v = varint(valor)
        return varint(ident) + varint(len(v)) + v

    def bruto(ident, valor):
        return varint(ident) + varint(len(valor)) + valor
    return (bruto(0x00, dcid_original) + num(0x01, int(_OCIOSO * 1000))
            + num(0x04, _LIMITE_DE_DADOS) + num(0x05, _LIMITE_POR_STREAM)
            + num(0x06, _LIMITE_POR_STREAM) + num(0x07, _LIMITE_POR_STREAM)
            + num(0x08, _STREAMS) + num(0x09, 16) + bruto(0x0F, scid))


# ═══ uma conexão ═══

class _Espaco:
    """Um espaço de números de pacote: chaves, o que chegou, o que saiu."""

    def __init__(self):
        self.ler = None              # _Chaves do cliente
        self.escrever = None         # _Chaves do servidor
        self.proximo = 0             # próximo número de pacote a mandar
        self.recebidos = set()
        self.maior = -1
        self.ack_pendente = False
        self.crypto_entrada = {}     # deslocamento → dados
        self.crypto_lido = 0
        self.crypto_saida = 0
        self.enviados = {}           # pn → (instante, [quadros reenviáveis])


class _Stream:
    def __init__(self, ident):
        self.id = ident
        self.pedacos = {}
        self.lido = 0
        self.buffer = bytearray()
        self.fim = None
        self.saida = bytearray()     # o que ainda não coube na janela
        self.deslocamento = 0
        self.fim_saida = False
        self.fim_enviado = False
        self.limite = 0              # o quanto o cliente deixa mandar
        self.respondida = False


class Conexao:
    def __init__(self, servidor, endereco, dcid_original, scid_do_cliente):
        self.servidor = servidor
        self.endereco = endereco
        self.dcid_original = dcid_original
        self.cid = os.urandom(TAMANHO_DO_CID)
        self.cid_do_cliente = scid_do_cliente
        self.espacos = [_Espaco(), _Espaco(), _Espaco()]
        ler, escrever = chaves_iniciais(dcid_original)
        self.espacos[INICIAL].ler = ler
        self.espacos[INICIAL].escrever = escrever
        self.mensagens = []          # o transcrito do aperto de mão
        self.estado = "inicio"
        self.ultimo = time.monotonic()
        self.recebido_bytes = 0
        self.enviado_bytes = 0
        self.streams = {}
        self.limite_de_dados = 0
        self.dados_enviados = 0
        self.dados_recebidos = 0
        self.limite_anunciado = _LIMITE_DE_DADOS
        self.parametros_do_cliente = {}
        self.fila = [[], [], []]     # quadros esperando pacote, por espaço
        self.fechada = False
        self.uni_do_cliente = {}

    # ── chegada ──

    def receber_datagrama(self, dados):
        self.ultimo = time.monotonic()
        self.recebido_bytes += len(dados)
        pos = 0
        while pos < len(dados):
            if dados[pos] & 0x80:
                pos = self._pacote_longo(dados, pos)
                if pos is None:
                    break
            else:
                self._pacote_curto(dados[pos:])
                break

    def _pacote_longo(self, dados, inicio):
        primeiro = dados[inicio]
        versao = int.from_bytes(dados[inicio + 1:inicio + 5], "big")
        if versao != VERSAO_QUIC:
            return None
        pos = inicio + 5
        n = dados[pos]
        pos += 1 + n
        n = dados[pos]
        pos += 1 + n
        tipo = (primeiro >> 4) & 3
        if tipo == 0:
            n, pos = ler_varint(dados, pos)
            pos += n
            espaco = INICIAL
        elif tipo == 2:
            espaco = HANDSHAKE
        else:
            # 0-RTT e Retry não são servidos: o pacote é pulado
            n, pos = ler_varint(dados, pos)
            return pos + n
        tamanho, pos = ler_varint(dados, pos)
        fim = pos + tamanho
        self._abrir(dados[inicio:fim], pos - inicio, espaco, 0x0F)
        return fim

    def _pacote_curto(self, dados):
        if self.espacos[APLICACAO].ler is None or self.estado != "pronta":
            return
        if dados[0] & 0x04 != self._fase_da_chave:
            # o cliente trocou a chave: não suportado (ver docstring)
            return
        self._abrir(dados, 1 + TAMANHO_DO_CID, APLICACAO, 0x1F)

    _fase_da_chave = 0

    def _abrir(self, pacote, pn_pos, espaco, bits):
        chaves = self.espacos[espaco].ler
        if chaves is None or len(pacote) < pn_pos + 20:
            return
        mascara = chaves.mascara(bytes(pacote[pn_pos + 4:pn_pos + 20]))
        cabeca = bytearray(pacote[:pn_pos + 4])
        cabeca[0] ^= mascara[0] & bits
        tamanho_pn = (cabeca[0] & 3) + 1
        for i in range(tamanho_pn):
            cabeca[pn_pos + i] ^= mascara[1 + i]
        truncado = int.from_bytes(cabeca[pn_pos:pn_pos + tamanho_pn], "big")
        pn = self._numero_completo(espaco, truncado, tamanho_pn * 8)
        cabeca = bytes(cabeca[:pn_pos + tamanho_pn])
        try:
            claro = chaves.aead.decifrar(chaves.nonce(pn),
                                         bytes(pacote[pn_pos + tamanho_pn:]), cabeca)
        except ValueError:
            return                    # pacote corrompido ou forjado: ignorado
        e = self.espacos[espaco]
        if pn in e.recebidos:
            return
        e.recebidos.add(pn)
        e.maior = max(e.maior, pn)
        if espaco == HANDSHAKE and self.espacos[INICIAL].ler is not None:
            # o cliente chegou ao Handshake: o Initial não volta mais
            self.espacos[INICIAL].enviados.clear()
        self._quadros(espaco, claro)

    def _numero_completo(self, espaco, truncado, bits):
        esperado = self.espacos[espaco].maior + 1
        janela = 1 << bits
        metade = janela // 2
        candidato = (esperado & ~(janela - 1)) | truncado
        if candidato <= esperado - metade and candidato < (1 << 62) - janela:
            return candidato + janela
        if candidato > esperado + metade and candidato >= janela:
            return candidato - janela
        return candidato

    def _quadros(self, espaco, dados):
        pos = 0
        provoca_ack = False
        while pos < len(dados):
            tipo, pos = ler_varint(dados, pos)
            if tipo == 0x00:                                     # PADDING
                continue
            if tipo not in (0x02, 0x03, 0x1C, 0x1D):
                provoca_ack = True
            if tipo == 0x01:                                     # PING
                continue
            if tipo in (0x02, 0x03):                             # ACK
                pos = self._ler_ack(espaco, dados, pos, tipo == 0x03)
            elif tipo == 0x06:                                   # CRYPTO
                deslocamento, pos = ler_varint(dados, pos)
                n, pos = ler_varint(dados, pos)
                self._crypto(espaco, deslocamento, bytes(dados[pos:pos + n]))
                pos += n
            elif 0x08 <= tipo <= 0x0F:                           # STREAM
                pos = self._ler_stream(dados, pos, tipo)
            elif tipo == 0x04:                                   # RESET_STREAM
                sid, pos = ler_varint(dados, pos)
                _, pos = ler_varint(dados, pos)
                _, pos = ler_varint(dados, pos)
                self.streams.pop(sid, None)
            elif tipo == 0x05:                                   # STOP_SENDING
                sid, pos = ler_varint(dados, pos)
                _, pos = ler_varint(dados, pos)
                self.streams.pop(sid, None)
            elif tipo == 0x07:                                   # NEW_TOKEN
                n, pos = ler_varint(dados, pos)
                pos += n
            elif tipo == 0x10:                                   # MAX_DATA
                v, pos = ler_varint(dados, pos)
                self.limite_de_dados = max(self.limite_de_dados, v)
            elif tipo == 0x11:                                   # MAX_STREAM_DATA
                sid, pos = ler_varint(dados, pos)
                v, pos = ler_varint(dados, pos)
                s = self.streams.get(sid)
                if s is not None:
                    s.limite = max(s.limite, v)
            elif tipo in (0x12, 0x13, 0x14, 0x16, 0x17):         # MAX_STREAMS etc.
                _, pos = ler_varint(dados, pos)
            elif tipo == 0x15:                                   # STREAM_DATA_BLOCKED
                _, pos = ler_varint(dados, pos)
                _, pos = ler_varint(dados, pos)
            elif tipo == 0x18:                                   # NEW_CONNECTION_ID
                _, pos = ler_varint(dados, pos)
                _, pos = ler_varint(dados, pos)
                n = dados[pos]
                pos += 1 + n + 16
            elif tipo == 0x19:                                   # RETIRE_CONNECTION_ID
                _, pos = ler_varint(dados, pos)
            elif tipo == 0x1A:                                   # PATH_CHALLENGE
                self.fila[espaco].append((b"\x1b" + bytes(dados[pos:pos + 8]), False))
                pos += 8
            elif tipo == 0x1B:                                   # PATH_RESPONSE
                pos += 8
            elif tipo in (0x1C, 0x1D):                           # CONNECTION_CLOSE
                self.fechada = True
                return
            elif tipo == 0x1E:                                   # HANDSHAKE_DONE
                continue
            else:
                raise ErroQuic(0x07, f"quadro desconhecido 0x{tipo:x}")
        if provoca_ack:
            self.espacos[espaco].ack_pendente = True

    def _ler_ack(self, espaco, dados, pos, com_ecn):
        maior, pos = ler_varint(dados, pos)
        _atraso, pos = ler_varint(dados, pos)
        faixas, pos = ler_varint(dados, pos)
        primeira, pos = ler_varint(dados, pos)
        confirmados = [(maior - primeira, maior)]
        menor = maior - primeira
        for _ in range(faixas):
            vao, pos = ler_varint(dados, pos)
            tamanho, pos = ler_varint(dados, pos)
            topo = menor - vao - 2
            menor = topo - tamanho
            confirmados.append((menor, topo))
        if com_ecn:
            for _ in range(3):
                _, pos = ler_varint(dados, pos)
        enviados = self.espacos[espaco].enviados
        for pn in list(enviados):
            if any(a <= pn <= b for a, b in confirmados):
                del enviados[pn]
        return pos

    def _ler_stream(self, dados, pos, tipo):
        sid, pos = ler_varint(dados, pos)
        deslocamento = 0
        if tipo & 0x04:
            deslocamento, pos = ler_varint(dados, pos)
        if tipo & 0x02:
            n, pos = ler_varint(dados, pos)
        else:
            n = len(dados) - pos
        pedaco = bytes(dados[pos:pos + n])
        pos += n
        if sid & 0x01:
            raise ErroQuic(0x05, "o cliente escreveu num stream do servidor")
        s = self.streams.get(sid)
        if s is None:
            if sid in self.uni_do_cliente.get("fechados", ()):
                return pos
            s = self.streams[sid] = _Stream(sid)
            if not sid & 0x02:
                s.limite = self.parametros_do_cliente.get(0x05, 0)
        if deslocamento + n > s.lido:
            s.pedacos[deslocamento] = pedaco
        if tipo & 0x01:
            s.fim = deslocamento + n
        self.dados_recebidos += n
        self._montar_stream(s)
        return pos

    def _montar_stream(self, s):
        while True:
            achou = False
            for desl in sorted(s.pedacos):
                pedaco = s.pedacos[desl]
                if desl > s.lido:
                    break
                del s.pedacos[desl]
                novo = pedaco[s.lido - desl:]
                s.buffer += novo
                s.lido += len(novo)
                achou = True
            if not achou:
                break
        if s.id & 0x02:
            self._stream_uni(s)
        elif s.fim is not None and s.lido >= s.fim and not s.respondida:
            s.respondida = True
            self._requisicao(s)

    def _stream_uni(self, s):
        # O controle, o codificador e o decodificador do QPACK do cliente.
        # Lidos e descartados: a tabela dinâmica está desligada, e o
        # SETTINGS do cliente não muda nada que façamos.
        if not s.buffer:
            return
        tipo, _ = ler_varint(s.buffer, 0)
        if tipo not in (0x00, 0x02, 0x03):
            # stream de tipo desconhecido: a RFC 9114 manda ignorar
            pass
        s.buffer.clear()

    # ── o aperto de mão ──

    def _crypto(self, espaco, deslocamento, dados):
        e = self.espacos[espaco]
        if deslocamento + len(dados) <= e.crypto_lido:
            return
        e.crypto_entrada[deslocamento] = dados
        buffer = b""
        while True:
            achou = None
            for desl, pedaco in e.crypto_entrada.items():
                if desl <= e.crypto_lido < desl + len(pedaco):
                    achou = desl
                    break
            if achou is None:
                break
            pedaco = e.crypto_entrada.pop(achou)
            novo = pedaco[e.crypto_lido - achou:]
            buffer += novo
            e.crypto_lido += len(novo)
        e.crypto_buffer = getattr(e, "crypto_buffer", b"") + buffer
        while len(e.crypto_buffer) >= 4:
            n = int.from_bytes(e.crypto_buffer[1:4], "big")
            if len(e.crypto_buffer) < 4 + n:
                break
            mensagem = e.crypto_buffer[:4 + n]
            e.crypto_buffer = e.crypto_buffer[4 + n:]
            self._mensagem_tls(espaco, mensagem)

    def _mensagem_tls(self, espaco, mensagem):
        if espaco == INICIAL and mensagem[0] == 1 and self.estado == "inicio":
            self._client_hello(mensagem)
        elif espaco == HANDSHAKE and mensagem[0] == 20 and self.estado == "esperando-fim":
            esperado = hmac.new(
                C.hkdf_rotulo(self._c_hs, b"finished", b"", 32),
                _transcrito(self.mensagens), hashlib.sha256).digest()
            if not hmac.compare_digest(esperado, bytes(mensagem[4:])):
                raise ErroQuic(0x133, "o Finished do cliente não confere")
            self.estado = "pronta"
            self.espacos[HANDSHAKE].ack_pendente = True
            self.fila[APLICACAO].append((b"\x1e", True))         # HANDSHAKE_DONE
            self._abrir_controle()
        else:
            raise ErroQuic(0x10A, "mensagem do TLS fora de ordem")

    def _client_hello(self, mensagem):
        info = ler_client_hello(mensagem)
        if 0x0304 not in info["versoes"]:
            raise ErroQuic(0x146, "o cliente não oferece o TLS 1.3")
        if 0x1301 not in info["suites"]:
            raise ErroQuic(0x128, "o cliente não oferece TLS_AES_128_GCM_SHA256")
        if "h3" not in info["alpn"]:
            raise ErroQuic(0x178, "o cliente não pediu h3 no ALPN")
        compartilhada = info["chaves"].get(0x001D)
        if compartilhada is None:
            raise ErroQuic(0x128, "o cliente não mandou chave X25519 "
                                  "(o servidor não pede de novo: sem HelloRetryRequest)")
        chave = self.servidor.chave
        if chave.algoritmo not in info["assinaturas"]:
            raise ErroQuic(0x128, "o cliente não aceita a assinatura do certificado")
        self.parametros_do_cliente = info["parametros"] or {}
        self.limite_de_dados = self.parametros_do_cliente.get(0x04, 0)
        cid = self.parametros_do_cliente.get(0x0F)
        if cid is not None and cid != self.cid_do_cliente:
            raise ErroQuic(0x08, "initial_source_connection_id não confere")

        privada, publica = C.x25519_par()
        segredo_ecdhe = C.x25519(privada, compartilhada)
        server_hello = _mensagem(2, (
            b"\x03\x03" + os.urandom(32) + b"\x00" + b"\x13\x01" + b"\x00"
            + self._extensoes(_extensao(43, b"\x03\x04")
                              + _extensao(51, b"\x00\x1d\x00\x20" + publica))))
        self.mensagens = [bytes(mensagem), server_hello]

        zeros = bytes(32)
        inicial = C.hkdf_extrair(zeros, zeros)
        derivado = _derivar(inicial, b"derived", [])
        hs = C.hkdf_extrair(derivado, segredo_ecdhe)
        self._c_hs = _derivar(hs, b"c hs traffic", self.mensagens)
        s_hs = _derivar(hs, b"s hs traffic", self.mensagens)
        e = self.espacos[HANDSHAKE]
        e.ler, e.escrever = _Chaves(self._c_hs), _Chaves(s_hs)

        alpn = b"\x00\x03\x02h3"
        extensoes = self._extensoes(
            _extensao(16, alpn)
            + _extensao(0x39, _parametros_do_servidor(self.dcid_original, self.cid)))
        ee = _mensagem(8, extensoes)
        lista = b"".join(len(c).to_bytes(3, "big") + c + b"\x00\x00"
                         for c in self.servidor.certificados)
        cert = _mensagem(11, b"\x00" + len(lista).to_bytes(3, "big") + lista)
        self.mensagens += [ee, cert]
        assinado = (b" " * 64 + b"TLS 1.3, server CertificateVerify\x00"
                    + _transcrito(self.mensagens))
        assinatura = chave.assinar(assinado)
        cv = _mensagem(15, chave.algoritmo.to_bytes(2, "big")
                       + len(assinatura).to_bytes(2, "big") + assinatura)
        self.mensagens.append(cv)
        fim = hmac.new(C.hkdf_rotulo(s_hs, b"finished", b"", 32),
                       _transcrito(self.mensagens), hashlib.sha256).digest()
        finished = _mensagem(20, fim)
        self.mensagens.append(finished)

        derivado = _derivar(hs, b"derived", [])
        mestre = C.hkdf_extrair(derivado, zeros)
        a = self.espacos[APLICACAO]
        a.ler = _Chaves(_derivar(mestre, b"c ap traffic", self.mensagens))
        a.escrever = _Chaves(_derivar(mestre, b"s ap traffic", self.mensagens))

        self._enviar_crypto(INICIAL, server_hello)
        self._enviar_crypto(HANDSHAKE, ee + cert + cv + finished)
        self.estado = "esperando-fim"

    @staticmethod
    def _extensoes(corpo):
        return len(corpo).to_bytes(2, "big") + corpo

    def _enviar_crypto(self, espaco, dados):
        e = self.espacos[espaco]
        for i in range(0, len(dados), 900):
            pedaco = dados[i:i + 900]
            quadro = (b"\x06" + varint(e.crypto_saida) + varint(len(pedaco))
                      + pedaco)
            e.crypto_saida += len(pedaco)
            self.fila[espaco].append((quadro, True))

    # ── HTTP/3 ──

    def _abrir_controle(self):
        configuracoes = (varint(0x01) + varint(0)           # QPACK_MAX_TABLE_CAPACITY
                         + varint(0x07) + varint(0))        # QPACK_BLOCKED_STREAMS
        controle = varint(H3_CONTROLE) + varint(H3_SETTINGS) \
            + varint(len(configuracoes)) + configuracoes
        s = _Stream(3)
        s.limite = self.parametros_do_cliente.get(0x07, 0)
        self.streams[3] = s
        self._escrever_stream(s, controle, fim=False)

    def _requisicao(self, s):
        dados = bytes(s.buffer)
        cabecalhos, corpo, pos = None, bytearray(), 0
        try:
            while pos < len(dados):
                tipo, pos = ler_varint(dados, pos)
                n, pos = ler_varint(dados, pos)
                carga = dados[pos:pos + n]
                pos += n
                if tipo == H3_HEADERS and cabecalhos is None:
                    cabecalhos = qpack_decodificar(carga)
                elif tipo == H3_DATA:
                    corpo += carga
        except (IndexError, ErroQuic):
            cabecalhos = None
        if cabecalhos is None:
            self._escrever_resposta(s, 400, {"content-type": "text/plain"},
                                    b"pedido HTTP/3 malformado")
            return
        self.servidor.atender(self, s, cabecalhos, bytes(corpo))

    def _escrever_resposta(self, s, status, cabecalhos, corpo, cookies=()):
        campos = [(":status", str(status))]
        campos += [(k.lower(), v) for k, v in cabecalhos.items()]
        campos += [("set-cookie", c) for c in cookies]
        bloco = qpack_codificar(campos)
        saida = varint(H3_HEADERS) + varint(len(bloco)) + bloco
        if corpo:
            saida += varint(H3_DATA) + varint(len(corpo)) + corpo
        self._escrever_stream(s, saida, fim=True)

    def _escrever_stream(self, s, dados, fim):
        s.saida += dados
        s.fim_saida = s.fim_saida or fim
        self._drenar(s)

    def _drenar(self, s):
        while s.saida or (s.fim_saida and not s.fim_enviado):
            janela = min(s.limite - s.deslocamento,
                         self.limite_de_dados - self.dados_enviados)
            n = min(len(s.saida), 1000, max(janela, 0))
            if n <= 0 and s.saida:
                return            # esperando MAX_DATA / MAX_STREAM_DATA
            pedaco = bytes(s.saida[:n])
            del s.saida[:n]
            fim = s.fim_saida and not s.saida
            tipo = 0x08 | 0x04 | 0x02 | (0x01 if fim else 0)
            quadro = (bytes([tipo]) + varint(s.id) + varint(s.deslocamento)
                      + varint(len(pedaco)) + pedaco)
            s.deslocamento += n
            self.dados_enviados += n
            self.fila[APLICACAO].append((quadro, True))
            if fim:
                s.fim_enviado = True

    # ── saída ──

    def montar_datagramas(self):
        """Os datagramas a mandar agora, respeitando o limite de 3× (8.1)."""
        for s in list(self.streams.values()):
            if s.saida:
                self._drenar(s)
        if self.dados_recebidos > self.limite_anunciado // 2:
            self.limite_anunciado += _LIMITE_DE_DADOS
            self.fila[APLICACAO].append(
                (b"\x10" + varint(self.limite_anunciado), True))
        datagramas = []
        atual = b""
        for espaco in (INICIAL, HANDSHAKE, APLICACAO):
            e = self.espacos[espaco]
            if e.escrever is None:
                continue
            if espaco == APLICACAO and self.estado != "pronta" and not self.fila[espaco]:
                continue
            while e.ack_pendente or self.fila[espaco]:
                quadros, reenviaveis = [], []
                tamanho = 0
                if e.ack_pendente:
                    ack = self._quadro_ack(e)
                    quadros.append(ack)
                    tamanho += len(ack)
                    e.ack_pendente = False
                while self.fila[espaco] and tamanho + len(self.fila[espaco][0][0]) < 1050:
                    quadro, reenviar = self.fila[espaco].pop(0)
                    quadros.append(quadro)
                    tamanho += len(quadro)
                    if reenviar:
                        reenviaveis.append(quadro)
                if not quadros:
                    break
                # Um Initial que pede confirmação vai num datagrama de 1200
                # bytes (RFC 9000, 14.1): o enchimento são quadros PADDING
                # dentro do próprio pacote, e ele sai sozinho.
                encher = espaco == INICIAL and bool(reenviaveis)
                pacote = self._selar(espaco, b"".join(quadros), reenviaveis,
                                     encher)
                if atual and (encher or len(atual) + len(pacote) > DATAGRAMA):
                    datagramas.append(atual)
                    atual = b""
                atual += pacote
                if encher:
                    datagramas.append(atual)
                    atual = b""
        if atual:
            datagramas.append(atual)
        if self.estado != "pronta":
            # antes de o cliente provar o endereço, no máximo 3× o recebido
            permitido = 3 * self.recebido_bytes - self.enviado_bytes
            saida = []
            for d in datagramas:
                if len(d) > permitido:
                    break
                permitido -= len(d)
                saida.append(d)
            datagramas = saida
        self.enviado_bytes += sum(len(d) for d in datagramas)
        return datagramas

    def _quadro_ack(self, e):
        numeros = sorted(e.recebidos, reverse=True)[:64]
        faixas = []
        inicio = fim = numeros[0]
        for pn in numeros[1:]:
            if pn == inicio - 1:
                inicio = pn
            else:
                faixas.append((inicio, fim))
                inicio = fim = pn
        faixas.append((inicio, fim))
        quadro = b"\x02" + varint(faixas[0][1]) + varint(0) \
            + varint(len(faixas) - 1) + varint(faixas[0][1] - faixas[0][0])
        menor = faixas[0][0]
        for a, b in faixas[1:]:
            quadro += varint(menor - b - 2) + varint(b - a)
            menor = a
        return quadro

    def _selar(self, espaco, carga, reenviaveis, encher=False):
        e = self.espacos[espaco]
        pn = e.proximo
        e.proximo += 1
        if len(carga) < 4:
            carga += bytes(4 - len(carga))        # a amostra precisa de bytes
        if encher:
            cabeca_estimada = (1 + 4 + 1 + len(self.cid_do_cliente) + 1
                               + len(self.cid) + 1 + 2 + 4)
            falta = DATAGRAMA - (cabeca_estimada + len(carga) + 16)
            if falta > 0:
                carga += bytes(falta)
        if espaco == APLICACAO:
            cabeca = bytes([0x40 | 0x03]) + self.cid_do_cliente
        else:
            tipo = 0 if espaco == INICIAL else 2
            cabeca = (bytes([0xC0 | (tipo << 4) | 0x03])
                      + VERSAO_QUIC.to_bytes(4, "big")
                      + bytes([len(self.cid_do_cliente)]) + self.cid_do_cliente
                      + bytes([len(self.cid)]) + self.cid)
            if espaco == INICIAL:
                cabeca += b"\x00"                  # sem token
            cabeca += (0x4000 | (4 + len(carga) + 16)).to_bytes(2, "big")
        pn_pos = len(cabeca)
        cabeca += pn.to_bytes(4, "big")
        chaves = e.escrever
        cifrado = chaves.aead.cifrar(chaves.nonce(pn), carga, cabeca)
        mascara = chaves.mascara(cifrado[:16])
        protegida = bytearray(cabeca)
        protegida[0] ^= mascara[0] & (0x1F if espaco == APLICACAO else 0x0F)
        for i in range(4):
            protegida[pn_pos + i] ^= mascara[1 + i]
        if reenviaveis:
            e.enviados[pn] = (time.monotonic(), reenviaveis)
        return bytes(protegida) + cifrado

    def reenviar_vencidos(self, agora, prazo):
        """O que não foi confirmado a tempo volta para a fila, inteiro."""
        for espaco, e in enumerate(self.espacos):
            for pn, (instante, quadros) in list(e.enviados.items()):
                if agora - instante > prazo:
                    del e.enviados[pn]
                    self.fila[espaco][:0] = [(q, True) for q in quadros]

    def fechar(self, codigo, motivo):
        texto = motivo.encode("utf-8")[:200]
        quadro = b"\x1c" + varint(codigo) + varint(0) + varint(len(texto)) + texto
        espaco = APLICACAO if self.estado == "pronta" else (
            HANDSHAKE if self.espacos[HANDSHAKE].escrever else INICIAL)
        self.fila = [[], [], []]
        self.fila[espaco].append((quadro, False))
        self.fechada = True


# ═══ o servidor ═══

class ServidorH3:
    """O laço de um soquete UDP: datagrama entra, conexão responde."""

    def __init__(self, app, host, porta, certificado, chave):
        self.app = app
        with open(certificado, encoding="utf-8") as f:
            self.certificados = C.certificados_pem(f.read())
        with open(chave, encoding="utf-8") as f:
            self.chave = C.chave_privada(f.read())
        if not self.certificados:
            raise ValueError("o arquivo do certificado não tem certificado PEM")
        familia = socket.AF_INET6 if ":" in host else socket.AF_INET
        self.soquete = socket.socket(familia, socket.SOCK_DGRAM)
        self.soquete.bind((host, int(porta)))
        self.porta = self.soquete.getsockname()[1]
        self.conexoes = {}
        self._parar = threading.Event()
        self._fila_de_pedidos = []

    def servir(self):
        while not self._parar.is_set():
            try:
                prontos, _, _ = select.select([self.soquete], [], [], 0.05)
            except (OSError, ValueError):
                return
            if prontos:
                try:
                    dados, endereco = self.soquete.recvfrom(65535)
                except OSError:
                    continue
                self._datagrama(dados, endereco)
            self._manutencao()

    def parar(self):
        self._parar.set()
        try:
            self.soquete.close()
        except OSError:
            pass

    def _datagrama(self, dados, endereco):
        if len(dados) < 7:
            return
        if dados[0] & 0x80:
            versao = int.from_bytes(dados[1:5], "big")
            dcid = bytes(dados[6:6 + dados[5]])
            p = 6 + dados[5]
            scid = bytes(dados[p + 1:p + 1 + dados[p]])
            if versao != VERSAO_QUIC:
                self._negociar_versao(dcid, scid, endereco)
                return
        else:
            dcid = bytes(dados[1:1 + TAMANHO_DO_CID])
            scid = None
        conexao = self.conexoes.get(dcid)
        if conexao is None:
            if not dados[0] & 0x80 or (dados[0] >> 4) & 3 != 0 or len(dados) < DATAGRAMA:
                return                     # só um Initial de 1200 abre conexão
            conexao = Conexao(self, endereco, dcid, scid)
            self.conexoes[dcid] = conexao
            self.conexoes[conexao.cid] = conexao
        try:
            conexao.receber_datagrama(dados)
        except ErroQuic as erro:
            conexao.fechar(erro.codigo, str(erro))
        except (IndexError, ValueError):
            conexao.fechar(0x07, "pacote malformado")
        self._mandar(conexao)

    def _negociar_versao(self, dcid, scid, endereco):
        pacote = (bytes([0x80 | (os.urandom(1)[0] & 0x7F)]) + bytes(4)
                  + bytes([len(scid)]) + scid + bytes([len(dcid)]) + dcid
                  + VERSAO_QUIC.to_bytes(4, "big"))
        try:
            self.soquete.sendto(pacote, endereco)
        except OSError:
            pass

    def _mandar(self, conexao):
        for d in conexao.montar_datagramas():
            try:
                self.soquete.sendto(d, conexao.endereco)
            except OSError:
                pass
        if conexao.fechada:
            self._esquecer(conexao)

    def _esquecer(self, conexao):
        for chave in [k for k, v in self.conexoes.items() if v is conexao]:
            del self.conexoes[chave]

    def _manutencao(self):
        agora = time.monotonic()
        for conexao in set(self.conexoes.values()):
            if agora - conexao.ultimo > _OCIOSO:
                self._esquecer(conexao)
                continue
            conexao.reenviar_vencidos(agora, 0.3)
            if any(conexao.fila) or any(e.ack_pendente for e in conexao.espacos):
                self._mandar(conexao)

    # ── a ponte para o Kiln ──

    def atender(self, conexao, stream, campos, corpo):
        from .kiln import Requisicao, executar_pedido, _serializar
        pseudo, cabecalhos = {}, {}
        for nome, valor in campos:
            if nome.startswith(":"):
                pseudo[nome] = valor
            elif nome == "cookie" and nome in cabecalhos:
                cabecalhos[nome] += "; " + valor
            else:
                cabecalhos[nome] = valor
        if ":authority" in pseudo:
            cabecalhos.setdefault("host", pseudo[":authority"])
        metodo = pseudo.get(":method", "GET").upper()
        self.app._contador["pedidos"] += 1
        inicio = time.perf_counter()
        req = Requisicao(metodo, pseudo.get(":path", "/"), cabecalhos, corpo,
                         conexao.endereco[0])
        resp = executar_pedido(self.app, req, inicio)
        if resp.get("__fluxo__") is not None:
            conexao._escrever_resposta(
                stream, 501, {"content-type": "text/plain; charset=utf-8"},
                "SSE e streaming não são servidos por HTTP/3; use HTTP/1.1 "
                "ou HTTP/2".encode("utf-8"))
            return
        dados, tipo = _serializar(resp.get("body", ""), resp.get("content_type"))
        proibidos = {"connection", "keep-alive", "transfer-encoding", "upgrade",
                     "proxy-connection", "content-length", "content-type"}
        cabecalhos_saida = {"content-type": tipo, "content-length": str(len(dados))}
        for k, v in resp.get("headers", {}).items():
            if k.lower() not in proibidos:
                cabecalhos_saida[k.lower()] = str(v)
        if metodo == "HEAD":
            dados = b""
        conexao._escrever_resposta(stream, int(resp.get("status", 200)),
                                   cabecalhos_saida, dados,
                                   resp.get("cookies", []))


def iniciar(app, host, porta, certificado, chave):
    """Sobe o servidor HTTP/3 numa thread e devolve-o (com '.porta')."""
    servidor = ServidorH3(app, host, porta, certificado, chave)
    threading.Thread(target=servidor.servir, daemon=True,
                     name="kiln-http3").start()
    return servidor
