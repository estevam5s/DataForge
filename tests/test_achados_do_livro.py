"""Defeitos achados escrevendo a Parte V do livro (dados e matemática).

Cada um produzia um resultado errado ou uma informação inútil sem
levantar erro nenhum.
"""
import os
import subprocess
import sys

from dataforge import idioma
from dataforge.stdlib import get_module

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _rodar(tmp_path, codigo):
    arq = tmp_path / "p.df"
    arq.write_text(codigo, encoding="utf-8")
    env = dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1")
    return subprocess.run([sys.executable, "-m", "dataforge", "run", str(arq)],
                          capture_output=True, text=True, encoding="utf-8",
                          env=env)


def test_maximo_e_minimo_de_texto_seguem_a_ordem_do_texto():
    Q = get_module("Arcane.Quadro")
    q = Q["de_vaults"]([{"d": "2026-01-02", "c": "a"},
                        {"d": "2026-03-01", "c": "a"},
                        {"d": "2026-02-01", "c": "b"}])
    r = q.agrupar("c").resumir({"d": ["maximo", "minimo"]}).para_vaults()
    assert r[0]["d_maximo"] == "2026-03-01"
    assert r[0]["d_minimo"] == "2026-01-02"


def test_maximo_de_numeros_continua_numerico():
    Q = get_module("Arcane.Quadro")
    q = Q["de_vaults"]([{"v": 3}, {"v": 10}, {"v": 7}])
    assert q.resumir({"v": "maximo"}).para_vaults()[0]["v"] == 10


def test_lambda_chamado_pela_biblioteca_tem_linha_na_pilha(tmp_path):
    r = _rodar(tmp_path, 'adopt Arcane.Quadro as Q\n'
                         'q := Q.de_vaults([{"a": 1}])\n'
                         '\n'
                         'q.com("x", lambda l: 1 / 0)\n')
    assert r.returncode == 1
    saida = r.stdout + r.stderr
    assert "p.df:4" in saida
    assert "p.df:0" not in saida


def test_varias_sugestoes_saem_traduzidas():
    t = "did you mean 'add_days' or 'end_of_day' or 'diff'?"
    assert idioma.traduzir(t, "pt") == \
        "você quis dizer 'add_days' ou 'end_of_day' ou 'diff'?"


def test_link_da_documentacao_segue_DF_DOCS_URL(tmp_path):
    arq = tmp_path / "p.df"
    arq.write_text("out 1 / 0\n", encoding="utf-8")
    env = dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1",
               DF_DOCS_URL="https://exemplo.test/docs")
    r = subprocess.run([sys.executable, "-m", "dataforge", "run", str(arq)],
                       capture_output=True, text=True, encoding="utf-8",
                       env=env)
    assert "https://exemplo.test/docs/" in r.stdout + r.stderr


def test_parquet_nao_corrompe_quando_o_gzip_empata_com_o_original(tmp_path):
    # Seis doubles = 48 bytes, e o gzip deles também tem 48: o codec era
    # deduzido da diferença de tamanho, e o arquivo saía marcado como
    # não comprimido. A leitura devolvia 2.7e-318 no lugar de 120.0.
    from dataforge.stdlib import parquet
    valores = [120.0, 80.5, 99.9, 45.0, 210.0, 35.5]
    caminho = str(tmp_path / "a.parquet")
    parquet.escrever(caminho, [{"v": v} for v in valores])
    assert [l["v"] for l in parquet.ler(caminho)] == valores


def test_parquet_ida_e_volta_em_muitos_tamanhos(tmp_path):
    import random
    from dataforge.stdlib import parquet
    sorteio = random.Random(7)
    for n in range(1, 60):
        valores = [round(sorteio.uniform(-500, 500), 2) for _ in range(n)]
        for compressao in ("gzip", "none"):
            caminho = str(tmp_path / f"a{n}{compressao}.parquet")
            parquet.escrever(caminho, [{"v": v} for v in valores], compressao)
            assert [l["v"] for l in parquet.ler(caminho)] == valores, n


