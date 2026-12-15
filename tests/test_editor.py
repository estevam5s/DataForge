"""
Testes da extensao do VS Code.

A gramatica e gerada de tokens.py por tools/gerar_gramatica.py. Estes
testes garantem que ela nao fique atrasada em relacao a linguagem — foi
exatamente o que aconteceu com a versao 3.0, que nao conhecia 'record'
nem 'enum'.
"""

import json
import os
import re
import subprocess
import sys

import pytest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)

from dataforge.tokens import (  # noqa: E402
    CONTEXTUAIS_BLUEPRINT, CONTEXTUAIS_KILN, CONTEXTUAIS_TIPO, KEYWORDS,
)

EXTENSAO = os.path.join(RAIZ, "editor", "vscode")


def carregar(*partes):
    with open(os.path.join(EXTENSAO, *partes), encoding="utf-8") as f:
        return json.load(f)


@pytest.fixture(scope="module")
def gramatica():
    return carregar("syntaxes", "dataforge.tmLanguage.json")


# ── A extensao esta completa ─────────────────────────────────

@pytest.mark.parametrize("arquivo", [
    ("package.json",),
    ("language-configuration.json",),
    ("syntaxes", "dataforge.tmLanguage.json"),
    ("snippets", "dataforge.json"),
])
def test_arquivo_existe_e_e_json_valido(arquivo):
    assert carregar(*arquivo)


def test_manifesto_declara_a_extensao_df():
    pkg = carregar("package.json")
    lingua = pkg["contributes"]["languages"][0]
    assert lingua["id"] == "dataforge"
    assert ".df" in lingua["extensions"]


def test_manifesto_aponta_para_arquivos_que_existem():
    pkg = carregar("package.json")
    caminhos = [pkg["contributes"]["languages"][0]["configuration"],
                pkg["contributes"]["grammars"][0]["path"],
                pkg["contributes"]["snippets"][0]["path"],
                pkg["icon"]]
    for relativo in caminhos:
        alvo = os.path.join(EXTENSAO, relativo.lstrip("./"))
        assert os.path.isfile(alvo), f"{relativo} nao existe"


def test_manifesto_forca_espacos_na_indentacao():
    """Tab e SyncError na linguagem; o editor precisa cooperar."""
    padroes = carregar("package.json")["contributes"] \
        ["configurationDefaults"]["[dataforge]"]
    assert padroes["editor.insertSpaces"] is True
    assert padroes["editor.tabSize"] == 4
    assert padroes["editor.detectIndentation"] is False


def test_versao_do_manifesto_acompanha_a_da_linguagem():
    """A extensão anda na mesma versão MAIOR da linguagem.

    O resto do número é dela: o Marketplace não aceita republicar a
    1.0.0, e atualizar a extensão sem mudar a linguagem exige um número
    novo — como o pacote do PyPI, que segue a própria contagem.
    """
    from dataforge import VERSAO as __version__  # a versão da linguagem
    from dataforge.atualizar import _numero
    pkg = carregar("package.json")
    assert pkg["version"].split(".")[0] == __version__.split(".")[0]
    assert _numero(pkg["version"]) >= _numero(__version__)


# ── Toda palavra reservada tem cor ───────────────────────────

def _palavras_da_gramatica(gramatica):
    """Extrai as palavras dos padroes \\b(a|b|c)\\b."""
    achadas = set()
    for regra in gramatica["repository"]["palavras"]["patterns"]:
        grupo = re.match(r"\\b\((.+)\)\\b$", regra["match"])
        if grupo:
            achadas.update(grupo.group(1).split("|"))
    return achadas


def test_toda_palavra_reservada_recebe_cor(gramatica):
    """Uma palavra sem cor passa despercebida: o codigo so fica cinza."""
    todas = (set(KEYWORDS) | set(CONTEXTUAIS_BLUEPRINT)
             | set(CONTEXTUAIS_KILN) | set(CONTEXTUAIS_TIPO))
    sem_cor = todas - _palavras_da_gramatica(gramatica)
    assert not sem_cor, (
        f"sem cor na gramatica: {sorted(sem_cor)} — "
        f"rode 'python3 tools/gerar_gramatica.py'")


def test_gramatica_nao_pinta_palavra_inexistente(gramatica):
    todas = (set(KEYWORDS) | set(CONTEXTUAIS_BLUEPRINT)
             | set(CONTEXTUAIS_KILN) | set(CONTEXTUAIS_TIPO))
    inventadas = _palavras_da_gramatica(gramatica) - todas
    assert not inventadas, f"a linguagem nao tem: {sorted(inventadas)}"


