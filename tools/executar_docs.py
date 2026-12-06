#!/usr/bin/env python3
"""
EXECUTA todo bloco de código DataForge publicado no site.

    python3 tools/executar_docs.py                 # tudo, em paralelo
    python3 tools/executar_docs.py --rota /docs/oop   # só as rotas com esse prefixo
    python3 tools/executar_docs.py --json saida.json  # o relatório inteiro

`tools/verificar_docs.py` confere que cada bloco COMPILA. Compilar não
basta: um `assert` errado compila, uma chave com o nome errado compila, e
`Bench.medir(acao, 5)` compila e estoura na primeira execução. Quem lê a
documentação copia o bloco para um arquivo e roda `dataforge run` — e é
exatamente isso que este script faz, bloco por bloco, rota por rota.

Três decisões:

| Decisão | Sem ela |
|---|---|
| cada bloco roda num PROCESSO e numa pasta só dele, com `HOME` próprio | um bloco que grava `dados.db` ou mexe em `~/.dataforge` contaminaria o seguinte — e a máquina de quem roda |
| um bloco que falha com nome indefinido é tentado de novo com os blocos ANTERIORES da mesma página | a página é lida em ordem, e o terceiro bloco usa o `record` do primeiro; acusá-lo seria acusar a forma normal de escrever um tutorial |
| o que precisa de rede, placa, terminal interativo ou servidor no ar é DECLARADO, não adivinhado | o bloco é marcado pelo `title` ("precisa de …") ou pela lista de palavras abaixo, e aparece no relatório como "não executável aqui" — nunca como verde |

Saída: código 0 quando nenhum bloco executável falhou.
"""

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RAIZ, "tools"))
sys.path.insert(0, RAIZ)

import verificar_docs as vd  # noqa: E402
from dataforge import marca  # noqa: E402

# O relatório desenha '✗' e '—': o cano do Windows é cp1252 e não tem
# nenhum dos dois.
marca.preparar_saida()

PAGINAS = os.path.join(RAIZ, "site", "app")

#: O que SOBE algo e fica esperando — um servidor, um bot, uma janela.
#: Rodar esses blocos aqui é esperar o prazo e chamar de falha o que é o
#: comportamento certo. Eles são compilados (o verificar_docs faz isso),
#: e listados à parte.
SOBE_E_ESPERA = (
    r"^\s*ignite\b", r"\bV\.rodar\(", r"\bV\.servir\(", r"\.rodar_bot\(",
    r"\bBot\.rodar\(", r"\.polling\(", r"\bBigorna\.rodar\(", r"\bBg\.rodar\(",
    r"\bBr\.rodar\(", r"\bJanela\.rodar\(", r"\.mainloop\(",
    r"\bL\.rodar_para_sempre\(", r"\bserve_forever\b", r"\.escutar\(",
    r"\bapp\.rodar\(", r"\bapp\.run\(", r"\bservidor\.rodar\(",
    r"\bLavra\.servir\(",
    r"\bRede\.servir\(", r"\bHttp\.listen\(",
)

#: O que precisa de algo que esta máquina não garante: placa, rede de
#: terceiro, credencial, terminal interativo.
PRECISA_DE_FORA = (
    r"\bIoT\.conectar\(", r"\bIoT\.carregar\(", r"\bMqtt\.", r"\bIoT\.mqtt\(",
    r"TELEGRAM_TOKEN", r"\bTelegram\.bot\(", r"\bForge\.conectar\(\"postgres",
    r"postgres://", r"mysql://", r"\bGitHub\.api\(", r"\bOS\.env\(\"GITHUB_TOKEN",
    r"\bSeg\.vazada\(", r"\bC\.biblioteca\(\"(?!c\"|m\")",
)


