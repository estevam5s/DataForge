# DataForge — imagem oficial
#
#   docker run --rm -it estevan5s/dataforge repl
#   docker run --rm -v "$PWD:/app" estevan5s/dataforge run main.df
#
# Três etapas, e a imagem final não carrega nenhuma ferramenta de build:
# nem o Node que compila a extensão, nem o 'build' do pip.


# ── 1. A extensão do VS Code, compilada aqui dentro ──────────────────
#
# 'editor/vscode/out/' é gitignored. Copiada do contexto, ela só existia
# na máquina de quem já tinha rodado 'tsc' — no CI a imagem saía com o
# manifesto da extensão e ZERO JavaScript, e 'dataforge editor' de dentro
# do container instalava uma extensão que não faz nada.
#
# 'npm prune --omit=dev' tira o typescript e os @types (~25 MB) depois
# de compilar: o que fica é o cliente LSP, a única dependência de
# execução.
FROM node:20-slim AS extensao

WORKDIR /vscode
COPY editor/vscode/package.json editor/vscode/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY editor/vscode/ ./
RUN npx tsc -p . \
 && npm prune --omit=dev --no-audit --no-fund \
 && test -f out/extension.js


# ── 2. O pacote Python, instalado num prefixo à parte ────────────────
FROM python:3.13-slim AS construcao

WORKDIR /fonte
COPY pyproject.toml README.md ./
COPY dataforge ./dataforge
# 'editor/' e um pacote declarado ('dataforge.editor', mapeado de
# 'editor/'): sem ele o 'pip install' falha com "package directory
# 'editor' does not exist". A extensao vem COMPILADA da etapa 1; a do
# contexto nao traz node_modules nem out/ (.dockerignore).
COPY editor ./editor
COPY --from=extensao /vscode/out ./editor/vscode/out
COPY --from=extensao /vscode/node_modules ./editor/vscode/node_modules

# --no-cache-dir: a camada não guarda o cache do pip
RUN pip install --no-cache-dir --prefix=/instalado .


# ── 3. A imagem final ────────────────────────────────────────────────
FROM python:3.13-slim

LABEL org.opencontainers.image.title="DataForge"
LABEL org.opencontainers.image.description="Linguagem de programação interpretada, com vocabulário próprio"
LABEL org.opencontainers.image.version="1.0.0"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.documentation="https://dataforge.estevamsouza.com.br/docs"
LABEL org.opencontainers.image.source="https://github.com/estevam5s/DataForge"

# PYTHONUNBUFFERED: o 'out' de um programa aparece no 'docker logs' na
# hora, e não quando o buffer de 8 KB enche — num servidor Kiln o log
# ficava mudo até o container parar.
# PYTHONDONTWRITEBYTECODE: o usuário 'forge' não escreve em /usr/local,
# e cada partida tentaria gravar o .pyc e desistiria.
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

COPY --from=construcao /instalado /usr/local

# Usuário sem privilégio: um .df não deveria rodar como root
RUN useradd --create-home --shell /bin/bash forge
USER forge
WORKDIR /app

# Um servidor Kiln ou uma Vitrine dentro do container precisa ouvir em
# 0.0.0.0 ('ignite app at "0.0.0.0"' ou '--host=0.0.0.0'): o padrão
# 127.0.0.1 é o próprio container, e o log diz "no ar" sem ninguém de
# fora alcançar.

# 'run' sem argumento usa a entrada do forge.toml, então o padrão é útil
ENTRYPOINT ["dataforge"]
CMD ["repl"]
