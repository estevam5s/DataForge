"""Módulos de projeto grande e a ponte para outras linguagens.

Cada forma nova do `adopt`/`relay` roda de verdade, em pastas criadas
aqui, e é conferida também pelo `check` — um recurso que roda e que o
analisador acusa é um falso alarme ensinado.

As pontes (Rust, Go, C, C++, JavaScript, TypeScript) usam o compilador e
o Node DESTA máquina; a falta de um deles pula só o teste dele, e diz por
quê.
"""

import os
import shutil
import subprocess
import sys
import textwrap

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def escrever(pasta, nome, texto):
    caminho = os.path.join(pasta, nome)
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "w", encoding="utf-8") as f:
        f.write(textwrap.dedent(texto).lstrip())
    return caminho


def rodar(arquivo, cwd=None, comando="run"):
    r = subprocess.run(
        [sys.executable, "-m", "dataforge", comando, arquivo],
        cwd=cwd or os.path.dirname(arquivo), capture_output=True, text=True,
        encoding="utf-8", errors="replace",
        env=dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1", DF_IDIOMA="pt",
                 DATAFORGE_CACHE=os.environ.get("DATAFORGE_CACHE", "")
                 or os.path.join(os.path.expanduser("~"), ".dataforge", "cache")),
        timeout=600)
    return r.returncode, r.stdout + r.stderr


@pytest.fixture
def projeto(tmp_path):
    escrever(tmp_path, "forge.toml", '[project]\nname = "app"\nversion = "0.1.0"\n')
    escrever(tmp_path, "lib/util/texto.df", """
        steady VERSAO := "1.0"
        type Id := Integer
        record Ponto:
            x: Integer
            y: Integer
        blueprint Caixa(lado):
            action area():
                yield self.lado ** 2
        action gritar(t):
            yield t.upper()
        relay VERSAO, Id, Ponto, Caixa, gritar
    """)
    escrever(tmp_path, "lib/index.df", """
        relay {gritar, Ponto as P, VERSAO} from ./util/texto
    """)
    escrever(tmp_path, "plugins/a.df", 'action iniciar(n):\n    yield n + 1\n')
    escrever(tmp_path, "plugins/b.df", 'action iniciar(n):\n    yield n * 2\n')
    return tmp_path


# ── Defeitos corrigidos ─────────────────────────────────────────────

def test_dois_modulos_com_o_mesmo_caminho_relativo_nao_se_confundem(tmp_path):
    """'./config' de a/ e de b/ são DOIS arquivos. O cache era pelo nome
    escrito, e o segundo import recebia o módulo do primeiro, calado."""
    escrever(tmp_path, "a/config.df", 'quem := "A"\n')
    escrever(tmp_path, "b/config.df", 'quem := "B"\n')
    escrever(tmp_path, "a/x.df", "adopt ./config as C\nrelay C\n")
    escrever(tmp_path, "b/y.df", "adopt ./config as C\nrelay C\n")
    main = escrever(tmp_path, "main.df",
                    "adopt ./a/x as X\nadopt ./b/y as Y\nout X.C.quem, Y.C.quem\n")
    codigo, saida = rodar(main)
    assert codigo == 0, saida
    assert saida.strip() == "A B"


def test_blueprint_de_outro_modulo_se_constroi_pelo_nome(projeto):
    main = escrever(projeto, "main.df",
                    "adopt ./lib/util/texto as T\nout T.Caixa(3).area(), T.Ponto(1, 2).x\n")
    codigo, saida = rodar(main)
    assert codigo == 0, saida
    assert saida.strip() == "9 1"


# ── Formas novas do adopt e do relay ────────────────────────────────

def test_adopt_a_partir_da_raiz_do_projeto(projeto):
    fundo = escrever(projeto, "src/a/b/main.df", """
        adopt @/lib/util/texto as T
        adopt lib.util.texto as T2
        out T.gritar("raiz"), T2.VERSAO
    """)
    # rodado de OUTRA pasta: a raiz vem do forge.toml, não do cwd
    codigo, saida = rodar(fundo, cwd=os.path.expanduser("~"))
    assert codigo == 0, saida
    assert saida.strip() == "RAIZ 1.0"