def blocos():
    """Os blocos das páginas, mais os de `/docs` que não seguem o padrão."""
    achados = vd.blocos_das_paginas()

    # A página de entrada escreve os exemplos como constantes e os passa a
    # `<CodeBlock code={nome}>`: o extrator comum não os vê.
    inicio = os.path.join(PAGINAS, "docs", "page.tsx")
    fonte = open(inicio, encoding="utf-8").read()
    for usado in re.findall(r"<CodeBlock\s+code=\{(\w+)\}(?![^>]*lang=)", fonte):
        m = re.search(rf"const {usado} = `((?:[^`\\]|\\.)*)`", fonte, re.S)
        if m:
            achados.append({
                "rota": "/docs", "arquivo": inicio,
                "linha": fonte[:m.start()].count("\n") + 1,
                "codigo": m.group(1).replace("\\`", "`").replace("\\${", "${"),
                "lingua": "",
            })

    # O título do bloco ("precisa de …", "encerra com 2") é parte do contrato.
    for b in achados:
        fonte = open(b["arquivo"], encoding="utf-8").read()
        trecho = "\n".join(fonte.split("\n")[b["linha"] - 1:])
        fim = trecho.find("`", trecho.find("`") + 1)
        resto = trecho[fim:fim + 300] if fim > 0 else ""
        t = re.match(r"`\s*,\s*(?:lang:\s*'[^']*'\s*,\s*)?title:\s*(['\"`])(.*?)\1", resto)
        b["titulo"] = t.group(2) if t else ""
    return achados


def origem(arquivo):
    """De onde a página é gerada — é ali que um conserto tem de ser feito."""
    with open(arquivo, encoding="utf-8") as f:
        cabeca = f.read(600)
    m = (re.search(r"A fonte e '([^']+)'", cabeca)
         or re.search(r"'(site/scripts/conteudo_biblioteca/\w+\.py)'", cabeca)
         or re.search(r"(site/scripts/conteudo/\w+\.py|tools/gerar_\w+\.py|site/scripts/\w+\.py)", cabeca))
    return m.group(1) if m else os.path.relpath(arquivo, RAIZ)


def decidir(bloco):
    """'rodar', ou o motivo para não rodar."""
    tipo = vd.classificar(bloco)
    # O contexto declarado de uma página RODA, seja qual for a forma: ele
    # tem um 'server' (é o que os blocos de rota usam) e por isso cairia
    # em "misto-kiln", sem nunca ser executado.
    if bloco.get("titulo", "").startswith("contexto"):
        return "rodar"
    if tipo != "dataforge":
        return tipo
    codigo, titulo = bloco["codigo"], bloco.get("titulo", "")
    if titulo.startswith(("precisa de", "precisa do", "precisa da")) or titulo.startswith("tests/"):
        return "declarado-externo"
    # "trecho de src/main.df": UMA linha de outro arquivo (o 'relay' no
    # fim de um módulo), mostrada onde o assunto é ela. Sozinha não é um
    # programa, e o título diz isso a quem lê. Ela continua compilada pelo
    # verificar_docs.
    if titulo.startswith("trecho"):
        return "trecho-de-arquivo"
    if any(l.strip().startswith(("adopt ./", "adopt ../")) for l in codigo.splitlines()):
        return "outro-arquivo"
    if any(re.search(p, codigo, re.M) for p in SOBE_E_ESPERA):
        return "sobe-e-espera"
    if any(re.search(p, codigo, re.M) for p in PRECISA_DE_FORA):
        return "precisa-de-fora"
    # A ponte para o Python depende do que ESTA máquina tem instalado:
    # numpy é opcional, e a CI não precisa dele para provar a linguagem.
    import importlib.util
    for modulo in re.findall(r"^\s*adopt\s+Python\.([\w.]+)", codigo, re.M):
        if importlib.util.find_spec(modulo.split(".")[0]) is None:
            return "precisa-de-fora"
    return "rodar"


PACOTES = os.path.join(RAIZ, "packages")


