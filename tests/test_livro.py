"""O livro: organização, e a seção dele no site.

A execução dos ~690 programas mora em 'livro/construir.py' (ela precisa do
Chrome, do pandoc e dos compiladores do capítulo de interoperabilidade);
aqui fica o que se confere em milissegundos e quebraria em silêncio:
a ordem dos arquivos, o número escrito à mão, a linha larga demais para a
página, e o site concordando com o livro.
"""
import json
import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAPS = os.path.join(RAIZ, "livro", "capitulos")
sys.path.insert(0, os.path.join(RAIZ, "livro"))

import construir  # noqa: E402


def _numerados():
    return [n for parte, _, nomes in construir.PARTES
            if parte not in construir.SEM_NUMERO and parte != "Apêndices"
            for n in nomes]


def test_os_arquivos_seguem_a_ordem_de_leitura():
    """O capítulo 30 do livro mora em '30-….md'.

    A Parte V morou em 32–38 enquanto era o capítulo 30–36, e a Parte VI
    em 30–31 sendo 37–38: quem abria a pasta lia o livro fora de ordem, e
    a própria documentação precisava avisar ("32 a 38 nos arquivos;
    números 30 a 36 no livro").
    """
    for esperado, nome in enumerate(_numerados(), 1):
        assert int(nome.split("-")[0]) == esperado, (
            f"'{nome}.md' é o capítulo {esperado} do livro: o arquivo "
            f"deveria começar por {esperado:02d}")


def test_todo_arquivo_esta_numa_parte_e_toda_parte_tem_arquivo():
    em_partes = {n for _, _, nomes in construir.PARTES for n in nomes}
    no_disco = {f[:-3] for f in os.listdir(CAPS) if f.endswith(".md")}
    assert no_disco == em_partes, (
        f"fora de PARTES: {sorted(no_disco - em_partes)}; "
        f"em PARTES sem arquivo: {sorted(em_partes - no_disco)}")


def test_nenhum_numero_de_capitulo_escrito_a_mao():
    """'capítulo 30' envelhece na primeira reorganização — foi o que o
    apêndice B dizia do interpretador, que é o 37. '{{cap:nome}}' não."""
    achados = []
    for f in sorted(os.listdir(CAPS)):
        texto = open(os.path.join(CAPS, f), encoding="utf-8").read()
        for m in re.finditer(r"[Cc]apítulos? \d+", texto):
            achados.append(f"{f}: {m.group(0)}")
    assert not achados, "use {{cap:nome}}:\n" + "\n".join(achados)


def test_nenhuma_linha_de_codigo_sai_da_pagina():
    largos = []
    for f in sorted(os.listdir(CAPS)):
        dentro = False
        for n, linha in enumerate(open(os.path.join(CAPS, f), encoding="utf-8"), 1):
            if linha.startswith("```"):
                dentro = not dentro
                continue
            # como na página: a referência já resolvida para o número
            linha = re.sub(r"\{\{cap:[\w-]+\}\}", "00", linha)
            if dentro and len(linha.rstrip("\n")) > construir.LARGURA_MAX:
                largos.append(f"{f}:{n} ({len(linha.rstrip())} colunas)")
    assert not largos, "\n".join(largos)


def test_o_resumo_da_construcao_concorda_com_as_partes():
    resumo = json.load(open(os.path.join(RAIZ, "livro", "saida", "resumo.json"),
                            encoding="utf-8"))
    nomes = [c["nome"] for p in resumo["partes"] for c in p["capitulos"]]
    assert nomes == [n for _, _, ns in construir.PARTES for n in ns], (
        "o resumo.json é de outra organização: rode 'python3 livro/construir.py'")
    assert resumo["programas_executados"] == sum(
        c["executados"] for p in resumo["partes"] for c in p["capitulos"])
    assert resumo["paginas"] and resumo["programas_executados"] > 500


def test_a_barra_do_site_lista_todo_capitulo_do_livro():
    """Uma página que o menu não cita é uma página que ninguém encontra."""
    sys.path.insert(0, os.path.join(RAIZ, "site", "scripts"))
    from conteudo import livro_site
    nav = open(os.path.join(RAIZ, "site", "lib", "nav.ts"), encoding="utf-8").read()
    faltam = [p["href"] for p in livro_site.PAGINAS if f"'{p['href']}'" not in nav]
    assert not faltam, f"fora da barra lateral: {faltam}"
    # e o sumário da página principal aponta para TODOS, inclusive os da
    # Parte V, que moram nas páginas de matemática e dados
    indice = next(p for p in livro_site.PAGINAS if p["href"] == "/docs/livro")
    texto = json.dumps(indice, ensure_ascii=False)
    for c in livro_site.CAPITULOS_EM_ORDEM:
        assert livro_site.rota(c["nome"]) in texto, c["nome"]


def test_o_site_publica_o_pdf_e_a_versao_web():
    pasta = os.path.join(RAIZ, "site", "public", "livro")
    assert os.path.getsize(os.path.join(pasta, "dataforge-o-livro.pdf")) > 1_000_000
    html = open(os.path.join(pasta, "ler", "index.html"), encoding="utf-8").read()
    assert "file://" not in html, "a versão web aponta imagem pelo disco de quem construiu"
    for img in re.findall(r'src="(imagens/[^"]+)"', html):
        assert os.path.isfile(os.path.join(pasta, "ler", img)), img
