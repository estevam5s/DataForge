# -*- coding: utf-8 -*-
"""A criptografia que o QUIC exige e o `ssl` do Python não entrega.

O HTTP/3 corre sobre o QUIC, e o QUIC usa o TLS 1.3 **por dentro**: as
mensagens do aperto de mão viajam em quadros CRYPTO, e cada pacote é
cifrado com chaves que saem desse aperto de mão. O módulo `ssl` só sabe
cifrar um fluxo TCP inteiro — não entrega as chaves nem aceita mensagens
soltas. Por isso as peças moram aqui:

| Peça | Para quê | Conferida contra |
|---|---|---|
| AES-128 e GCM | proteger cada pacote (RFC 9001, 5.3) | FIPS-197 e a RFC 9001, Apêndice A |
| AES-ECB | a proteção do cabeçalho (RFC 9001, 5.4) | idem |
| X25519 | a troca de chaves (RFC 7748) | os vetores da RFC 7748 |
| HKDF | derivar as chaves (RFC 5869, RFC 8446 7.1) | a RFC 9001, Apêndice A |
| RSA-PSS e ECDSA P-256 | assinar o CertificateVerify | a verificação do OpenSSL |

**Isto é criptografia escrita à mão, e o projeto diz isso em voz alta.**
As contas são as das normas, conferidas por vetores oficiais nos testes
(`tests/test_http3.py`), mas não há resistência a canal lateral: o AES em
Python puro e a exponenciação do RSA não têm tempo constante. Serve para
desenvolvimento e para rede interna; um serviço exposto deve terminar o
HTTP/3 num proxy (nginx, Caddy) e falar HTTP/1.1 ou HTTP/2 com o Kiln.
"""

import hashlib
import hmac
import os

# ═══ AES-128 (FIPS-197) — só a cifra, que é o que o GCM e o ECB usam ═══

_SBOX = bytes.fromhex(
    "637c777bf26b6fc53001672bfed7ab76ca82c97dfa5947f0add4a2af9ca472c0"
    "b7fd9326363ff7cc34a5e5f171d8311504c723c31896059a071280e2eb27b275"
    "09832c1a1b6e5aa0523bd6b329e32f8453d100ed20fcb15b6acbbe394a4c58cf"
    "d0efaafb434d338545f9027f503c9fa851a3408f929d38f5bcb6da2110fff3d2"
    "cd0c13ec5f974417c4a77e3d645d197360814fdc222a908846eeb814de5e0bdb"
    "e0323a0a4906245cc2d3ac629195e479e7c8376d8dd54ea96c56f4ea657aae08"
    "ba78252e1ca6b4c6e8dd741f4bbd8b8a703eb5664803f60e613557b986c11d9e"
    "e1f8981169d98e949b1e87e9ce5528df8ca1890dbfe6426841992d0fb054bb16")


def _xtime(a):
    a <<= 1
    return (a ^ 0x11B) if a & 0x100 else a


# As quatro tabelas T: SubBytes, ShiftRows e MixColumns de uma vez, por
# palavra de 32 bits. É o que deixa o AES em Python usável — uma volta
# vira dezesseis consultas e doze ou-exclusivos.
_T0, _T1, _T2, _T3 = [], [], [], []
for _s in _SBOX:
    _s2, _s3 = _xtime(_s), _xtime(_s) ^ _s
    _w = (_s2 << 24) | (_s << 16) | (_s << 8) | _s3
    _T0.append(_w)
    _T1.append(((_w >> 8) | (_w << 24)) & 0xFFFFFFFF)
    _T2.append(((_w >> 16) | (_w << 16)) & 0xFFFFFFFF)
    _T3.append(((_w >> 24) | (_w << 8)) & 0xFFFFFFFF)


