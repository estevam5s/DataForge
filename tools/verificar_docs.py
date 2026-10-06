#!/usr/bin/env python3
"""
Confere todo bloco de código DataForge publicado no site.

    python3 tools/verificar_docs.py           # só o relatório
    python3 tools/verificar_docs.py --lista   # mostra cada bloco ok

Um trecho na documentação que não compila ensina errado. Este script
extrai os blocos das páginas, separa o que é DataForge do que é shell ou
saída de terminal, e confere se o resto faz parse.

Fragmentos são tratados como fragmentos: `route GET "/x":` sozinho não é
um programa válido — as palavras do Kiln são contextuais e só valem
dentro de um bloco `server`. O script envolve esses trechos antes de
conferir, que é como eles serão usados.
"""

import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)

# A saida deste script tambem desenha, e precisa sobreviver a um
# terminal que nao fala UTF-8 — o cano do Windows e cp1252, que
# nao tem um unico dos tracos usados aqui.
from dataforge import marca  # noqa: E402

marca.preparar_saida()

from dataforge.lexer import tokenize                             # noqa: E402
from dataforge.parser import parse                               # noqa: E402

PAGINAS = os.path.join(RAIZ, "site", "app")

VERDE, VERMELHO, AMARELO, CINZA, LIMPO = (
    "\033[1;32m", "\033[1;31m", "\033[1;33m", "\033[0;90m", "\033[0m")

#: Começos que denunciam shell, não DataForge.
COMANDOS = (
    "dataforge", "df ", "npm", "npx", "pip", "python3", "curl", "wget",
    "docker", "git", "cd ", "ls ", "mkdir", "cp ", "rm ", "export",
    "alias", "irm ", "sudo", "chmod", "brew", "apt", "$", "#!", "sh ",
    "tar ", "shasum", "echo ", "cat ", "code ", "psql", "supabase",
    "DATAFORGE_", "FROM ", "RUN ", "COPY ", "CMD ", "ENV ", "EXPOSE",
    "LABEL", "WORKDIR", "select ", "SELECT ", "insert ", "create ",
)

#: Palavras do Kiln que só valem dentro de um bloco 'server'.
FRAGMENTOS_KILN = ("route ", "respond ", "render ", "redirect ",
                   "middleware ", "mount ", "assets ", "views ",
                   # 'middleware:' e 'after:' abrem bloco sem argumento,
                   # entao vem colados ao ':' e escapavam da lista.
                   "middleware:", "after:")

#: Palavras contextuais de blueprint — idem, mas dentro de blueprint.
#: Um 'trial' sozinho e o corpo de uma suite; um 'handle'/'ensure'
#: sozinho e o outro braco de um 'monitor'. Os dois aparecem assim na
#: explicacao dos exercicios, que e onde o assunto e justamente aquele
#: pedaco — mostrar o 'crucible' em volta seria mostrar o que nao se
#: esta ensinando.
FRAGMENTOS_CRUCIBLE = ("trial ", "before ", "after ", "before_all ",
                       "after_all ")
FRAGMENTOS_MONITOR = ("handle ", "ensure:", "handle:")

FRAGMENTOS_BLUEPRINT = ("get ", "set ", "private ", "protected ",
                        "operator ", "final ", "abstract ")

#: Marcas de um bloco que **mostra o erro de propósito**. Conferir a
#: sintaxe deles seria exigir que o exemplo errado estivesse certo.
MARCAS_DE_ERRO = ("# ERRO", "// ERRO", "# erro:", "// erro:",
                  "# ruim", "// ruim", "# nunca entra", "# não compila",
                  # A referência de erros mostra o código errado ao lado
                  # do certo. Cobrar que ele compile seria cobrar que o
                  # exemplo de erro não fosse um erro.
                  "// errado", "# errado", "<- SyncError", "<- LexError",
                  "<- ParseError", "<- erro", "falta ':'", "// <- ")

