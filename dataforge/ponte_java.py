# -*- coding: utf-8 -*-
"""A ponte para Java.

    adopt ./Calculadora.java as Calc

    out Calc.somar(2, 3)               // um método estático
    conta := Calc.Conta(100.0)         // a classe, chamada, constrói
    conta.depositar(50.0)              // e a instância responde

Como funciona
-------------
O arquivo é compilado com o 'javac' da máquina para uma pasta de cache
nomeada pelo resumo do código (mudou uma vírgula, compila de novo). Um
processo 'java' — um por interpretador, subido no primeiro 'adopt' —
roda 'ponte_java.java', e os dois conversam por linhas de JSON, como a
ponte para o Node.

O que atravessa:

| do DataForge      | para o Java                          | e de volta          |
|-------------------|--------------------------------------|---------------------|
| Integer           | int, long, short, byte (o que couber)| Integer             |
| Float             | double, float                        | Float               |
| String            | String, char (um caractere)          | String              |
| Boolean           | boolean                              | Boolean             |
| Cluster           | array do tipo do parâmetro           | Cluster (de List e array) |
| Vault             | —                                    | Vault (de Map)      |
| objeto Java       | a referência volta como estava       | ObjetoJava          |

A escolha entre métodos sobrecarregados é pelo nome, pela quantidade de
argumentos e por cada argumento caber no tipo do parâmetro; com dois que
cabem, vence o que converte menos ('somar(int, int)' antes de
'somar(double, double)' para dois inteiros).

O que ela NÃO faz: uma ação do DataForge não atravessa para o Java
(um 'Function<>' que chamasse de volta), pelo mesmo motivo da ponte JS —
o Java teria de chamar um processo que está parado esperando por ele.
"""

import atexit
import hashlib
import itertools
import json
import os
import re
import shutil
import subprocess
import sys
import threading

from .errors import ImportError_, RuntimeError_

EXTENSOES = (".java",)
FONTE_DA_PONTE = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                              "ponte_java.java")


def e_arquivo_java(caminho):
    return str(caminho).lower().endswith(EXTENSOES)


_JDK = None


def _javac_funciona(javac):
    try:
        r = subprocess.run([javac, "-version"], capture_output=True, text=True,
                           encoding="utf-8", errors="replace", timeout=20)
    except (OSError, subprocess.TimeoutExpired):
        return False
    # O 'javac' de /usr/bin no macOS é um atalho: sem JDK instalado ele
    # responde com código de erro e um texto pedindo para instalar Java.
    return r.returncode == 0 and "javac" in (r.stdout + r.stderr)


def _candidatos():
    casa = os.environ.get("JAVA_HOME")
    if casa:
        yield os.path.join(casa, "bin")
    no_path = shutil.which("javac")
    if no_path:
        yield os.path.dirname(os.path.realpath(no_path))
        yield os.path.dirname(no_path)
    if sys.platform == "darwin" and os.path.exists("/usr/libexec/java_home"):
        try:
            casa = subprocess.run(["/usr/libexec/java_home"], capture_output=True,
                                  text=True, encoding="utf-8", errors="replace",
                                  timeout=10).stdout.strip()
            if casa:
                yield os.path.join(casa, "bin")
        except (OSError, subprocess.TimeoutExpired):
            pass
    import glob
    for padrao in ("/opt/homebrew/opt/openjdk*/bin", "/usr/local/opt/openjdk*/bin",
                   "/Library/Java/JavaVirtualMachines/*/Contents/Home/bin",
                   "/usr/lib/jvm/*/bin",
                   "/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin"):
        for pasta in sorted(glob.glob(padrao), reverse=True):
            yield pasta


def jdk():
    """(javac, java) de um JDK que COMPILA, ou None.

    Procura em JAVA_HOME, no PATH, no java_home do macOS e nos lugares do
    Homebrew — o openjdk do Homebrew não entra no PATH sozinho, e uma
    ponte que só olhasse o PATH diria "não há Java" numa máquina que tem.
    """
    global _JDK
    if _JDK is not None:
        return _JDK or None
    for pasta in _candidatos():
        exe = ".exe" if os.name == "nt" else ""
        javac = os.path.join(pasta, "javac" + exe)
        java = os.path.join(pasta, "java" + exe)
        if os.path.isfile(javac) and os.path.isfile(java) and _javac_funciona(javac):
            _JDK = (javac, java)
            return _JDK
    _JDK = ()
    return None


def java_disponivel():
    return jdk() is not None


