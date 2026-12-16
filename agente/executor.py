# -*- coding: utf-8 -*-
"""O executor do agente DataForge: roda, confere e formata código, isolado.

Executar DataForge é executar código arbitrário — a linguagem tem FFI
(`Arcane.C`) e ponte para o Python (`adopt Python.os`), e uma conferência
de texto não impediria nada. O isolamento é do CONTÊINER, e ele é feito
para não ter o que perder:

- roda numa rede Docker **interna** só dele e do servidor MCP: sem
  internet e sem enxergar os outros serviços do VPS;
- usuário sem privilégio (`nobody`), sistema de arquivos só de leitura,
  `/tmp` em memória, memória e número de processos limitados;
- nenhum segredo no ambiente, a não ser o token que o servidor MCP usa
  para falar com ele — e que não é passado ao programa executado;
- cada execução numa pasta nova, com prazo de CPU e de relógio, saída
  truncada, e o grupo de processos inteiro morto ao fim.

Rota única: `POST /executar` com `{acao, codigo, entrada, arquivos}`.
Sem dependência além do Python; o DataForge mora em `/app/dataforge`.
"""

import hmac
import json
import os
import resource
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

APP = os.environ.get("DATAFORGE_APP", "/app")
TOKEN = os.environ.get("EXEC_TOKEN", "")
PRAZO = float(os.environ.get("PRAZO", "20"))
TETO_SAIDA = 20000
TETO_CODIGO = 200_000
TETO_ARQUIVOS = 20
_VAGAS = threading.BoundedSemaphore(int(os.environ.get("SIMULTANEOS", "3")))

# Carrega o DataForge sem deixar a pasta de trabalho no caminho: um
# 'dataforge.py' escrito pelo usuário sombrearia o pacote.
_LANCADOR = (
    "import sys\n"
    f"sys.path[:] = [{APP!r}] + [p for p in sys.path if p and p != '.']\n"
    "from dataforge.cli import main\n"
    "sys.argv = ['dataforge'] + sys.argv[1:]\n"
    "sys.exit(main())\n"
)


def _limites(prazo):
    def aplicar():
        os.setsid()
        cpu = int(prazo) + 2
        resource.setrlimit(resource.RLIMIT_CPU, (cpu, cpu))
        resource.setrlimit(resource.RLIMIT_FSIZE, (20 * 1024 * 1024,) * 2)
        resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
        try:
            teto = 900 * 1024 * 1024
            resource.setrlimit(resource.RLIMIT_AS, (teto, teto))
        except (ValueError, OSError):
            pass
    return aplicar


def _cortar(texto):
    if len(texto) <= TETO_SAIDA:
        return texto
    return texto[:TETO_SAIDA] + f"\n… (saída cortada: {len(texto)} caracteres no total)"


def _nome_seguro(nome):
    nome = str(nome)
    if not nome or "/" in nome or "\\" in nome or nome.startswith(".") or len(nome) > 80:
        raise ValueError(f"nome de arquivo recusado: {nome!r} (sem pasta, sem '.' no começo)")
    return nome


