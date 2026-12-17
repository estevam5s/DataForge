#!/usr/bin/env python3
"""Empacota o DataForge num executável único, sem Python na máquina.

Por que isto existe
-------------------
Instalar a linguagem exigia ter Python 3.10 ou mais novo. Para quem já
escreve Python isso é nada; para todo mundo mais é a primeira porta e
uma porta fechada — e "instale outra linguagem antes de experimentar
esta" é um pedido difícil de justificar.

O executável carrega o interpretador do Python junto. Quem baixa roda.

O que ele NÃO muda
------------------
A promessa de zero dependências continua valendo onde ela importa: em
`dataforge/`, que só usa a biblioteca padrão. O PyInstaller é ferramenta
de *empacotamento*, roda aqui e não vai para o produto — do mesmo jeito
que o `pytest` não acompanha a linguagem.

Uso
---
    python scripts/gerar_binario.py             # para este sistema
    python scripts/gerar_binario.py --verificar # constrói e testa

No Linux, `binutils`
--------------------
O PyInstaller chama `objdump` para descobrir as bibliotecas de sistema
que o binário carrega. Sem ele:

    ERROR: On Linux, objdump is required. It is typically provided by
    the 'binutils' package…

O runner do CI já o tem, e por isso o release nunca reclamou — mas quem
constrói num container `slim` bate nisso. Conferido aqui, e é a única
dependência de sistema do empacotamento:

    apt-get install -y binutils
"""

import os
import platform
import shutil
import subprocess
import sys
import tempfile

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, "dist", "bin")

#: Nome com plataforma e arquitetura no próprio arquivo.
#:
#: Um usuário baixa três binários para três máquinas e precisa saber
#: qual é qual depois de o navegador salvar os três na mesma pasta.
_SISTEMAS = {"Darwin": "macos", "Linux": "linux", "Windows": "windows"}


def nome_do_alvo() -> str:
    sistema = _SISTEMAS.get(platform.system(), platform.system().lower())
    arquitetura = platform.machine().lower()
    # 'x86_64' e 'amd64' são a mesma coisa com dois nomes, e 'arm64' e
    # 'aarch64' também. Usar um nome só evita o usuário achar que não
    # existe binário para a máquina dele.
    arquitetura = {"x86_64": "x64", "amd64": "x64",
                   "aarch64": "arm64"}.get(arquitetura, arquitetura)
    return f"dataforge-{sistema}-{arquitetura}"


def fecho_de_producao(base: str):
    """Os pacotes npm que a extensão precisa **para rodar**.

    `node_modules` tem 29 MB porque inclui o TypeScript e os tipos, que
    só servem para compilar. O que a extensão carrega em execução é uma
    dependência só — `vscode-languageclient` — mais o que ela puxa:
    cerca de 2,5 MB.

    Resolvido lendo os `package.json`, e não chamando o npm: o npm pode
    não estar na máquina que empacota, e o resultado tem de ser o mesmo
    nas quatro plataformas.
    """
    import json

    modulos = os.path.join(base, "node_modules")
    if not os.path.isdir(modulos):
        return []

    def dependencias(pasta):
        manifesto = os.path.join(pasta, "package.json")
        if not os.path.isfile(manifesto):
            return []
        with open(manifesto, encoding="utf-8") as f:
            return list(json.load(f).get("dependencies", {}))

    vistos = []
    fila = dependencias(base)
    while fila:
        nome = fila.pop(0)
        if nome in vistos:
            continue
        pasta = os.path.join(modulos, *nome.split("/"))
        if not os.path.isdir(pasta):
            continue
        vistos.append(nome)
        fila.extend(dependencias(pasta))
    return sorted(vistos)


def _dados_embutidos():
    """A extensão do VS Code viaja dentro do executável.

    'dataforge editor' a instala sem repositório e sem internet. Sem
    isto o comando existe e não funciona — foi o que aconteceu na
    primeira versão, que apontava para uma pasta inexistente e seguia
    em silêncio.

    O destino é `editor/vscode` na raiz do pacote, e não dentro de
    `dataforge/`: é o segundo lugar onde `_origem_da_extensao()` procura,
    e dentro do bundle a raiz é justamente o pai de `dataforge/`.
    """
    origem = os.path.join(RAIZ, "editor", "vscode")
    if not os.path.isdir(origem):
        raise SystemExit(
            f"'{origem}' nao existe — o binario sairia sem a extensao do "
            f"editor, e 'dataforge editor' falharia na maquina do usuario")

    separador = ";" if platform.system() == "Windows" else ":"
    dados = []
    for nome in sorted(os.listdir(origem)):
        if nome == "node_modules":
            continue
        caminho = os.path.join(origem, nome)
        destino = f"editor/vscode/{nome}" if os.path.isdir(caminho) \
            else "editor/vscode"
        dados += ["--add-data", f"{caminho}{separador}{destino}"]

    # E, do node_modules, so o que a extensao carrega em execucao.
    for pacote in fecho_de_producao(origem):
        caminho = os.path.join(origem, "node_modules", *pacote.split("/"))
        dados += ["--add-data",
                  f"{caminho}{separador}editor/vscode/node_modules/{pacote}"]
    return dados


