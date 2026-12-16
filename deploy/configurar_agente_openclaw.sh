#!/bin/sh
# Liga o agente DataForge na configuração do OpenClaw.
#
# Acrescenta, por 'openclaw config patch' (validado antes com --dry-run):
#   mcp.servers.dataforge        o servidor MCP, com o token de segredos.env
#   agents.entries.dataforge     nome, descrição, sugestões, workspace, modelo
#                                e o avatar (o logo da linguagem)
#   'dataforge__*' no 'deny' dos OUTROS agentes, como cada agente deste
#   OpenClaw faz com as ferramentas dos demais
#
# Antes de mexer, guarda openclaw.json.antes-dataforge-<data>.
# Uso: sh deploy/configurar_agente_openclaw.sh [host-ssh]
set -eu
HOST="${1:-vps-estevam}"

ssh "$HOST" sh -s <<'REMOTO_EOF'
set -eu
CONFIG=/etc/easypanel/projects/saas/openclaw-gateway/volumes/config
CID=$(docker ps --filter name=saas_openclaw-gateway -q | head -1)
[ -n "$CID" ] || { echo "o OpenClaw não está rodando" >&2; exit 1; }
cp -p "$CONFIG/openclaw.json" "$CONFIG/openclaw.json.antes-dataforge-$(date +%Y%m%d%H%M)"

docker exec "$CID" openclaw config get agents.entries > /tmp/df-entradas.json
PATCH=$(umask 077; mktemp)
python3 - "$PATCH" <<'PY'
import json, sys
segredos = dict(l.strip().split("=", 1) for l in open("/opt/dataforge-agente/segredos.env") if "=" in l)
avatar = open("/opt/dataforge-agente/avatar.txt").read().strip()
entradas = json.load(open("/tmp/df-entradas.json"))
patch = {"mcp": {"servers": {"dataforge": {
            "url": "http://dataforge-mcp:8080/mcp",
            "transport": "streamable-http",
            "headers": {"Authorization": "Bearer " + segredos["MCP_TOKEN"]},
            "connectionTimeoutMs": 20000,
            "requestTimeoutMs": 90000,
            "supportsParallelToolCalls": True}}},
         "agents": {"entries": {}}}
for nome, entrada in entradas.items():
    if nome in ("dataforge", "main"):
        continue
    nega = (entrada.get("tools") or {}).get("deny")
    if isinstance(nega, list) and "dataforge__*" not in nega:
        patch["agents"]["entries"][nome] = {"tools": {"deny": nega + ["dataforge__*"]}}
outros = sorted({p.split("__")[0] for e in entradas.values()
                 for p in ((e.get("tools") or {}).get("deny") or []) if p.endswith("__*")}
                | {"pmf", "helpdti", "gestao-equipe", "cardapio", "office", "vps", "website"})
patch["agents"]["entries"]["dataforge"] = {
    "name": "DataForge",
    "description": "Especialista na linguagem DataForge: toda a documentação de "
                   "dataforge.estevamsouza.com.br/docs, a biblioteca Arcane, os erros e a CLI "
                   "— e roda cada código antes de responder.",
    "recommendedPrompts": [
        "Como faço uma API REST com o Kiln?",
        "Escreva um programa que lê um CSV e agrupa por categoria, e rode",
        "O que o erro DF0602 quer dizer e como resolvo?",
    ],
    "workspace": "/home/node/.openclaw/workspace-dataforge",
    "agentDir": "/home/node/.openclaw/agents/dataforge/agent",
    "model": {
        "primary": "nvidia/nvidia/nemotron-3.5-super-vl-120b-a12b",
        "fallbacks": ["nvidia/mistralai/mistral-large-4-1t-a52b",
                      "nvidia/nvidia/nemotron-3-ultra-550b-a55b",
                      "nvidia/nvidia/nemotron-3.5-lightning-30b-a3b"],
    },
    "identity": {"name": "DataForge", "avatar": avatar},
    "tools": {"deny": [f"{o}__*" for o in outros if o != "dataforge"]},
}
json.dump(patch, open(sys.argv[1], "w"))
PY
docker exec -i "$CID" openclaw config patch --stdin --dry-run < "$PATCH" >/dev/null
docker exec -i "$CID" openclaw config patch --stdin < "$PATCH" >/dev/null
rm -f "$PATCH" /tmp/df-entradas.json
docker exec "$CID" openclaw config validate
echo "▸ configuração aplicada"
REMOTO_EOF