def executar(acao, codigo, entrada="", arquivos=None, prazo=None):
    if acao not in ("run", "check", "fmt", "lint"):
        raise ValueError("ação deve ser run, check, fmt ou lint")
    if not isinstance(codigo, str) or not codigo.strip():
        raise ValueError("mande o código DataForge em 'codigo'")
    if len(codigo) > TETO_CODIGO:
        raise ValueError("código grande demais (limite de 200 mil caracteres)")
    arquivos = arquivos or {}
    if len(arquivos) > TETO_ARQUIVOS:
        raise ValueError(f"no máximo {TETO_ARQUIVOS} arquivos extras")
    prazo = min(float(prazo or PRAZO), PRAZO)
    pasta = tempfile.mkdtemp(prefix="df-")
    try:
        for nome, conteudo in arquivos.items():
            with open(os.path.join(pasta, _nome_seguro(nome)), "w", encoding="utf-8") as f:
                f.write(str(conteudo)[:TETO_CODIGO])
        principal = os.path.join(pasta, "main.df")
        with open(principal, "w", encoding="utf-8") as f:
            f.write(codigo)
        argumentos = {"run": ["run", "main.df"], "check": ["check", "main.df"],
                      "fmt": ["fmt", "main.df"], "lint": ["lint", "main.df"]}[acao]
        ambiente = {
            "PATH": "/usr/local/bin:/usr/bin:/bin", "HOME": pasta, "TMPDIR": pasta,
            "LANG": "C.UTF-8", "PYTHONIOENCODING": "utf-8", "NO_COLOR": "1",
            "DATAFORGE_SEM_TROCA": "1", "DF_NATIVO": "0",
            "PYTHONDONTWRITEBYTECODE": "1",
        }
        inicio = time.monotonic()
        proc = subprocess.Popen(
            [sys.executable, "-E", "-s", "-c", _LANCADOR, *argumentos],
            cwd=pasta, env=ambiente, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
            stderr=subprocess.PIPE, preexec_fn=_limites(prazo))
        estourou = False
        try:
            saida, erros = proc.communicate((entrada or "").encode("utf-8"), timeout=prazo)
        except subprocess.TimeoutExpired:
            estourou = True
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except OSError:
                pass
            saida, erros = proc.communicate()
        resultado = {
            "acao": acao,
            "codigo_de_saida": proc.returncode,
            "saida": _cortar(saida.decode("utf-8", "replace")),
            "erros": _cortar(erros.decode("utf-8", "replace")),
            "segundos": round(time.monotonic() - inicio, 3),
        }
        if estourou:
            resultado["erros"] += (f"\n(o programa passou do prazo de {prazo:g} s e foi "
                                   "interrompido: laço infinito, ou espera por rede — "
                                   "este ambiente não tem internet)")
            resultado["codigo_de_saida"] = 124
        if acao == "fmt":
            with open(principal, encoding="utf-8") as f:
                resultado["formatado"] = f.read()
        return resultado
    finally:
        shutil.rmtree(pasta, ignore_errors=True)


class Manipulador(BaseHTTPRequestHandler):
    server_version = "dataforge-executor"
    sys_version = ""

    def log_message(self, fmt, *args):
        print(self.address_string(), fmt % args, file=sys.stderr)

    def _json(self, codigo, corpo):
        dados = json.dumps(corpo, ensure_ascii=False).encode("utf-8")
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(dados)))
        self.end_headers()
        self.wfile.write(dados)

    def do_GET(self):
        if self.path == "/saude":
            return self._json(200, {"ok": True})
        self._json(404, {"erro": "use POST /executar"})

    def do_POST(self):
        if self.path.rstrip("/") != "/executar":
            return self._json(404, {"erro": "use /executar"})
        if not TOKEN or not hmac.compare_digest(self.headers.get("Authorization", ""),
                                                f"Bearer {TOKEN}"):
            return self._json(401, {"erro": "token inválido"})
        tamanho = int(self.headers.get("Content-Length") or 0)
        if tamanho > 2_000_000:
            return self._json(413, {"erro": "pedido grande demais"})
        try:
            pedido = json.loads(self.rfile.read(tamanho) or b"{}")
        except ValueError:
            return self._json(400, {"erro": "JSON inválido"})
        if not _VAGAS.acquire(timeout=30):
            return self._json(503, {"erro": "executor ocupado; tente de novo"})
        try:
            self._json(200, executar(pedido.get("acao", "run"), pedido.get("codigo"),
                                     pedido.get("entrada", ""), pedido.get("arquivos"),
                                     pedido.get("prazo")))
        except ValueError as erro:
            self._json(400, {"erro": str(erro)})
        finally:
            _VAGAS.release()


if __name__ == "__main__":
    if not TOKEN:
        sys.exit("falta EXEC_TOKEN")
    porta = int(os.environ.get("PORTA", "8081"))
    print(f"dataforge-executor na porta {porta}", file=sys.stderr)
    ThreadingHTTPServer(("0.0.0.0", porta), Manipulador).serve_forever()
