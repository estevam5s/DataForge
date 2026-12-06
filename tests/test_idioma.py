"""A camada de idioma.

O runtime falava inglês e a CLI falava português: `interpreter.py` tinha
234 mensagens em inglês contra 55 em português, e `cli.py` o inverso —
200 contra 15. Quem escreve em pt-BR recebia `dataforge check` em
português e o erro de execução em inglês, na mesma sessão.

Estes testes cobram as três coisas que uma camada de tradução estraga
quando está errada: um molde com campo não preenchido, o texto que ela
**não** devia tocar, e a cobertura — que é o número sem o qual a lista
para de crescer, porque o que falta continua saindo em inglês legível.
"""

import io
import os
import sys
from contextlib import redirect_stdout

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dataforge import idioma as mod_idioma           # noqa: E402
from dataforge.errors import DataForgeError          # noqa: E402
from dataforge.interpreter import Interpreter        # noqa: E402
from dataforge.lexer import tokenize                 # noqa: E402
from dataforge.parser import parse                   # noqa: E402


@pytest.fixture
def em_portugues(monkeypatch):
    monkeypatch.setenv("DF_IDIOMA", "pt")
    return "pt"


@pytest.fixture
def em_ingles(monkeypatch):
    monkeypatch.setenv("DF_IDIOMA", "en")
    return "en"


#: Programas que falham, um por família de erro. É o mesmo corpus que
#: mediu o vazamento de tipo do Python.
CORPUS = [
    'out naoDefinido',
    'v := {"a":1}\nout v["b"]',
    'out [1,2][9]',
    'out 1/0',
    'action f(a,b):\n    yield a\nout f(1)',
    'action f(a):\n    yield a\nout f(1,2,3)',
    'no := 1',
    'record P:\n    x: Integer\np := P(1)\nout p.zz',
    'record P:\n    x: Integer\np := P(1)\nout p.zz()',
    'record P:\n    x: Integer\np := P(1)\np.x := 2',
    'blueprint B:\n    action m():\n        yield 1\nb := spawn B()\nout b.zz',
    'out 5()',
    'cycle x in 5:\n    out x',
    'x := 1\nout x.y',
    'enum E:\n    A\nout E.Z',
    'out len(42)',
    'out "a" + void',
    'steady C := 1\nC := 2',
    'x := := 1',
    'given yes\n    out 1',
    'out void.x',
    'out "x" * "y"',
    'out [1] - [2]',
    'adopt Arcane.Math as M\nout M.sqrt("a")',
]


def _erros_do_corpus():
    """Os erros que o corpus levanta, um por programa."""
    saida = []
    for fonte in CORPUS:
        try:
            interp = Interpreter()
            with redirect_stdout(io.StringIO()):
                interp.run(parse(tokenize(fonte, "c.df"), "c.df"))
        except DataForgeError as erro:
            saida.extend([erro] + list(getattr(erro, "outros", ())))
        except BaseException:
            pass
    return saida


# ── O que a tradução não pode estragar ─────────────────────

def test_nenhum_molde_fica_com_campo_nao_preenchido(em_portugues):
    """`'{n}' não está definido.` com o `{n}` literal na tela é pior que
    a mensagem em inglês: além de não ajudar, parece defeito da
    linguagem. Acontece quando o grupo do padrão e o campo do molde
    deixam de concordar, e nada além de um teste denuncia.
    """
    # Procura o CAMPO do molde, e não qualquer chave: as mensagens
    # contêm chaves de propósito — `registro with {'x': valor}` e
    # `$"Ola, {nome}"` são sintaxe da linguagem dentro de uma dica, e
    # um teste que reprovasse nelas seria ruído.
    import re
    campos = set()
    for tabela in (mod_idioma.INTEIRAS, mod_idioma.PEDACOS):
        for _, molde in tabela:
            campos.update(re.findall(r"\{(\w+)\}", molde))

    vazando = []
    for erro in _erros_do_corpus():
        desenho = erro.render(color=False)
        for campo in sorted(campos):
            if "{" + campo + "}" in desenho:
                vazando.append(f"{{{campo}}} em: {desenho.splitlines()[0]}")
    assert not vazando, "molde não preenchido:\n  " + "\n  ".join(vazando)