@pytest.mark.parametrize("palavra", sorted(CONTEXTUAIS_KILN))
def test_palavra_do_kiln_tem_cor(palavra, gramatica):
    assert palavra in _palavras_da_gramatica(gramatica)


@pytest.mark.parametrize("palavra", [
    "record", "enum", "trait", "match", "point", "spawn", "blueprint",
])
def test_palavras_que_a_versao_3_esquecia(palavra, gramatica):
    assert palavra in _palavras_da_gramatica(gramatica)


# ── A gramatica esta em dia ──────────────────────────────────

def test_gerador_produz_exatamente_o_arquivo_versionado(tmp_path):
    """Se falhar, alguem editou a gramatica a mao ou mudou tokens.py
    sem regerar. A correcao e rodar o gerador."""
    antes = open(os.path.join(EXTENSAO, "syntaxes",
                              "dataforge.tmLanguage.json"),
                 encoding="utf-8").read()
    resultado = subprocess.run(
        [sys.executable, os.path.join(RAIZ, "tools", "gerar_gramatica.py")],
        capture_output=True, text=True, encoding="utf-8", cwd=RAIZ)
    assert resultado.returncode == 0, resultado.stderr
    depois = open(os.path.join(EXTENSAO, "syntaxes",
                               "dataforge.tmLanguage.json"),
                  encoding="utf-8").read()
    assert antes == depois, (
        "a gramatica versionada difere da gerada — "
        "rode 'python3 tools/gerar_gramatica.py' e versione o resultado")


def test_todo_regex_da_gramatica_compila(gramatica):
    """Um regex torto nao da erro no VS Code: a regra so nunca casa."""
    def visitar(no):
        if isinstance(no, dict):
            for chave in ("match", "begin", "end"):
                if chave in no:
                    re.compile(no[chave])
            for valor in no.values():
                visitar(valor)
        elif isinstance(no, list):
            for item in no:
                visitar(item)
    visitar(gramatica)


# ── Snippets ─────────────────────────────────────────────────

def test_snippets_tem_prefixo_corpo_e_descricao():
    for nome, dados in carregar("snippets", "dataforge.json").items():
        assert dados.get("prefix"), f"{nome} sem prefixo"
        assert dados.get("body"), f"{nome} sem corpo"
        assert dados.get("description"), f"{nome} sem descricao"


def test_snippets_nao_repetem_prefixo():
    prefixos = [d["prefix"]
                for d in carregar("snippets", "dataforge.json").values()]
    repetidos = {p for p in prefixos if prefixos.count(p) > 1}
    assert not repetidos, f"prefixos repetidos: {repetidos}"


def test_snippets_usam_a_sintaxe_da_linguagem():
    """Um snippet que nao roda ensina errado."""
    from dataforge.lexer import tokenize
    from dataforge.parser import parse

    snippets = carregar("snippets", "dataforge.json")
    for nome, dados in snippets.items():
        fonte = "\n".join(dados["body"])
        # tira os marcadores do VS Code: ${1:x}, ${1|a,b|}, $0
        fonte = re.sub(r"\$\{\d+\|([^,|]+)[^}]*\}", r"\1", fonte)
        fonte = re.sub(r"\$\{\d+:([^}]*)\}", r"\1", fonte)
        fonte = re.sub(r"\$\{?\d+\}?", "", fonte)
        fonte = fonte.replace("\t", "    ")
        # Onde o snippet deixa o lugar do usuario — o cursor final ($0)
        # numa linha propria, ou um '...' de marcador — poe-se algo
        # inocente: para o parser, um corpo vazio e erro de sintaxe.
        fonte = "\n".join(
            (linha[:len(linha) - len(linha.lstrip())] + "out 1")
            if linha.startswith(" ") and linha.strip() in ("", "...")
            else linha
            for linha in fonte.split("\n"))
        # As palavras contextuais so valem dentro do bloco delas. Um
        # snippet que comeca por uma e um FRAGMENTO — e e assim que ele
        # sera usado, com o cursor ja dentro do bloco. Testa-lo solto
        # cobraria uma sintaxe que ninguem escreve.
        primeira = fonte.lstrip()
        moldura = None
        if primeira.startswith(("route ", "respond ", "render ",
                                "middleware ", "mount ", "assets ",
                                "views ")):
            # 'respond', 'render' e 'redirect' so existem dentro de uma
            # ROTA, e nao de um 'server'. Envolvidos so no 'server', eles
            # compilavam por acidente: o parser aceitava duas instrucoes
            # coladas na mesma linha, e 'render "x" with {…}' passava como
            # duas expressoes soltas.
            if primeira.startswith(("respond ", "render ", "redirect ")):
                moldura = 'server s on 0:\n    route GET "/":'
            else:
                moldura = "server s on 0:"
        elif primeira.startswith(("get ", "set ", "private ", "protected ",
                                  "static ", "operator ", "final ",
                                  "abstract action")):
            moldura = "blueprint B:"
        elif primeira.startswith(("trial ", "setup:", "teardown:",
                                  "fixture ", "bench ", "expect ")):
            moldura = 'crucible "s":'
        if moldura:
            recuo = "    " * (moldura.count("\n") + 1)
            recuado = "\n".join(recuo + l for l in fonte.split("\n"))
            fonte = moldura + "\n" + recuado

        try:
            parse(tokenize(fonte))
        except Exception as erro:
            pytest.fail(f"o snippet '{nome}' nao e DataForge valido: {erro}\n"
                        f"---\n{fonte}\n---")