class AES128:
    """A cifra de bloco. Só cifra: GCM e ECB de cabeçalho não decifram."""

    def __init__(self, chave):
        if len(chave) != 16:
            raise ValueError("AES-128 usa chave de 16 bytes")
        w = [int.from_bytes(chave[i:i + 4], "big") for i in range(0, 16, 4)]
        rcon = 1
        for i in range(4, 44):
            t = w[i - 1]
            if i % 4 == 0:
                t = ((t << 8) | (t >> 24)) & 0xFFFFFFFF
                t = ((_SBOX[t >> 24] << 24) | (_SBOX[(t >> 16) & 255] << 16)
                     | (_SBOX[(t >> 8) & 255] << 8) | _SBOX[t & 255])
                t ^= rcon << 24
                rcon = _xtime(rcon)
            w.append(w[i - 4] ^ t)
        self._w = w

    def cifrar_bloco(self, bloco):
        w = self._w
        s0 = int.from_bytes(bloco[0:4], "big") ^ w[0]
        s1 = int.from_bytes(bloco[4:8], "big") ^ w[1]
        s2 = int.from_bytes(bloco[8:12], "big") ^ w[2]
        s3 = int.from_bytes(bloco[12:16], "big") ^ w[3]
        T0, T1, T2, T3 = _T0, _T1, _T2, _T3
        for r in range(1, 10):
            k = 4 * r
            t0 = T0[s0 >> 24] ^ T1[(s1 >> 16) & 255] ^ T2[(s2 >> 8) & 255] ^ T3[s3 & 255] ^ w[k]
            t1 = T0[s1 >> 24] ^ T1[(s2 >> 16) & 255] ^ T2[(s3 >> 8) & 255] ^ T3[s0 & 255] ^ w[k + 1]
            t2 = T0[s2 >> 24] ^ T1[(s3 >> 16) & 255] ^ T2[(s0 >> 8) & 255] ^ T3[s1 & 255] ^ w[k + 2]
            t3 = T0[s3 >> 24] ^ T1[(s0 >> 16) & 255] ^ T2[(s1 >> 8) & 255] ^ T3[s2 & 255] ^ w[k + 3]
            s0, s1, s2, s3 = t0, t1, t2, t3
        S = _SBOX
        saida = bytearray(16)
        for i, (a, b, c, d) in enumerate(((s0, s1, s2, s3), (s1, s2, s3, s0),
                                          (s2, s3, s0, s1), (s3, s0, s1, s2))):
            p = ((S[a >> 24] << 24) | (S[(b >> 16) & 255] << 16)
                 | (S[(c >> 8) & 255] << 8) | S[d & 255]) ^ w[40 + i]
            saida[4 * i:4 * i + 4] = p.to_bytes(4, "big")
        return bytes(saida)


# ═══ GCM (NIST SP 800-38D) ═══

_R = 0xE1 << 120


def _gf_mult(x, y):
    """Multiplicação no GF(2^128) do GCM, com a ordem de bits dele."""
    z = 0
    v = y
    for i in range(127, -1, -1):
        if (x >> i) & 1:
            z ^= v
        v = (v >> 1) ^ _R if v & 1 else v >> 1
    return z