def _cache():
    raiz = os.environ.get("DATAFORGE_CACHE") or os.path.join(
        os.path.expanduser("~"), ".dataforge", "cache")
    pasta = os.path.join(raiz, "java")
    os.makedirs(pasta, exist_ok=True)
    return pasta


def _compilar(fonte, destino):
    """javac → .class. Um erro de compilação sai com a mensagem do javac."""
    if os.path.isdir(destino) and any(n.endswith(".class") for n in os.listdir(destino)):
        return
    temporaria = destino + ".parcial"
    shutil.rmtree(temporaria, ignore_errors=True)
    os.makedirs(temporaria)
    r = subprocess.run([jdk()[0], "-encoding", "UTF-8", "-nowarn", "-d", temporaria, fonte],
                       capture_output=True, text=True, encoding="utf-8",
                       errors="replace")
    if r.returncode != 0:
        shutil.rmtree(temporaria, ignore_errors=True)
        raise ImportError_(
            f"o javac não compilou '{os.path.basename(fonte)}'",
            nota=(r.stderr or r.stdout).strip()[-1200:],
            doc="tecnicas/interoperabilidade")
    # Gravar ao lado e renomear: um processo interrompido no meio não
    # deixa uma pasta de cache pela metade que pareceria pronta.
    shutil.rmtree(destino, ignore_errors=True)
    os.replace(temporaria, destino)