# ── Empacotamento ────────────────────────────────────────────

def test_o_tarball_do_site_INSTALA_e_traz_a_extensao():
    """O tarball tem de ter TUDO que o `pyproject.toml` pede.

    Este teste conferia a tabela `EMBUTIR` do gerador — o mecanismo — e
    passava enquanto o tarball publicado **não instalava**. O
    `pyproject.toml` mapeia:

        packages = [… "dataforge.editor"]
        [tool.setuptools.package-dir]
        "dataforge.editor" = "editor"

    e o gerador punha a extensão em `dataforge/editor/vscode` **sem**
    incluir a raiz `editor/`. Resultado: todo `pip install` do tarball
    morria com *"error: package directory 'editor' does not exist"* — e
    era o tarball que o site serve, então o instalador oficial falhava em
    todas as máquinas.

    No repositório `pip install .` funcionava, porque ali a pasta existe:
    a divergência entre os dois layouts era invisível de dentro. O CI
    reprovava, e a mensagem estava num job que ninguém lia.

    Agora o teste pergunta o que importa: **todo destino de
    `package-dir` existe na raiz do tarball?**
    """
    import re
    import tarfile

    tar = os.path.join(RAIZ, "site", "public", "dist")
    achados = [f for f in os.listdir(tar) if f.endswith(".tar.gz")]
    assert achados, "o tarball que o site serve não foi gerado"
    caminho = os.path.join(tar, sorted(achados)[-1])

    with tarfile.open(caminho) as arquivo:
        nomes = arquivo.getnames()
    # 'dataforge-1.0.0/editor/vscode/package.json' -> 'editor/vscode/…'
    sem_prefixo = {n.split("/", 1)[1] for n in nomes if "/" in n}

    pyproject = open(os.path.join(RAIZ, "pyproject.toml"),
                     encoding="utf-8").read()
    mapeados = re.findall(r'^"[\w.]+"\s*=\s*"([^"]+)"$', pyproject, re.M)
    assert mapeados, "não achei nenhum 'package-dir' no pyproject.toml"

    faltando = [pasta for pasta in mapeados
                if not any(n == pasta or n.startswith(pasta + "/")
                           for n in sem_prefixo)]
    assert not faltando, (
        f"o tarball não tem {faltando}, e o 'pyproject.toml' declara essa "
        f"pasta em [tool.setuptools.package-dir] — o 'pip install' dele vai "
        f"morrer com \"package directory does not exist\"")

    # E a extensão está lá de verdade, e não só a pasta.
    assert "editor/vscode/package.json" in sem_prefixo
    assert any(n.startswith("editor/vscode/syntaxes/") for n in sem_prefixo)


def test_pyproject_empacota_os_arquivos_da_extensao():
    """A extensão precisa estar mapeada para DENTRO do pacote.

    Este teste conferia o TEXTO do `pyproject.toml` — e passou enquanto
    o wheel saía com zero arquivo da extensão. Os globs existiam, mas
    sob a chave `dataforge`, onde são relativos à pasta do pacote:
    `dataforge/editor/vscode/*`, que não existe. A extensão mora em
    `editor/vscode/` na raiz.

    Conferir o texto de um arquivo de build não diz o que o build
    produz. A prova está em `tests/test_empacotamento.py`, que
    **constrói o wheel** e olha dentro; aqui fica só a peça que faz o
    mapeamento existir.
    """
    dados = _pyproject()
    if dados is None:
        pytest.skip("tomllib só existe a partir do 3.11")
    setup = dados["tool"]["setuptools"]
    assert "dataforge.editor" in setup["packages"], (
        "sem este pacote, a extensão não entra no wheel")
    assert setup["package-dir"]["dataforge.editor"] == "editor", (
        "é este mapeamento que traz 'editor/' de fora para dentro")
    dados_do_pacote = setup["package-data"]["dataforge.editor"]
    assert any(g.startswith("vscode/") for g in dados_do_pacote), (
        "os globs precisam ser relativos a 'editor/', não a 'dataforge/'")