class AESGCM:
    """AEAD AES-128-GCM com nonce de 12 bytes e etiqueta de 16."""

    def __init__(self, chave):
        self._aes = AES128(chave)
        self._h = int.from_bytes(self._aes.cifrar_bloco(bytes(16)), "big")
        self._tabela = self._montar_tabela(self._h)

    @staticmethod
    def _montar_tabela(h):
        # 16 tabelas de 256 entradas: o produto por H de cada byte em cada
        # posição. Multiplicar vira 16 consultas e 15 ou-exclusivos.
        tabelas = []
        for pos in range(16):
            base = [0] * 256
            for bit in range(8):
                base[1 << bit] = _gf_mult(1 << (8 * (15 - pos) + bit), h)
            for b in range(256):
                if b & (b - 1):
                    baixo = b & -b
                    base[b] = base[baixo] ^ base[b ^ baixo]
            tabelas.append(base)
        return tabelas

    def _mult_h(self, x):
        t = self._tabela
        z = 0
        for pos in range(16):
            z ^= t[pos][(x >> (8 * (15 - pos))) & 255]
        return z

    def _ghash(self, aad, cifrado):
        y = 0
        for dados in (aad, cifrado):
            for i in range(0, len(dados), 16):
                bloco = dados[i:i + 16]
                if len(bloco) < 16:
                    bloco = bloco + bytes(16 - len(bloco))
                y = self._mult_h(y ^ int.from_bytes(bloco, "big"))
        tamanhos = ((len(aad) * 8) << 64) | (len(cifrado) * 8)
        return self._mult_h(y ^ tamanhos)

    def _ctr(self, nonce, dados, inicio):
        aes = self._aes
        saida = bytearray(len(dados))
        contador = inicio
        for i in range(0, len(dados), 16):
            fluxo = aes.cifrar_bloco(nonce + contador.to_bytes(4, "big"))
            pedaco = dados[i:i + 16]
            n = len(pedaco)
            saida[i:i + n] = (int.from_bytes(pedaco, "big")
                              ^ int.from_bytes(fluxo[:n], "big")).to_bytes(n, "big")
            contador = (contador + 1) & 0xFFFFFFFF
        return bytes(saida)

    def _etiqueta(self, nonce, aad, cifrado):
        s = self._ghash(aad, cifrado)
        j0 = int.from_bytes(self._aes.cifrar_bloco(nonce + b"\x00\x00\x00\x01"), "big")
        return (s ^ j0).to_bytes(16, "big")

    def cifrar(self, nonce, dados, aad):
        cifrado = self._ctr(nonce, dados, 2)
        return cifrado + self._etiqueta(nonce, aad, cifrado)

    def decifrar(self, nonce, dados, aad):
        """Devolve o texto claro, ou levanta se a etiqueta não fecha."""
        if len(dados) < 16:
            raise ValueError("pacote curto demais para a etiqueta")
        cifrado, etiqueta = dados[:-16], dados[-16:]
        if not hmac.compare_digest(self._etiqueta(nonce, aad, cifrado), etiqueta):
            raise ValueError("etiqueta do AEAD não confere")
        return self._ctr(nonce, cifrado, 2)


# ═══ HKDF (RFC 5869) e o rótulo do TLS 1.3 (RFC 8446, 7.1) ═══

def hkdf_extrair(sal, chave):
    return hmac.new(sal, chave, hashlib.sha256).digest()


def hkdf_expandir(prk, info, tamanho):
    saida, anterior, i = b"", b"", 1
    while len(saida) < tamanho:
        anterior = hmac.new(prk, anterior + info + bytes([i]), hashlib.sha256).digest()
        saida += anterior
        i += 1
    return saida[:tamanho]


def hkdf_rotulo(segredo, rotulo, contexto, tamanho):
    completo = b"tls13 " + rotulo
    info = (tamanho.to_bytes(2, "big") + bytes([len(completo)]) + completo
            + bytes([len(contexto)]) + contexto)
    return hkdf_expandir(segredo, info, tamanho)


# ═══ X25519 (RFC 7748) ═══

_P25519 = 2 ** 255 - 19
_A24 = 121665


def x25519(escalar, u):
    k = bytearray(escalar)
    k[0] &= 248
    k[31] &= 127
    k[31] |= 64
    k = int.from_bytes(k, "little")
    x1 = int.from_bytes(u, "little") & ((1 << 255) - 1)
    p = _P25519
    x2, z2, x3, z3, troca = 1, 0, x1, 1, 0
    for t in range(254, -1, -1):
        bit = (k >> t) & 1
        troca ^= bit
        if troca:
            x2, x3, z2, z3 = x3, x2, z3, z2
        troca = bit
        a, b = (x2 + z2) % p, (x2 - z2) % p
        aa, bb = a * a % p, b * b % p
        e = (aa - bb) % p
        c, d = (x3 + z3) % p, (x3 - z3) % p
        da, cb = d * a % p, c * b % p
        x3 = (da + cb) ** 2 % p
        z3 = x1 * (da - cb) ** 2 % p
        x2 = aa * bb % p
        z2 = e * (aa + _A24 * e) % p
    if troca:
        x2, z2 = x3, z3
    return (x2 * pow(z2, p - 2, p) % p).to_bytes(32, "little")


