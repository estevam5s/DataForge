"""Estatística do Arcane.Analytics conferida contra a definição.

Achado escrevendo o capítulo de estatística do livro: os quartis eram
lidos por índice cru e discordavam da mediana do mesmo módulo, e a
assimetria misturava o fator amostral com o desvio populacional.
"""
import statistics

import pytest

from dataforge.stdlib import get_module

A = get_module("Arcane.Analytics")
DADOS = [2, 4, 4, 4, 5, 5, 7, 9]


def test_q2_e_a_mediana():
    assert A["quartiles"](DADOS)["Q2"] == A["median"](DADOS) == 4.5


def test_quartis_concordam_com_percentil_e_com_o_quadro():
    q = A["quartiles"](DADOS)
    assert q["Q1"] == A["percentile"](DADOS, 25)
    assert q["Q3"] == A["percentile"](DADOS, 75)
    quadro = get_module("Arcane.Quadro")["de_vaults"](
        [{"v": x} for x in DADOS]).descrever()
    linha = quadro.para_vaults()[0] if hasattr(quadro, "para_vaults") else quadro
    texto = str(linha)
    assert str(q["Q1"]) in texto and str(q["Q3"]) in texto


def test_iqr_e_q3_menos_q1():
    q = A["quartiles"](DADOS)
    assert A["iqr"](DADOS) == q["Q3"] - q["Q1"]


def test_describe_usa_os_mesmos_quartis():
    d = A["describe"](DADOS)
    q = A["quartiles"](DADOS)
    assert (d["25%"], d["50%"], d["75%"]) == (q["Q1"], q["Q2"], q["Q3"])


def test_assimetria_amostral_ajustada():
    # G1 = n / ((n-1)(n-2)) * soma(((x - media) / s)^3), s amostral.
    x = [1, 2, 3, 10]
    n, m = len(x), statistics.mean(x)
    s = statistics.stdev(x)
    esperado = n / ((n - 1) * (n - 2)) * sum(((v - m) / s) ** 3 for v in x)
    assert A["skewness"](x) == pytest.approx(esperado)
    assert A["skewness"](x) == pytest.approx(1.7637, abs=1e-4)


def test_simetrico_nao_tem_assimetria():
    assert A["skewness"]([1, 2, 3, 4, 5]) == pytest.approx(0.0)


def test_outlier_continua_achado():
    assert A["outliers"]([10, 12, 11, 13, 12, 95]) == [95]


def test_a_forca_da_sazonalidade_nao_depende_da_escala():
    """A medida antiga dividia o maior desvio pelo NÍVEL da série: um
    padrão de ±30 em torno de 1000 dava 0,03 (não detectado), e num
    resíduo, com média perto de zero, passava de 27. A medida é a fração
    da variação que o padrão explica: entre 0 e 1, e igual em qualquer
    escala."""
    from dataforge.stdlib import get_module
    A = get_module("Arcane.Analytics")
    padrao = [-30, -10, 0, 10, 30]
    perto_de_zero = [padrao[i % 5] for i in range(50)]
    em_mil = [1000 + x for x in perto_de_zero]
    a = A["seasonality"](perto_de_zero, 5)
    b = A["seasonality"](em_mil, 5)
    assert a["strength"] == b["strength"] == 1.0
    assert a["detected"] and b["detected"]
    assert b["efeito"] == [float(x) for x in padrao]
    ruido = [((i * 7919) % 11) - 5 for i in range(50)]
    assert 0 <= A["seasonality"](ruido, 5)["strength"] < 0.3