def _pyproject():
    try:
        import tomllib
    except ImportError:
        return None
    with open(os.path.join(RAIZ, "pyproject.toml"), "rb") as f:
        return tomllib.load(f)


def test_o_comando_editor_esta_na_ajuda():
    from dataforge.cli import COMANDOS
    assert "editor" in COMANDOS


# ── O destacador do site acompanha a linguagem ───────────────

SITE_HIGHLIGHT = os.path.join(RAIZ, "site", "lib", "highlight.ts")


def _palavras_do_site():
    """Tudo o que o destacador do site pinta.

    Sao tres conjuntos: KEYWORDS, LITERALS ('yes', 'no', 'void') e
    DECLARATIONS. Uma palavra em qualquer um deles ganha cor.
    """
    fonte = open(SITE_HIGHLIGHT, encoding="utf-8").read()
    achadas = set()
    for nome in ("KEYWORDS", "LITERALS", "DECLARATIONS"):
        inicio = fonte.index(f"const {nome} = new Set([")
        fim = fonte.index("]);", inicio)
        # tira os comentarios antes de ler as strings
        trecho = re.sub(r"//[^\n]*", "", fonte[inicio:fim])
        achadas.update(re.findall(r"'([a-z_]+)'", trecho))
    return achadas


@pytest.mark.skipif(not os.path.isfile(SITE_HIGHLIGHT),
                    reason="o site nao esta neste checkout")
def test_o_destacador_do_site_conhece_toda_palavra_reservada():
    """Uma palavra que o site nao conhece aparece cinza na doc — e o
    exemplo deixa de ensinar justamente o que veio ensinar."""
    todas = set(KEYWORDS) | set(CONTEXTUAIS_KILN)
    faltando = todas - _palavras_do_site()
    assert not faltando, (
        f"site/lib/highlight.ts nao colore: {sorted(faltando)}")


@pytest.mark.skipif(not os.path.isfile(SITE_HIGHLIGHT),
                    reason="o site nao esta neste checkout")
def test_o_destacador_do_site_nao_inventa_palavra():
    todas = (set(KEYWORDS) | set(CONTEXTUAIS_KILN)
             | set(CONTEXTUAIS_BLUEPRINT) | set(CONTEXTUAIS_TIPO))
    inventadas = _palavras_do_site() - todas
    assert not inventadas, f"a linguagem nao tem: {sorted(inventadas)}"


def test_a_pasta_da_extensao_casa_com_o_que_a_loja_instala():
    """A pasta local precisa ter o MESMO nome que a da loja.

    Duas divergências já aconteceram, e a segunda é a cara:

    1. A pasta dizia `4.2.0` depois de a linguagem virar 1.0.0 — a
       versão estava escrita à mão.
    2. O publisher era `dataforge` aqui e virou `EstevamSouza` na loja
       (o nome que a conta realmente tem). Com nomes diferentes, quem
       instalasse pela loja **e** pelo `dataforge editor` ficaria com
       duas pastas da mesma extensão, e o VS Code carregaria as duas:
       colorização dobrada e cada comando registrado duas vezes.

    Os três pedaços saem do `package.json`, que é o mesmo arquivo que o
    `vsce` publica.
    """
    from dataforge.cli import _obter_nome_extensao

    pkg = carregar("package.json")
    esperado = f"{pkg['publisher'].lower()}.{pkg['name']}-{pkg['version']}"
    assert _obter_nome_extensao() == esperado




def test_o_tema_de_icone_de_arquivo_existe():
    """É ele que dá o ícone aos .df no explorador do VS Code."""
    pkg = carregar("package.json")
    temas = pkg["contributes"].get("iconThemes", [])
    assert temas, "sem iconThemes no manifesto"

    caminho = os.path.join(EXTENSAO, temas[0]["path"].lstrip("./"))
    assert os.path.isfile(caminho)

    tema = json.load(open(caminho, encoding="utf-8"))
    assert "df" in tema["fileExtensions"]
    icone = tema["iconDefinitions"][tema["fileExtensions"]["df"]]["iconPath"]
    assert os.path.isfile(os.path.join(EXTENSAO, icone.lstrip("./")))


