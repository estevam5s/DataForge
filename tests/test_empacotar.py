"""dataforge empacotar — o programa num .pyz que roda com 'python app.pyz'."""
import hashlib
import os
import subprocess
import sys
import zipfile

from dataforge.empacotar import empacotar

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _projeto(tmp_path):
    app = tmp_path / "app"
    app.mkdir()
    (app / "util.df").write_text("action quadrado(x):\n    yield x * x\nrelay quadrado\n",
                                 encoding="utf-8")
    (app / "main.df").write_text(
        "adopt ./util as U\nadopt Arcane.OS as OS\n"
        "action dobro(x):\n    yield x * 2\n"
        "parallel processos:\n    a := dobro(21)\n    b := U.quadrado(5)\n"
        "out a, b\nout OS.argv()\n", encoding="utf-8")
    (app / ".env").write_text("SENHA=nao-vai\n", encoding="utf-8")
    (app / "chave.pem").write_text("x\n", encoding="utf-8")
    return app


def test_o_pyz_roda_com_modulo_vizinho_processos_e_argumentos(tmp_path):
    app = _projeto(tmp_path)
    r = empacotar(app / "main.df", tmp_path / "main.pyz")
    assert sorted(r["de_fora"]) == [".env", "chave.pem"]
    with zipfile.ZipFile(r["caminho"]) as z:
        nomes = z.namelist()
    assert "_app/main.df" in nomes and "_app/util.df" in nomes
    assert not any(".env" in n or n.endswith(".pem") for n in nomes)
    assert "_df/dataforge/idiomas/pt.py" in nomes
    env = dict(os.environ, NO_COLOR="1", DATAFORGE_CACHE=str(tmp_path / "cache"))
    env.pop("PYTHONPATH", None)
    saida = subprocess.run([sys.executable, r["caminho"], "x", "com espaço"],
                           cwd=tmp_path, capture_output=True, text=True,
                           encoding="utf-8", env=env, timeout=240)
    assert saida.returncode == 0, saida.stdout + saida.stderr
    assert saida.stdout.splitlines() == ["42 25", "[x, com espaço]"]


def test_o_mesmo_programa_monta_o_mesmo_arquivo(tmp_path):
    app = _projeto(tmp_path)
    a = empacotar(app / "main.df", tmp_path / "a.pyz")["caminho"]
    b = empacotar(app / "main.df", tmp_path / "b.pyz")["caminho"]
    def resumo(p):
        return hashlib.sha256(open(p, "rb").read()).hexdigest()
    assert resumo(a) == resumo(b)


def test_pela_linha_de_comando(tmp_path):
    app = _projeto(tmp_path)
    env = dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1")
    r = subprocess.run([sys.executable, "-m", "dataforge", "empacotar",
                        str(app / "main.df"), f"--saida={tmp_path / 'x.pyz'}"],
                       capture_output=True, text=True, encoding="utf-8", env=env)
    assert r.returncode == 0, r.stdout + r.stderr
    assert (tmp_path / "x.pyz").is_file() and "chave.pem" in r.stdout
