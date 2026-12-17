#!/usr/bin/env bash
# Roda todos os exercicios PELO EXECUTAVEL congelado (PyInstaller).
#
#   bash scripts/exercicios_pelo_binario.sh [caminho/do/dataforge]
#
# Usado pelo release.yml (antes de publicar) e pelo ci.yml (em todo
# push). Ficar so no release foi o defeito: o binario so era provado
# na tag, e o v1.1.0 caiu em seis exercicios que vinham quebrando
# havia semanas sem ninguem ver — multiprocessing congelado, os
# catalogos de idioma e as fontes das pontes fora do pacote.
#
# Tres decisoes:
#
# * A pasta do binario vai NA FRENTE do PATH. Exercicios que chamam
#   'dataforge check' por subprocesso precisam alcancar o binario, e
#   nao um 'pip install' que por acaso esta no runner. No Windows isso
#   ja acontecia sozinho (o CreateProcess procura primeiro na pasta de
#   quem chama), e por isso o 157 so falhava la.
# * A saida de cada exercicio vai para um arquivo, e a CAUDA aparece
#   quando falha, com uma anotacao '::error' — "FALHOU x.df" sem o
#   motivo obrigava a reproduzir na mao.
# * NO_COLOR: o log do CI nao desenha ANSI.
set -u

RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
BIN="${1:-$RAIZ/dist/bin/dataforge/dataforge}"
[ -f "$BIN.exe" ] && BIN="$BIN.exe"
case "$BIN" in /*|[A-Za-z]:*) ;; *) BIN="$PWD/$BIN" ;; esac
[ -f "$BIN" ] || { echo "::error::binario nao encontrado: $BIN"; exit 2; }

export PATH="$(dirname "$BIN"):$PATH"
export NO_COLOR=1

saida="$(mktemp)"
trap 'rm -f "$saida"' EXIT
falhas=0
total=0
cd "$RAIZ"
for d in exercicios/*/; do
  for f in "$d"[0-9]*.df; do
    [ -f "$f" ] || continue
    total=$((total + 1))
    if ! ( cd "$d" && "$BIN" run "$(basename "$f")" ) > "$saida" 2>&1; then
      falhas=$((falhas + 1))
      echo "::group::FALHOU $f"
      tail -n 40 "$saida"
      echo "::endgroup::"
      motivo=$(grep -m1 -E 'erro\[|error\[|Error' "$saida" | tr -d '\r' | cut -c1-200)
      echo "::error title=exercicio pelo binario ($f)::${motivo:-ver o grupo FALHOU no log}"
    fi
  done
done
echo "$((total - falhas)) de $total exercicios passaram pelo binario"
[ "$falhas" -eq 0 ]
