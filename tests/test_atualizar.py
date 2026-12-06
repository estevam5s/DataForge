"""dataforge atualizar: cada instalação se atualiza pelo caminho dela.

Sem rede: a versão publicada e o modo de instalação são simulados. O
caminho de verdade (pip contra o PyPI, dentro da venv do instalador) é
exercitado pela CI, nos jobs de instalador, com 'atualizar --check'.
"""
import os
import sys

import pytest

from dataforge import atualizar as A


def test_versoes_se_comparam_por_numero_e_nao_por_texto():
    assert A._numero("1.10.0") > A._numero("1.9.2")
    assert A._numero("2") == A._numero("2.0.0")


@pytest.mark.parametrize("modo, esperado", [
    ("instalador", ["-m", "pip", "install", "--upgrade"]),
    ("pip", ["-m", "pip", "install", "--upgrade"]),
    ("pip-usuario", ["--user"]),
])
def test_o_comando_sai_do_modo_de_instalacao(modo, esperado):
    comando = A.plano("9.9.9", {"modo": modo, "python": "/py/bin/python", "detalhe": ""})
    assert comando[0] == "/py/bin/python"
    assert "dataforge-lang==9.9.9" in comando
    for parte in esperado:
        assert parte in comando


def test_o_executavel_se_atualiza_pelo_instalador():
    comando = A.plano("9.9.9", {"modo": "executavel", "python": None, "detalhe": ""})
    texto = " ".join(comando)
    assert ("instalar.ps1" if os.name == "nt" else "instalar.sh") in texto
    assert "dataforge-lang-phi.vercel.app" in texto


def test_a_copia_do_repositorio_nao_se_atualiza_sozinha(capsys):
    # esta suíte roda de uma cópia editável: o comando manda usar o git
    assert A.como_foi_instalada()["modo"] == "editavel"
    linhas = []
    assert A.executar("9.9.9", saida=linhas.append) == 0
    assert any("git pull" in l for l in linhas)


def _instalacao(monkeypatch, modo):
    monkeypatch.setattr(A, "como_foi_instalada",
                        lambda: {"modo": modo, "python": sys.executable, "detalhe": ""})


def test_ja_na_mais_nova_nao_faz_nada(monkeypatch):
    _instalacao(monkeypatch, "pip")
    monkeypatch.setattr(A, "mais_nova", lambda prazo=10: A.__version__)
    linhas = []
    assert A.executar(saida=linhas.append) == 0
    assert any("mais nova" in l for l in linhas)


def test_versao_mais_velha_so_com_voltar(monkeypatch):
    _instalacao(monkeypatch, "pip")
    linhas = []
    assert A.executar("0.0.1", saida=linhas.append) == 0
    assert any("--voltar" in l for l in linhas)
    linhas.clear()
    assert A.executar("0.0.1", so_mostrar=True, voltar=True, saida=linhas.append) == 0
    assert any("dataforge-lang==0.0.1" in l for l in linhas)


def test_check_mostra_e_nao_executa(monkeypatch):
    _instalacao(monkeypatch, "instalador")
    chamado = []
    monkeypatch.setattr(A.subprocess, "run", lambda *a, **k: chamado.append(a))
    linhas = []
    assert A.executar("99.0.0", so_mostrar=True, saida=linhas.append) == 0
    assert not chamado
    assert any("faria:" in l and "pip" in l for l in linhas)


def test_sem_rede_diz_como_pedir_a_versao(monkeypatch):
    _instalacao(monkeypatch, "pip")
    monkeypatch.setattr(A, "mais_nova", lambda prazo=10: None)
    linhas = []
    assert A.executar(saida=linhas.append) == 1
    assert any("dataforge atualizar 1." in l for l in linhas)


def test_os_instaladores_trazem_o_python_portatil_e_a_dica_de_atualizar():
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    sh = open(os.path.join(raiz, "scripts", "instalar.sh"), encoding="utf-8").read()
    ps = open(os.path.join(raiz, "scripts", "instalar.ps1"), encoding="utf-8").read()
    for texto in (sh, ps):
        assert "python-build-standalone" in texto
        assert "dataforge atualizar" in texto
        # o domínio que responde 402 não pode voltar
        assert "dataforge-lang.vercel.app" not in texto
    # os oito alvos do Python portátil que o instalador de shell monta
    for alvo in ("apple-darwin", "unknown-linux-gnu", "unknown-linux-musl"):
        assert alvo in sh
    assert "pc-windows-msvc" in ps
    # o que o site serve é o que está no repositório
    for nome, texto in (("instalar.sh", sh), ("instalar.ps1", ps)):
        publicado = open(os.path.join(raiz, "site", "public", nome), encoding="utf-8").read()
        assert publicado == texto, f"site/public/{nome} está atrás de scripts/{nome}"
