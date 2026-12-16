#!/bin/sh
# Publica o agente DataForge do OpenClaw (openclaw.estevamsouza.com.br).
#
# Três peças no VPS, todas como serviços do Docker Swarm:
#
#   dataforge-executor  roda, confere e formata código. Rede 'dataforge-exec',
#                       INTERNA: sem internet e sem os outros serviços.
#                       Usuário nobody, disco só de leitura, /tmp em memória.
#   dataforge-mcp       o servidor MCP: a documentação inteira (o acervo) e a
#                       ponte para o executor. Redes 'easypanel-saas' (onde o
#                       OpenClaw o alcança) e 'dataforge-exec'.
#   o agente            uma entrada em agents.entries do OpenClaw, com o
#                       workspace (AGENTS/SOUL/TOOLS/USER/IDENTITY) e o avatar.
#
# Os tokens nascem NO VPS (/opt/dataforge-agente/segredos.env, 600) e não
# passam pelo repositório nem por esta máquina.
#
# Uso:  sh deploy/publicar_agente.sh [host-ssh]     (padrão: vps-estevam)
# Antes: o site construído (cd site && npm run build), de onde sai o acervo.
set -eu

HOST="${1:-vps-estevam}"
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
REMOTO=/opt/dataforge-agente
CONFIG=/etc/easypanel/projects/saas/openclaw-gateway/volumes/config
PY="${PY:-python3}"
[ -x "$RAIZ/.venv/bin/python3" ] && PY="$RAIZ/.venv/bin/python3"

cd "$RAIZ"
"$PY" agente/gerar_acervo.py
"$PY" - <<'EOF'
# o avatar: o logo sobre o fundo da marca, 128x128 em WebP, como os outros
import base64, io
from PIL import Image
logo = Image.open("site/public/marca-256.png").convert("RGBA")
fundo = Image.new("RGBA", (256, 256), (17, 17, 19, 255))
fundo.alpha_composite(logo.resize((176, 176), Image.LANCZOS), (40, 38))
saida = io.BytesIO()
fundo.resize((128, 128), Image.LANCZOS).convert("RGB").save(saida, "WEBP", quality=88)
open("agente/saida/avatar.txt", "w").write(
    "data:image/webp;base64," + base64.b64encode(saida.getvalue()).decode())
EOF

echo "▸ copiando para $HOST:$REMOTO"
ssh "$HOST" "mkdir -p $REMOTO/app $REMOTO/workspace"
rsync -a --delete --exclude '__pycache__' --exclude '._*' --exclude '.DS_Store' \
    dataforge/ "$HOST:$REMOTO/app/dataforge/"
rsync -a --exclude '._*' agente/servidor.py agente/executor.py \
    agente/saida/acervo.json.gz agente/saida/avatar.txt "$HOST:$REMOTO/"
rsync -a --delete --exclude '._*' agente/workspace/ "$HOST:$REMOTO/workspace/"

ssh "$HOST" REMOTO="$REMOTO" CONFIG="$CONFIG" sh -s <<'REMOTO_EOF'
set -eu
cd "$REMOTO"
chmod -R a+rX app servidor.py executor.py acervo.json.gz
if [ ! -f segredos.env ]; then
    umask 077
    printf 'MCP_TOKEN=%s\nEXEC_TOKEN=%s\n' "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > segredos.env
fi
. ./segredos.env

docker network inspect dataforge-exec >/dev/null 2>&1 || \
    docker network create --driver overlay --internal --attachable dataforge-exec >/dev/null

IMG=python:3.13-slim
if docker service inspect dataforge-executor >/dev/null 2>&1; then
    docker service update --quiet --force --env-add EXEC_TOKEN="$EXEC_TOKEN" dataforge-executor >/dev/null
else
    docker service create --quiet --name dataforge-executor \
        --network dataforge-exec --user 65534:65534 --read-only \
        --mount type=tmpfs,destination=/tmp,tmpfs-size=268435456 \
        --mount type=bind,source=$REMOTO/app,destination=/app,readonly \
        --mount type=bind,source=$REMOTO/executor.py,destination=/srv/executor.py,readonly \
        --limit-memory 512m --limit-cpu 1.5 --limit-pids 256 \
        --env EXEC_TOKEN="$EXEC_TOKEN" --env PORTA=8081 --env PRAZO=20 \
        --env DATAFORGE_APP=/app --env SIMULTANEOS=3 \
        $IMG python -u /srv/executor.py >/dev/null
fi
if docker service inspect dataforge-mcp >/dev/null 2>&1; then
    docker service update --quiet --force \
        --env-add MCP_TOKEN="$MCP_TOKEN" --env-add EXEC_TOKEN="$EXEC_TOKEN" dataforge-mcp >/dev/null
else
    docker service create --quiet --name dataforge-mcp \
        --network easypanel-saas --network dataforge-exec \
        --user 65534:65534 --read-only \
        --mount type=bind,source=$REMOTO/servidor.py,destination=/app/servidor.py,readonly \
        --mount type=bind,source=$REMOTO/acervo.json.gz,destination=/app/acervo.json.gz,readonly \
        --limit-memory 320m --limit-pids 128 \
        --env MCP_TOKEN="$MCP_TOKEN" --env EXEC_TOKEN="$EXEC_TOKEN" \
        --env EXECUTOR_URL=http://dataforge-executor:8081/executar \
        --env ACERVO=/app/acervo.json.gz --env PORTA=8080 \
        $IMG python -u /app/servidor.py >/dev/null
fi

# o workspace do agente, dentro do volume do OpenClaw (dono: node, 1000)
WS="$CONFIG/workspace-dataforge"
mkdir -p "$WS/memory" "$CONFIG/agents/dataforge/agent"
cp workspace/*.md "$WS/"
printf -- '- Avatar: %s\n' "$(cat avatar.txt)" >> "$WS/IDENTITY.md"
chown -R 1000:1000 "$WS" "$CONFIG/agents/dataforge"
echo "▸ serviços e workspace prontos"
REMOTO_EOF
echo "▸ agora: sh deploy/configurar_agente_openclaw.sh $HOST (uma vez, ou para mudar a configuração)"