# ── A extensão: comandos, configuração, código ───────────────
# Ela deixou de ser só gramática e snippets: roda o arquivo, sublinha
# erros, mostra Big-O e lista bancos. Cada peça dessas é um contrato
# com o VS Code, e um contrato quebrado só aparece em uso.

def _manifesto():
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    caminho = os.path.join(raiz, "editor", "vscode", "package.json")
    with open(caminho, encoding="utf-8") as f:
        return json.load(f)


def test_todo_comando_declarado_esta_registrado_no_codigo():
    """Um comando na paleta que não existe no código dá erro ao clicar."""
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    fonte = open(os.path.join(raiz, "editor", "vscode", "src",
                              "extension.ts"), encoding="utf-8").read()

    declarados = {c["command"] for c in _manifesto()["contributes"]["commands"]}
    faltando = [c for c in declarados if f"'{c}'" not in fonte]
    assert not faltando, f"declarados e não registrados: {faltando}"


def test_todo_comando_de_menu_existe():
    """Um menu apontando para comando inexistente some sem avisar."""
    contribui = _manifesto()["contributes"]
    declarados = {c["command"] for c in contribui["commands"]}
    for lugar, itens in contribui.get("menus", {}).items():
        for item in itens:
            assert item["command"] in declarados, f"{lugar}: {item['command']}"


def test_toda_tecla_de_atalho_aponta_para_comando_existente():
    contribui = _manifesto()["contributes"]
    declarados = {c["command"] for c in contribui["commands"]}
    for atalho in contribui.get("keybindings", []):
        assert atalho["command"] in declarados, atalho


def test_o_ponto_de_entrada_existe():
    """'main' apontando para o lugar errado faz a extensão não carregar."""
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    base = os.path.join(raiz, "editor", "vscode")
    principal = _manifesto()["main"]
    fonte = principal.replace("./out/", "src/").replace(".js", ".ts")
    assert os.path.isfile(os.path.join(base, fonte)), fonte


def test_configuracao_tem_descricao():
    """Uma opção sem descrição é uma opção que ninguém acha."""
    props = _manifesto()["contributes"]["configuration"]["properties"]
    assert props
    for nome, dados in props.items():
        assert dados.get("description") or dados.get("markdownDescription"), nome
        assert "default" in dados, nome


def test_a_extensao_nao_reimplementa_a_linguagem():
    """Toda análise sai da CLI — senão o editor e o CI discordam.

    Uma segunda implementação em TypeScript divergiria no dia em que a
    linguagem ganhasse um nó novo, e o programador veria um erro que o
    'dataforge check' não confirma.
    """
    import glob

    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    proibidos = ("tokenize", "class Parser", "class Lexer", "KEYWORDS = [")
    for caminho in glob.glob(os.path.join(raiz, "editor", "vscode",
                                          "src", "*.ts")):
        fonte = open(caminho, encoding="utf-8").read()
        for termo in proibidos:
            assert termo not in fonte, f"{os.path.basename(caminho)}: {termo}"


def test_snippets_cobrem_o_que_a_linguagem_tem():
    """Os assuntos grandes precisam de snippet; senão ninguém os acha."""
    snippets = carregar("snippets", "dataforge.json")
    prefixos = {s["prefix"] for s in snippets.values()}

    for esperado in ("action", "blueprint", "record", "trait", "enum",
                     "match", "monitor", "cyclein", "server", "route",
                     "crucible", "trial", "expect", "forgeconn",
                     "forgemodel", "get", "static", "operator", "private",
                     "abstract", "extends", "spawn", "lambda", "pipe"):
        assert esperado in prefixos, f"falta snippet para '{esperado}'"

    assert len(snippets) >= 100, f"só {len(snippets)} snippets"


# ── O que a extensão precisa para rodar viaja com ela ─────────