def test_adopt_curinga(projeto):
    main = escrever(projeto, "main.df", """
        adopt * from ./lib/util/texto
        out gritar("x"), VERSAO, Caixa(2).area()
    """)
    codigo, saida = rodar(main)
    assert codigo == 0, saida
    assert saida.strip() == "X 1.0 4"
    codigo, saida = rodar(main, comando="check")
    assert codigo == 0, saida


def test_relay_seletivo_monta_uma_fachada(projeto):
    main = escrever(projeto, "main.df", """
        adopt ./lib/index as L
        out L.gritar("f"), L.P(1, 1).y, L.VERSAO
    """)
    codigo, saida = rodar(main)
    assert codigo == 0, saida
    assert saida.strip() == "F 1 1.0"
    codigo, saida = rodar(main, comando="check")
    assert codigo == 0, saida


def test_relay_seletivo_de_um_nome_que_nao_existe_e_acusado(projeto):
    escrever(projeto, "lib/ruim.df", "relay {naoTem} from ./util/texto\n")
    main = escrever(projeto, "main.df", "adopt ./lib/ruim as R\n")
    codigo, saida = rodar(main)
    assert codigo != 0 and "naoTem" in saida
    codigo, saida = rodar(os.path.join(projeto, "lib", "ruim.df"), comando="check")
    assert codigo != 0 and "naoTem" in saida


def test_check_acusa_membro_inexistente_atraves_da_fachada(projeto):
    main = escrever(projeto, "main.df", "adopt ./lib/index as L\nout L.gritarr(1)\n")
    codigo, saida = rodar(main, comando="check")
    assert codigo != 0 and "gritarr" in saida


def test_adopt_dinamico(projeto):
    main = escrever(projeto, "main.df", """
        total := 0
        cycle nome in ["a", "b"]:
            p := adopt($"./plugins/{nome}")
            total += p.iniciar(10)
        out total
        out adopt("Arcane.Math").sqrt(16)
        assert adopt("./plugins/a") is adopt("@/plugins/a"), "o mesmo objeto, carregado uma vez"
    """)
    codigo, saida = rodar(main)
    assert codigo == 0, saida
    assert saida.split() == ["31", "4.0"]
    codigo, saida = rodar(main, comando="check")
    assert codigo == 0, saida


def test_adopt_dinamico_recusa_o_que_nao_e_texto(projeto):
    main = escrever(projeto, "main.df", "m := adopt(42)\n")
    codigo, saida = rodar(main)
    assert codigo != 0 and "String" in saida


# ── As pontes ───────────────────────────────────────────────────────

FONTES = {
    "soma.rs": ("rustc", """
        #[no_mangle]
        pub extern "C" fn somar(a: i64, b: i64) -> i64 { a + b }
        #[no_mangle]
        pub extern "C" fn media(a: f64, b: f64) -> f64 { (a + b) / 2.0 }
    """, "out S.somar(40, 2), S.media(3.0, 4.0)", "42 3.5"),
    "fib.go": ("go", """
        package main
        import "C"
        //export Fib
        func Fib(n C.longlong) C.longlong {
        \ta, b := C.longlong(0), C.longlong(1)
        \tfor i := C.longlong(0); i < n; i++ { a, b = b, a+b }
        \treturn a
        }
        func main() {}
    """, "out S.Fib(50)", "12586269025"),
    "mat.c": ("cc", """
        #include <stdint.h>
        int64_t quadrado(int64_t x) { return x * x; }
    """, "out S.quadrado(12)", "144"),
    "vet.cpp": ("c++", """
        #include <cstdint>
        #include <numeric>
        #include <vector>
        extern "C" {
        int64_t soma_ate(int64_t n) { std::vector<int64_t> v(n); std::iota(v.begin(), v.end(), 1); return std::accumulate(v.begin(), v.end(), (int64_t)0); }
        }
    """, "out S.soma_ate(100)", "5050"),
    "calc.mjs": ("node", """
        export function somar(a, b) { return a + b; }
        export class Conta { constructor(s) { this.saldo = s; } depositar(v) { this.saldo += v; console.log("depositou", v); return this.saldo; } }
        export async function devagar(x) { return new Promise(r => setTimeout(() => r(x * 10), 5)); }
    """, 'out S.somar(2, 3)\nc := S.Conta(100)\nout c.depositar(50)\nout S.devagar(4)',
        "5\ndepositou 50\n150\n40"),
    "tipos.ts": ("node", """
        export interface Pessoa { nome: string; idade: number }
        export function saudar(p: Pessoa): string { return `oi, ${p.nome}`; }
    """, 'out S.saudar({"nome": "Ana", "idade": 30})', "oi, Ana"),
}


