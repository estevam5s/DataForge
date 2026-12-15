"""O cache de árvores guarda pickle, e pickle executa código ao abrir.

Estes testes provam as duas linhas de defesa: um arquivo que não foi
escrito por este usuário (sem a assinatura HMAC) nunca chega ao
`pickle.loads`, e uma pasta que outros podem escrever não é usada.
"""

import os
import pickle
import stat
import sys

import pytest

from dataforge import cache
from dataforge.lexer import tokenize
from dataforge.parser import parse


@pytest.fixture
def cache_isolado(tmp_path, monkeypatch):
    raiz = tmp_path / "cache"
    monkeypatch.setenv("DATAFORGE_CACHE", str(raiz))
    monkeypatch.setattr(cache, "DESLIGADO", False)
    monkeypatch.setattr(cache, "_chave_hmac", None)
    return raiz


class _Bomba:
    """Ao ser aberta, cria um arquivo — a prova de que o código rodou."""
    alvo = ""

    def __reduce__(self):
        return (open, (self.alvo, "w"))


def test_a_arvore_guardada_volta_igual(cache_isolado, tmp_path):
    fonte = tmp_path / "a.df"
    fonte.write_text("x := 1\nout x\n", encoding="utf-8")
    primeira = cache.arvore(str(fonte), fonte.read_text(), parse, tokenize)
    assert cache.ler(str(fonte)) is not None
    assert type(cache.ler(str(fonte))) is type(primeira)


def test_um_pickle_plantado_sem_assinatura_nunca_e_aberto(cache_isolado, tmp_path,
                                                         monkeypatch):
    fonte = tmp_path / "b.df"
    fonte.write_text("out 1\n", encoding="utf-8")
    cache.arvore(str(fonte), fonte.read_text(), parse, tokenize)

    # Quem consegue escrever na pasta troca a árvore por uma bomba.
    destino = cache._arquivo_de(cache._chave(str(fonte)))
    prova = tmp_path / "explodiu"
    bomba = _Bomba()
    bomba.alvo = str(prova)
    with open(destino, "wb") as f:
        f.write(b"\0" * 32 + pickle.dumps(bomba))

    assert cache.ler(str(fonte)) is None
    assert not prova.exists(), "o pickle plantado foi executado"


@pytest.mark.skipif(sys.platform == "win32", reason="permissão POSIX")
def test_a_pasta_criada_e_so_do_dono(cache_isolado, tmp_path):
    fonte = tmp_path / "c.df"
    fonte.write_text("out 2\n", encoding="utf-8")
    cache.arvore(str(fonte), fonte.read_text(), parse, tokenize)
    modo = stat.S_IMODE(os.stat(cache.pasta()).st_mode)
    assert not modo & 0o077, oct(modo)
    chave = os.path.join(os.path.dirname(cache.pasta()), "chave-do-cache")
    assert not stat.S_IMODE(os.stat(chave).st_mode) & 0o077


@pytest.mark.skipif(sys.platform == "win32", reason="permissão POSIX")
def test_uma_pasta_que_outros_escrevem_e_recusada(cache_isolado, tmp_path):
    fonte = tmp_path / "d.df"
    fonte.write_text("out 3\n", encoding="utf-8")
    cache.arvore(str(fonte), fonte.read_text(), parse, tokenize)
    os.chmod(cache.pasta(), 0o777)
    try:
        assert cache.ler(str(fonte)) is None
    finally:
        os.chmod(cache.pasta(), 0o700)
