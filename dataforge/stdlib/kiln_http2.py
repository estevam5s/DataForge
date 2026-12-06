# -*- coding: utf-8 -*-
"""HTTP/2 para o Kiln (RFC 9113), com o HPACK (RFC 7541) escrito aqui.

O que um navegador ganha: várias requisições na MESMA conexão, ao mesmo
tempo, sem a fila do HTTP/1.1, e cabeçalhos comprimidos. O que o código
de quem escreve as rotas ganha: nada a mudar — a rota é a mesma, porque o
pedido passa pelo mesmo `executar_pedido` do HTTP/1.1.

Como a conexão chega aqui:

- **h2** (o normal): HTTPS com ALPN. O navegador oferece "h2" no aperto
  de mão do TLS, e o servidor aceita. É assim que todo navegador fala
  HTTP/2 — nenhum navegador fala HTTP/2 sem TLS.
- **h2c com conhecimento prévio**: sem TLS, o cliente abre a conexão já
  com o prefácio do HTTP/2 (`curl --http2-prior-knowledge`). Serve para
  serviço falando com serviço numa rede interna.

O que ficou de fora, de propósito:

- **Server push**: os navegadores o removeram (Chrome em 2022). Anunciamos
  `SETTINGS_ENABLE_PUSH = 0`.
- **Prioridade**: o esquema da RFC 7540 foi descontinuado pela RFC 9113;
  os quadros PRIORITY são lidos e ignorados, como a especificação permite.
- **Concorrência dentro da conexão**: as streams de UMA conexão são
  atendidas em ordem, na thread dela. Conexões diferentes continuam em
  threads diferentes, como no HTTP/1.1. A multiplexação no fio existe (o
  cliente pode mandar tudo de uma vez, sem esperar), o atendimento em
  paralelo de uma mesma conexão não.
"""

import struct
import threading
import time

from .kiln_hpack_tabelas import BITS, CODIGOS, ESTATICA

PREFACIO = b"PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n"

# Tipos de quadro
DATA, HEADERS, PRIORITY, RST_STREAM, SETTINGS = 0x0, 0x1, 0x2, 0x3, 0x4
PUSH_PROMISE, PING, GOAWAY, WINDOW_UPDATE, CONTINUATION = 0x5, 0x6, 0x7, 0x8, 0x9

# Bandeiras
END_STREAM, ACK, END_HEADERS, PADDED, PRIORIDADE = 0x1, 0x1, 0x4, 0x8, 0x20

# Configurações (SETTINGS)
HEADER_TABLE_SIZE, ENABLE_PUSH, MAX_CONCURRENT_STREAMS = 0x1, 0x2, 0x3
INITIAL_WINDOW_SIZE, MAX_FRAME_SIZE, MAX_HEADER_LIST_SIZE = 0x4, 0x5, 0x6

# Códigos de erro
SEM_ERRO, ERRO_DE_PROTOCOLO, ERRO_DE_COMPRESSAO = 0x0, 0x1, 0x9
ERRO_DE_TAMANHO, CANCELADO = 0x6, 0x8

JANELA_INICIAL = 65535
QUADRO_PADRAO = 16384


class ErroH2(Exception):
    """Um erro de CONEXÃO: o servidor manda GOAWAY e fecha."""

    def __init__(self, codigo, motivo):
        super().__init__(motivo)
        self.codigo = codigo


# ═════════════════════════════════════════════════════════════
#  HPACK — a compressão dos cabeçalhos
# ═════════════════════════════════════════════════════════════

def _arvore_de_huffman():
    """A árvore de decodificação, montada uma vez a partir dos códigos.

    Cada nó é um dicionário {0: filho, 1: filho}; uma folha é o símbolo.
    """
    raiz = {}
    for simbolo, (codigo, bits) in enumerate(zip(CODIGOS, BITS)):
        no = raiz
        for i in range(bits - 1, 0, -1):
            no = no.setdefault((codigo >> i) & 1, {})
        no[codigo & 1] = simbolo
    return raiz


_ARVORE = _arvore_de_huffman()


def huffman_decodificar(dados):
    saida = bytearray()
    no = _ARVORE
    bits_no_caminho = 0
    for byte in dados:
        for i in range(7, -1, -1):
            no = no[(byte >> i) & 1]
            bits_no_caminho += 1
            if not isinstance(no, dict):
                if no == 256:
                    raise ErroH2(ERRO_DE_COMPRESSAO, "EOS dentro de um texto")
                saida.append(no)
                no = _ARVORE
                bits_no_caminho = 0
    # O que sobra no fim tem de ser o preenchimento: até 7 bits, todos 1
    # (o começo do EOS). Qualquer outra coisa é um texto mal formado.
    if bits_no_caminho > 7:
        raise ErroH2(ERRO_DE_COMPRESSAO, "preenchimento de Huffman longo demais")
    return bytes(saida)