def _dependencias(pacote):
    """Os nomes em `[dependencies]` do forge.toml de um pacote do repositório."""
    manifesto = os.path.join(PACOTES, pacote, "forge.toml")
    if not os.path.isfile(manifesto):
        return []
    secao, nomes = None, []
    for linha in open(manifesto, encoding="utf-8"):
        linha = linha.strip()
        if linha.startswith("["):
            secao = linha
        elif secao == "[dependencies]" and "=" in linha and not linha.startswith("#"):
            nomes.append(linha.split("=")[0].strip().strip('"'))
    return nomes


def instalar_pacotes(codigo, pasta):
    """`adopt validador` depois de um `dataforge add validador` — feito aqui.

    A página de um pacote mostra o uso depois da instalação, e quem lê
    roda `dataforge add` antes. Pular esses blocos deixaria vinte páginas
    sem conferência; instalá-los é o que torna a conferência honesta: o
    pacote que roda é o mesmo que o registro publica, copiado de
    `packages/`, com as dependências que o manifesto dele declara.
    """
    pedidos = [m for m in re.findall(r"^\s*adopt\s+([a-z_]\w*)", codigo, re.M)
               + re.findall(r"^\s*adopt\s+\{[^}]*\}\s+from\s+([a-z_]\w*)", codigo, re.M)
               if os.path.isdir(os.path.join(PACOTES, m))]
    if not pedidos:
        return
    import shutil
    with open(os.path.join(pasta, "forge.toml"), "w", encoding="utf-8") as f:
        f.write('[project]\nname = "exemplo"\nversion = "0.1.0"\n')
    vistos = set()
    while pedidos:
        nome = pedidos.pop()
        if nome in vistos or not os.path.isdir(os.path.join(PACOTES, nome)):
            continue
        vistos.add(nome)
        shutil.copytree(os.path.join(PACOTES, nome),
                        os.path.join(pasta, "forge_modules", nome),
                        ignore=shutil.ignore_patterns("dist", "tests", "__snapshots__"))
        pedidos.extend(_dependencias(nome))


EXERCICIOS = os.path.join(RAIZ, "exercicios")


def pasta_do_exercicio(rota):
    """A pasta de `exercicios/` que uma página de exercício descreve."""
    m = re.match(r"^/docs/exercicios/([^/]+)$", rota)
    if m and os.path.isdir(os.path.join(EXERCICIOS, m.group(1))):
        return os.path.join(EXERCICIOS, m.group(1))
    return None


def vizinhos(rota):
    """Os `.df` ao lado do exercício: o `adopt geometria` do 09 mora ali."""
    pasta = pasta_do_exercicio(rota)
    if not pasta:
        return []
    # As SUBPASTAS também: um exercício de projeto modular adota
    # 'lib/precos' e 'plugins/csv', que moram embaixo da pasta dele.
    return sorted(os.path.join(pasta, f) for f in os.listdir(pasta)
                  if f.endswith(".df") or (os.path.isdir(os.path.join(pasta, f))
                                           and not f.startswith((".", "_"))))


#: Os arquivos que a página mostra com o NOME no título ("geometria.df"):
#: o leitor os salva ao lado, e os outros blocos os adotam.
ARQUIVOS_DA_PAGINA = {}


