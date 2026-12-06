# -*- coding: utf-8 -*-
"""dataforge atualizar — a linguagem se atualiza, do jeito que foi instalada.

    dataforge atualizar            a versão mais nova publicada
    dataforge atualizar --check    só diz o que faria
    dataforge atualizar 1.2.0      uma versão exata

Atualizar não é um comando só, porque instalar não foi um jeito só. A
mesma linguagem chega à máquina por seis caminhos, e cada um tem a sua
forma de trocar de versão — usar a errada é o que deixa duas cópias
convivendo, com o 'dataforge' do PATH apontando para a velha:

| Como foi instalada                   | Como atualiza                            |
|--------------------------------------|------------------------------------------|
| o instalador do site (~/.dataforge)  | 'pip' DENTRO da venv do instalador       |
| 'pip install dataforge-lang'         | 'pip' do mesmo Python                    |
| 'pip install --user'                 | 'pip --user' do mesmo Python             |
| 'pipx install dataforge-lang'        | 'pipx upgrade'                           |
| o executável pronto (sem Python)     | o instalador de novo                     |
| uma cópia do repositório (-e)        | não atualiza: é 'git pull' de quem edita |

A versão mais nova é perguntada ao PyPI — é de lá que o 'pip' vai
baixar, então é ele que sabe o que existe —, e o site responde se o
PyPI não responder.

No Windows, um programa em execução não pode ter o próprio '.exe'
substituído com segurança. Lá a atualização roda num processo à parte,
que espera este terminar, e o resultado fica num arquivo de registro.
"""

import json
import os
import shutil
import subprocess
import sys
import urllib.request

from . import VERSAO, __version__

PACOTE = "dataforge-lang"
PYPI = f"https://pypi.org/pypi/{PACOTE}/json"
SITE = os.environ.get("DATAFORGE_SITE", "https://dataforge-lang-phi.vercel.app")


def _numero(versao):
    """'1.10.0' > '1.9.2': compara número a número, e não como texto."""
    partes = []
    for p in str(versao).split("."):
        digitos = "".join(c for c in p if c.isdigit())
        partes.append(int(digitos) if digitos else 0)
    return tuple(partes + [0] * (3 - len(partes)))


def mais_nova(prazo=10):
    """A versão mais nova publicada, ou None sem rede."""
    try:
        with urllib.request.urlopen(PYPI, timeout=prazo) as r:
            dados = json.loads(r.read().decode("utf-8"))
        versoes = [v for v, arquivos in dados.get("releases", {}).items()
                   if arquivos and not any(x in v for x in ("a", "b", "rc", "dev"))]
        if versoes:
            return max(versoes, key=_numero)
        return dados["info"]["version"]
    except Exception:                                  # noqa: BLE001
        pass
    try:
        with urllib.request.urlopen(f"{SITE}/api/index.json", timeout=prazo) as r:
            dados = json.loads(r.read().decode("utf-8"))
        return str(dados.get("versao") or dados.get("version") or "") or None
    except Exception:                                  # noqa: BLE001
        return None


def _prefixo_do_instalador():
    return os.path.realpath(os.environ.get("DATAFORGE_PREFIX")
                            or os.path.join(os.path.expanduser("~"), ".dataforge"))


def _editavel():
    """Instalado de uma cópia do repositório ('pip install -e .')."""
    pacote = os.path.dirname(os.path.abspath(__file__))
    raiz = os.path.dirname(pacote)
    if os.path.isfile(os.path.join(raiz, "pyproject.toml")) and \
            os.path.isdir(os.path.join(raiz, ".git")):
        return raiz
    try:
        from importlib.metadata import distribution
        url = distribution(PACOTE).read_text("direct_url.json")
        if url and json.loads(url).get("dir_info", {}).get("editable"):
            return raiz
    except Exception:                                  # noqa: BLE001
        pass
    return None


def como_foi_instalada():
    """{modo, python, detalhe}: de onde este 'dataforge' veio."""
    if getattr(sys, "frozen", False):
        return {"modo": "executavel", "python": None,
                "detalhe": os.path.dirname(sys.executable)}
    repo = _editavel()
    if repo:
        return {"modo": "editavel", "python": sys.executable, "detalhe": repo}
    prefixo = os.path.realpath(sys.prefix)
    if "pipx" in prefixo.replace("\\", "/").split("/"):
        return {"modo": "pipx", "python": sys.executable, "detalhe": prefixo}
    if prefixo.startswith(_prefixo_do_instalador() + os.sep) or \
            prefixo == os.path.join(_prefixo_do_instalador(), "venv"):
        return {"modo": "instalador", "python": sys.executable, "detalhe": prefixo}
    import site
    pacote = os.path.realpath(os.path.dirname(os.path.abspath(__file__)))
    usuario = site.getusersitepackages() if hasattr(site, "getusersitepackages") else ""
    if usuario and pacote.startswith(os.path.realpath(usuario)):
        return {"modo": "pip-usuario", "python": sys.executable, "detalhe": usuario}
    return {"modo": "pip", "python": sys.executable, "detalhe": prefixo}