@pytest.mark.parametrize("arquivo", sorted(FONTES))
def test_ponte(tmp_path, arquivo):
    ferramenta, fonte, uso, esperado = FONTES[arquivo]
    if not shutil.which(ferramenta):
        pytest.skip(f"'{ferramenta}' não está instalado nesta máquina")
    escrever(tmp_path, arquivo, fonte)
    main = escrever(tmp_path, "main.df", f"adopt ./{arquivo} as S\n{uso}\n")
    codigo, saida = rodar(main)
    if arquivo.endswith(".go") and os.name == "nt":
        # no Windows a ponte recusa o Go, e diz por quê, em vez de cair
        assert codigo != 0 and "Windows" in saida, saida
        return
    assert codigo == 0, saida
    assert saida.strip() == esperado


def test_ponte_nativa_mostra_o_erro_do_compilador(tmp_path):
    if not shutil.which("cc"):
        pytest.skip("sem compilador C")
    escrever(tmp_path, "ruim.c", "int f( { return 1; }\n")
    main = escrever(tmp_path, "main.df", "adopt ./ruim.c as R\n")
    codigo, saida = rodar(main)
    assert codigo != 0
    assert "não compilou" in saida


def test_ponte_nativa_confere_a_aridade(tmp_path):
    if not shutil.which("cc"):
        pytest.skip("sem compilador C")
    escrever(tmp_path, "m.c", "#include <stdint.h>\nint64_t dobro(int64_t x) { return 2 * x; }\n")
    main = escrever(tmp_path, "main.df", "adopt ./m.c as M\nout M.dobro(1, 2)\n")
    codigo, saida = rodar(main)
    assert codigo != 0 and "recebe 1 argumento" in saida


def test_ponte_js_erro_do_javascript_vira_erro_daqui(tmp_path):
    if not shutil.which("node"):
        pytest.skip("sem node")
    escrever(tmp_path, "x.mjs", "export function falhar() { throw new TypeError('quebrou'); }\n")
    main = escrever(tmp_path, "main.df", """
        adopt ./x.mjs as X
        monitor:
            X.falhar()
        handle Error as e:
            out "pegou", e.message
    """)
    codigo, saida = rodar(main)
    assert codigo == 0, saida
    assert "TypeError no JavaScript: quebrou" in saida


def test_ponte_js_modulo_do_node(tmp_path):
    if not shutil.which("node"):
        pytest.skip("sem node")
    main = escrever(tmp_path, "main.df", """
        adopt JS.path as caminho
        out caminho.join("a", "b", "c.txt")
    """)
    codigo, saida = rodar(main)
    assert codigo == 0, saida
    # o 'path' do Node é o do sistema: no Windows a barra é '\\'
    assert saida.strip().replace("\\", "/") == "a/b/c.txt"


def test_interop_diz_o_que_a_maquina_tem():
    sys.path.insert(0, RAIZ)
    from dataforge.stdlib import get_module
    I = get_module("Arcane.Interop")
    linguagens = I["linguagens"]()
    assert set(linguagens) >= {"python", "javascript", "typescript", "rust", "go", "c", "cpp"}
    assert linguagens["python"]


