# -*- coding: utf-8 -*-
"""Publica o livro no site: o PDF e a versão para ler no navegador.

    python3 livro/construir.py          # primeiro: executa e gera o PDF
    python3 site/scripts/gerar_livro.py # depois: copia para site/public/livro/

O HTML da construção aponta as imagens com 'file://' — é assim que o
Chrome sem janela as encontra para imprimir. Na web esse caminho não
existe: aqui ele vira 'imagens/<nome>', e as imagens vão junto.

Recusa rodar quando o PDF é mais velho que algum capítulo: publicar um
livro que não corresponde ao texto seria pior que não publicar.
"""

import os
import re
import shutil
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = os.path.join(RAIZ, "livro", "saida")
CAPITULOS = os.path.join(RAIZ, "livro", "capitulos")
DESTINO = os.path.join(RAIZ, "site", "public", "livro")


def main():
    pdf = os.path.join(SAIDA, "dataforge-o-livro.pdf")
    html = os.path.join(SAIDA, "livro.html")
    for caminho in (pdf, html, os.path.join(SAIDA, "resumo.json")):
        if not os.path.isfile(caminho):
            sys.exit(f"falta {os.path.relpath(caminho, RAIZ)}: rode 'python3 livro/construir.py'")
    mais_novo = max(os.path.getmtime(os.path.join(CAPITULOS, f))
                    for f in os.listdir(CAPITULOS) if f.endswith(".md"))
    if os.path.getmtime(pdf) < mais_novo:
        sys.exit("o PDF é mais velho que os capítulos: rode 'python3 livro/construir.py' antes")

    os.makedirs(os.path.join(DESTINO, "ler", "imagens"), exist_ok=True)
    shutil.copyfile(pdf, os.path.join(DESTINO, "dataforge-o-livro.pdf"))

    with open(html, encoding="utf-8") as f:
        texto = f.read()
    texto = re.sub(r'src="file://[^"]*/imagens/([^"/]+)"', r'src="imagens/\1"', texto)
    if "file://" in texto:
        sys.exit("sobrou um caminho 'file://' no HTML do livro: ele não abriria na web")
    with open(os.path.join(DESTINO, "ler", "index.html"), "w", encoding="utf-8") as f:
        f.write(texto)

    origem = os.path.join(SAIDA, "imagens")
    destino_img = os.path.join(DESTINO, "ler", "imagens")
    for nome in os.listdir(destino_img):
        os.remove(os.path.join(destino_img, nome))
    for nome in sorted(os.listdir(origem)) if os.path.isdir(origem) else []:
        shutil.copyfile(os.path.join(origem, nome), os.path.join(destino_img, nome))

    tamanho = os.path.getsize(os.path.join(DESTINO, "dataforge-o-livro.pdf")) // (1024 * 1024)
    print(f"site/public/livro/: PDF ({tamanho} MB), ler/index.html e "
          f"{len(os.listdir(destino_img))} imagens")


if __name__ == "__main__":
    main()