def x25519_par():
    """(privada, pública) novas."""
    privada = os.urandom(32)
    return privada, x25519(privada, (9).to_bytes(32, "little"))


# ═══ A chave do certificado: PEM → DER → RSA ou EC P-256 ═══

def _der(dados, pos=0):
    """(etiqueta, conteúdo, próxima posição) de um elemento DER."""
    etiqueta = dados[pos]
    tamanho = dados[pos + 1]
    pos += 2
    if tamanho & 0x80:
        n = tamanho & 0x7F
        tamanho = int.from_bytes(dados[pos:pos + n], "big")
        pos += n
    return etiqueta, dados[pos:pos + tamanho], pos + tamanho


def _sequencia(dados):
    itens, pos = [], 0
    while pos < len(dados):
        etiqueta, conteudo, pos = _der(dados, pos)
        itens.append((etiqueta, conteudo))
    return itens


def _pem(texto, rotulos):
    import base64
    for rotulo in rotulos:
        inicio = f"-----BEGIN {rotulo}-----"
        if inicio in texto:
            miolo = texto.split(inicio, 1)[1].split(f"-----END {rotulo}-----", 1)[0]
            return rotulo, base64.b64decode("".join(miolo.split()))
    return None, None


def certificados_pem(texto):
    """Os certificados de um arquivo PEM, em DER, na ordem (folha primeiro)."""
    import base64
    saida = []
    for parte in texto.split("-----BEGIN CERTIFICATE-----")[1:]:
        miolo = parte.split("-----END CERTIFICATE-----", 1)[0]
        saida.append(base64.b64decode("".join(miolo.split())))
    return saida


_OID_RSA = bytes.fromhex("2a864886f70d010101")
_OID_EC = bytes.fromhex("2a8648ce3d0201")
_OID_P256 = bytes.fromhex("2a8648ce3d030107")


def chave_privada(texto):
    """Lê uma chave PEM sem senha: RSA (PKCS#1 ou #8) ou EC P-256."""
    rotulo, der = _pem(texto, ("PRIVATE KEY", "RSA PRIVATE KEY", "EC PRIVATE KEY"))
    if der is None:
        if "ENCRYPTED" in texto:
            raise ValueError("a chave está protegida por senha; o HTTP/3 "
                             "precisa dela aberta (openssl pkey -in x -out y)")
        raise ValueError("não achei uma chave privada PEM no arquivo")
    if rotulo == "RSA PRIVATE KEY":
        return _rsa_pkcs1(der)
    if rotulo == "EC PRIVATE KEY":
        return _ec_sec1(der)
    _, corpo, _ = _der(der)
    itens = _sequencia(corpo)
    algoritmo = _sequencia(itens[1][1])
    oid = algoritmo[0][1]
    privada = itens[2][1]
    if oid == _OID_RSA:
        return _rsa_pkcs1(privada)
    if oid == _OID_EC:
        if len(algoritmo) > 1 and algoritmo[1][1] != _OID_P256:
            raise ValueError("só a curva P-256 é aceita para EC")
        return _ec_sec1(privada)
    raise ValueError("tipo de chave não suportado: use RSA ou EC P-256")


def _rsa_pkcs1(der):
    _, corpo, _ = _der(der)
    numeros = [int.from_bytes(c, "big") for _, c in _sequencia(corpo)]
    _versao, n, e, d = numeros[:4]
    return ChaveRSA(n, e, d)


def _ec_sec1(der):
    _, corpo, _ = _der(der)
    itens = _sequencia(corpo)
    return ChaveEC(int.from_bytes(itens[1][1], "big"))