def test_o_relatorio_mantem_a_forma_em_portugues(em_portugues):
    """Cabeçalho, local e trecho continuam onde estavam."""
    fonte = 'v := {"a": 1}\nout v["b"]\n'
    with pytest.raises(DataForgeError) as capturado:
        interp = Interpreter()
        with redirect_stdout(io.StringIO()):
            interp.run(parse(tokenize(fonte, "t.df"), "t.df"))
    desenho = capturado.value.render(color=False,
                                     source_lines=fonte.splitlines())
    assert "erro[DF0602]" in desenho
    assert "┌─" in desenho
    assert 'out v["b"]' in desenho
    assert "nota:" in desenho
    assert "dica:" in desenho
    # e o texto e portugues
    assert "não está neste vault" in desenho


def test_nenhuma_traducao_reintroduz_tipo_do_python(em_portugues):
    """A tradução passa depois de `_traduzir_tipos`. Um molde escrito com
    `int` ou `dict` desfaria aquele trabalho pelas costas.
    """
    import re
    proibidos = ("NoneType", "bytearray", "dict", "list", "tuple",
                 "frozenset", "int", "str", "float", "bool", "bytes")
    culpados = []
    for erro in _erros_do_corpus():
        desenho = erro.render(color=False).split("│")[0]
        for p in proibidos:
            if re.search(r"\b" + p + r"\b", desenho):
                culpados.append(f"{p!r} em: {desenho.splitlines()[0]}")
    assert not culpados, culpados


# ── Os dois idiomas ────────────────────────────────────────

def test_o_padrao_e_portugues(monkeypatch):
    monkeypatch.delenv("DF_IDIOMA", raising=False)
    assert mod_idioma.atual() == "pt"


@pytest.mark.parametrize("valor,esperado", [
    ("en", "en"), ("EN", "en"), ("en_US", "en"), ("english", "en"),
    ("pt", "pt"), ("pt-BR", "pt"), ("", "pt"), ("qualquer", "pt"),
])
def test_df_idioma_e_lido_com_tolerancia(monkeypatch, valor, esperado):
    monkeypatch.setenv("DF_IDIOMA", valor)
    assert mod_idioma.atual() == esperado


def test_em_ingles_o_texto_sai_como_nasceu(em_ingles):
    fonte = 'v := {"a": 1}\nout v["b"]\n'
    with pytest.raises(DataForgeError) as capturado:
        interp = Interpreter()
        with redirect_stdout(io.StringIO()):
            interp.run(parse(tokenize(fonte, "t.df"), "t.df"))
    desenho = capturado.value.render(color=False)
    assert "Key \"b\" is not in this vault." in desenho
    assert "não está" not in desenho


def test_message_nao_e_traduzido(em_portugues):
    """A decisão que mantém a suíte e os programas em pé.

    `e.message` é o que um `handle` compara e o que 2600 testes comparam.
    Traduzir ali mudaria o comportamento de programa já escrito — e a
    informação que interessa a um programa é a identidade do erro, não a
    redação dela.
    """
    fonte = 'v := {"a": 1}\nout v["b"]\n'
    with pytest.raises(DataForgeError) as capturado:
        interp = Interpreter()
        with redirect_stdout(io.StringIO()):
            interp.run(parse(tokenize(fonte, "t.df"), "t.df"))
    assert capturado.value.message == 'Key "b" is not in this vault.'


def test_o_que_nao_tem_traducao_sai_em_ingles(em_portugues):
    """O fallback. Um catálogo incompleto que levantasse, ou devolvesse a
    chave crua, seria pior que o inglês.
    """
    assert mod_idioma.traduzir("Some message nobody translated yet") == \
        "Some message nobody translated yet"


# ── A medida ───────────────────────────────────────────────

def test_a_cobertura_do_catalogo_nao_regride():
    """O número que faz a lista crescer.

    Sem medida, uma camada de idioma fica pela metade sem ninguém
    perceber: o que falta continua saindo em inglês legível, que é o
    fallback certo e também o que esconde o buraco.

    **Ao traduzir mais mensagens, suba o piso.** Ele existe para não
    descer.
    """
    PISO = 0.95
    mensagens = [e.message for e in _erros_do_corpus()]
    assert mensagens, "o corpus nao levantou erro nenhum"
    cobertura = mod_idioma.cobertura(mensagens)
    assert cobertura >= PISO, (
        f"cobertura caiu para {cobertura:.0%} (piso {PISO:.0%}). "
        "Sem traducao:\n  " + "\n  ".join(
            m for m in mensagens if not mod_idioma.tem_traducao(m)))


