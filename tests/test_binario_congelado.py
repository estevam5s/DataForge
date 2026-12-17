"""O que quebrava SO no executavel congelado (PyInstaller).

O release v1.1.0 caiu em seis exercicios nos tres sistemas, e nenhum
deles falhava pelo Python. Todos tinham a mesma forma: um modulo que
pergunta ao DISCO o que o proprio pacote tem — e congelado, os modulos
moram dentro do binario, sem '.py' em disco.

Estes testes simulam o congelado (sem construir nada) e travam as
quatro correcoes. A prova de verdade e o job 'binario' do CI, que
constroi o executavel em todo push e roda os exercicios por ele.
"""

import os
import sys
import types

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)


def test_os_catalogos_de_idioma_vem_pelo_import_e_nao_pelo_disco(monkeypatch):
    """Sem 'pt.py' em disco, o portugues continua la.

    Antes, 'registro' fazia glob de '*.py' na pasta do pacote, achava
    zero catalogos no binario, e todo executavel publicado falava
    ingles — calado, porque o ingles e o piso legitimo da camada.
    """
    import glob
    from dataforge import idiomas

    monkeypatch.setattr(glob, "glob", lambda *a, **k: [])
    registro = idiomas.registro(recarregar=True)
    try:
        assert "pt" in registro
        assert "es" in registro
        assert registro["pt"]["inteiras"]
    finally:
        monkeypatch.undo()
        idiomas.registro(recarregar=True)


def test_processos_nao_exigem_main_em_disco_quando_congelado(monkeypatch):
    """Congelado, o filho re-executa o binario; '__main__' nao importa."""
    from dataforge.stdlib import arcane_paralelo as P

    falso = types.ModuleType("__main__")
    falso.__file__ = os.path.join(RAIZ, "_internal", "_entrada_binario.py")
    monkeypatch.setitem(sys.modules, "__main__", falso)

    # Pelo Python, um '__main__' que nao existe em disco e recusado...
    with pytest.raises(Exception):
        P._exigir_main_importavel()
    # ...e no binario, nao.
    monkeypatch.setattr(sys, "frozen", True, raising=False)
    P._exigir_main_importavel()


def test_o_ecossistema_sem_fonte_responde_em_vez_de_estourar(monkeypatch):
    from dataforge.stdlib import arcane_ecossistema as Eco

    monkeypatch.setattr(Eco, "_RAIZ", os.path.join(RAIZ, "nao-existe"))
    r = Eco.conferir()
    assert r["ok"] is False
    assert "motivo" in r
    # A contagem do nucleo sai do proprio pacote, e bate com o disco.
    pelo_pacote = Eco._modulos_do_nucleo()
    monkeypatch.setattr(Eco, "_RAIZ", RAIZ)
    assert pelo_pacote == Eco._modulos_do_nucleo()


def test_arquivo_oculto_nao_e_orfao():
    """'._x.py' (AppleDouble do macOS num disco externo) nao e modulo."""
    from dataforge.stdlib import arcane_ecossistema as Eco

    assert all(not f.startswith(".") for f in Eco._modulos_do_nucleo())


def test_o_binario_leva_os_arquivos_de_dados_do_pacote():
    """Todo arquivo nao-Python de 'dataforge/' entra no executavel.

    '--collect-submodules' so leva modulos: 'ponte_java.java' e
    'ponte_js.mjs' ficavam fora, e as pontes morriam com "No such file".
    """
    with open(os.path.join(RAIZ, "scripts", "gerar_binario.py"),
              encoding="utf-8") as f:
        fonte = f.read()
    assert '"--collect-data", "dataforge"' in fonte


def test_o_ci_prova_o_binario_em_todo_push():
    """O binario nao pode ser provado so na tag: foi assim que quebrou."""
    with open(os.path.join(RAIZ, ".github", "workflows", "ci.yml"),
              encoding="utf-8") as f:
        ci = f.read()
    assert "scripts/gerar_binario.py --verificar" in ci
    assert "scripts/exercicios_pelo_binario.sh" in ci
