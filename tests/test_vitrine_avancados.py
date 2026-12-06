"""Os componentes de aplicação de dados da Vitrine — rodados pela Sonda.

Cada um é exercitado pelo caminho de quem usa: um programa DataForge
monta a página, a Sonda clica (manda o valor que o clique mandaria) e
roda de novo. Conferir só o HTML provaria o desenho, e não a interação.
"""

import os
import subprocess
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PROGRAMA = r'''
adopt Arcane.Vitrine as V

vendas := [
    {"regiao": "Sul", "mes": "jan", "valor": 120, "vendedor": "Ana"},
    {"regiao": "Sul", "mes": "fev", "valor": 80, "vendedor": "Bia"},
    {"regiao": "Norte", "mes": "jan", "valor": 200, "vendedor": "Caio"},
    {"regiao": "Norte", "mes": "fev", "valor": void, "vendedor": "Ana"},
]
movidos := []
escolhido := []

action pagina():
    linhas := V.filtros(vendas)
    V.perfil(linhas)
    V.pivo(vendas, "regiao", "mes", "valor", "soma")
    m := V.kanban(["a fazer", "fazendo", "feito"], [
        {"id": 1, "titulo": "Lexer", "coluna": "feito"},
        {"id": 2, "titulo": "Parser", "coluna": "a fazer"}])
    movidos.clear()
    cycle c in m:
        movidos.append($"{c["titulo"]}:{c["coluna"]}")
    dia := V.calendario([{"data": "2026-12-25", "titulo": "Natal"}], "2026-12")
    nodo := V.arvore({"projeto": {"nome": "df", "versao": "1.1"}, "tags": ["a", "b"]})
    escolhido.clear()
    escolhido.append(dia ?? "-")
    escolhido.append(nodo ?? "-")
    V.linha_do_tempo([{"quando": "09:00", "titulo": "build", "tom": "sucesso"}])
    V.diferenca("a\nb\nc", "a\nB\nc")

s := V.testar(pagina)
assert not s.falhou(), s.falhas()
out movidos
k := s.primeiro("kanban").props["chave"]
s.escolher_valor(k, "2|fazendo")
out movidos
cal := s.primeiro("calendario").props
s.escolher_valor(cal["chave_dia"], "2026-12-25")
s.escolher_valor(s.primeiro("arvore").props["chave"], "projeto/versao")
out escolhido
regiao := [n cycle n in s.achar("pilulas") given n.props["rotulo"] is "regiao"][0]
s.escolher_valor(regiao.props["chave"], ["Norte"])
p := s.primeiro("perfil").props
out p["linhas"], [c["coluna"] cycle c in p["colunas"]]
out s.primeiro("pivo").props["rodape"]["total"]
html := s.html()
assert "v-kanban" in html and "v-cal-grade" in html and "v-dif-mais" in html and "v-tempo" in html
out "ok"
'''


def test_os_componentes_de_dados_funcionam_pela_sonda(tmp_path):
    arquivo = tmp_path / "pagina.df"
    arquivo.write_text(PROGRAMA, encoding="utf-8")
    r = subprocess.run([sys.executable, "-m", "dataforge", "run", str(arquivo)],
                       capture_output=True, text=True, encoding="utf-8",
                       env=dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1"), timeout=120)
    assert r.returncode == 0, r.stdout + r.stderr
    assert r.stdout.split("\n")[:6] == [
        "[Lexer:feito, Parser:a fazer]",
        "[Lexer:feito, Parser:fazendo]",     # o cartão andou e ficou
        "[2026-12-25, projeto/versao]",      # dia e nó escolhidos
        "2 [regiao, mes, valor, vendedor]",  # o filtro de pílula cortou
        "400",                               # o total do pivô
        "ok",
    ]


def _montar(acao):
    sys.path.insert(0, RAIZ)
    from dataforge.stdlib import get_module
    V = get_module("Arcane.Vitrine")
    return V, V["testar"](acao)


def test_pivo_faz_as_cinco_agregacoes():
    sys.path.insert(0, RAIZ)
    from dataforge.stdlib.vitrine import avancados as AV
    dados = [{"r": "a", "m": "x", "v": 2}, {"r": "a", "m": "x", "v": 4},
             {"r": "b", "m": "y", "v": 10}]
    resultados = {}

    def pagina():
        for ag in ("soma", "media", "contagem", "minimo", "maximo"):
            resultados[ag] = AV.pivo(dados, "r", "m", "v", ag)
    _montar(pagina)
    assert resultados["soma"][0]["x"] == 6
    assert resultados["media"][0]["x"] == 3
    assert resultados["contagem"][-1]["total"] == 3
    assert resultados["minimo"][0]["x"] == 2
    assert resultados["maximo"][-1]["total"] == 10


def test_perfil_conta_ausentes_e_distribuicao():
    sys.path.insert(0, RAIZ)
    from dataforge.stdlib.vitrine import avancados as AV
    saida = {}

    def pagina():
        saida["p"] = AV.perfil([{"n": 1}, {"n": 3}, {"n": None}, {"n": ""}])
    _montar(pagina)
    col = saida["p"][0]
    assert col["ausentes"] == 2 and col["tipo"] == "número"
    assert col["media"] == 2 and col["mediana"] == 2


def test_texto_de_fora_e_escapado():
    """Um título de cartão vindo de um dado não vira HTML."""
    sys.path.insert(0, RAIZ)
    from dataforge.stdlib.vitrine import avancados as AV

    def pagina():
        AV.kanban(["a"], [{"id": "<x>", "titulo": "<script>alert(1)</script>"}])
        AV.linha_do_tempo([{"quando": "<b>", "titulo": "<img src=x onerror=1>"}])
        AV.diferenca("<a>", "<b>")
    _, s = _montar(pagina)
    html = s.html()
    assert "<script>alert(1)" not in html
    assert "<img src=x" not in html
    assert "&lt;script&gt;" in html


def test_diferenca_conta_o_que_mudou():
    sys.path.insert(0, RAIZ)
    from dataforge.stdlib.vitrine import avancados as AV
    saida = {}

    def pagina():
        saida["d"] = AV.diferenca("a\nb\nc", "a\nB\nc\nd")
        saida["igual"] = AV.diferenca("x", "x")
    _montar(pagina)
    assert saida["d"] == {"acrescentadas": 2, "removidas": 1, "igual": False}
    assert saida["igual"]["igual"] is True