def test_o_tarball_leva_o_cliente_lsp_e_nada_alem():
    """O servidor de linguagem não subia em NENHUMA instalação por pip.

    `extension.js` carrega `./servidor`, que carrega
    `vscode-languageclient` — a única dependência de execução da
    extensão. Ela vive em `node_modules/<pacote>/lib/…`, e os globs do
    `pyproject` paravam no segundo nível: o wheel saía com a extensão e
    sem a biblioteca.

    Não era uma falha ruidosa. O `require` é preguiçoso e dentro de um
    `try`, então a extensão subia inteira, sem LSP, com uma linha no
    painel de saída que ninguém abre. Autocompletar, ir-para-definição e
    erro ao digitar simplesmente não existiam.

    O outro lado do teste importa igual: `node_modules` tem 29 MB, e
    quase tudo é TypeScript e tipos, que só servem para compilar. Levar
    tudo seria pagar 29 MB de download para entregar 2,5.
    """
    import json
    import subprocess
    import tarfile

    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    base = os.path.join(raiz, "editor", "vscode")

    with open(os.path.join(base, "package.json"), encoding="utf-8") as f:
        diretas = set(json.load(f).get("dependencies", {}))
    assert diretas, "a extensão declarava dependência de execução e não declara mais"

    tarballs = [c for c in os.listdir(os.path.join(raiz, "site", "public", "dist"))
                if c.endswith(".tar.gz")]
    if not tarballs:
        pytest.skip("o tarball nao foi gerado — 'python3 scripts/gerar_tarball.py'")

    caminho = os.path.join(raiz, "site", "public", "dist", sorted(tarballs)[-1])
    with tarfile.open(caminho) as tar:
        nomes = tar.getnames()

    embalados = {n.split("/node_modules/", 1)[1].split("/")[0]
                 for n in nomes if "/node_modules/" in n}
    embalados.discard("")

    faltando = diretas - embalados
    assert not faltando, (
        f"o tarball nao leva {sorted(faltando)} — o LSP nao sobe em "
        f"instalacao por pip")

    # E o que sobra é só o fecho de execução, não a oficina inteira.
    assert "typescript" not in embalados, (
        "o TypeScript entrou no tarball: ele so serve para compilar, e "
        "sozinho tem mais de 20 MB")
    assert len(embalados) <= 15, (
        f"{len(embalados)} pacotes npm no tarball — o fecho de execucao "
        f"tem 8: {sorted(embalados)}")


def test_o_glob_do_pyproject_alcanca_o_node_modules():
    """Estar no tarball não basta: o `pip` só instala o que os globs de
    `package-data` alcançam, e eles paravam dois níveis acima — o
    cliente LSP vive fundo em `node_modules/<pacote>/lib/...`.

    Que ele chegue ao wheel é conferido construindo o wheel, em
    `tests/test_empacotamento.py`.
    """
    dados = _pyproject()
    if dados is None:
        pytest.skip("tomllib só existe a partir do 3.11")
    globs = dados["tool"]["setuptools"]["package-data"]["dataforge.editor"]
    assert "vscode/node_modules/**/*" in globs, (
        "sem um glob recursivo, o wheel sai sem o cliente LSP")
    assert "vscode/out/**/*" in globs, (
        "sem o 'out/', a extensão instala e não ativa")


# ── O README da extensão descreve a extensão de verdade ──────

def test_o_readme_nao_promete_comando_que_nao_existe():
    """Ele cita números e atalhos; os dois envelhecem sozinhos.

    O README anterior listava 4 atalhos de 42 comandos e dizia "103
    snippets". Números escritos à mão foram, nesta sessão, a fonte de
    quinze afirmações falsas no site — aqui a fonte é o
    `package.json`.
    """
    import json
    import re

    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    base = os.path.join(raiz, "editor", "vscode")

    readme = open(os.path.join(base, "README.md"), encoding="utf-8").read()
    with open(os.path.join(base, "package.json"), encoding="utf-8") as f:
        manifesto = json.load(f)

    contribui = manifesto["contributes"]
    comandos = len(contribui["commands"])
    with open(os.path.join(base, "snippets", "dataforge.json"),
              encoding="utf-8") as f:
        snippets = len(json.load(f))

    achado = re.search(r"(\d+) comandos", readme)
    assert achado, "o README nao diz quantos comandos ha"
    assert int(achado.group(1)) == comandos, (
        f"o README diz {achado.group(1)} comandos, o manifesto tem {comandos}")

    achado = re.search(r"(\d+) snippets", readme)
    assert achado, "o README nao diz quantos snippets ha"
    assert int(achado.group(1)) == snippets, (
        f"o README diz {achado.group(1)} snippets, ha {snippets}")


def test_todo_atalho_do_readme_existe_no_manifesto():
    """Um atalho documentado que não funciona é pior que nenhum."""
    import json
    import re

    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    base = os.path.join(raiz, "editor", "vscode")
    readme = open(os.path.join(base, "README.md"), encoding="utf-8").read()
    with open(os.path.join(base, "package.json"), encoding="utf-8") as f:
        teclas = {k["key"].lower()
                  for k in json.load(f)["contributes"].get("keybindings", [])}

    # Atalhos do proprio VS Code, que o README cita ao explicar como
    # chegar aos comandos. Eles nao sao nossos para declarar.
    do_editor = {"ctrl+shift+p"}

    citados = {t.lower() for t in re.findall(r"`(Ctrl\+[A-Za-z0-9+]+)`", readme)}
    assert citados, "o README nao cita nenhum atalho"

    faltando = sorted(citados - teclas - do_editor)
    assert not faltando, (
        f"o README promete atalhos que o manifesto nao tem: {faltando}")