def _resumo(caminho):
    with open(caminho, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()[:20]


class _Processo:
    """O 'java' vivo e o cano até ele."""

    def __init__(self):
        if not java_disponivel():
            raise ImportError_(
                "A ponte para Java precisa de um JDK, e nenhum foi encontrado.",
                dica="instale um JDK 8 ou mais novo (https://adoptium.net) e rode de novo",
                doc="tecnicas/interoperabilidade")
        resumo = _resumo(FONTE_DA_PONTE)
        pasta = os.path.join(_cache(), "ponte-" + resumo)
        # O Java exige que a classe pública more num arquivo com o nome
        # dela: a fonte é copiada para 'DataForgePonte.java' antes.
        fontes = os.path.join(_cache(), "fonte-" + resumo)
        os.makedirs(fontes, exist_ok=True)
        copia = os.path.join(fontes, "DataForgePonte.java")
        if not os.path.isfile(copia):
            shutil.copyfile(FONTE_DA_PONTE, copia)
        _compilar(copia, pasta)
        self.proc = subprocess.Popen(
            [jdk()[1], "-Dfile.encoding=UTF-8", "-cp", pasta, "DataForgePonte"],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
            text=True, encoding="utf-8", errors="replace", bufsize=1)
        self.ids = itertools.count(1)
        self.trava = threading.Lock()
        primeira = self.proc.stdout.readline()
        if not primeira or not json.loads(primeira).get("pronto"):
            erro = self.proc.stderr.read() if self.proc.poll() is not None else ""
            raise ImportError_(f"A JVM não subiu a ponte: {erro.strip()[-400:]}",
                               doc="tecnicas/interoperabilidade")
        self.versao = json.loads(primeira).get("java", "")

    def pedir(self, op, **dados):
        with self.trava:
            if self.proc.poll() is not None:
                raise RuntimeError_("o processo java terminou; a ponte não está mais de pé")
            pedido = dict(dados, op=op, id=next(self.ids))
            sys.stdout.flush()
            self.proc.stdin.write(json.dumps(pedido, ensure_ascii=False) + "\n")
            self.proc.stdin.flush()
            while True:
                linha = self.proc.stdout.readline()
                if not linha:
                    erro = self.proc.stderr.read()
                    raise RuntimeError_(f"a JVM encerrou no meio do pedido: {erro.strip()[-400:]}")
                resposta = json.loads(linha)
                if "saida" in resposta:
                    # O 'println' do Java no Windows termina em '\r\n', e o
                    # stdout do Python ali converte '\n' em '\r\n' de novo:
                    # sairia '\r\r\n', uma linha em branco a mais.
                    sys.stdout.write(resposta["saida"].replace("\r\n", "\n"))
                    sys.stdout.flush()
                    continue
                if resposta.get("id") != pedido["id"]:
                    continue
                if not resposta.get("ok"):
                    raise RuntimeError_(
                        f"{resposta.get('tipo', 'Exception')} no Java: {resposta.get('erro')}",
                        doc="tecnicas/interoperabilidade")
                return resposta

    def fechar(self):
        if self.proc.poll() is None:
            try:
                self.proc.stdin.close()
                self.proc.wait(timeout=3)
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


def _de_java(v):
    if isinstance(v, dict):
        if "$ref" in v:
            return ObjetoJava(v["$ref"], v.get("classe", ""))
        if "$numero" in v:
            return float(v["$numero"])
        return {k: _de_java(x) for k, x in v.items()}
    if isinstance(v, list):
        return [_de_java(x) for x in v]
    return v


def _para_java(v):
    if isinstance(v, ObjetoJava):
        return {"$ref": v._ref}
    if v is None or isinstance(v, (bool, int, float, str)):
        return v
    if isinstance(v, (list, tuple)):
        return [_para_java(x) for x in v]
    if callable(v):
        raise RuntimeError_(
            "uma ação do DataForge não atravessa para o Java",
            dica="chame o Java com os dados e use o resultado aqui",
            doc="tecnicas/interoperabilidade")
    if isinstance(v, dict):
        raise RuntimeError_(
            "um Vault não atravessa para o Java: não há um tipo de destino "
            "que o receba sem adivinhação",
            dica="passe os valores um a um, ou um Cluster",
            doc="tecnicas/interoperabilidade")
    return str(v)


class ObjetoJava:
    """Uma instância (ou classe) que vive na JVM."""

    __slots__ = ("_ref", "_classe")

    def __init__(self, ref, classe):
        object.__setattr__(self, "_ref", ref)
        object.__setattr__(self, "_classe", classe)

    def __getattr__(self, nome):
        if nome.startswith("__"):
            raise AttributeError(nome)
        ref = self._ref
        if nome in self.__dir__():
            # Método: devolve uma ação que invoca; campo: lê na hora.
            try:
                return _de_java(processo().pedir("ler", ref=ref, nome=nome)["valor"])
            except RuntimeError_:
                pass
        return lambda *args: _de_java(processo().pedir(
            "invocar", ref=ref, nome=nome,
            args=[_para_java(a) for a in args])["valor"])

    def __dir__(self):
        return processo().pedir("membros", ref=self._ref).get("valor", [])

    def __str__(self):
        return processo().pedir("texto", ref=self._ref).get("valor", "")

    __repr__ = __str__

    @property
    def name(self):
        return self._classe or "Java"


class ClasseJava:
    """A classe: chamada, constrói ('new'); seus estáticos viram nomes."""

    def __init__(self, ref, nome):
        self._ref = ref
        self.name = nome

    def __call__(self, *args):
        return _de_java(processo().pedir(
            "construir", ref=self._ref, args=[_para_java(a) for a in args])["valor"])

    def __str__(self):
        return f"<classe Java {self.name}>"

    __repr__ = __str__


def _classe_publica(caminho):
    """O nome da classe pública: o Java exige que seja o nome do arquivo,
    e o pacote ('package x.y;') entra no nome completo."""
    texto = open(caminho, encoding="utf-8").read()
    nome = os.path.splitext(os.path.basename(caminho))[0]
    pacote = re.search(r"^\s*package\s+([\w.]+)\s*;", texto, re.M)
    return (pacote.group(1) + "." + nome) if pacote else nome


def importar(caminho, nome_exibido=None):
    """O arquivo .java como módulo: o que o 'adopt' entrega."""
    if not java_disponivel():
        raise ImportError_(
            f"'{nome_exibido or caminho}' é Java, e nenhum JDK foi encontrado.",
            nota="procurei em JAVA_HOME, no PATH, no java_home do macOS e no "
                 "Homebrew; um 'java' sem 'javac' (só o JRE) não basta",
            dica="instale um JDK 8 ou mais novo (https://adoptium.net)",
            doc="tecnicas/interoperabilidade")
    destino = os.path.join(_cache(), _resumo(caminho))
    _compilar(caminho, destino)
    classe = _classe_publica(caminho)
    r = processo().pedir("importar", pasta=destino, classe=classe)
    ref = r["ref"]
    simples = classe.rsplit(".", 1)[-1]
    objeto = {"__name__": nome_exibido or simples, "__java__": classe}

    def estatico(nome):
        return lambda *args: _de_java(processo().pedir(
            "estatico", ref=ref, nome=nome, args=[_para_java(a) for a in args])["valor"])

    for nome in r.get("estaticos", []):
        objeto[nome] = estatico(nome)
    for nome in r.get("campos", []):
        objeto[nome] = _de_java(processo().pedir("ler", ref=ref, nome=nome)["valor"])
    objeto[simples] = ClasseJava(ref, simples)
    return objeto


def versao():
    """A versão da JVM que a ponte usa — sobe o processo se preciso."""
    return processo().versao if java_disponivel() else None