def _libs_do_sistema():
    """`libcrypt.so.1` viaja junto — no Linux, e so nele.

    O PyInstaller a considera "biblioteca do sistema" e a deixa de
    fora, o que era verdade enquanto ela vinha na glibc. A glibc a
    removeu na 2.39, e a familia RHEL ja a tinha movido para o pacote
    `libxcrypt-compat`, que **nao vem instalado**.

    O sintoma nao aponta para nada disso: o binario nao abre, e a
    mensagem culpa a `libpython` — que existe, esta no lugar, e so nao
    carrega porque uma dependencia dela falta.

        Failed to load Python shared library '.../libpython3.10.so.1.0':
        libcrypt.so.1: cannot open shared object file

    Medido: sem ela o binario roda em Debian 10, 11, 12, 13, Ubuntu
    22.04 e 24.04, e **nao abre** em Rocky 9 e Fedora 41.
    """
    if platform.system() != "Linux":
        return []
    for pasta in ("/lib/" + platform.machine() + "-linux-gnu", "/lib64",
                  "/usr/lib/" + platform.machine() + "-linux-gnu",
                  "/usr/lib64", "/lib", "/usr/lib"):
        caminho = os.path.join(pasta, "libcrypt.so.1")
        if os.path.exists(caminho):
            return ["--add-binary", f"{caminho}:."]
    # Ausente na maquina de build: nao da para embutir o que nao ha, e
    # falhar aqui trocaria um binario limitado por nenhum binario.
    print("  aviso: libcrypt.so.1 nao esta nesta maquina — o binario "
          "nao abrira em Rocky/Fedora", file=sys.stderr)
    return []


def construir() -> str:
    os.makedirs(SAIDA, exist_ok=True)
    alvo = nome_do_alvo()

    with tempfile.TemporaryDirectory() as trabalho:
        comando = [
            sys.executable, "-m", "PyInstaller",
            # '--onedir', e nao '--onefile'. Medido no macOS: um
            # 'dataforge run' que leva 61 ms pelo Python leva 810 ms
            # assim e 3550 ms em arquivo unico, porque o arquivo unico
            # descompacta o pacote inteiro num diretorio temporario A
            # CADA CHAMADA. Um arquivo so e mais bonito de baixar e
            # inutilizavel de usar.
            "--onedir",
            "--name", "dataforge",
            "--distpath", SAIDA,
            "--workpath", os.path.join(trabalho, "build"),
            "--specpath", trabalho,
            "--noconfirm",
            "--clean",
            # Sem console extra no Windows: é uma ferramenta de terminal.
            "--console",
            # A biblioteca da linguagem é importada SOB DEMANDA (o
            # registro guarda o nome do módulo, e o import acontece no
            # primeiro 'adopt'), e a análise do PyInstaller só enxerga
            # import escrito no código: sem esta linha o executável
            # sairia sem os 92 módulos, e todo 'adopt' falharia.
            "--collect-submodules", "dataforge",
            # E os arquivos do pacote que NAO sao Python — os mesmos do
            # 'package-data' do pyproject ('ponte_java.java',
            # 'ponte_js.mjs'). O '--collect-submodules' so leva modulos;
            # sem esta linha a ponte para Java e para JavaScript
            # morriam no binario com "No such file", e um arquivo novo
            # de dados entraria no wheel e ficaria fora do executavel.
            "--collect-data", "dataforge",
            # 'pkg_resources' e 'setuptools' não: entram por engano pelo
            # metadado do pacote instalado e engordam o binário à toa.
            "--exclude-module", "pkg_resources",
            "--exclude-module", "setuptools",
            "--exclude-module", "pytest",
            "--exclude-module", "PIL",
            "--exclude-module", "tkinter",
            *_libs_do_sistema(),
            *_dados_embutidos(),
            os.path.join(RAIZ, "scripts", "_entrada_binario.py"),
        ]
        r = subprocess.run(comando, cwd=RAIZ)
        if r.returncode != 0:
            raise SystemExit("o empacotamento falhou")

    pasta = os.path.join(SAIDA, "dataforge")
    executavel = os.path.join(
        pasta, "dataforge" + (".exe" if os.name == "nt" else ""))
    if not os.path.exists(executavel):
        raise SystemExit(
            f"o empacotador terminou mas '{executavel}' nao existe")
    return executavel