#: Marcas de elipse: o bloco omite parte do código de propósito.
#: '{...}' não é um vault vazio, é "o que vier aqui".
ELIPSES = ("{...}", "{…}", "[...]", "…", "/* … */",
           # '...' no MEIO de uma expressao e reticencia de exemplo, e
           # nao o spread da linguagem — o spread vem colado ao nome
           # que ele espalha ('...xs'), nunca seguido de ',' ou '}'.
           ": ...", "...,", "...}", "...)")


def blocos_das_paginas():
    """Todo `{ code: \\`…\\` }` das páginas, com a rota e a linha."""
    achados = []
    for pasta, _, arquivos in os.walk(PAGINAS):
        if "page.tsx" not in arquivos:
            continue
        caminho = os.path.join(pasta, "page.tsx")
        fonte = open(caminho, encoding="utf-8").read()
        relativo = os.path.relpath(pasta, PAGINAS).replace(os.sep, "/")
        rota = "/" if relativo == "." else "/" + relativo

        for m in re.finditer(
                r"\{\s*code:\s*`((?:[^`\\]|\\.)*)`([^}]*)\}", fonte, re.S):
            codigo, resto = m.group(1), m.group(2)
            # Um bloco marcado com outra linguagem não é DataForge.
            marca = re.search(r"lang:\s*'([^']+)'", resto)
            lingua = marca.group(1) if marca else ""
            codigo = (codigo.replace("\\`", "`")
                            .replace("\\${", "${")
                            .replace("\\\\", "\\"))
            linha = fonte[:m.start()].count("\n") + 1
            achados.append({
                "rota": rota, "arquivo": caminho, "linha": linha,
                "codigo": codigo, "lingua": lingua,
            })
    return achados


def _e_listagem_de_api(linhas, sem_comentario):
    """O bloco é um índice de assinaturas, e não código?

    Uma página de pacote lista o que ele expõe:

        blueprint Barra
        barra(total, rotulo := "", largura := 24)
        spinner(rotulo := "")

    Isso não compila e não deveria — não é um programa. O sinal é
    'blueprint'/'record'/'trait' SEM os dois-pontos que abrem o corpo,
    ou um bloco em que quase toda linha é uma chamada solta.
    """
    declaracoes_sem_corpo = sum(
        1 for l in sem_comentario
        if l.strip().startswith(("blueprint ", "record ", "trait ", "enum "))
        and not l.rstrip().endswith(":"))
    if declaracoes_sem_corpo:
        return True

    # Toda linha no nível zero, e a maioria com a forma 'nome(...)'.
    if any(l.startswith((" ", "\t")) for l in linhas):
        return False
    # Uma CONSTANTE exportada ('ESCADAS', 'MASSA') aparece na listagem
    # ao lado das assinaturas, e conta como linha de índice — sem isso a
    # superfície de /docs/pacotes/medida era lida como programa.
    chamadas = sum(1 for l in sem_comentario
                   if re.match(r"^[A-Za-z_][\w.]*\(.*\)\s*$", l.strip())
                   or re.fullmatch(r"[A-Z][A-Z0-9_]*", l.strip()))
    return len(linhas) >= 2 and chamadas >= len(linhas) * 0.6


