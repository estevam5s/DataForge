# -*- coding: utf-8 -*-
"""A ponte para Rust, Go, C e C++ — `adopt ./soma.rs as S`.

O que acontece no `adopt`
-------------------------
1. O arquivo é compilado como **biblioteca dinâmica** pelo compilador DE
   VERDADE da linguagem (`rustc --crate-type cdylib`, `go build
   -buildmode=c-shared`, `cc`/`c++ -shared`). Nada é reimplementado.
2. O resultado vai para `~/.dataforge/cache/nativo/`, com o nome tirado
   do **sha256 da fonte + compilador + plataforma**: rodar de novo não
   recompila, e mudar uma vírgula recompila.
3. As funções exportadas são lidas da fonte — `#[no_mangle] pub extern
   "C" fn`, `//export`, e as declarações de C/`extern "C"` — e cada uma
   vira uma ação com a assinatura DECLARADA no `Arcane.C`. O tipo vem do
   código de quem escreveu, nunca de um palpite: um `i32` lido como `i64`
   corrompe memória longe da linha que causou.

Tudo atravessa pela ABI do C, que é a única que as quatro linguagens
falam em comum. Por isso o que passa é o que a ABI do C carrega: números,
booleanos e texto (`*const c_char`, `*C.char`, `const char*`). Uma
`String` do Rust ou uma `string` do Go não atravessam — e a mensagem diz
qual tipo usar.

Uma função cuja assinatura este leitor não entende NÃO some: ela fica de
fora da lista, e `S.__biblioteca__.funcao("nome", [...], "...")` a
declara à mão, com os tipos do `Arcane.C`.
"""

import hashlib
import os
import re
import shutil
import subprocess
import sys
import tempfile

from .errors import ImportError_

EXTENSOES = {".rs": "rust", ".go": "go", ".c": "c",
             ".cpp": "cpp", ".cc": "cpp", ".cxx": "cpp"}

_SUFIXO = ".dylib" if sys.platform == "darwin" else (".dll" if os.name == "nt" else ".so")


def e_arquivo_nativo(caminho):
    return os.path.splitext(str(caminho))[1].lower() in EXTENSOES


def linguagem_de(caminho):
    return EXTENSOES.get(os.path.splitext(str(caminho))[1].lower())


def compiladores():
    """Quais compiladores esta máquina tem — o que a ponte pode compilar."""
    return {
        "rust": shutil.which("rustc"),
        "go": shutil.which("go"),
        "c": shutil.which("cc") or shutil.which("clang") or shutil.which("gcc"),
        "cpp": shutil.which("c++") or shutil.which("clang++") or shutil.which("g++"),
    }


_INSTALAR = {
    "rust": "instale com https://rustup.rs",
    "go": "instale com https://go.dev/dl",
    "c": "instale um compilador C (Xcode Command Line Tools, build-essential, MSVC)",
    "cpp": "instale um compilador C++ (clang++, g++ ou MSVC)",
}


def _pasta_de_cache():
    base = os.environ.get("DATAFORGE_CACHE") or os.path.join(
        os.path.expanduser("~"), ".dataforge", "cache")
    pasta = os.path.join(base, "nativo")
    os.makedirs(pasta, exist_ok=True)
    return pasta