def compactar(alvo: str) -> str:
    """Empacota a pasta num arquivo so, para publicar.

    '.zip' no Windows e '.tar.gz' nos outros — nao por gosto, mas porque
    e o que cada sistema abre sem instalar nada, e porque o tar preserva
    a permissao de execucao que o zip nao tem.
    """
    import shutil as _shutil
    import tarfile

    origem = os.path.join(SAIDA, "dataforge")
    if platform.system() == "Windows":
        destino = os.path.join(SAIDA, alvo + ".zip")
        if os.path.exists(destino):
            os.remove(destino)
        _shutil.make_archive(os.path.join(SAIDA, alvo), "zip",
                             root_dir=SAIDA, base_dir="dataforge")
        return destino

    destino = os.path.join(SAIDA, alvo + ".tar.gz")
    with tarfile.open(destino, "w:gz") as tar:
        tar.add(origem, arcname="dataforge")
    return destino


def verificar(caminho: str) -> None:
    """Roda o binário de verdade. Construir sem testar não prova nada.

    Um executável que abre e não consegue rodar um `.df` é pior que
    nenhum: o usuário culpa a linguagem, não o empacotamento.
    """
    programa = '''adopt Arcane.Math as M
adopt Arcane.IO as IO

blueprint Contador(n):
    action dobro():
        yield self.n * 2

c := spawn Contador(21)
assert c.dobro() is 42, "blueprint"
assert M.sqrt(16) is 4.0, "stdlib"
assert [n * n cycle n in [1, 2, 3]] is [1, 4, 9], "compreensao"

async action tarefa(n):
    yield n + 1
assert await tarefa(1) is 2, "async"

// um modulo da biblioteca que so e importado no 'adopt'
adopt Arcane.Text as T
assert T.moeda(1234.5) is "R$ 1.234,50", "biblioteca sob demanda"

// o laco numerico: acelerado, e nativo quando ha compilador
soma := 0
cycle i from 1 to 200000:
    soma += i % 7
assert soma is 599997, "laco acelerado"

out "ok"'''

    with tempfile.TemporaryDirectory() as pasta:
        arquivo = os.path.join(pasta, "prova.df")
        with open(arquivo, "w", encoding="utf-8") as f:
            f.write(programa)

        casos = [
            (["--version"], None),
            (["run", arquivo], "ok"),
            (["check", arquivo], None),
            (["lint", arquivo], None),
            # O 'fmt' reescreve; o '--check' logo depois confirma que a
            # formatacao e estavel — que e a propriedade que o
            # formatador promete.
            (["fmt", arquivo], None),
            (["fmt", arquivo, "--check"], None),
            (["run", arquivo], "ok"),
        ]
        for argumentos, esperado in casos:
            r = subprocess.run([caminho] + argumentos, capture_output=True,
                               text=True, encoding="utf-8", timeout=180)
            rotulo = " ".join(argumentos[:2])
            if r.returncode != 0:
                raise SystemExit(
                    f"'{rotulo}' saiu {r.returncode}:\n{r.stdout}\n{r.stderr}")
            if esperado and esperado not in r.stdout:
                raise SystemExit(
                    f"'{rotulo}' nao imprimiu {esperado!r}:\n{r.stdout}")
            print(f"  ok  {rotulo}")


def conferir_ferramentas() -> str:
    """O que falta na máquina, ou `""`.

    Dizer antes de começar, e não no meio: o PyInstaller só reclama de
    `objdump` depois de analisar a árvore de imports, o que leva
    dezenas de segundos — e a mensagem dele fala de um pacote sem dizer
    o comando.
    """
    if platform.system() != "Linux":
        return ""
    if shutil.which("objdump"):
        return ""
    return ("o PyInstaller precisa de 'objdump' no Linux, e ele nao esta "
            "nesta maquina.\n"
            "    Debian/Ubuntu:  apt-get install -y binutils\n"
            "    Fedora:         dnf install -y binutils\n"
            "    Alpine:         apk add binutils")


def main() -> int:
    # Este script roda no runner do Windows, e imprime tamanho, seta e
    # traco. A saida redirecionada la vem em cp1252, que nao tem nenhum
    # dos tres: sem isto ele morre com UnicodeEncodeError no meio do
    # empacotamento, e o log nao diz o que falhou.
    from dataforge.marca import preparar_saida
    preparar_saida()

    if shutil.which("pyinstaller") is None:
        try:
            import PyInstaller       # noqa: F401
        except ImportError:
            print("o PyInstaller nao esta instalado.")
            print("  pip install pyinstaller")
            return 1

    caminho = construir()

    if "--verificar" in sys.argv:
        print()
        verificar(caminho)
        print("  o binario roda DataForge de verdade\n")

    pacote = compactar(nome_do_alvo())
    print(f"  {caminho}")
    print(f"  {pacote}")
    print(f"  {os.path.getsize(pacote) / (1024 * 1024):.1f} MB comprimido")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