def test_prever_com_o_resultado_do_kmedias_diz_o_que_fazer():
    import pytest
    from dataforge.errors import ValueError_
    ML = get_module("Arcane.Cortex")
    r = ML["kmedias"]([{"a": 1.0}, {"a": 2.0}, {"a": 9.0}], ["a"], 2)
    with pytest.raises(ValueError_) as e:
        ML["prever"](r, [{"a": 1.0}])
    assert "modelo treinado" in str(e.value.message)
    assert "especie" not in str(e.value.message)


def test_resumo_de_um_modelo_linear_traz_os_coeficientes():
    ML = get_module("Arcane.Cortex")
    linhas = [{"x": float(x), "y": 3.0 * x + 2.0} for x in range(10)]
    r = ML["resumo"](ML["linear"](linhas, "y", ["x"]))
    assert r["coeficientes"]["x"] == 3.0
    assert r["coeficientes"]["intercepto"] == 2.0


def test_sonda_diz_que_a_pagina_falhou_quando_o_componente_some(tmp_path):
    r = _rodar(tmp_path, 'adopt Arcane.Vitrine as V\n'
                         'action p():\n'
                         '    V.titulo("x")\n'
                         '    s := V.seletor("Status", ["a"])\n'
                         't := V.testar(p)\n'
                         't.selecionar("Status", "a")\n')
    saida = r.stdout + r.stderr
    assert "a página falhou ao rodar" in saida
    assert "seletor" in saida


def test_chave_com_o_tipo_trocado_e_explicada(tmp_path):
    # contar com chave de texto e ler com número: as aspas da mensagem
    # mostravam "4" pedido contra "4" existente, e ninguém entendia
    r = _rodar(tmp_path, 'c := {"4": 2}\nout c[4]\n')
    saida = r.stdout + r.stderr
    assert "Key 4 is not in this vault" in saida
    assert 'vault["4"]' in saida and "Integer" in saida


def test_inspect_fala_a_lingua_da_linguagem(tmp_path):
    r = _rodar(tmp_path, 'inspect 42\ninspect {"k": yes}\n')
    assert "[INSPECT] type=Integer value=42" in r.stdout
    assert '[INSPECT] type=Vault value={"k": yes}' in r.stdout
    assert "int" not in r.stdout.replace("[INSPECT]", "")


def test_inspect_avalia_uma_vez_so(tmp_path):
    r = _rodar(tmp_path, 'n := {"v": 0}\n'
                         'action conta():\n'
                         '    n["v"] += 1\n'
                         '    yield n["v"]\n'
                         'inspect conta()\n'
                         'out n["v"]\n')
    assert r.stdout.strip().endswith("1")


def test_assert_que_falha_mostra_os_dois_lados(tmp_path):
    r = _rodar(tmp_path, 'x := [1, 2]\nv := {"a": 3}\n'
                         'assert len(x) is 2 and v["a"] is 4\n')
    saida = r.stdout + r.stderr
    assert r.returncode == 1
    assert "left side: 3" in saida and "right side: 4" in saida


def test_assert_nao_reavalia_chamada_com_efeito(tmp_path):
    # a explicação não pode repetir o que a condição faz
    r = _rodar(tmp_path, 'n := {"v": 0}\n'
                         'action conta():\n'
                         '    n["v"] += 1\n'
                         '    yield n["v"]\n'
                         'monitor:\n'
                         '    assert conta() is 99\n'
                         'handle Error:\n'
                         '    out n["v"]\n')
    assert r.stdout.strip() == "1"


def test_assert_explica_igual_nos_dois_modos():
    from dataforge.lexer import tokenize
    from dataforge.parser import parse
    from dataforge.interpreter import Interpreter
    from dataforge.errors import RuntimeError_
    fonte = 'a := 3\nassert a is 4\n'
    notas = []
    for compilar in (True, False):
        it = Interpreter()
        it.compilar_corpos = compilar
        try:
            it.run(parse(tokenize(fonte), "x.df"))
        except RuntimeError_ as e:
            notas.append(e.nota)
    assert notas[0] == notas[1] and "left side: 3" in notas[0]


def test_chamar_um_campo_diz_que_e_campo(tmp_path):
    r = _rodar(tmp_path, 'blueprint L(nome):\n    this.total := 5.0\n'
                         'l := forge L("x")\nout l.total()\n')
    saida = r.stdout + r.stderr
    assert "is a field holding a value of type Float" in saida
    assert "read it without parentheses: .total" in saida