def classificar(bloco):
    """O que é este bloco, e como conferi-lo."""
    # 'df' e 'dataforge' sao o mesmo — o gerador escreve 'df', que e o
    # que o CodeBlock espera. Aceitar so 'dataforge' fazia TODO bloco
    # gerado ser classificado como outra linguagem e nunca conferido:
    # o verificador dizia verde sobre codigo que ele nao tinha olhado.
    # A linguagem de CONSULTA do Lavra tem leitor proprio, e e conferida
    # com ele. Passar por cima faria a documentacao de um modulo inteiro
    # ficar sem verificacao nenhuma — que e a situacao que este arquivo
    # existe para nao permitir.
    if bloco["lingua"] == "lavra":
        return "lavra"
    if bloco["lingua"] and bloco["lingua"] not in ("dataforge", "df"):
        return "outro"

    # O miolo de um texto de três aspas não é código: um HTML recuado ali
    # parecia "fragmento indentado", e uma linha terminada em ':' dentro
    # dele parecia um bloco sem corpo. Os dois faziam o bloco nunca rodar.
    # As regras abaixo leem LINHAS, então o miolo vira uma linha só.
    codigo = re.sub(r'"""(.*?)"""', lambda m: '"""' + " ".join(
        m.group(1).split()) + '"""', bloco["codigo"], flags=re.S)
    linhas = [l for l in codigo.split("\n") if l.strip()]
    if not linhas:
        return "outro"

    primeira = linhas[0].strip()

    # Blocos que mostram o erro de propósito.
    if any(marca in codigo for marca in MARCAS_DE_ERRO):
        return "outro"

    # Elipse: o bloco omite parte do código de propósito.
    if any(l.strip() in ("...", "…", "# …", "// …") for l in linhas):
        return "outro"
    if any(marca in codigo for marca in ELIPSES):
        return "outro"

    # Duas ou mais linhas soltas que abrem bloco, e nada indentado, é uma
    # comparação lado a lado ("assim é claro / assim funciona mas…"),
    # não um programa. O comentário depois do ':' não muda isso, então
    # ele é removido antes da conta.
    sem_comentario = [re.sub(r"\s*(#|//).*$", "", l).rstrip() for l in linhas]
    abre_bloco = [l for l in sem_comentario if l.endswith(":")]
    indentadas = [l for l in linhas if l.startswith((" ", "\t"))]
    if len(abre_bloco) >= 2 and not indentadas:
        return "outro"

    # ESQUELETO: um bloco que abre e nao tem corpo de verdade.
    #
    #     match req:
    #         point {"metodo": "GET", "rota": r}:
    #         point {"metodo": "POST", ...}:
    #
    # A pagina esta mostrando a FORMA dos padroes, lado a lado, e o
    # corpo de cada um seria ruido. Comentario tambem nao conta como
    # corpo — o esqueleto anotado e o mesmo caso.
    #
    # Vem ANTES das deteccoes de fragmento: 'point Usuario(n, i, p):'
    # sozinho e um esqueleto, e embrulha-lo num 'match' so muda o erro
    # de lugar.
    if _e_esqueleto(linhas):
        return "outro"

    # Um fragmento de match começa com 'point' — ou com o 'default',
    # que e o ultimo braco e aparece sozinho quando o assunto e
    # justamente "o que fazer com o que nao casou".
    if primeira.startswith(("point ", "default:")):
        return "fragmento-match"

    # Listagem de assinaturas: 'blueprint Nome' sem ':', ou linhas do
    # tipo 'funcao(a, b := 1)' soltas. É um índice de API, não um
    # programa — as páginas de pacotes são cheias disso.
    if _e_listagem_de_api(linhas, sem_comentario):
        return "outro"

    # Fragmento indentado: o bloco começa dentro de um bloco maior que
    # a página mostrou antes. Não compila solto por definição.
    if codigo.split("\n")[0].startswith((" ", "\t")) or (
            len(linhas) > 1 and linhas[1].startswith((" ", "\t"))
            and not sem_comentario[0].endswith(":")
            and not sem_comentario[0].endswith(("(", ",", "["))):
        return "outro"

    # Saída de terminal: setas, ✓/✗, ou uma tabela desenhada.
    if any(marca in bloco["codigo"] for marca in ("→", "├", "└", "│", "✓ ", "✗ ")):
        return "outro"

    if any(primeira.startswith(c) for c in COMANDOS):
        return "outro"

    # Um bloco onde a maioria das linhas começa com comando é shell.
    comandos = sum(1 for l in linhas
                   if any(l.strip().startswith(c) for c in COMANDOS))
    if comandos > len(linhas) / 2:
        return "outro"

    # Um bloco pode misturar código solto com uma rota: envolvê-lo
    # inteiro num 'server' quebraria o que vem antes, então o
    # tratamento é por trecho (veja preparar()).
    # Antes do 'misto': um 'respond' RECUADO, sem 'route' nem 'server' no bloco: o trecho e
    # o corpo de uma rota, mostrado sem a rota em volta.
    if (any(l.lstrip().startswith(PALAVRAS_DE_ROTA) for l in linhas)
            and not any(l.lstrip().startswith(("route ", "server "))
                        for l in linhas)):
        return "fragmento-rota"
    if _e_palavra_kiln(primeira):
        return "fragmento-kiln"
    if any(_e_palavra_kiln(l.lstrip())
           and re.match(rf"^\s*{p.strip()}\s", l)
           for l in linhas
           for p in ("route", "respond", "render", "redirect",
                     "middleware")):
        return "misto-kiln"
    # 'expect' so e palavra dentro de um 'trial': um trecho que o mostra
    # solto e o corpo de um teste, e nao um programa.
    if any(re.match(r"^expect[ (]", l) for l in linhas):
        return "fragmento-trial"
    if any(primeira.startswith(p) for p in FRAGMENTOS_BLUEPRINT):
        return "fragmento-blueprint"
    if any(primeira.startswith(p) for p in FRAGMENTOS_CRUCIBLE):
        return "fragmento-crucible"
    if any(primeira.startswith(p) for p in FRAGMENTOS_MONITOR):
        return "fragmento-monitor"

    # UMA linha que abre bloco, e nada indentado depois: e a FORMA de
    # uma condicao, mostrada para se olhar, nao para rodar. A regra
    # acima ja cobria duas ou mais dessas; uma sozinha caia como
    # programa e reprovava com "Expected indented block".
    if len(abre_bloco) == 1 and not indentadas:
        return "outro"

    return "dataforge"