def _comando_do_instalador():
    if os.name == "nt":
        return ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
                "[Net.ServicePointManager]::SecurityProtocol = 3072; "
                f"irm {SITE}/instalar.ps1 | iex"]
    baixar = (f"curl -fsSL {SITE}/instalar.sh" if shutil.which("curl")
              else f"wget -qO- {SITE}/instalar.sh")
    return ["sh", "-c", f"{baixar} | sh"]


def plano(alvo, instalacao=None):
    """O comando que atualiza ESTA instalação para 'alvo' — ou None."""
    i = instalacao or como_foi_instalada()
    pedido = f"{PACOTE}=={alvo}"
    pip = [i["python"], "-m", "pip", "install", "--upgrade",
           "--disable-pip-version-check", pedido] if i["python"] else None
    if i["modo"] in ("instalador", "pip"):
        return pip
    if i["modo"] == "pip-usuario":
        return pip + ["--user"]
    if i["modo"] == "pipx":
        pipx = shutil.which("pipx")
        return [pipx, "install", "--force", pedido] if pipx else None
    if i["modo"] == "executavel":
        return _comando_do_instalador()
    return None


def _no_windows_em_segundo_plano(comando):
    """Roda depois que este processo terminar, e registra num arquivo.

    O '.exe' do 'dataforge' é o processo em execução: trocá-lo de dentro
    falha no meio, e uma instalação pela metade é o pior resultado. Um
    processo à parte espera dois segundos, atualiza e escreve o que houve.
    """
    registro = os.path.join(_prefixo_do_instalador(), "atualizar.log")
    os.makedirs(os.path.dirname(registro), exist_ok=True)
    linha = subprocess.list2cmdline(comando)
    script = f'timeout /t 2 /nobreak >nul & {linha} > "{registro}" 2>&1'
    subprocess.Popen(["cmd", "/c", script],
                     creationflags=0x00000008 | 0x00000200,   # DETACHED | NEW_GROUP
                     close_fds=True)
    return registro


def executar(alvo=None, so_mostrar=False, voltar=False, saida=print):
    """O comando inteiro. Devolve o código de saída."""
    i = como_foi_instalada()
    if i["modo"] == "editavel":
        saida(f"Este DataForge roda de uma cópia do repositório ({i['detalhe']}).")
        saida("  Ele se atualiza pelo git, não pelo 'atualizar':")
        saida(f"      cd {i['detalhe']} && git pull")
        return 0
    if not alvo:
        alvo = mais_nova()
        if not alvo:
            saida("Não consegui saber qual é a versão mais nova (sem rede?).")
            saida("  diga a versão: dataforge atualizar 1.2.0")
            return 1
    nomes = {"instalador": "pelo instalador do site", "pip": "pelo pip",
             "pip-usuario": "pelo pip, só para este usuário", "pipx": "pelo pipx",
             "executavel": "como executável pronto"}
    # Quem lê vê a versão da LINGUAGEM. A comparação é com o número do
    # PACOTE no PyPI, que tem contagem própria e não aparece aqui.
    saida(f"  instalada:  DataForge {VERSAO}  ({nomes.get(i['modo'], i['modo'])})")
    if _numero(alvo) == _numero(__version__):
        saida("  Já está na versão mais nova publicada.")
        return 0
    if _numero(alvo) > _numero(__version__):
        saida("  Há uma versão nova publicada.")
    if _numero(alvo) < _numero(__version__) and not voltar:
        saida(f"  A {alvo} é mais velha que a instalada. Para voltar a ela, peça "
              f"explicitamente: dataforge atualizar {alvo} --voltar")
        return 0
    comando = plano(alvo, i)
    if comando is None:
        saida("  Não sei atualizar esta instalação sozinho.")
        saida(f"  Reinstale pelo site: {SITE}/instalar")
        return 1
    if so_mostrar:
        saida("  faria:  " + subprocess.list2cmdline(comando))
        return 0
    if os.name == "nt" and i["modo"] != "executavel":
        registro = _no_windows_em_segundo_plano(comando)
        saida(f"  Atualizando para a {alvo} em segundo plano.")
        saida(f"  Em alguns segundos, rode 'dataforge --version'. O registro fica em {registro}")
        return 0
    saida("  atualizando…")
    r = subprocess.run(comando)
    if r.returncode != 0:
        saida(f"  A atualização falhou (código {r.returncode}). O DataForge {VERSAO} "
              "continua instalado e funcionando.")
        return r.returncode
    if i["python"]:
        # '-I': sem ele o Python importaria o 'dataforge' da pasta ATUAL,
        # e quem roda isto de dentro de um repositório leria a versão errada
        nova = subprocess.run([i["python"], "-I", "-c",
                               "from importlib.metadata import version; "
                               f"print(version('{PACOTE}'))"],
                              capture_output=True, text=True, encoding="utf-8",
                              errors="replace").stdout.strip()
        if nova and _numero(nova) == _numero(alvo):
            exibida = subprocess.run(
                [i["python"], "-I", "-c",
                 "import dataforge; print(getattr(dataforge, 'VERSAO', dataforge.__version__))"],
                capture_output=True, text=True, encoding="utf-8",
                errors="replace").stdout.strip()
            saida(f"  ✓ DataForge {exibida or nova} instalado")
        else:
            saida("  O pip terminou, mas a versão instalada não é a que foi pedida.")
            return 1
    return 0