def test_toda_opcao_de_configuracao_esta_documentada():
    """Uma opção que ninguém documenta é uma opção que ninguém usa."""
    import json

    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    base = os.path.join(raiz, "editor", "vscode")
    readme = open(os.path.join(base, "README.md"), encoding="utf-8").read()
    with open(os.path.join(base, "package.json"), encoding="utf-8") as f:
        opcoes = json.load(f)["contributes"]["configuration"]["properties"]

    faltando = [nome for nome in opcoes if nome not in readme]
    assert not faltando, f"opcoes sem documentacao no README: {faltando}"


def test_o_readme_mostra_a_marca():
    """A extensão aparece numa galeria ao lado de centenas de outras."""
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    readme = open(os.path.join(raiz, "editor", "vscode", "README.md"),
                  encoding="utf-8").read()
    assert "marca-256.png" in readme or "<img" in readme, \
        "o README nao mostra o logo da linguagem"


def test_o_readme_diz_o_que_a_extensao_NAO_faz():
    """A seção mais honesta, e a que evita mais frustração.

    Sem ela, alguém passa vinte minutos procurando a refatoração
    automática que não existe.
    """
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    readme = open(os.path.join(raiz, "editor", "vscode", "README.md"),
                  encoding="utf-8").read()
    assert "não faz" in readme.lower() or "nao faz" in readme.lower(), \
        "falta a secao do que a extensao nao faz"


def test_a_barra_de_status_declara_o_que_mostra():
    """Antes havia um botão de rodar, e mais nada.

    Os 60 comandos viviam na paleta — e a paleta só serve a quem **já
    sabe** que o comando existe. A barra é onde se descobre.
    """
    import json

    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    extensao = os.path.join(raiz, "editor", "vscode")
    manifesto = json.load(open(os.path.join(extensao, "package.json"),
                               encoding="utf-8"))

    # O comando do menu existe no manifesto — senão a paleta não o
    # mostra e o clique na barra não faz nada.
    comandos = {c["command"] for c in manifesto["contributes"]["commands"]}
    assert "dataforge.menu" in comandos

    # Cada item pode ser desligado: uma barra cheia é uma barra que
    # ninguém lê, e quem trabalha em tela pequena precisa escolher.
    opcoes = manifesto["contributes"]["configuration"]["properties"]
    for item in ("principal", "diagnosticos", "complexidade", "rodar",
                 "testes"):
        chave = f"dataforge.barra.{item}"
        assert chave in opcoes, f"{chave} nao e configuravel"
        assert opcoes[chave]["default"] is True

    fonte = open(os.path.join(extensao, "src", "barra.ts"),
                 encoding="utf-8").read()
    # O fundo vermelho e so para ERRO: um aviso que pinta a barra de
    # vermelho ensina a ignorar o vermelho.
    assert "statusBarItem.errorBackground" in fonte
    assert "erros\n      ? new vscode.ThemeColor" in fonte

    # Todo comando que o menu oferece precisa existir no manifesto.
    import re
    oferecidos = set(re.findall(r"'(dataforge\.[\w.]+)'\]", fonte))
    faltando = sorted(oferecidos - comandos)
    assert not faltando, (
        f"o menu da barra oferece comando(s) que o manifesto nao "
        f"declara: {faltando}")


def test_o_painel_de_testes_usa_a_mesma_regra_do_corredor():
    """Duas definições de "o que é arquivo de teste" divergiriam, e o
    painel mostraria uma lista diferente da que `dataforge test` roda —
    que é pior que não ter painel."""
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    fonte = open(os.path.join(raiz, "editor", "vscode", "src", "testes.ts"),
                 encoding="utf-8").read()

    # A mesma regra do testrunner: '*_test.df' ou dentro de 'tests/'.
    assert "_test.df" in fonte and "'tests'" in fonte

    corredor = open(os.path.join(raiz, "dataforge", "testrunner.py"),
                    encoding="utf-8").read()
    assert "_test.df" in corredor, (
        "o corredor mudou de regra — o painel precisa acompanhar")

    # Um item por TRIAL, e nao por arquivo: '1 de 2 falhou' sem dizer
    # qual nao serve para nada.
    assert "trial\\s+\"" in fonte or "TRIAL" in fonte
    # Um arquivo sem trial nenhum nao vira item.
    assert "children.size === 0" in fonte