def _e_esqueleto(linhas):
    """Alguma linha abre bloco e nao tem instrucao indentada embaixo?"""
    uteis = [l for l in linhas
             if l.strip() and not l.strip().startswith(("//", "#"))]
    for i, linha in enumerate(uteis):
        sem_comentario = re.sub(r"\s*(#|//).*$", "", linha).rstrip()
        if not sem_comentario.endswith(":"):
            continue
        recuo = len(linha) - len(linha.lstrip())
        seguinte = uteis[i + 1] if i + 1 < len(uteis) else None
        if seguinte is None:
            return True
        if len(seguinte) - len(seguinte.lstrip()) <= recuo:
            return True
    return False


def conferir_consulta_lavra(codigo):
    """Le o bloco com o leitor do Arcane.Lavra. Devolve o erro, ou None."""
    from dataforge.stdlib.lavra.consulta import ErroDeConsulta, ler
    try:
        documento = ler(codigo)
    except ErroDeConsulta as erro:
        return str(erro)
    if not documento.operacoes and not documento.trechos:
        return "o bloco nao tem operacao nem trecho"
    return None


#: As palavras do Kiln sao CONTEXTUAIS: `route := "/x"` e uma atribuicao
#: comum, e um trecho que DEMONSTRA isso — a documentacao tem um — nao
#: pode ser lido como fragmento de rota: envolve-lo num 'server' faz o
#: parser reclamar de ':=' nao ser um verbo HTTP, e o alarme e sobre
#: codigo que roda.
#:
#: Ele recebe o texto COMO ESTA, sem tirar o recuo: em `preparar`, uma
#: linha indentada nao abre um 'server' novo, e tirar o recuo aqui
#: mudaria isso — quebrou 27 blocos que funcionavam, na primeira versao.
def _e_palavra_kiln(texto):
    """Comeca com uma palavra do Kiln USADA como palavra, e nao como nome?"""
    for palavra in FRAGMENTOS_KILN:
        if texto.startswith(palavra):
            # ':=' ou '=' logo depois provam que ali e um NOME.
            return not texto[len(palavra):].lstrip().startswith((":=", "="))
    return False


