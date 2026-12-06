# -*- coding: utf-8 -*-
"""A ponte para JavaScript e TypeScript.

    adopt ./calculo.mjs as Calc        // um arquivo JS do projeto
    adopt ./tipos.ts as T              // TypeScript, pelo Node 23.6+
    adopt JS.lodash as _               // um pacote do npm
    adopt JS.crypto as cripto          // um modulo do proprio Node

Como funciona
-------------
Um processo `node` (um por interpretador, subido no primeiro uso) roda
`ponte_js.mjs`, e os dois conversam por linhas de JSON. O que e VALOR
simples (numero, texto, booleano, null, lista, objeto literal) atravessa
convertido. Funcao, classe e instancia ficam do lado do Node e chegam
aqui como `ObjetoJS` — uma referencia que pede membro, chama e constroi
pela rede local do cano.

Por que um processo, e nao um motor JS embutido: o DataForge promete zero
dependencia no runtime, e um motor embutido seria uma dependencia binaria
enorme e ainda assim um JavaScript DIFERENTE do Node — sem `node:fs`, sem
npm. A ponte usa o Node que a maquina tem, e diz quando nao ha um.

TypeScript
----------
O Node 23.6+ roda `.ts` direto, apagando os tipos (*type stripping*).
Isso cobre o TypeScript que so anota; `enum` e `namespace` com codigo
exigem compilacao e sao recusados pelo proprio Node, com a mensagem dele.

O que ela NAO faz
-----------------
Uma acao do DataForge nao atravessa para o JS: `arr.map(lambda x: x * 2)`
nao funciona, porque o Node teria de chamar de volta um processo que esta
parado esperando a resposta. Traga o dado (`JS.valor(arr)`) e use o
pipeline daqui.
"""

import atexit
import itertools
import json
import os
import shutil
import subprocess
import sys
import threading

from .errors import ImportError_, RuntimeError_

#: `adopt JS.<pacote>` — o espaco de nomes reservado, como `Python.`.
PREFIXO = "JS"
EXTENSOES = (".js", ".mjs", ".cjs", ".ts", ".mts", ".cts")
SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ponte_js.mjs")


def e_caminho_de_ponte(nome):
    return str(nome).startswith(PREFIXO + ".") and len(str(nome)) > len(PREFIXO) + 1


def e_arquivo_js(caminho):
    return str(caminho).lower().endswith(EXTENSOES)


def node_disponivel():
    return shutil.which("node") is not None


class _Processo:
    """O `node` vivo e o cano até ele."""

    def __init__(self):
        executavel = shutil.which("node")
        if not executavel:
            raise ImportError_(
                "A ponte para JavaScript precisa do Node.js, e não há 'node' no PATH.",
                dica="instale o Node 22.6+ (https://nodejs.org) e rode de novo",
                doc="tecnicas/interoperabilidade")
        self.proc = subprocess.Popen(
            [executavel, "--no-warnings", "--experimental-strip-types", SCRIPT],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
            text=True, encoding="utf-8", errors="replace", bufsize=1)
        self.ids = itertools.count(1)
        self.trava = threading.Lock()
        primeira = self._linha()
        if not primeira or not json.loads(primeira).get("pronto"):
            erro = self.proc.stderr.read() if self.proc.poll() is not None else ""
            raise ImportError_(f"O Node não subiu a ponte: {erro.strip()[-400:]}",
                               doc="tecnicas/interoperabilidade")
        self.versao = json.loads(primeira).get("node", "")

    def _linha(self):
        return self.proc.stdout.readline()

    def pedir(self, op, **dados):
        with self.trava:
            if self.proc.poll() is not None:
                raise RuntimeError_("o processo do Node terminou; a ponte não está mais de pé")
            pedido = dict(dados, op=op, id=next(self.ids))
            # A saída do DataForge que ainda está no buffer sai ANTES da
            # do JS — senão um 'out' anterior apareceria depois.
            sys.stdout.flush()
            self.proc.stdin.write(json.dumps(pedido, ensure_ascii=False) + "\n")
            self.proc.stdin.flush()
            while True:
                linha = self._linha()
                if not linha:
                    erro = self.proc.stderr.read()
                    raise RuntimeError_(f"o Node encerrou no meio do pedido: {erro.strip()[-400:]}")
                resposta = json.loads(linha)
                if "saida" in resposta:
                    destino = sys.stderr if resposta.get("fluxo") == "stderr" else sys.stdout
                    destino.write(resposta["saida"])
                    destino.flush()
                    continue
                if resposta.get("id") != pedido["id"]:
                    continue
                if not resposta.get("ok"):
                    erro = RuntimeError_(
                        f"{resposta.get('tipo', 'Error')} no JavaScript: {resposta.get('erro')}",
                        nota=(resposta.get("pilha") or "").strip())
                    raise erro
                return resposta

    def fechar(self):
        if self.proc.poll() is None:
            try:
                self.proc.stdin.close()
                self.proc.wait(timeout=2)
            except Exception:                         # noqa: BLE001
                self.proc.kill()


_PROCESSO = None
_TRAVA = threading.Lock()