class ChaveRSA:
    """Assina com RSASSA-PSS e SHA-256 (rsa_pss_rsae_sha256, 0x0804)."""

    algoritmo = 0x0804

    def __init__(self, n, e, d):
        self.n, self.e, self.d = n, e, d
        self.bits = n.bit_length()

    def assinar(self, mensagem):
        h = hashlib.sha256(mensagem).digest()
        em_bits = self.bits - 1
        em_len = (em_bits + 7) // 8
        sal = os.urandom(32)
        m_ = bytes(8) + h + sal
        hh = hashlib.sha256(m_).digest()
        ps = bytes(em_len - 32 - 32 - 2)
        db = ps + b"\x01" + sal
        mascara = _mgf1(hh, em_len - 32 - 1)
        mascarado = bytearray(a ^ b for a, b in zip(db, mascara))
        mascarado[0] &= 0xFF >> (8 * em_len - em_bits)
        em = bytes(mascarado) + hh + b"\xbc"
        s = pow(int.from_bytes(em, "big"), self.d, self.n)
        return s.to_bytes((self.bits + 7) // 8, "big")


def _mgf1(semente, tamanho):
    saida, i = b"", 0
    while len(saida) < tamanho:
        saida += hashlib.sha256(semente + i.to_bytes(4, "big")).digest()
        i += 1
    return saida[:tamanho]


# P-256 (SEC 2)
_PP = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff
_PN = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551
_PA = _PP - 3
_PG = (0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296,
       0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5)


def _jac_dobrar(p):
    x, y, z = p
    if y == 0:
        return (0, 1, 0)
    pp = _PP
    yy = y * y % pp
    s = 4 * x * yy % pp
    zz = z * z % pp
    m = (3 * x * x + _PA * zz * zz) % pp
    x3 = (m * m - 2 * s) % pp
    return (x3, (m * (s - x3) - 8 * yy * yy) % pp, 2 * y * z % pp)


def _jac_somar(p, q):
    if p[2] == 0:
        return q
    if q[2] == 0:
        return p
    pp = _PP
    x1, y1, z1 = p
    x2, y2, z2 = q
    z1z1, z2z2 = z1 * z1 % pp, z2 * z2 % pp
    u1, u2 = x1 * z2z2 % pp, x2 * z1z1 % pp
    s1, s2 = y1 * z2 * z2z2 % pp, y2 * z1 * z1z1 % pp
    if u1 == u2:
        return _jac_dobrar(p) if s1 == s2 else (0, 1, 0)
    h, r = (u2 - u1) % pp, (s2 - s1) % pp
    hh = h * h % pp
    hhh = h * hh % pp
    v = u1 * hh % pp
    x3 = (r * r - hhh - 2 * v) % pp
    return (x3, (r * (v - x3) - s1 * hhh) % pp, z1 * z2 * h % pp)


def _p256_mult(k, ponto):
    r = (0, 1, 0)
    q = (ponto[0], ponto[1], 1)
    while k:
        if k & 1:
            r = _jac_somar(r, q)
        q = _jac_dobrar(q)
        k >>= 1
    x, y, z = r
    zi = pow(z, _PP - 2, _PP)
    return (x * zi * zi % _PP, y * zi * zi * zi % _PP)


class ChaveEC:
    """Assina com ECDSA P-256 e SHA-256 (ecdsa_secp256r1_sha256, 0x0403).

    O nonce é determinístico (RFC 6979 simplificado: HMAC da chave e da
    mensagem) — um nonce repetido entre duas assinaturas entrega a chave.
    """

    algoritmo = 0x0403

    def __init__(self, d):
        self.d = d

    def assinar(self, mensagem):
        h = hashlib.sha256(mensagem).digest()
        z = int.from_bytes(h, "big")
        semente = self.d.to_bytes(32, "big") + h
        contador = 0
        while True:
            k = int.from_bytes(hmac.new(semente, contador.to_bytes(4, "big"),
                                        hashlib.sha256).digest(), "big") % _PN
            contador += 1
            if not k:
                continue
            r = _p256_mult(k, _PG)[0] % _PN
            if not r:
                continue
            s = pow(k, _PN - 2, _PN) * (z + r * self.d) % _PN
            if s:
                break
        return _der_inteiros(r, s)


def _der_inteiros(r, s):
    def inteiro(v):
        b = v.to_bytes((v.bit_length() + 8) // 8, "big")
        return b"\x02" + bytes([len(b)]) + b
    corpo = inteiro(r) + inteiro(s)
    return b"\x30" + bytes([len(corpo)]) + corpo