#: 'respond', 'render' e 'redirect' so existem dentro de uma ROTA — e
#: nao so de um 'server'. Embrulhados so num 'server', eles compilavam
#: por acidente: o parser aceitava 'respond json {…}' como DUAS
#: instrucoes coladas na mesma linha, e o bloco passava sem ser o que
#: parecia. Com a linha exigindo fim, isso virou erro, e o contexto
#: certo passou a ser necessario.
PALAVRAS_DE_ROTA = ("respond ", "render ", "redirect ")


def _abre_contexto_kiln(linha):
    """As linhas que abrem o contexto de uma palavra do Kiln."""
    if linha.lstrip().startswith(PALAVRAS_DE_ROTA):
        return ["server s on 0:", '    route GET "/":'], "        "
    return ["server s on 0:"], "    "


def preparar(codigo, tipo):
    """Envolve o fragmento no contexto em que ele será usado."""
    if tipo == "fragmento-rota":
        recuado = "\n".join("        " + l for l in codigo.split("\n"))
        return 'server s on 0:\n    route GET "/":\n' + recuado
    if tipo == "fragmento-trial":
        recuado = "\n".join("        " + l for l in codigo.split("\n"))
        return 'crucible "s":\n    trial "t":\n' + recuado
    if tipo == "misto-kiln":
        # Cada trecho que começa com uma palavra do Kiln ganha o seu
        # 'server'; o resto fica como está. É como o leitor usará.
        saida, dentro, recuo = [], False, "    "
        for linha in codigo.split("\n"):
            abre = _e_palavra_kiln(linha)
            if abre and not dentro:
                cabeca, recuo = _abre_contexto_kiln(linha)
                saida.extend(cabeca)
                dentro = True
            if dentro and linha.strip() and not linha.startswith((" ", "\t")):
                if not abre:
                    dentro = False
                    saida.append(linha)
                    continue
            saida.append(recuo + linha if dentro and linha.strip() else linha)
        return "\n".join(saida)
    if tipo == "fragmento-match":
        recuado = "\n".join("    " + l for l in codigo.split("\n"))
        return "match valor:\n" + recuado
    if tipo == "fragmento-kiln":
        primeira = next((l for l in codigo.split("\n") if l.strip()), "")
        cabeca, recuo = _abre_contexto_kiln(primeira)
        recuado = "\n".join(recuo + l for l in codigo.split("\n"))
        return "\n".join(cabeca) + "\n" + recuado
    if tipo == "fragmento-blueprint":
        recuado = "\n".join("    " + l for l in codigo.split("\n"))
        return "blueprint B:\n" + recuado
    if tipo == "fragmento-crucible":
        recuado = "\n".join("    " + l for l in codigo.split("\n"))
        return 'crucible "s":\n' + recuado
    if tipo == "fragmento-monitor":
        # SEM recuar: 'handle' e irmao do 'monitor', e nao filho.
        # Recuando, o proprio wrapper produzia o erro que queria
        # evitar ("Unexpected token: HANDLE", agora na coluna 5).
        return "monitor:\n    out 1\n" + codigo
    return codigo


#: Linhas que sao conferidas SOZINHAS, em qualquer bloco — inclusive
#: nos classificados como "outro".
#:
#: Um bloco com '…' dentro e pulado inteiro, e esse escape deixou passar
#: um 'mark @V.cache(validade := 300)' que NAO compilava, escrito na
#: documentacao por quem conhecia a forma comum de argumento nomeado e
#: nao sabia que o decorador aceitava so 'nome: valor'.
#:
#: A linha de decorador e auto-contida: da para conferi-la isolada, e
#: assim o escape do '…' deixa de esconder esta classe de erro.
LINHAS_ISOLADAS = (
    ("mark @", "action alvo():\n    yield 1\n"),
)