def huffman_codificar(dados):
    acumulado, n = 0, 0
    for byte in dados:
        acumulado = (acumulado << BITS[byte]) | CODIGOS[byte]
        n += BITS[byte]
    falta = (8 - n % 8) % 8
    acumulado = (acumulado << falta) | ((1 << falta) - 1)
    n += falta
    return acumulado.to_bytes(n // 8, "big") if n else b""


def _ler_inteiro(dados, pos, prefixo):
    """Um inteiro com prefixo de N bits (RFC 7541, 5.1)."""
    maximo = (1 << prefixo) - 1
    valor = dados[pos] & maximo
    pos += 1
    if valor < maximo:
        return valor, pos
    deslocamento = 0
    while True:
        if pos >= len(dados):
            raise ErroH2(ERRO_DE_COMPRESSAO, "inteiro truncado")
        byte = dados[pos]
        pos += 1
        valor += (byte & 0x7F) << deslocamento
        deslocamento += 7
        if not byte & 0x80:
            return valor, pos
        if deslocamento > 28:
            raise ErroH2(ERRO_DE_COMPRESSAO, "inteiro grande demais")


def _escrever_inteiro(valor, prefixo, bandeiras=0):
    maximo = (1 << prefixo) - 1
    if valor < maximo:
        return bytes([bandeiras | valor])
    saida = bytearray([bandeiras | maximo])
    valor -= maximo
    while valor >= 128:
        saida.append((valor & 0x7F) | 0x80)
        valor >>= 7
    saida.append(valor)
    return bytes(saida)


def _ler_texto(dados, pos):
    huffman = dados[pos] & 0x80
    tamanho, pos = _ler_inteiro(dados, pos, 7)
    if pos + tamanho > len(dados):
        raise ErroH2(ERRO_DE_COMPRESSAO, "texto truncado")
    bruto = bytes(dados[pos:pos + tamanho])
    texto = huffman_decodificar(bruto) if huffman else bruto
    return texto.decode("utf-8", "replace"), pos + tamanho


class Decodificador:
    """O HPACK de entrada: a tabela dinâmica que o cliente vai montando."""

    def __init__(self, tamanho_maximo=4096):
        self.dinamica = []          # o mais novo primeiro
        self.tamanho = 0
        self.maximo = tamanho_maximo

    def _entrada(self, indice):
        if indice <= 0:
            raise ErroH2(ERRO_DE_COMPRESSAO, "índice 0 no HPACK")
        if indice <= len(ESTATICA):
            return ESTATICA[indice - 1]
        i = indice - len(ESTATICA) - 1
        if i >= len(self.dinamica):
            raise ErroH2(ERRO_DE_COMPRESSAO, f"índice {indice} fora da tabela")
        return self.dinamica[i]

    def _guardar(self, nome, valor):
        custo = len(nome.encode()) + len(valor.encode()) + 32
        self.dinamica.insert(0, (nome, valor))
        self.tamanho += custo
        self._encolher()

    def _encolher(self):
        while self.tamanho > self.maximo and self.dinamica:
            n, v = self.dinamica.pop()
            self.tamanho -= len(n.encode()) + len(v.encode()) + 32

    def decodificar(self, dados):
        cabecalhos = []
        pos = 0
        while pos < len(dados):
            byte = dados[pos]
            if byte & 0x80:                                  # indexado
                indice, pos = _ler_inteiro(dados, pos, 7)
                cabecalhos.append(self._entrada(indice))
            elif byte & 0x40:                                # com indexação
                indice, pos = _ler_inteiro(dados, pos, 6)
                if indice:
                    nome = self._entrada(indice)[0]
                else:
                    nome, pos = _ler_texto(dados, pos)
                valor, pos = _ler_texto(dados, pos)
                self._guardar(nome, valor)
                cabecalhos.append((nome, valor))
            elif byte & 0x20:                                # muda o tamanho
                novo, pos = _ler_inteiro(dados, pos, 5)
                self.maximo = novo
                self._encolher()
            else:                                            # sem indexar
                indice, pos = _ler_inteiro(dados, pos, 4)
                if indice:
                    nome = self._entrada(indice)[0]
                else:
                    nome, pos = _ler_texto(dados, pos)
                valor, pos = _ler_texto(dados, pos)
                cabecalhos.append((nome, valor))
        return cabecalhos


def codificar(cabecalhos):
    """O HPACK de saída, sem tabela dinâmica: literal, sem indexar.

    Sem estado entre respostas, nada que um erro de sincronia possa
    corromper; o nome usa o índice estático quando existe, e o texto vai
    em Huffman quando fica menor.
    """
    nomes = {}
    for i, (nome, _v) in enumerate(ESTATICA, 1):
        nomes.setdefault(nome, i)
    saida = bytearray()
    for nome, valor in cabecalhos:
        nome, valor = str(nome).lower(), str(valor)
        indice = nomes.get(nome, 0)
        saida += _escrever_inteiro(indice, 4)
        if not indice:
            saida += _texto(nome)
        saida += _texto(valor)
    return bytes(saida)


def _texto(texto):
    bruto = texto.encode("utf-8")
    comprimido = huffman_codificar(bruto)
    if len(comprimido) < len(bruto):
        return _escrever_inteiro(len(comprimido), 7, 0x80) + comprimido
    return _escrever_inteiro(len(bruto), 7) + bruto


# ═════════════════════════════════════════════════════════════
#  A conexão
# ═════════════════════════════════════════════════════════════

class _Stream:
    __slots__ = ("id", "cabecalhos", "corpo", "janela", "fechada_remota",
                 "bloco")

    def __init__(self, ident, janela):
        self.id = ident
        self.cabecalhos = []
        self.corpo = bytearray()
        self.janela = janela
        self.fechada_remota = False
        self.bloco = bytearray()


class Conexao:
    """Uma conexão HTTP/2: lê quadros, monta pedidos, escreve respostas."""

    def __init__(self, app, sock, endereco):
        self.app = app
        self.sock = sock
        self.ip = endereco[0] if endereco else "?"
        self.decodificador = Decodificador()
        self.streams = {}
        self.janela_conexao = JANELA_INICIAL
        self.janela_inicial = JANELA_INICIAL
        self.quadro_maximo = QUADRO_PADRAO
        self.ultima_stream = 0
        self.escrita = threading.Lock()
        self.buffer = bytearray()
        self.aberta = True

    # ── fio ──

    def _ler_exato(self, n):
        while len(self.buffer) < n:
            pedaco = self.sock.recv(65536)
            if not pedaco:
                raise ConnectionError("o cliente fechou a conexão")
            self.buffer += pedaco
        dados = bytes(self.buffer[:n])
        del self.buffer[:n]
        return dados

    def _ler_quadro(self):
        cab = self._ler_exato(9)
        tamanho = int.from_bytes(cab[0:3], "big")
        tipo, bandeiras = cab[3], cab[4]
        stream = int.from_bytes(cab[5:9], "big") & 0x7FFFFFFF
        if tamanho > 1 << 20:
            raise ErroH2(ERRO_DE_TAMANHO, f"quadro de {tamanho} bytes")
        return tipo, bandeiras, stream, self._ler_exato(tamanho)

    def _escrever_quadro(self, tipo, bandeiras, stream, carga=b""):
        cabecalho = (len(carga).to_bytes(3, "big") + bytes([tipo, bandeiras])
                     + (stream & 0x7FFFFFFF).to_bytes(4, "big"))
        with self.escrita:
            self.sock.sendall(cabecalho + carga)

    # ── ciclo ──

    def atender(self):
        try:
            if self._ler_exato(len(PREFACIO)) != PREFACIO:
                return
            self._escrever_quadro(SETTINGS, 0, 0, b"".join(
                struct.pack(">HI", chave, valor) for chave, valor in (
                    (ENABLE_PUSH, 0), (MAX_CONCURRENT_STREAMS, 100),
                    (INITIAL_WINDOW_SIZE, JANELA_INICIAL))))
            while self.aberta:
                self._tratar(*self._ler_quadro())
        except ErroH2 as erro:
            self._goaway(erro.codigo, str(erro))
        except (ConnectionError, OSError):
            pass
        finally:
            try:
                self.sock.close()
            except OSError:
                pass

    def _goaway(self, codigo, motivo=""):
        try:
            self._escrever_quadro(GOAWAY, 0, 0, struct.pack(
                ">II", self.ultima_stream, codigo) + motivo.encode()[:200])
        except OSError:
            pass
        self.aberta = False

    def _tratar(self, tipo, bandeiras, sid, carga):
        if tipo == SETTINGS:
            if bandeiras & ACK:
                return
            if len(carga) % 6:
                raise ErroH2(ERRO_DE_TAMANHO, "SETTINGS com tamanho errado")
            for i in range(0, len(carga), 6):
                chave, valor = struct.unpack(">HI", carga[i:i + 6])
                if chave == INITIAL_WINDOW_SIZE:
                    diferenca = valor - self.janela_inicial
                    self.janela_inicial = valor
                    for s in self.streams.values():
                        s.janela += diferenca
                elif chave == MAX_FRAME_SIZE:
                    self.quadro_maximo = max(QUADRO_PADRAO, min(valor, 1 << 24))
            self._escrever_quadro(SETTINGS, ACK, 0)
        elif tipo == PING:
            if not bandeiras & ACK:
                self._escrever_quadro(PING, ACK, 0, carga)
        elif tipo == WINDOW_UPDATE:
            aumento = int.from_bytes(carga[:4], "big") & 0x7FFFFFFF
            if sid == 0:
                self.janela_conexao += aumento
            elif sid in self.streams:
                self.streams[sid].janela += aumento
        elif tipo == HEADERS:
            self._cabecalhos(bandeiras, sid, carga)
        elif tipo == CONTINUATION:
            stream = self.streams.get(sid)
            if stream is None:
                raise ErroH2(ERRO_DE_PROTOCOLO, "CONTINUATION sem HEADERS")
            stream.bloco += carga
            if bandeiras & END_HEADERS:
                self._bloco_completo(stream)
        elif tipo == DATA:
            self._dados(bandeiras, sid, carga)
        elif tipo == RST_STREAM:
            self.streams.pop(sid, None)
        elif tipo == GOAWAY:
            self.aberta = False
        # PRIORITY e tipos desconhecidos: ignorados, como a RFC manda

    @staticmethod
    def _sem_preenchimento(bandeiras, carga):
        if bandeiras & PADDED:
            preenchimento = carga[0]
            carga = carga[1:len(carga) - preenchimento]
        return carga

    def _cabecalhos(self, bandeiras, sid, carga):
        if sid == 0 or sid % 2 == 0:
            raise ErroH2(ERRO_DE_PROTOCOLO, f"stream inválida: {sid}")
        carga = self._sem_preenchimento(bandeiras, carga)
        if bandeiras & PRIORIDADE:
            carga = carga[5:]
        stream = self.streams.get(sid)
        if stream is None:
            stream = _Stream(sid, self.janela_inicial)
            self.streams[sid] = stream
            self.ultima_stream = max(self.ultima_stream, sid)
        stream.bloco += carga
        if bandeiras & END_STREAM:
            stream.fechada_remota = True
        if bandeiras & END_HEADERS:
            self._bloco_completo(stream)

    def _bloco_completo(self, stream):
        stream.cabecalhos += self.decodificador.decodificar(bytes(stream.bloco))
        stream.bloco = bytearray()
        if stream.fechada_remota:
            self._responder(stream)

    def _dados(self, bandeiras, sid, carga):
        stream = self.streams.get(sid)
        tamanho = len(carga)
        corpo = self._sem_preenchimento(bandeiras, carga)
        if stream is not None:
            limite = self.app.config.get("limite_corpo", 10 * 1024 * 1024)
            if len(stream.corpo) + len(corpo) > limite:
                self._escrever_quadro(RST_STREAM, 0, sid,
                                      struct.pack(">I", CANCELADO))
                self.streams.pop(sid, None)
            else:
                stream.corpo += corpo
        # Devolve a janela na hora: quem guarda o corpo é a memória, e o
        # limite de tamanho já foi conferido acima.
        if tamanho:
            self._escrever_quadro(WINDOW_UPDATE, 0, 0, struct.pack(">I", tamanho))
            if stream is not None and not bandeiras & END_STREAM:
                self._escrever_quadro(WINDOW_UPDATE, 0, sid,
                                      struct.pack(">I", tamanho))
        if stream is not None and bandeiras & END_STREAM:
            stream.fechada_remota = True
            self._responder(stream)

    # ── a resposta ──

    def _responder(self, stream):
        from .kiln import Requisicao, executar_pedido, _serializar

        pseudo = {}
        cabecalhos = {}
        for nome, valor in stream.cabecalhos:
            if nome.startswith(":"):
                pseudo[nome] = valor
            elif nome in cabecalhos and nome == "cookie":
                cabecalhos[nome] += "; " + valor
            else:
                cabecalhos[nome] = valor
        if ":authority" in pseudo:
            cabecalhos.setdefault("host", pseudo[":authority"])
        metodo = pseudo.get(":method", "GET").upper()
        caminho = pseudo.get(":path", "/")

        self.app._contador["pedidos"] += 1
        inicio = time.perf_counter()
        req = Requisicao(metodo, caminho, cabecalhos, bytes(stream.corpo), self.ip)
        resp = executar_pedido(self.app, req, inicio)

        status = int(resp.get("status", 200))
        if resp.get("__fluxo__") is not None:
            self._responder_fluxo(stream, status, resp)
            return

        dados, tipo = _serializar(resp.get("body", ""), resp.get("content_type"))
        saida = [(":status", status), ("content-type", tipo),
                 ("content-length", len(dados))]
        saida += self._cabecalhos_de_saida(resp)
        if metodo == "HEAD":
            dados = b""
        self._enviar_cabecalhos(stream.id, saida, fim=not dados)
        if dados:
            self._enviar_dados(stream, dados, fim=True)
        self.streams.pop(stream.id, None)

    @staticmethod
    def _cabecalhos_de_saida(resp):
        # Cabeçalhos de conexão são proibidos no HTTP/2 (RFC 9113, 8.2.2):
        # um 'Connection: keep-alive' faria o navegador recusar a resposta.
        proibidos = {"connection", "keep-alive", "transfer-encoding",
                     "upgrade", "proxy-connection", "content-length",
                     "content-type"}
        saida = [(k, v) for k, v in resp.get("headers", {}).items()
                 if k.lower() not in proibidos]
        saida += [("set-cookie", c) for c in resp.get("cookies", [])]
        return saida

    def _enviar_cabecalhos(self, sid, cabecalhos, fim):
        bloco = codificar(cabecalhos)
        primeiro = bloco[:self.quadro_maximo]
        resto = bloco[self.quadro_maximo:]
        bandeiras = (END_STREAM if fim else 0) | (0 if resto else END_HEADERS)
        self._escrever_quadro(HEADERS, bandeiras, sid, primeiro)
        while resto:
            pedaco, resto = resto[:self.quadro_maximo], resto[self.quadro_maximo:]
            self._escrever_quadro(CONTINUATION, 0 if resto else END_HEADERS,
                                  sid, pedaco)

    def _enviar_dados(self, stream, dados, fim):
        """Manda o corpo respeitando as DUAS janelas: a da conexão e a da
        stream. Sem janela, lê quadros até o cliente devolver espaço."""
        if not dados:
            if fim:
                self._escrever_quadro(DATA, END_STREAM, stream.id, b"")
            return
        pos = 0
        while pos < len(dados):
            janela = min(self.janela_conexao, stream.janela, self.quadro_maximo)
            if janela <= 0:
                self._tratar(*self._ler_quadro())
                if stream.id not in self.streams:
                    return          # o cliente cancelou a stream
                continue
            pedaco = dados[pos:pos + janela]
            pos += len(pedaco)
            self.janela_conexao -= len(pedaco)
            stream.janela -= len(pedaco)
            ultimo = fim and pos >= len(dados)
            self._escrever_quadro(DATA, END_STREAM if ultimo else 0,
                                  stream.id, pedaco)

    def _responder_fluxo(self, stream, status, resp):
        """SSE e Kiln.stream: cada escrita vira um quadro DATA."""
        from .kiln_tempo_real import Fluxo

        saida = [(":status", status),
                 ("content-type", resp.get("content_type", "text/event-stream"))]
        saida += self._cabecalhos_de_saida(resp)
        self._enviar_cabecalhos(stream.id, saida, fim=False)

        conexao = self

        class _Escrita:
            def write(self, bruto):
                conexao._enviar_dados(stream, bytes(bruto), fim=False)

            def flush(self):
                pass

        fluxo = Fluxo(_Escrita())
        try:
            resp["__fluxo__"](fluxo)
        except (ConnectionError, OSError):
            pass
        except Exception as erro:          # noqa: BLE001
            try:
                fluxo.enviar({"erro": str(erro)}, tipo="erro")
            except Exception:
                pass
        finally:
            fluxo.fechar()
        try:
            self._escrever_quadro(DATA, END_STREAM, stream.id, b"")
        except OSError:
            pass
        self.streams.pop(stream.id, None)


def atender(app, sock, endereco):
    """Ponto de entrada: uma conexão que já disse que fala HTTP/2."""
    Conexao(app, sock, endereco).atender()