def test_o_catalogo_nao_tem_molde_quebrado():
    """Todo campo do molde tem um grupo no padrão.

    É o erro que produz `KeyError` no meio de um relatório de erro — a
    pior hora possível, porque o erro de verdade desaparece.
    """
    import re
    quebrados = []
    for tabela in (mod_idioma.INTEIRAS, mod_idioma.PEDACOS):
        for padrao, molde in tabela:
            grupos = set(re.compile(padrao).groupindex)
            campos = set(re.findall(r"\{(\w+)\}", molde))
            if campos - grupos:
                quebrados.append(f"{padrao!r}: falta {campos - grupos}")
    assert not quebrados, quebrados


# ═══════════════════════════════════════════════════════════
#  N idiomas, e não dois
# ═══════════════════════════════════════════════════════════

class TestRegistroDeIdiomas:
    """A camada nasceu binária — 'pt' ou 'en' — e binária ela não tinha
    como receber uma tradução de fora: quem quisesse espanhol teria de
    editar o núcleo, e uma tradução que exige um pull request na
    linguagem não acontece.
    """

    def test_ha_mais_de_dois_idiomas(self):
        from dataforge import idiomas
        codigos = idiomas.codigos()
        assert "pt" in codigos and "es" in codigos and "en" in codigos

    def test_o_ingles_NAO_e_um_catalogo(self):
        """Ter um 'en.py' seria manter uma cópia identidade de 115
        entradas, que divergiria na primeira mensagem nova."""
        from dataforge import idiomas
        assert "en" not in idiomas.registro()
        assert mod_idioma.traduzir("Division by zero.", para="en") == \
            "Division by zero."

    def test_o_espanhol_traduz_de_verdade(self):
        assert mod_idioma.traduzir("Division by zero.", para="es") == \
            "División por cero."
        assert mod_idioma.traduzir("'x' is not defined.", para="es") == \
            "'x' no está definido."

    def test_um_catalogo_DE_FORA_entra_no_registro(self, tmp_path, monkeypatch):
        """É o que torna uma tradução contribuível sem tocar no núcleo."""
        from dataforge import idiomas

        (tmp_path / "xx.py").write_text(
            'INTEIRAS = ((r"Division by zero\\.", "Divisão por zero, em xx."),)\n'
            'PEDACOS = ()\n', encoding="utf-8")
        monkeypatch.setenv(idiomas.VARIAVEL_DE_CAMINHO, str(tmp_path))
        mod_idioma.esquecer_catalogos()
        try:
            assert "xx" in idiomas.codigos()
            assert mod_idioma.traduzir("Division by zero.", para="xx") == \
                "Divisão por zero, em xx."
            # E o que ele NÃO traduz sai em inglês, como sempre.
            assert mod_idioma.traduzir("'x' is not defined.", para="xx") == \
                "'x' is not defined."
        finally:
            monkeypatch.delenv(idiomas.VARIAVEL_DE_CAMINHO, raising=False)
            mod_idioma.esquecer_catalogos()

    def test_um_catalogo_QUEBRADO_nao_derruba_nada(self, tmp_path, monkeypatch):
        """Um erro de sintaxe num arquivo de tradução não pode impedir um
        programa de rodar: a tradução é conforto, e o inglês é o piso."""
        from dataforge import idiomas

        (tmp_path / "ruim.py").write_text("isto nao fecha (\n", encoding="utf-8")
        monkeypatch.setenv(idiomas.VARIAVEL_DE_CAMINHO, str(tmp_path))
        mod_idioma.esquecer_catalogos()
        try:
            assert "ruim" not in idiomas.codigos()
            assert "ruim" in idiomas.problemas()
            # E o resto continua funcionando.
            assert mod_idioma.traduzir("Division by zero.", para="pt") == \
                "Divisão por zero."
        finally:
            monkeypatch.delenv(idiomas.VARIAVEL_DE_CAMINHO, raising=False)
            mod_idioma.esquecer_catalogos()

    @pytest.mark.parametrize("valor,esperado", [
        ("es", "es"), ("ES", "es"), ("es_AR", "es"), ("es-419", "es"),
        ("pt_BR", "pt"), ("en_US", "en"), ("klingon", "pt"),
    ])
    def test_o_locale_do_sistema_e_lido(self, monkeypatch, valor, esperado):
        """'es_AR.UTF-8' é o que o sistema entrega, e o código é o que vem
        antes do separador. Um valor que não é idioma nenhum cai no
        padrão — um programa que se recusa a rodar porque a variável de
        locale tem um valor estranho seria pior."""
        monkeypatch.setenv("DF_IDIOMA", valor)
        assert mod_idioma.atual() == esperado