def executar(codigo, prazo, extras=(), arquivos=None):
    pasta = tempfile.mkdtemp(prefix="df-doc-")
    instalar_pacotes(codigo, pasta)
    import shutil
    for caminho in extras:
        if os.path.isdir(caminho):
            shutil.copytree(caminho, os.path.join(pasta, os.path.basename(caminho)))
        else:
            shutil.copy(caminho, pasta)
    for nome, conteudo in (arquivos or {}).items():
        destino = os.path.join(pasta, nome)
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        with open(destino, "w", encoding="utf-8") as f:
            f.write(conteudo + "\n")
    arq = os.path.join(pasta, "bloco.df")
    with open(arq, "w", encoding="utf-8") as f:
        f.write(codigo + "\n")
    # O que a documentação manda exportar antes de rodar um bot. O token é
    # o de EXEMPLO — ele não abre conexão nenhuma antes de 'app.rodar()',
    # e a varredura de segredos o reconhece como exemplo.
    ambiente = dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1", HOME=pasta,
                    DATAFORGE_SEM_TROCA="1", DF_IDIOMA="pt",
                    TELEGRAM_TOKEN="123456:AAHexemplo",
                    WEBHOOK_SEGREDO="segredo-de-exemplo",
                    # O HOME é de mentira, e as ferramentas das pontes guardam
                    # o que instalaram nele: o rustup acharia "nenhum toolchain".
                    RUSTUP_HOME=os.environ.get("RUSTUP_HOME") or os.path.join(_CASA, ".rustup"),
                    CARGO_HOME=os.environ.get("CARGO_HOME") or os.path.join(_CASA, ".cargo"),
                    GOPATH=os.environ.get("GOPATH") or os.path.join(_CASA, "go"),
                    GOCACHE=os.environ.get("GOCACHE") or os.path.join(_CASA, "Library", "Caches", "go-build"),
                    # O cache da ponte nativa é compartilhado entre os blocos:
                    # sem ele, cada bloco recompilaria o mesmo Rust. Na casa
                    # DE VERDADE, e não no /tmp: lá outro usuário da máquina
                    # poderia plantar a biblioteca (ou a árvore em pickle)
                    # com o nome que o cache vai procurar.
                    DATAFORGE_CACHE=os.path.join(_CASA, ".dataforge", "cache-docs"))
    try:
        r = subprocess.run([sys.executable, "-m", "dataforge", "run", arq],
                           cwd=pasta, capture_output=True, text=True, input="",
                           encoding="utf-8", errors="replace", timeout=prazo,
                           env=ambiente)
        return r.returncode, (r.stdout + r.stderr)
    except subprocess.TimeoutExpired as e:
        # No prazo estourado o subprocess devolve o que juntou em BYTES,
        # mesmo com 'text=True' — e um pode vir bytes e o outro None.
        def _texto(v):
            if isinstance(v, bytes):
                return v.decode("utf-8", "replace")
            return v or ""
        return "prazo", _texto(e.stdout) + _texto(e.stderr)
    finally:
        subprocess.run(["rm", "-rf", pasta])


_CASA = os.path.expanduser("~")

#: id do bloco -> o último programa executado por ele.
PROGRAMA_RODADO = {}


FORA_DA_VITRINE = re.compile(
    r"componente da Vitrine chamado fora de uma aplicacao"
    r"|V\.estado so existe durante uma execucao da pagina")


def como_pagina_vitrine(codigo):
    """O trecho como o CORPO de uma página, rodado pela sonda da Vitrine.

    `V.titulo("Vendas")` solto é a forma certa de escrever uma página — o
    programa inteiro é a página, e roda de novo a cada interação. Fora de
    uma aplicação ele levanta, de propósito. É o mesmo caso dos trechos de
    rota do Kiln, que o verificador embrulha num `server`: aqui o
    embrulho é uma `action` passada a `V.testar`, que executa a página de
    verdade, sem servidor, e guarda o que falhou.
    """
    linhas = codigo.split("\n")
    topo = [l for l in linhas if re.match(r"^adopt\s", l)]
    corpo = [l for l in linhas if not re.match(r"^adopt\s", l)]
    apelido = None
    for l in topo:
        m = re.match(r"^adopt\s+(?:Arcane\.)?Vitrine(?:\s+as\s+(\w+))?\s*$", l)
        if m:
            apelido = m.group(1) or "Vitrine"
    if apelido is None:
        topo.append("adopt Arcane.Vitrine as V")
        apelido = "V"
    recuado = "\n".join(("    " + l) if l.strip() else l for l in corpo)
    return (
        "\n".join(topo) + "\n\naction pagina_do_trecho():\n" + recuado
        + f"\n    yield void\n\nsonda_do_trecho := {apelido}.testar(pagina_do_trecho)\n"
        "falhas_do_trecho := sonda_do_trecho.falhas()\n"
        "given len(falhas_do_trecho) bigger 0:\n"
        "    out falhas_do_trecho\n"
        "    trigger \"a pagina falhou\"\n")