def processo():
    global _PROCESSO
    with _TRAVA:
        if _PROCESSO is None or _PROCESSO.proc.poll() is not None:
            _PROCESSO = _Processo()
            atexit.register(_PROCESSO.fechar)
        return _PROCESSO


def _de_resposta(r):
    if "$void" in r:
        return None
    if "$numero" in r:
        return float(r["$numero"].replace("Infinity", "inf"))
    if "$inteiro" in r:
        return int(r["$inteiro"])
    if "$ref" in r:
        return ObjetoJS(r["$ref"], r.get("tipo", "object"), r.get("nome", ""))
    return r.get("valor")


def _para_js(valor):
    if isinstance(valor, ObjetoJS):
        return {"$ref": valor._ref}
    if isinstance(valor, bool) or valor is None or isinstance(valor, (str, float)):
        return valor
    if isinstance(valor, int):
        return valor if abs(valor) < 2 ** 53 else {"$inteiro": str(valor)}
    if isinstance(valor, (list, tuple)):
        return [_para_js(v) for v in valor]
    if isinstance(valor, dict):
        return {str(k): _para_js(v) for k, v in valor.items()}
    if hasattr(valor, "campos"):            # record do DataForge
        return {str(k): _para_js(v) for k, v in valor.campos.items()}
    if callable(valor):
        raise RuntimeError_(
            "uma ação do DataForge não atravessa para o JavaScript",
            dica="traga os dados com JS.valor(...) e use o pipeline daqui",
            doc="tecnicas/interoperabilidade")
    return str(valor)


class ObjetoJS:
    """Uma função, classe ou objeto que vive no processo do Node."""

    __slots__ = ("_ref", "_tipo", "_nome")

    def __init__(self, ref, tipo, nome):
        object.__setattr__(self, "_ref", ref)
        object.__setattr__(self, "_tipo", tipo)
        object.__setattr__(self, "_nome", nome)

    def __getattr__(self, nome):
        if nome.startswith("__"):
            raise AttributeError(nome)
        return _de_resposta(processo().pedir("ler", ref=self._ref, nome=nome))

    def __setattr__(self, nome, valor):
        processo().pedir("escrever", ref=self._ref, nome=nome, valor=_para_js(valor))

    def __call__(self, *args):
        if self._tipo == "classe":
            return _de_resposta(processo().pedir("construir", ref=self._ref,
                                                 args=[_para_js(a) for a in args]))
        return _de_resposta(processo().pedir("chamar", ref=self._ref,
                                             args=[_para_js(a) for a in args]))

    def __getitem__(self, chave):
        return self.__getattr__(str(chave))

    def __contains__(self, chave):
        return chave in self.__dir__()

    def __dir__(self):
        return processo().pedir("chaves", ref=self._ref).get("valor", [])

    def __str__(self):
        return processo().pedir("texto", ref=self._ref).get("valor", "")

    __repr__ = __str__

    @property
    def name(self):                      # o interpretador nomeia o erro com isto
        return self._nome or "JS"


def importar(especificador, base, nome_exibido=None):
    """O módulo JS como um dicionário: o que o 'adopt' entrega."""
    if not node_disponivel():
        raise ImportError_(
            f"'{nome_exibido or especificador}' é JavaScript, e não há 'node' no PATH.",
            dica="instale o Node 22.6+ (https://nodejs.org)",
            doc="tecnicas/interoperabilidade")
    r = processo().pedir("importar", especificador=especificador, base=base)
    modulo = ObjetoJS(r["$ref"], "object", nome_exibido or especificador)
    nomes = modulo.__dir__()
    # O 'adopt' entrega um dicionário de nomes, como todo módulo. Cada
    # nome é lido uma vez; um 'default' (o export padrão) também vem.
    objeto = {n: getattr(modulo, n) for n in nomes}
    objeto["__name__"] = nome_exibido or especificador
    objeto["__js__"] = modulo
    return objeto


def importar_pacote(nome_completo, base):
    """`adopt JS.lodash` / `adopt JS.node.fs`."""
    especificador = nome_completo[len(PREFIXO) + 1:]
    # 'JS.date-fns' chega como está; '@escopo/pacote' se escreve com o
    # literal: adopt "JS.@escopo/pacote" — o ponto separa só o prefixo.
    return importar(especificador, base, nome_completo)


# ── O que o módulo Arcane.JS oferece ──────────────────────────────────

def valor(objeto):
    """Traz um objeto do Node como dado (JSON) — para usar o pipeline aqui."""
    if isinstance(objeto, ObjetoJS):
        return processo().pedir("valor", ref=objeto._ref).get("valor")
    return objeto


def novo(classe, *args):
    """`new Classe(...)` — para quando o Node não sabe que é classe."""
    if not isinstance(classe, ObjetoJS):
        raise RuntimeError_("JS.novo recebe uma classe vinda do JavaScript")
    return _de_resposta(processo().pedir("construir", ref=classe._ref,
                                         args=[_para_js(a) for a in args]))


def soltar(objeto):
    """Libera a referência do lado do Node."""
    if isinstance(objeto, ObjetoJS):
        processo().pedir("soltar", ref=objeto._ref)
    return None


def versao():
    """A versão do Node que a ponte usa, ou void sem Node."""
    if not node_disponivel():
        return None
    return processo().pedir("versao").get("valor")