def test_assinaturas_lidas_da_fonte(tmp_path):
    sys.path.insert(0, RAIZ)
    from dataforge import ponte_nativa
    rs = escrever(tmp_path, "a.rs", """
        #[no_mangle]
        pub extern "C" fn f(a: i32, b: f64) -> bool { true }
        #[no_mangle]
        pub extern "C" fn g(s: String) -> i64 { 0 }
    """)
    achadas, ignoradas = ponte_nativa.assinaturas(rs)
    assert achadas == {"f": (["i32", "f64"], "bool")}
    assert "g" in ignoradas, "String do Rust não é da ABI do C — fica de fora, com motivo"


# ── Segurança ───────────────────────────────────────────────────────

@pytest.mark.parametrize("pedido", ["./x.c", "./x.rs", "./x.go", "./x.cpp",
                                    "./x.mjs", "./x.ts", "JS.child_process",
                                    "Arcane.Interop", "Arcane.JS"])
def test_a_fronteira_de_capacidade_cobre_as_pontes(pedido):
    """Sem isto, 'adopt ./x.c' rodava código de máquina dentro do cofre que
    recusa 'adopt Arcane.C' — a ponte nova abria a fronteira por baixo."""
    sys.path.insert(0, RAIZ)
    from dataforge.stdlib.arcane_capacidade import _exigida
    assert _exigida(pedido) in ("nativo", "javascript")


def test_o_cofre_recusa_um_arquivo_nativo_e_libera_com_a_capacidade(tmp_path):
    if not shutil.which("cc"):
        pytest.skip("sem compilador C")
    escrever(tmp_path, "m.c", "#include <stdint.h>\nint64_t tres(void) { return 3; }\n")
    main = escrever(tmp_path, "main.df", """
        adopt Arcane.Capacidade as Cap
        action usar():
            adopt ./m.c as M
            yield M.tres()
        monitor:
            Cap.executar(usar, ["arquivos"])
            out "passou"
        handle Error:
            out "recusado"
        out Cap.executar(usar, ["nativo"])
    """)
    codigo, saida = rodar(main)
    assert codigo == 0, saida
    assert saida.split() == ["recusado", "3"]


def test_from_bytes_nao_abre_pickle():
    """'pickle.loads' executa código: um from_bytes sobre bytes de fora
    entregava a máquina a quem escreveu os bytes."""
    import pickle
    sys.path.insert(0, RAIZ)
    from dataforge.stdlib import get_module
    from dataforge.errors import DataForgeError
    S = get_module("Arcane.Serialization")
    assert S["from_bytes"](S["to_bytes"]({"a": [1, 2]})) == {"a": [1, 2]}

    class Bomba:
        def __reduce__(self):
            return (os.system, ("echo pwned",))
    with pytest.raises(DataForgeError):
        S["from_bytes"](list(pickle.dumps(Bomba())))


def test_from_xml_recusa_entidades():
    sys.path.insert(0, RAIZ)
    from dataforge.stdlib import get_module
    from dataforge.errors import DataForgeError
    S = get_module("Arcane.Serialization")
    risadas = ('<?xml version="1.0"?><!DOCTYPE r [<!ENTITY a "aaaa">'
               '<!ENTITY b "&a;&a;&a;&a;">]><r>&b;</r>')
    with pytest.raises(DataForgeError):
        S["from_xml"](risadas)
    assert S["from_xml"]("<r><a>1</a></r>") == {"a": "1"}


def test_random_string_usa_secrets():
    import inspect
    sys.path.insert(0, RAIZ)
    from dataforge.stdlib.arcane_text import ArcaneText
    fonte = inspect.getsource(ArcaneText._random_string)
    assert "secrets" in fonte and "random.choices" not in fonte


def test_pacote_com_arquivo_especial_e_recusado(tmp_path):
    import io
    import tarfile
    sys.path.insert(0, RAIZ)
    from dataforge.packages import ErroPacote, _extrair_seguro
    bruto = io.BytesIO()
    with tarfile.open(fileobj=bruto, mode="w:gz") as tar:
        fifo = tarfile.TarInfo("pacote/cano")
        fifo.type = tarfile.FIFOTYPE
        tar.addfile(fifo)
    bruto.seek(0)
    with tarfile.open(fileobj=bruto, mode="r:gz") as tar:
        with pytest.raises(ErroPacote):
            _extrair_seguro(tar, str(tmp_path))