# "arquivo ou pasta não encontrado" é o mesmo 'No such file' depois da
# tradução das mensagens: sem ele, um bloco que lê o CSV que o contexto da
# página grava deixava de tentar o contexto quando o idioma era o português.
NOME_INDEFINIDO = re.compile(r"(No such file or directory|arquivo ou pasta não encontrad|'@[^']+' não existe|is not defined|não está definid|nao esta definid|Undefined name|não existe neste escopo)")


def avaliar(tarefa):
    bloco, anteriores, prazo, contexto_da_pagina = tarefa
    arquivos = ARQUIVOS_DA_PAGINA.get(bloco["arquivo"])

    def rodar(codigo, prazo_, extras_=()):
        # Toda execução deste bloco leva os arquivos que a página mostra.
        # O último programa rodado é guardado: quando o bloco passa com
        # contexto, o site precisa do programa INTEIRO para rodá-lo de
        # novo no navegador (ver site/scripts/gerar_execucao_docs.py).
        PROGRAMA_RODADO[id(bloco)] = codigo
        return executar(codigo, prazo_, extras_, arquivos)

    esperado = 0
    titulo = bloco.get("titulo", "")
    m = re.search(r"encerra com (\d+)", titulo)
    if m:
        esperado = int(m.group(1))
    extras = vizinhos(bloco["rota"])
    codigo, saida = rodar(bloco["codigo"], prazo, extras)
    if codigo == esperado:
        return "ok", saida
    if codigo != "prazo" and FORA_DA_VITRINE.search(saida):
        pagina = como_pagina_vitrine(bloco["codigo"])
        c2, s2 = rodar(pagina, prazo)
        if c2 == esperado:
            return "ok-como-pagina", s2
        # o corpo de página que usa os dados do contexto da página
        if contexto_da_pagina:
            c3, s3 = rodar(contexto_da_pagina + "\n\n" + pagina, prazo, extras)
            if c3 == esperado:
                return "ok-como-pagina", s3
        codigo, saida = c2, s2
    # A página é lida em ordem: o bloco pode continuar o anterior. O
    # contexto cresce de um em um a partir do bloco IMEDIATAMENTE acima —
    # juntar a página inteira de uma vez fazia um 'assert' ou uma
    # redefinição três blocos acima derrubar um trecho que continua só o
    # último.
    # Uma página de referência declara o seu contexto num bloco próprio,
    # VISÍVEL, de título "contexto desta página": o esquema, os dados, o
    # banco de exemplo. Repeti-lo em cada bloco enterraria a chamada que
    # cada um explica; omiti-lo deixaria os blocos sem como rodar.
    if (codigo != "prazo" and contexto_da_pagina
            and contexto_da_pagina != bloco["codigo"]
            and NOME_INDEFINIDO.search(saida)):
        c0, s0 = rodar(contexto_da_pagina + "\n\n" + bloco["codigo"], prazo, extras)
        if c0 == esperado:
            return "ok-com-contexto", s0
        if c0 != "prazo" and FORA_DA_VITRINE.search(s0):
            c0, s0 = rodar(contexto_da_pagina + "\n\n"
                              + como_pagina_vitrine(bloco["codigo"]), prazo, extras)
            if c0 == esperado:
                return "ok-como-pagina", s0
    # O primeiro bloco da página costuma ser o que DEFINE os dados (o
    # quadro 'vendas', o record da página). Tentá-lo sozinho na frente
    # evita que um bloco do meio que falha DE PROPÓSITO — o que mostra o
    # erro com sugestão — contamine o contexto dos seguintes.
    if (codigo != "prazo" and anteriores and NOME_INDEFINIDO.search(saida)
            and anteriores[0] != contexto_da_pagina):
        c1, s1 = rodar(anteriores[0] + "\n\n" + bloco["codigo"], prazo, extras)
        if c1 == esperado:
            return "ok-com-contexto", s1
    if codigo != "prazo" and anteriores and NOME_INDEFINIDO.search(saida):
        for n in sorted({1, 2, 3, 5, len(anteriores)}):
            if n > len(anteriores):
                break
            pedacos = anteriores[-n:]
            if contexto_da_pagina and contexto_da_pagina not in pedacos:
                pedacos = [contexto_da_pagina] + pedacos
            contexto = "\n\n".join(pedacos + [bloco["codigo"]])
            c2, s2 = rodar(contexto, prazo)
            if c2 == esperado:
                return "ok-com-contexto", s2
    # O trecho de um exercício é um pedaço literal de um dos arquivos da
    # pasta — `relay PI, area_circulo` é a última linha de geometria.df.
    # Ele é tentado no fim de cada um, como quem lê o faria.
    if codigo != "prazo" and extras:
        for caminho in extras:
            if os.path.isdir(caminho):
                continue
            base = open(caminho, encoding="utf-8").read()
            c3, s3 = rodar(base + "\n\n" + bloco["codigo"], prazo, extras)
            if c3 == esperado:
                return "ok-com-contexto", s3
    return ("prazo" if codigo == "prazo" else "falhou"), saida


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rota", default="")
    ap.add_argument("--json", default="")
    ap.add_argument("--prazo", type=float, default=25)
    ap.add_argument("--paralelo", type=int, default=max(2, (os.cpu_count() or 4) - 2))
    args = ap.parse_args()

    todos = [b for b in blocos() if b["rota"].startswith(args.rota)]
    todos.sort(key=lambda b: (b["rota"], b["linha"]))

    tarefas, pulados, por_pagina = [], {}, {}
    contextos = {b["arquivo"]: b["codigo"] for b in todos
                 if b.get("titulo", "").startswith("contexto")}
    for b in todos:
        nome = (b.get("titulo", "").split() or [""])[0]
        if re.fullmatch(r"[\w./-]+\.(df|rs|go|c|cpp|cc|js|mjs|cjs|ts|mts|java|toml|html|txt|csv|json)", nome):
            ARQUIVOS_DA_PAGINA.setdefault(b["arquivo"], {})[nome] = b["codigo"]
    adotados = {}
    #: Arquivos que a página entrega a um COMANDO ('dataforge check
    #: conta.df'): estão ali para o comando acusar o que têm de errado, e
    #: rodá-los como programa reprovaria o erro que a página demonstra. É
    #: a mesma regra do livro, onde um bloco 'arquivo=' só é gravado.
    #: 'run' fica de fora: o arquivo que ele recebe É um programa.
    entregues = {}
    for b in todos:
        for alvo in re.findall(r"^\s*adopt\s+\./([\w/.-]+)", b["codigo"], re.M):
            adotados.setdefault(b["arquivo"], set()).add(
                alvo if "." in alvo else f"{alvo}.df")
        # 'adopt @/lib/precos' adota a pasta: o 'main.df' dela é a fachada
        for alvo in re.findall(r"^\s*adopt\s+@/([\w/.-]+)", b["codigo"], re.M):
            entregues.setdefault(b["arquivo"], set()).update(
                {f"{alvo}/main.df", alvo if alvo.endswith(".df") else f"{alvo}.df"})
        for linha in re.findall(r"dataforge\s+(?:check|lint|fmt|fix|doc|stats|oop|big-o|"
                                r"bigo|complexidade|deps|abi|seguranca)\b[^\n]*", b["codigo"]):
            entregues.setdefault(b["arquivo"], set()).update(
                re.findall(r"[\w./-]+\.df\b", linha))
    for b in todos:
        motivo = decidir(b)
        # "x.df" que outro bloco da página ADOTA é um módulo: ele é gravado
        # ao lado e exercitado por quem o adota. Sozinho pode, de propósito,
        # não rodar — o par x.df/y.df existe para mostrar o ciclo.
        nome = (b.get("titulo", "").split() or [""])[0]
        if (motivo in ("rodar", "outro-arquivo") and nome in adotados.get(b["arquivo"], set())
                and not nome.endswith("main.df")):
            motivo = "arquivo-da-pagina"
        if motivo in ("rodar", "outro-arquivo") and nome in entregues.get(b["arquivo"], set()):
            motivo = "arquivo-da-pagina"
        # 'adopt ./tipos' roda quando a página MOSTRA o tipos.df — o leitor
        # salva os dois arquivos lado a lado, e é o que se faz aqui.
        if motivo == "outro-arquivo":
            da_pagina = ARQUIVOS_DA_PAGINA.get(b["arquivo"], {})
            alvos = re.findall(r"^\s*adopt\s+\./([\w/.-]+)", b["codigo"], re.M)
            externos = re.findall(r"^\s*adopt\s+\.\./", b["codigo"], re.M)
            if alvos and not externos and all(f"{a}.df" in da_pagina or a in da_pagina
                                              for a in alvos):
                motivo = "rodar"
        if motivo != "rodar":
            pulados.setdefault(motivo, []).append(b)
            continue
        anteriores = list(por_pagina.get(b["arquivo"], []))
        tarefas.append((b, anteriores, args.prazo, contextos.get(b["arquivo"])))
        por_pagina.setdefault(b["arquivo"], []).append(b["codigo"])

    with ThreadPoolExecutor(args.paralelo) as pool:
        resultados = list(pool.map(avaliar, tarefas))

    # Segunda chance, EM SÉRIE. Um bloco que mede paralelismo ("os
    # processos ganharam da série?") reprova quando oito outros blocos
    # disputam a CPU ao mesmo tempo — e o que ele reprovaria seria a
    # máquina, não o código. O estado é próprio, para não esconder que
    # o bloco é sensível a carga.
    for i, (estado, _saida) in enumerate(resultados):
        if estado in ("falhou", "prazo"):
            novo, saida = avaliar(tarefas[i])
            if novo.startswith("ok"):
                resultados[i] = ("ok-em-serie", saida)

    relatorio = []
    for (b, _a, _p, _c), (estado, saida) in zip(tarefas, resultados):
        relatorio.append({
            "rota": b["rota"], "linha": b["linha"], "estado": estado,
            "origem": origem(b["arquivo"]), "titulo": b.get("titulo", ""),
            "codigo": b["codigo"], "saida": saida[-3000:],
            "programa": PROGRAMA_RODADO.get(id(b), b["codigo"]),
            "com_arquivos": bool(ARQUIVOS_DA_PAGINA.get(b["arquivo"]) or vizinhos(b["rota"])),
        })

    contagem = {}
    for r in relatorio:
        contagem[r["estado"]] = contagem.get(r["estado"], 0) + 1
    print(f"{len(relatorio)} blocos executados em {len({r['rota'] for r in relatorio})} rotas")
    for estado, n in sorted(contagem.items()):
        print(f"  {estado:18} {n}")
    for motivo, lista in sorted(pulados.items()):
        print(f"  (não executado) {motivo:18} {len(lista)}")

    ruins = [r for r in relatorio if r["estado"] in ("falhou", "prazo")]
    for r in ruins:
        ultima = [l for l in r["saida"].strip().splitlines() if l.strip()][-6:]
        print(f"\n✗ {r['rota']}  ({r['origem']}:{r['linha']}) [{r['estado']}]")
        for l in ultima:
            print("    " + l[:200])

    if args.json:
        with open(args.json, "w", encoding="utf-8") as f:
            json.dump({"relatorio": relatorio,
                       "pulados": {k: [{"rota": b["rota"], "linha": b["linha"],
                                        "origem": origem(b["arquivo"]),
                                        "codigo": b["codigo"]} for b in v]
                                   for k, v in pulados.items()}},
                      f, ensure_ascii=False, indent=1)
    return 1 if ruins else 0


if __name__ == "__main__":
    sys.exit(main())
