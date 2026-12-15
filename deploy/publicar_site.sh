#!/bin/sh
# Publica o site (export estatico em site/out) na VPS.
#
# O site mora num container nginx:alpine (servico 'dataforge-site' do
# Docker Swarm), atras do Traefik do EasyPanel, que cuida do TLS. Ele le:
#   /opt/dataforge-site/html               <- site/out
#   /opt/dataforge-site/conf/default.conf  <- montado aqui, com as rotas
#                                             de deploy/nginx/dataforge.conf
#
# Uso:  sh deploy/publicar_site.sh [host-ssh]     (padrao: vps-estevam)
#       CONSTRUIR=1 sh deploy/publicar_site.sh    (roda o 'next build' antes)
#
# A configuracao nova e testada com 'nginx -t' num container descartavel
# ANTES de substituir a que esta no ar: uma diretiva errada derrubaria o
# site inteiro no reload.
set -eu

HOST="${1:-vps-estevam}"
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
REMOTO=/opt/dataforge-site
SERVICO=dataforge-site

cd "$RAIZ"
python3 tools/gerar_nginx.py --check

if [ "${CONSTRUIR:-0}" = "1" ]; then
    (cd site && npm run build)
fi
[ -f site/out/index.html ] || { echo "site/out nao existe: rode 'cd site && npm run build'" >&2; exit 1; }
[ -f site/out/docs/index.html ] || { echo "site/out sem /docs: o build esta incompleto" >&2; exit 1; }

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
CONF="$TMP/default.conf"
{
    cat <<'EOF'
# Site da DataForge (dataforge.estevamsouza.com.br): export estatico do Next.
# MONTADO por deploy/publicar_site.sh; as rotas vem de site/hospedagem.json
# (tools/gerar_nginx.py). Nao edite na VPS: a proxima publicacao sobrescreve.
server {
  listen 80;
  server_name _;
  root /usr/share/nginx/html;
  index index.html;
  server_tokens off;
  absolute_redirect off;
  gzip on;
  gzip_types text/plain text/css application/javascript application/json image/svg+xml text/markdown;
  add_header X-Content-Type-Options nosniff always;
  add_header Referrer-Policy strict-origin-when-cross-origin always;

EOF
    sed -e 's/^/  /' -e 's/^  $//' deploy/nginx/dataforge.conf
    cat <<'EOF'

  location /_next/static/ {
    add_header X-Content-Type-Options nosniff always;
    add_header Cache-Control "public, max-age=31536000, immutable" always;
  }

  location / {
    try_files $uri $uri/ $uri.html =404;
  }
  error_page 404 /404.html;
}
EOF
} > "$CONF"

# remove os '._*' que o macOS cria em volumes FAT/exFAT
find site/out -name '._*' -type f -delete 2>/dev/null || true

echo "== enviando o site para $HOST:$REMOTO/html"
# O exFAT entrega tudo como 0700 do usuario local, e o nginx (outro
# usuario, dentro do container) responderia 403 a TUDO. O rsync do macOS
# (openrsync) ignora --chmod, entao o envio vai para uma pasta de
# preparo, as permissoes sao acertadas LA, e so depois a pasta servida e
# sincronizada pelo rsync da VPS — o site nunca fica com 0700 no ar.
# A pasta servida e montada no container: troca-la por 'mv' deixaria o
# container olhando a antiga.
rsync -rltz --delete --exclude '._*' --exclude '.DS_Store' \
    site/out/ "$HOST:$REMOTO/html.preparo/"
ssh "$HOST" "set -e
chown -R root:root $REMOTO/html.preparo
chmod -R u=rwX,go=rX $REMOTO/html.preparo
rsync -a --delete $REMOTO/html.preparo/ $REMOTO/html/"

echo "== testando a configuracao do nginx"
scp -q "$CONF" "$HOST:$REMOTO/conf/default.conf.novo"
ssh "$HOST" "docker run --rm -v $REMOTO/conf/default.conf.novo:/etc/nginx/conf.d/default.conf:ro nginx:alpine nginx -t"

echo "== trocando a configuracao e recarregando"
ssh "$HOST" "set -e
cp $REMOTO/conf/default.conf $REMOTO/conf/default.conf.anterior
cat $REMOTO/conf/default.conf.novo > $REMOTO/conf/default.conf
rm -f $REMOTO/conf/default.conf.novo
C=\$(docker ps -q -f name=$SERVICO | head -n1)
docker exec \"\$C\" nginx -t
docker exec \"\$C\" nginx -s reload"

echo "== conferindo"
URL=https://dataforge.estevamsouza.com.br
for caminho in / /docs/ /instalar.sh /registry/index.json; do
    codigo=$(curl -s -o /dev/null -w '%{http_code}' "$URL$caminho")
    echo "  $codigo  $caminho"
    [ "$codigo" = "200" ] || { echo "falhou: $caminho" >&2; exit 1; }
done
echo "publicado."