def compilar(caminho, linguagem=None):
    """Compila (ou acha no cache) e devolve o caminho da biblioteca."""
    linguagem = linguagem or linguagem_de(caminho)
    if linguagem not in _INSTALAR:
        raise ImportError_(f"não sei compilar '{caminho}' para a ponte nativa",
                           dica="extensões aceitas: .rs, .go, .c, .cpp, .cc",
                           doc="tecnicas/interoperabilidade")
    compilador = compiladores()[linguagem]
    if not compilador:
        raise ImportError_(
            f"'{os.path.basename(caminho)}' é {linguagem.upper()}, e não achei o compilador.",
            dica=_INSTALAR[linguagem], doc="tecnicas/interoperabilidade")
    with open(caminho, "rb") as f:
        fonte = f.read()
    marca = hashlib.sha256(fonte + compilador.encode() + sys.platform.encode()
                           + linguagem.encode()).hexdigest()[:24]
    nome_base = re.sub(r"[^A-Za-z0-9_]", "_", os.path.splitext(os.path.basename(caminho))[0])
    destino = os.path.join(_pasta_de_cache(), f"{nome_base}-{marca}{_SUFIXO}")
    if os.path.isfile(destino):
        return destino

    temporario = tempfile.mkdtemp(prefix="df-nativo-")
    saida = os.path.join(temporario, "lib" + _SUFIXO)
    try:
        if linguagem == "rust":
            cmd = [compilador, "--crate-type", "cdylib", "-O", "--edition", "2021",
                   "-o", saida, caminho]
            ambiente = None
        elif linguagem == "go":
            if os.name == "nt":
                # Medido na CI: a DLL do Go carregada pelo Python morre com
                # "runtime: g0 stack" na primeira chamada. Recusar aqui
                # troca um processo derrubado por uma mensagem que diz o
                # que fazer.
                raise ImportError_(
                    "a ponte para Go não funciona no Windows",
                    nota="o runtime do Go dentro de uma DLL carregada pelo "
                         "Python quebra a pilha na primeira chamada",
                    dica="no Windows, escreva essa parte em C, C++ ou Rust — "
                         "as três pontes funcionam lá —, ou rode no WSL",
                    doc="tecnicas/interoperabilidade")
            # O Go exige um módulo; o arquivo é copiado para uma pasta
            # própria para não depender do go.mod de quem está ao lado.
            copia = os.path.join(temporario, "main.go")
            shutil.copy(caminho, copia)
            cmd = [compilador, "build", "-buildmode=c-shared", "-o", saida, copia]
            ambiente = dict(os.environ, CGO_ENABLED="1", GO111MODULE="off",
                            GOCACHE=os.environ.get("GOCACHE")
                            or os.path.join(_pasta_de_cache(), "go-build"))
        elif linguagem == "c":
            cmd = [compilador, "-shared", "-fPIC", "-O2", "-o", saida, caminho]
            ambiente = None
        else:
            cmd = [compilador, "-shared", "-fPIC", "-O2", "-std=c++17", "-o", saida, caminho]
            ambiente = None
        if os.name == "nt" and linguagem in ("c", "cpp"):
            # O compilador do Windows costuma ser o MinGW, e a DLL dele
            # depende de 'libstdc++-6.dll' e 'libgcc_s', que não estão no
            # caminho do Python: o 'adopt' falhava com "não consegui abrir
            # a biblioteca" numa DLL que existe. Ligadas por dentro, ela
            # abre sozinha.
            # '-static' também leva a libwinpthread, de que a libstdc++ do
            # MinGW depende: só as duas primeiras não bastaram (medido na CI).
            cmd[1:1] = ["-static", "-static-libgcc"] + (
                ["-static-libstdc++"] if linguagem == "cpp" else [])
        r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                           errors="replace", env=ambiente, cwd=temporario, timeout=300)
        if r.returncode != 0 or not os.path.isfile(saida):
            mensagem = (r.stderr or r.stdout).strip()
            raise ImportError_(
                f"o {linguagem.upper()} não compilou '{os.path.basename(caminho)}'.",
                nota=mensagem[-1500:],
                dica="o erro acima é do compilador da própria linguagem",
                doc="tecnicas/interoperabilidade")
        # Grava ao lado e troca de nome: um processo interrompido não
        # deixa no cache uma biblioteca pela metade.
        provisorio = destino + ".tmp"
        shutil.copy(saida, provisorio)
        os.replace(provisorio, destino)
        return destino
    finally:
        shutil.rmtree(temporario, ignore_errors=True)


# ── As assinaturas, lidas da fonte ────────────────────────────────────

_TIPOS_RUST = {
    "i8": "i8", "i16": "i16", "i32": "i32", "i64": "i64",
    "u8": "u8", "u16": "u16", "u32": "u32", "u64": "u64",
    "f32": "f32", "f64": "f64", "bool": "bool",
    "usize": "tamanho", "isize": "i64",
    "*const c_char": "texto", "*mut c_char": "texto",
    "*const std::os::raw::c_char": "texto", "*const std::ffi::c_char": "texto",
    "c_int": "i32", "c_long": "i64", "c_double": "f64", "c_float": "f32",
}
_TIPOS_GO = {
    "C.int": "i32", "C.long": "i64", "C.longlong": "i64", "C.short": "i16",
    "C.char": "i8", "C.uint": "u32", "C.ulong": "u64", "C.ulonglong": "u64",
    "C.double": "f64", "C.float": "f32", "*C.char": "texto",
    "int": "i64", "int64": "i64", "int32": "i32", "int16": "i16", "int8": "i8",
    "uint": "u64", "uint64": "u64", "uint32": "u32", "uint16": "u16", "uint8": "u8",
    "float64": "f64", "float32": "f32", "bool": "bool", "uintptr": "tamanho",
}
_TIPOS_C = {
    "int": "i32", "unsigned int": "u32", "unsigned": "u32", "short": "i16",
    "long": "i64", "long long": "i64", "unsigned long": "u64",
    "unsigned long long": "u64", "int8_t": "i8", "int16_t": "i16",
    "int32_t": "i32", "int64_t": "i64", "uint8_t": "u8", "uint16_t": "u16",
    "uint32_t": "u32", "uint64_t": "u64", "size_t": "tamanho",
    "double": "f64", "float": "f32", "bool": "bool", "_Bool": "bool",
    "char": "i8", "const char*": "texto", "char*": "texto", "void": "void",
}


def _limpar_c(tipo):
    tipo = re.sub(r"\s+", " ", tipo.strip())
    tipo = re.sub(r"\s*\*\s*", "*", tipo)
    return tipo


def _parametros(texto, separar):
    texto = texto.strip()
    if not texto or texto == "void":
        return []
    return [separar(p.strip()) for p in texto.split(",") if p.strip()]


