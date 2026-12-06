"""'parallel processos:' — o 'parallel' que usa os núcleos de verdade."""
import os
import subprocess
import sys

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _rodar(tmp_path, fonte):
    (tmp_path / "p.df").write_text(fonte, encoding="utf-8")
    env = dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1", DF_IDIOMA="en")
    return subprocess.run([sys.executable, "-m", "dataforge", "run", "p.df"],
                          cwd=tmp_path, capture_output=True, text=True,
                          encoding="utf-8", env=env, timeout=240)


BASE = '''action soma_quadrados(de, ate):
    total := 0
    cycle n from de to ate:
        total += n * n
    yield total

action dividir(a, b):
    yield a / b
'''


def test_cada_chamada_num_processo_e_os_nomes_valem_depois(tmp_path):
    r = _rodar(tmp_path, BASE + '''
parallel processos:
    a := soma_quadrados(1, 1000)
    b := soma_quadrados(1001, 2000)
    soma_quadrados(1, 10)
out a + b
assert a + b is soma_quadrados(1, 2000)
''')
    assert r.returncode == 0, r.stdout + r.stderr
    assert r.stdout.strip() == str(sum(n * n for n in range(1, 2001)))


def test_os_varios_argumentos_chegam_todos(tmp_path):
    # P.processo/pool.enviar levavam só o primeiro argumento
    r = _rodar(tmp_path, BASE + '''
adopt Arcane.Concurrent as P
t := P.processo(dividir, 9, 3)
out t.esperar()
''')
    assert r.returncode == 0, r.stdout + r.stderr
    assert r.stdout.strip() == "3.0"


def test_o_erro_do_filho_chega_ao_handle_com_os_outros(tmp_path):
    r = _rodar(tmp_path, BASE + '''
monitor:
    parallel processos:
        x := dividir(1, 0)
        y := dividir(2, 1)
        z := dividir(3, 0)
handle Error as e:
    out e.type, len(e.outros)
''')
    assert r.returncode == 0, r.stdout + r.stderr
    assert r.stdout.split()[-1] == "1"


def test_linha_que_nao_e_chamada_e_recusada_na_leitura(tmp_path):
    r = _rodar(tmp_path, "parallel processos:\n    out 1\n")
    assert r.returncode != 0
    assert "must be a call of an action" in r.stdout + r.stderr


def test_processos_continua_um_nome_livre(tmp_path):
    r = _rodar(tmp_path, "processos := 3\nparallel:\n    out processos\n")
    assert r.returncode == 0 and r.stdout.strip() == "3"