# ─── O tema de cores ───────────────────────────────────────
# A gramática é gerada de `tokens.py` e sabe 43 escopos. Um tema escrito à
# mão pinta os que o autor lembrou, e os esquecidos herdam a cor do tema do
# usuário — o sintoma é `record` e `enum` saindo cinza no meio de código
# colorido, que é o mesmo defeito que a gramática gerada existe para não
# ter. Por isso o tema também é gerado, e com a mesma trava.

def _temas():
    import importlib.util

    caminho = os.path.join(RAIZ, "tools", "gerar_tema.py")
    especificacao = importlib.util.spec_from_file_location("gerar_tema", caminho)
    modulo = importlib.util.module_from_spec(especificacao)
    especificacao.loader.exec_module(modulo)
    return modulo


def test_o_tema_versionado_e_o_que_o_gerador_produz():
    """A mesma trava da gramática, pelo mesmo motivo.

    Editar o JSON à mão funciona até alguém rodar o gerador, e aí a
    correção desaparece sem nada explicando.
    """
    gerar = _temas()
    for escuro, nome in ((True, "dataforge-escuro.json"),
                         (False, "dataforge-claro.json")):
        caminho = os.path.join(RAIZ, "editor", "vscode", "themes", nome)
        assert os.path.isfile(caminho), f"falta {nome} — rode tools/gerar_tema.py"
        with open(caminho, encoding="utf-8") as f:
            versionado = json.load(f)
        assert versionado == gerar.montar(escuro), (
            f"{nome} divergiu do gerador — rode 'python3 tools/gerar_tema.py'")


def test_todo_escopo_da_gramatica_tem_cor():
    """A trava propriamente dita: ela recusa gerar, e aqui ela é cobrada.

    Vale nos dois sentidos. Um escopo sem cor sai cinza; uma cor para
    escopo que a gramática não emite é uma linha que nunca pinta nada, e
    envelhece em silêncio.
    """
    gerar = _temas()
    da_gramatica = gerar.escopos_da_gramatica()
    na_tabela = set(gerar.PAPEL_DO_ESCOPO)
    assert da_gramatica == na_tabela, (
        f"sem cor: {sorted(da_gramatica - na_tabela)}\n"
        f"sobrando: {sorted(na_tabela - da_gramatica)}")


def test_todo_papel_do_tema_tem_cor_nos_dois_modos():
    gerar = _temas()
    papeis = set(gerar.PAPEL_DO_ESCOPO.values())
    faltando = sorted(papeis - set(gerar.CORES))
    assert not faltando, faltando
    for papel in sorted(papeis):
        escuro, claro, _ = gerar.CORES[papel]
        for cor in (escuro, claro):
            assert re.fullmatch(r"#[0-9A-Fa-f]{6}", cor), f"{papel}: {cor!r}"


def test_os_dois_temas_estao_declarados_no_package_json():
    """Um tema que existe no disco e não está no manifesto não aparece na
    lista do usuário — e o arquivo fica lá, parecendo pronto.
    """
    with open(os.path.join(RAIZ, "editor", "vscode", "package.json"),
              encoding="utf-8") as f:
        pkg = json.load(f)
    temas = pkg["contributes"]["themes"]
    caminhos = {t["path"] for t in temas}
    assert caminhos == {"./themes/dataforge-escuro.json",
                        "./themes/dataforge-claro.json"}, caminhos
    # O tema da JANELA tem de acompanhar o do código: 'vs' num tema
    # escuro faz bordas e icones do VS Code brigarem com o fundo.
    por_rotulo = {t["label"]: t["uiTheme"] for t in temas}
    assert por_rotulo["DataForge Escuro"] == "vs-dark"
    assert por_rotulo["DataForge Claro"] == "vs"


def test_o_amarelo_da_marca_nao_aparece_no_tema_claro():
    """`#FED403` sobre branco dá contraste 1,3:1; a WCAG pede 4,5:1.

    É a mesma decisão que a Vitrine tomou, e o tema claro a repetiria se
    ninguém a cobrasse — inverter um tema escuro é o caminho mais curto e
    o mais errado.
    """
    caminho = os.path.join(RAIZ, "editor", "vscode", "themes",
                           "dataforge-claro.json")
    with open(caminho, encoding="utf-8") as f:
        claro = f.read()
    assert "#FED403" not in claro, (
        "o amarelo da marca esta no tema claro — use #8A6A00, "
        "como a Vitrine faz")