def assinaturas(caminho, linguagem=None):
    """{nome: (argumentos, retorno)} — ou o motivo, para cada função lida."""
    linguagem = linguagem or linguagem_de(caminho)
    with open(caminho, encoding="utf-8") as f:
        fonte = f.read()
    achadas, ignoradas = {}, {}

    if linguagem == "rust":
        padrao = re.compile(
            r"#\[(?:unsafe\()?no_mangle\)?\]\s*pub\s+(?:unsafe\s+)?extern\s+\"C\"\s+fn\s+"
            r"(\w+)\s*\(([^)]*)\)\s*(?:->\s*([^{]+?))?\s*\{")
        for nome, params, ret in padrao.findall(fonte):
            try:
                args = _parametros(params, lambda p: _TIPOS_RUST[p.split(":", 1)[1].strip()])
                retorno = _TIPOS_RUST[ret.strip()] if ret.strip() else "void"
                achadas[nome] = (args, retorno)
            except (KeyError, IndexError):
                ignoradas[nome] = "um tipo que não é da ABI do C"
    elif linguagem == "go":
        padrao = re.compile(r"//export\s+(\w+)\s*\nfunc\s+(\w+)\s*\(([^)]*)\)\s*([^{]*)\{")
        for exportado, nome, params, ret in padrao.findall(fonte):
            try:
                partes = [p.strip() for p in params.split(",") if p.strip()]
                # 'a, b C.int' — o tipo vale para os nomes antes dele.
                tipos, pendentes = [], 0
                for p in partes:
                    pedacos = p.split(None, 1)
                    if len(pedacos) == 1:
                        pendentes += 1
                        continue
                    t = _TIPOS_GO[pedacos[1].strip()]
                    tipos += [t] * (pendentes + 1)
                    pendentes = 0
                if pendentes:
                    raise KeyError
                ret = ret.strip()
                retorno = _TIPOS_GO[ret] if ret else "void"
                achadas[exportado] = (tipos, retorno)
            except KeyError:
                ignoradas[exportado] = "um tipo que não atravessa (string do Go? use *C.char)"
    else:
        # C e C++: as funções de nível de topo; em C++, só as de
        # 'extern "C"' têm nome que se acha (sem name mangling).
        corpo = fonte
        if linguagem == "cpp":
            blocos = re.findall(r'extern\s+"C"\s*\{(.*?)\n\}', fonte, re.S)
            soltas = re.findall(r'extern\s+"C"\s+([^{;]+\([^)]*\)\s*\{)', fonte)
            corpo = "\n".join(blocos + soltas)
        padrao = re.compile(
            r"^[ \t]*(?:static\s+)?((?:const\s+)?(?:unsigned\s+|signed\s+)?"
            r"(?:long\s+long|long|int|short|char|double|float|bool|_Bool|void|size_t|"
            r"u?int(?:8|16|32|64)_t)\s*\**)\s*(\w+)\s*\(([^)]*)\)\s*\{", re.M)
        for ret, nome, params in padrao.findall(corpo):
            if ret.strip().startswith("static"):
                continue
            try:
                def um(p):
                    p = re.sub(r"\b\w+\s*$", "", p) if not p.strip().endswith("*") else p
                    return _TIPOS_C[_limpar_c(p)]
                args = _parametros(params, um)
                achadas[nome] = (args, _TIPOS_C[_limpar_c(ret)])
            except KeyError:
                ignoradas[nome] = "um tipo que não é da ABI do C"
    return achadas, ignoradas


def importar(caminho, nome_exibido=None):
    """Compila, carrega e devolve as funções como um módulo."""
    from .stdlib.arcane_c import carregar
    linguagem = linguagem_de(caminho)
    biblioteca_caminho = compilar(caminho, linguagem)
    biblioteca = carregar(biblioteca_caminho, procurar=False)
    achadas, ignoradas = assinaturas(caminho, linguagem)
    if not achadas and not ignoradas:
        raise ImportError_(
            f"'{os.path.basename(caminho)}' não exporta nenhuma função.",
            dica={"rust": '#[no_mangle] pub extern "C" fn somar(a: i64, b: i64) -> i64',
                  "go": "//export Somar  (logo acima de: func Somar(a, b C.longlong) C.longlong)",
                  "c": "int64_t somar(int64_t a, int64_t b) { … }",
                  "cpp": 'extern "C" int64_t somar(int64_t a, int64_t b) { … }'}[linguagem],
            doc="tecnicas/interoperabilidade")
    modulo = {}
    for nome, (args, retorno) in achadas.items():
        modulo[nome] = biblioteca.funcao(nome, args, retorno)
    modulo["__name__"] = nome_exibido or os.path.basename(caminho)
    modulo["__file__"] = caminho
    modulo["__biblioteca__"] = biblioteca
    modulo["__ignoradas__"] = dict(ignoradas)
    modulo["__linguagem__"] = linguagem
    return modulo
