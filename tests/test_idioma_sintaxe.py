"""Toda mensagem do parser e do lexer sai traduzida.

A regra genérica 'Expected {q} after {onde}' traduzia a moldura e deixava
o resto em inglês — 'Era esperado 'in' depois de the comprehension name'.
Medido ao escrever o livro: 117 de 146 mensagens de sintaxe vazavam
inglês, e são justamente as que quem está aprendendo mais vê.

A lista sai do CÓDIGO (ast), e não de uma cópia: uma mensagem nova no
parser sem tradução reprova aqui.
"""
import ast
import os

import pytest

from dataforge import idioma

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHAMADAS = ("expect", "error", "ParseError", "LexError")


def _texto(no):
    if isinstance(no, ast.Constant) and isinstance(no.value, str):
        return no.value
    if isinstance(no, ast.JoinedStr):
        return "".join(p.value if isinstance(p, ast.Constant) else "X"
                       for p in no.values)
    if isinstance(no, ast.BinOp) and isinstance(no.op, ast.Add):
        a, b = _texto(no.left), _texto(no.right)
        return a + b if a is not None and b is not None else None
    return None


def _mensagens():
    achadas = set()
    for arq in ("parser.py", "lexer.py"):
        caminho = os.path.join(RAIZ, "dataforge", arq)
        with open(caminho, encoding="utf-8") as f:
            arvore = ast.parse(f.read())
        for no in ast.walk(arvore):
            if not isinstance(no, ast.Call):
                continue
            nome = getattr(no.func, "attr", getattr(no.func, "id", ""))
            if nome not in CHAMADAS:
                continue
            for arg in no.args:
                t = _texto(arg)
                if t and any(c.isalpha() for c in t) and t[0] != "\n":
                    achadas.add(t)
    return sorted(achadas)


# As três que dependem de um valor escolhido em execução: a conferência
# é feita com um valor real de cada forma.
VARIANTES = {
    "'X' cannot modify X; it applies to: X.":
        "'private' cannot modify a blueprint; it applies to: action, field.",
    "X takes X — got X in 'X<X>'.":
        "Cluster<…> takes one type — got 2 in 'Cluster<A, B>'.",
}

MENSAGENS = _mensagens()


def _ja_em_portugues(texto):
    """Os módulos 4.0 já escrevem a mensagem em português."""
    return any(c in texto for c in "ãõçéêáíóú") or texto.startswith("era ")


def test_ha_mensagens_para_conferir():
    assert len(MENSAGENS) > 100


@pytest.mark.parametrize("idioma_alvo", ["pt", "es"])
@pytest.mark.parametrize("mensagem", MENSAGENS)
def test_mensagem_de_sintaxe_e_traduzida(mensagem, idioma_alvo):
    if _ja_em_portugues(mensagem):
        pytest.skip("a mensagem já nasce em português")
    mensagem = VARIANTES.get(mensagem, mensagem)
    traduzida = idioma.traduzir(mensagem, idioma_alvo)
    assert traduzida != mensagem, f"sem tradução: {mensagem!r}"
    for vazamento in (" the ", " after ", "Expected", " needs ", " must "):
        assert vazamento not in traduzida, (mensagem, traduzida)