def falhas_de_linha_isolada(bloco):
    """Erros em linhas auto-contidas, mesmo em bloco elidido."""
    achadas = []
    for linha in bloco["codigo"].split("\n"):
        limpa = linha.strip()
        for prefixo, sufixo in LINHAS_ISOLADAS:
            if not limpa.startswith(prefixo):
                continue
            if "…" in limpa or "..." in limpa:
                continue        # a propria linha esta elidida
            try:
                parse(tokenize(limpa + "\n" + sufixo))
            except Exception as erro:
                achadas.append((limpa, str(erro)))
    return achadas


def main():
    blocos = blocos_das_paginas()
    contagem = {"dataforge": 0, "fragmento-kiln": 0, "lavra": 0,
                "fragmento-crucible": 0, "fragmento-monitor": 0,
                "fragmento-trial": 0, "fragmento-rota": 0,
                "fragmento-blueprint": 0, "fragmento-match": 0,
                "misto-kiln": 0, "outro": 0}
    falhas = []
    isoladas = 0

    for bloco in blocos:
        tipo = classificar(bloco)
        contagem[tipo] += 1

        for linha, erro in falhas_de_linha_isolada(bloco):
            isoladas += 1
            falhas.append(({**bloco, "codigo": linha}, "linha", erro))

        if tipo == "outro":
            continue
        if tipo == "lavra":
            erro = conferir_consulta_lavra(bloco["codigo"])
            if erro:
                falhas.append((bloco, tipo, erro))
            elif "--lista" in sys.argv:
                print(f"  {VERDE}✓{LIMPO} {bloco['rota']}:{bloco['linha']}")
            continue
        try:
            parse(tokenize(preparar(bloco["codigo"], tipo)))
        except Exception as erro:
            falhas.append((bloco, tipo, str(erro)))
        else:
            if "--lista" in sys.argv:
                print(f"  {VERDE}✓{LIMPO} {bloco['rota']}:{bloco['linha']}")

    print(f"\n  {len(blocos)} blocos nas páginas")
    print(f"    {contagem['dataforge']} programas DataForge")
    print(f"    {contagem['fragmento-kiln']} fragmentos de rota")
    print(f"    {contagem['fragmento-blueprint']} fragmentos de blueprint")
    print(f"    {contagem['fragmento-match']} fragmentos de match")
    print(f"    {contagem['fragmento-crucible']} fragmentos de suite")
    print(f"    {contagem['fragmento-monitor']} fragmentos de monitor")
    print(f"    {contagem['lavra']} consultas Lavra")
    print(f"    {contagem['misto-kiln']} blocos com rota solta")
    print(f"    {contagem['outro']} shell, saída ou outra linguagem")
    if isoladas:
        print(f"    {VERMELHO}{isoladas} linha(s) isolada(s) com "
              f"erro{LIMPO}")

    if not falhas:
        conferidos = (contagem["dataforge"] + contagem["fragmento-kiln"]
                      + contagem["fragmento-blueprint"]
                      + contagem["fragmento-match"]
                      + contagem["fragmento-crucible"]
                      + contagem["fragmento-trial"]
                      + contagem["fragmento-rota"]
                      + contagem["fragmento-monitor"]
                      + contagem["lavra"]
                      + contagem["misto-kiln"])
        print(f"\n  {VERDE}os {conferidos} blocos de DataForge compilam{LIMPO}\n")
        return 0

    print(f"\n  {VERMELHO}{len(falhas)} bloco(s) com erro de sintaxe{LIMPO}\n")
    for bloco, tipo, erro in falhas:
        print(f"  {VERMELHO}✗{LIMPO} {bloco['rota']}  "
              f"{CINZA}({os.path.relpath(bloco['arquivo'], RAIZ)}"
              f":{bloco['linha']}){LIMPO}")
        print(f"      {AMARELO}{erro.splitlines()[0][:110]}{LIMPO}")
        for linha in bloco["codigo"].strip().split("\n")[:4]:
            print(f"      {CINZA}{linha[:96]}{LIMPO}")
        print()
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