class TestMolduraDoRelatorio:
    """As quatro palavras que mais aparecem ficavam de fora.

    `DF_IDIOMA=en` produzia `erro[DF0602]: Key "b" is not in this
    vault.` — um rótulo em português em cima de uma mensagem em inglês,
    na primeira linha do relatório. O catálogo traduzia as 530 mensagens
    e esquecia a moldura.
    """

    @pytest.mark.parametrize("codigo,esperado", [
        ("pt", "erro"), ("en", "error"), ("es", "error"),
    ])
    def test_o_rotulo_fala_o_idioma(self, codigo, esperado):
        assert mod_idioma.palavra("erro", para=codigo) == esperado

    def test_o_relatorio_inteiro_e_coerente(self, monkeypatch):
        monkeypatch.setenv("DF_IDIOMA", "es")
        fonte = 'v := {"a": 1}\nout v["b"]\n'
        with pytest.raises(DataForgeError) as capturado:
            interp = Interpreter()
            with redirect_stdout(io.StringIO()):
                interp.run(parse(tokenize(fonte, "t.df"), "t.df"))
        desenho = capturado.value.render(color=False)
        assert "error[DF0602]" in desenho
        assert "La clave" in desenho
        assert "nota:" in desenho and "pista:" in desenho
        # E nada de português sobrando na moldura.
        assert "dica:" not in desenho

    def test_um_idioma_sem_moldura_cai_no_INGLES(self):
        """E não no português: quem contribui um catálogo novo sem
        traduzir a moldura produz um relatório coerente em inglês, e não
        um meio-português."""
        assert mod_idioma.palavra("erro", para="zz") == "error"
        assert mod_idioma.palavra("dica", para="zz") == "hint"


def test_o_catalogo_em_espanhol_esta_em_dia_com_o_portugues():
    """Os PADRÕES não podem divergir entre dois catálogos.

    Um regex copiado à mão casaria 'quase', e 'quase' aqui quer dizer
    uma mensagem que sai em inglês sem ninguém entender por quê. Por
    isso `es.py` é gerado dos padrões de `pt.py`, e este teste roda o
    gerador com `--check`.
    """
    import subprocess

    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    gerador = os.path.join(raiz, "scripts", "gerar_idioma_es.py")
    if not os.path.isfile(gerador):
        pytest.skip("o gerador não está neste checkout")
    r = subprocess.run([sys.executable, gerador, "--check"], cwd=raiz,
                       capture_output=True, text=True, encoding="utf-8",
                       errors="replace")
    assert r.returncode == 0, r.stdout + r.stderr


def test_toda_mensagem_do_lint_tem_traducao(monkeypatch):
    """O lint falava meio inglês: 'aviso: The number 7 appears 5 times',
    'Module X is imported but never used', 'Nesting is 4 levels deep'.
    Cada texto que o linter emite é conferido contra o catálogo: um aviso
    novo sem tradução reprova aqui, e não na tela de quem lê."""
    import re
    from dataforge import idioma
    monkeypatch.setenv("DF_IDIOMA", "pt")
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    fonte = open(os.path.join(raiz, "dataforge", "linter.py"), encoding="utf-8").read()
    sem_traducao = []
    for chamada in re.finditer(r"self\.warn\((.*?)\)\n", fonte, re.S):
        for a, b in re.findall(r"f?\"((?:[^\"\\]|\\.)*)\"|f?'((?:[^'\\]|\\.)*)'",
                               chamada.group(1)):
            texto = a or b
            # só as frases (o código da regra é um identificador; a mensagem
            # do caminho do Windows é montada em pedaços e tem teste próprio)
            if (" " not in texto or "Windows" in texto or texto.endswith((", ", " "))
                    or texto.startswith("or double")):
                continue
            if not re.search(r"\b(the|is|are|never|it|to|in|an|or)\b", texto):
                continue
            amostra = re.sub(r"\{[^}]*\}", "7", texto)
            if idioma.traduzir(amostra) == amostra:
                sem_traducao.append(texto)
    assert not sem_traducao, "sem tradução em pt:\n  " + "\n  ".join(sem_traducao)
