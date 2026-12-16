# -*- coding: utf-8 -*-
"""Servidor MCP do agente DataForge (streamable-http, sem dependências).

O agente do OpenClaw fala com este servidor, e ele responde de duas fontes:

- o **acervo** (`acervo.json.gz`, de `agente/gerar_acervo.py`): as 900+
  páginas de /docs, a navegação, os 92 módulos com cada símbolo, os
  códigos de erro, os comandos, as palavras da linguagem e os exercícios;
- o **executor** (`agente/executor.py`), num contêiner isolado e sem rede,
  que RODA o código: `executar`, `verificar`, `formatar` e `analisar`.

A regra que o agente segue (está no AGENTS.md dele) é a do projeto: não
afirmar sem rodar, e citar a página de onde veio.
"""

import gzip
import hmac
import inspect
import json
import math
import os
import re
import sys
import unicodedata
import urllib.error
import urllib.request
from collections import Counter
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

VERSAO_SERVIDOR = "1.0.0"
ACERVO = os.environ.get("ACERVO", "/app/acervo.json.gz")
TOKEN = os.environ.get("MCP_TOKEN", "")
EXECUTOR = os.environ.get("EXECUTOR_URL", "http://dataforge-executor:8081/executar")
EXEC_TOKEN = os.environ.get("EXEC_TOKEN", "")
TETO_PAGINA = 14000

# ═══ o acervo e a busca ═══

_PALAVRA = re.compile(r"[a-z0-9_]+")
_VAZIAS = set("""a o e é de da do das dos em no na nos nas um uma uns umas para por com
sem que se ao aos à às ou como mais mas não the of and to in is it for on with as""".split())


def _sem_acento(texto):
    return "".join(c for c in unicodedata.normalize("NFD", texto.lower())
                   if unicodedata.category(c) != "Mn")


def _termos(texto):
    return [t for t in _PALAVRA.findall(_sem_acento(texto)) if t not in _VAZIAS and len(t) > 1]


class _Indice:
    """BM25 simples: título conta três vezes, e o resto é o texto."""

    def __init__(self, documentos):
        self.docs = documentos
        self.freqs, self.tamanhos = [], []
        df = Counter()
        for d in documentos:
            termos = _termos(d["titulo"]) * 3 + _termos(d.get("texto", ""))
            f = Counter(termos)
            self.freqs.append(f)
            self.tamanhos.append(len(termos) or 1)
            df.update(f.keys())
        n = len(documentos) or 1
        self.media = sum(self.tamanhos) / n
        self.idf = {t: math.log(1 + (n - c + 0.5) / (c + 0.5)) for t, c in df.items()}

    def buscar(self, consulta, limite):
        termos = _termos(consulta)
        if not termos:
            return []
        pontos = []
        for i, f in enumerate(self.freqs):
            p = 0.0
            for t in termos:
                tf = f.get(t)
                if tf:
                    p += self.idf[t] * tf * 2.2 / (tf + 1.2 * (0.25 + 0.75 * self.tamanhos[i] / self.media))
            if p:
                frase = _sem_acento(consulta)
                if frase in _sem_acento(self.docs[i]["titulo"]):
                    p *= 1.6
                pontos.append((p, i))
        pontos.sort(reverse=True)
        return [(round(p, 2), self.docs[i]) for p, i in pontos[:limite]]


def _trecho(texto, consulta, tamanho=420):
    termos = _termos(consulta)
    base = _sem_acento(texto)
    melhor = 0
    for t in termos:
        i = base.find(t)
        if i >= 0:
            melhor = max(0, i - 120)
            break
    pedaco = texto[melhor:melhor + tamanho].replace("\n", " ")
    return ("…" if melhor else "") + pedaco.strip() + ("…" if melhor + tamanho < len(texto) else "")


def _carregar():
    with gzip.open(ACERVO, "rt", encoding="utf-8") as f:
        acervo = json.load(f)
    acervo["_paginas"] = _Indice(acervo["paginas"])
    acervo["_exercicios"] = _Indice([
        {"titulo": e["titulo"] + " " + e["arquivo"], "texto": e["codigo"] + "\n" + e["explicacao"],
         "_e": e} for e in acervo["exercicios"]])
    acervo["_rotas"] = {p["rota"]: p for p in acervo["paginas"]}
    acervo["_modulos"] = {}
    for m in acervo["api"]["modulos"]["modulos"]:
        for chave in [m["nome"], m["nome"].split(".")[-1], *m.get("apelidos", [])]:
            acervo["_modulos"][_sem_acento(chave)] = m
    return acervo


A = None


def _acervo():
    global A
    if A is None:
        A = _carregar()
    return A


# ═══ as ferramentas ═══

def visao_geral():
    a = _acervo()
    return {
        "linguagem": f"DataForge {a['versao']}",
        "site": a["site"],
        "documentacao": f"{len(a['paginas'])} páginas em {len(a['navegacao'])} seções",
        "biblioteca": f"{a['api']['modulos']['total_modulos']} módulos, "
                      f"{a['api']['modulos']['total_simbolos']} símbolos",
        "erros_catalogados": a["api"]["erros"]["total"],
        "exercicios": len(a["exercicios"]),
        "secoes": [{"secao": s["secao"], "paginas": len(s["paginas"])} for s in a["navegacao"]],
        "como_usar": "buscar_docs → ler_pagina para explicar; modulo/buscar_simbolo para a "
                     "biblioteca; exemplos para código que roda; executar/verificar para "
                     "provar. Cite a URL da página.",
    }


def listar_paginas(secao=None):
    a = _acervo()
    secoes = a["navegacao"]
    if secao:
        alvo = _sem_acento(secao)
        secoes = [s for s in secoes if alvo in _sem_acento(s["secao"])]
        if not secoes:
            return {"erro": f"seção '{secao}' não existe",
                    "secoes": [s["secao"] for s in a["navegacao"]]}
    return [{"secao": s["secao"], "paginas": [
        {"titulo": p["titulo"], "url": a["site"] + p["rota"]} for p in s["paginas"]]}
        for s in secoes]


def buscar_docs(consulta, limite=8):
    a = _acervo()
    achados = a["_paginas"].buscar(consulta, max(1, min(int(limite), 25)))
    if not achados:
        return {"consulta": consulta, "resultados": [],
                "dica": "tente outras palavras (em português), ou listar_paginas"}
    return {"consulta": consulta, "resultados": [
        {"titulo": d["titulo"], "url": d["url"], "rota": d["rota"], "relevancia": p,
         "trecho": _trecho(d["texto"], consulta)} for p, d in achados]}


def ler_pagina(rota, parte=1):
    a = _acervo()
    alvo = str(rota).strip()
    alvo = re.sub(r"^https?://[^/]+", "", alvo).split("#")[0].rstrip("/") or "/docs"
    if not alvo.startswith("/"):
        alvo = "/docs/" + alvo
    pagina = a["_rotas"].get(alvo)
    if pagina is None:
        achados = a["_paginas"].buscar(str(rota).replace("/", " ").replace("-", " "), 1)
        if not achados:
            return {"erro": f"página '{rota}' não encontrada", "dica": "use buscar_docs"}
        pagina = achados[0][1]
    texto = pagina["texto"]
    partes = max(1, math.ceil(len(texto) / TETO_PAGINA))
    parte = max(1, min(int(parte), partes))
    return {"titulo": pagina["titulo"], "url": pagina["url"], "parte": parte,
            "partes": partes, "texto": texto[(parte - 1) * TETO_PAGINA:parte * TETO_PAGINA],
            **({"continua": f"chame ler_pagina com parte={parte + 1}"} if parte < partes else {})}


def modulo(nome):
    a = _acervo()
    m = a["_modulos"].get(_sem_acento(str(nome).replace("Arcane.", "arcane.")))
    if m is None:
        m = a["_modulos"].get(_sem_acento(str(nome).split(".")[-1]))
    if m is None:
        return {"erro": f"módulo '{nome}' não existe",
                "modulos": sorted({x["nome"] for x in a["api"]["modulos"]["modulos"]})}
    curto = m["nome"].split(".")[-1]
    return {"nome": m["nome"], "apelidos": m.get("apelidos", []), "total": m.get("total"),
            "como_adotar": f"adopt {m['nome']} as {curto}",
            "simbolos": m["simbolos"]}


def buscar_simbolo(nome, limite=15):
    a = _acervo()
    alvo = _sem_acento(nome)
    achados = []
    for m in a["api"]["modulos"]["modulos"]:
        for s in m["simbolos"]:
            n = _sem_acento(s["nome"])
            if alvo == n or alvo in n or alvo in _sem_acento(s.get("resumo", "")):
                achados.append((0 if alvo == n else 1 if alvo in n else 2,
                                {"modulo": m["nome"], **s}))
    for f in a["api"]["embutidas"]["funcoes"]:
        nome_f = f if isinstance(f, str) else f.get("nome", "")
        if alvo in _sem_acento(nome_f):
            achados.append((0 if alvo == _sem_acento(nome_f) else 1,
                            {"modulo": "(embutida, sem adopt)",
                             **({"nome": f} if isinstance(f, str) else f)}))
    achados.sort(key=lambda x: x[0])
    return [x[1] for x in achados[:max(1, min(int(limite), 40))]] or \
        {"erro": f"nenhum símbolo com '{nome}'", "dica": "tente buscar_docs"}


def palavra(nome):
    a = _acervo()
    chave = str(nome).strip().lower()
    dados = a["palavras"].get(chave)
    sintaxe = a["api"]["sintaxe"]
    descricao = next((r for r in sintaxe["reservadas"] if r.get("palavra") == chave), None) \
        or next((r for r in sintaxe.get("contextuais", []) if isinstance(r, dict)
                 and r.get("palavra") == chave), None)
    if not dados and not descricao:
        return {"erro": f"'{nome}' não é palavra da linguagem",
                "palavras": sorted(a["palavras"])}
    return {"palavra": chave, **(descricao or {}), **({"faz": dados["faz"],
            "exemplo_que_roda": dados["exemplo"]} if dados else {})}


def sintaxe():
    s = _acervo()["api"]["sintaxe"]
    return {k: s[k] for k in ("reservadas", "contextuais", "operadores", "regras") if k in s}


def explicar_erro(codigo):
    a = _acervo()
    codigos = a["api"]["erros"]["codigos"]
    alvo = str(codigo).strip().upper()
    for c in codigos:
        if c["codigo"] == alvo:
            return c
    termo = _sem_acento(str(codigo))
    parecidos = [c for c in codigos if termo in _sem_acento(c.get("titulo", "") + " " +
                                                             c.get("explicacao", ""))]
    return parecidos[:5] or {"erro": f"código '{codigo}' não existe",
                             "dica": "os códigos têm a forma DF0101"}


def comando(nome=None):
    a = _acervo()
    grupos = a["api"]["comandos"]["grupos"]
    if not nome:
        return [{"grupo": g["grupo"], "comandos": [f"{c['nome']} — {c['resumo']}"
                                                   for c in g["comandos"]]} for g in grupos]
    alvo = str(nome).strip().replace("dataforge ", "")
    for g in grupos:
        for c in g["comandos"]:
            if c["nome"] == alvo or alvo in c.get("apelidos", []):
                return c
    return {"erro": f"comando '{nome}' não existe", "dica": "chame comando sem nome para a lista"}


def exemplos(tema, limite=4):
    a = _acervo()
    achados = a["_exercicios"].buscar(tema, max(1, min(int(limite), 10)))
    return [{"arquivo": d["_e"]["arquivo"], "titulo": d["_e"]["titulo"],
             "codigo": d["_e"]["codigo"],
             "explicacao": d["_e"]["explicacao"][:3000]} for _, d in achados] or \
        {"erro": f"nenhum exercício sobre '{tema}'", "dica": "tente buscar_docs"}


def _executor(acao, codigo, entrada="", arquivos=None):
    corpo = json.dumps({"acao": acao, "codigo": codigo, "entrada": entrada or "",
                        "arquivos": arquivos or {}}).encode("utf-8")
    pedido = urllib.request.Request(EXECUTOR, data=corpo, method="POST", headers={
        "Content-Type": "application/json", "Authorization": f"Bearer {EXEC_TOKEN}"})
    try:
        with urllib.request.urlopen(pedido, timeout=60) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        try:
            return {"erro": json.loads(e.read().decode("utf-8")).get("erro", str(e))}
        except ValueError:
            return {"erro": str(e)}
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        return {"erro": f"o executor não respondeu: {e}"}


def executar(codigo, entrada="", arquivos=None):
    return _executor("run", codigo, entrada, arquivos)


def verificar(codigo, arquivos=None):
    return _executor("check", codigo, "", arquivos)


def analisar(codigo, arquivos=None):
    return _executor("lint", codigo, "", arquivos)


def formatar(codigo):
    r = _executor("fmt", codigo)
    if "formatado" in r:
        return {"formatado": r["formatado"], "mensagens": (r.get("saida", "") + r.get("erros", "")).strip()}
    return r


_CODIGO = {"type": "string", "description": "Programa DataForge completo (arquivo .df)."}
_ARQUIVOS = {"type": "object", "description": "Arquivos extras ao lado do main.df, nome → conteúdo "
                                              "(ex.: um módulo adotado com 'adopt ./util')."}

FERRAMENTAS = {
    "visao_geral": (visao_geral, {
        "description": "Retrato da linguagem e da documentação: versão, números e as seções do site. "
                       "Comece por aqui numa conversa nova.",
        "inputSchema": {"type": "object", "properties": {}}}),
    "listar_paginas": (listar_paginas, {
        "description": "A navegação do site /docs: seções e páginas, com URL. Filtre por seção "
                       "(ex.: 'Kiln', 'Orientação a objetos', 'Biblioteca').",
        "inputSchema": {"type": "object", "properties": {"secao": {"type": "string"}}}}),
    "buscar_docs": (buscar_docs, {
        "description": "Busca em TODAS as páginas da documentação (linguagem, biblioteca, Kiln, "
                       "Vitrine, OOP, concorrência, livro, FAQ…). Devolve título, URL e trecho.",
        "inputSchema": {"type": "object", "properties": {
            "consulta": {"type": "string"}, "limite": {"type": "integer"}},
            "required": ["consulta"]}}),
    "ler_pagina": (ler_pagina, {
        "description": "Lê uma página da documentação inteira (rota '/docs/…', URL ou título), "
                       "com código. Páginas longas vêm em partes.",
        "inputSchema": {"type": "object", "properties": {
            "rota": {"type": "string"}, "parte": {"type": "integer"}}, "required": ["rota"]}}),
    "modulo": (modulo, {
        "description": "Um módulo da biblioteca padrão (ex.: 'Kiln', 'Arcane.Math', 'Quadro', "
                       "'Database'): como adotar, e cada símbolo com assinatura e resumo.",
        "inputSchema": {"type": "object", "properties": {"nome": {"type": "string"}},
                        "required": ["nome"]}}),
    "buscar_simbolo": (buscar_simbolo, {
        "description": "Acha uma função pelo nome ou pelo que ela faz, em todos os módulos e nas "
                       "embutidas (ex.: 'media', 'csv', 'jwt').",
        "inputSchema": {"type": "object", "properties": {
            "nome": {"type": "string"}, "limite": {"type": "integer"}}, "required": ["nome"]}}),
    "palavra": (palavra, {
        "description": "Uma palavra da linguagem (given, cycle, yield, emit, adopt…): o que faz, "
                       "o equivalente em outras linguagens e um exemplo que roda.",
        "inputSchema": {"type": "object", "properties": {"nome": {"type": "string"}},
                        "required": ["nome"]}}),
    "sintaxe": (sintaxe, {
        "description": "As palavras reservadas, as contextuais, os operadores e as regras de "
                       "sintaxe (indentação, comentários, '~/', strings).",
        "inputSchema": {"type": "object", "properties": {}}}),
    "explicar_erro": (explicar_erro, {
        "description": "Explica um código de erro (DF0101…) com causa, exemplo e solução; aceita "
                       "também um trecho da mensagem.",
        "inputSchema": {"type": "object", "properties": {"codigo": {"type": "string"}},
                        "required": ["codigo"]}}),
    "comando": (comando, {
        "description": "A CLI 'dataforge': sem nome, a lista; com nome ('run', 'check', 'new', "
                       "'test'…), uso, opções e exemplos.",
        "inputSchema": {"type": "object", "properties": {"nome": {"type": "string"}}}}),
    "exemplos": (exemplos, {
        "description": "Exercícios do repositório sobre um tema — código que roda, com a "
                       "explicação. Use para mostrar a forma idiomática.",
        "inputSchema": {"type": "object", "properties": {
            "tema": {"type": "string"}, "limite": {"type": "integer"}}, "required": ["tema"]}}),
    "executar": (executar, {
        "description": "RODA um programa DataForge (dataforge run) num ambiente isolado, sem "
                       "internet, com prazo de 20 s. Devolve saída, erros e código de saída. Use "
                       "para provar o que um código faz antes de afirmar.",
        "inputSchema": {"type": "object", "properties": {
            "codigo": _CODIGO, "entrada": {"type": "string", "description": "O que o programa lê com input()."},
            "arquivos": _ARQUIVOS}, "required": ["codigo"]}}),
    "verificar": (verificar, {
        "description": "Análise estática (dataforge check): nomes, aridade, tipos, alcance — sem "
                       "executar.",
        "inputSchema": {"type": "object", "properties": {"codigo": _CODIGO, "arquivos": _ARQUIVOS},
                        "required": ["codigo"]}}),
    "analisar": (analisar, {
        "description": "Estilo e higiene (dataforge lint).",
        "inputSchema": {"type": "object", "properties": {"codigo": _CODIGO, "arquivos": _ARQUIVOS},
                        "required": ["codigo"]}}),
    "formatar": (formatar, {
        "description": "Formata o código no estilo oficial (dataforge fmt) e devolve o resultado.",
        "inputSchema": {"type": "object", "properties": {"codigo": _CODIGO}, "required": ["codigo"]}}),
}

APELIDOS = {
    "consulta": ("query", "q", "pergunta", "busca", "termo", "texto", "search", "pesquisa"),
    "rota": ("url", "pagina", "página", "slug", "link", "path", "titulo", "title"),
    "nome": ("name", "modulo", "módulo", "simbolo", "símbolo", "palavra", "comando", "termo"),
    "codigo": ("code", "programa", "source", "fonte", "conteudo"),
    "tema": ("assunto", "topic", "consulta", "query", "q"),
    "entrada": ("stdin", "input"),
    "limite": ("limit", "k", "n", "max"),
    "secao": ("section", "seção", "grupo"),
    "parte": ("page", "part"),
}


def _argumentos(func, args):
    params = inspect.signature(func).parameters
    saida = {}
    for nome in params:
        if nome in args:
            saida[nome] = args[nome]
            continue
        for apelido in APELIDOS.get(nome, ()):
            if apelido in args and apelido not in params:
                saida[nome] = args[apelido]
                break
    faltando = [n for n, p in params.items()
                if p.default is inspect.Parameter.empty and n not in saida]
    if faltando:
        raise ValueError(f"Faltou o argumento {', '.join(faltando)}")
    return saida


# ═══ MCP sobre HTTP ═══

def _resposta(id_, resultado=None, erro=None):
    r = {"jsonrpc": "2.0", "id": id_}
    r["error" if erro else "result"] = erro or resultado
    return r


def tratar(msg):
    metodo, id_ = msg.get("method"), msg.get("id")
    if id_ is None:
        return None
    if metodo == "initialize":
        return _resposta(id_, {
            "protocolVersion": (msg.get("params") or {}).get("protocolVersion", "2025-06-18"),
            "capabilities": {"tools": {"listChanged": False}},
            "serverInfo": {"name": "dataforge", "version": VERSAO_SERVIDOR},
            "instructions": "Documentação completa e execução da linguagem DataForge. Antes de "
                            "afirmar o que um código faz, rode com 'executar'. Cite a URL da "
                            "página de onde veio a explicação."})
    if metodo == "ping":
        return _resposta(id_, {})
    if metodo == "tools/list":
        return _resposta(id_, {"tools": [dict(name=n, **m) for n, (_, m) in FERRAMENTAS.items()]})
    if metodo == "tools/call":
        p = msg.get("params") or {}
        f = FERRAMENTAS.get(p.get("name"))
        if not f:
            return _resposta(id_, erro={"code": -32602, "message": "Ferramenta desconhecida"})
        try:
            args = p.get("arguments") or {}
            if isinstance(args, str):
                try:
                    args = json.loads(args)
                except ValueError:
                    args = {"consulta": args, "codigo": args, "nome": args, "rota": args, "tema": args}
            dados = f[0](**_argumentos(f[0], args))
            return _resposta(id_, {"content": [{"type": "text",
                                                "text": json.dumps(dados, ensure_ascii=False, indent=1)}]})
        except ValueError as e:
            schema = f[1]["inputSchema"]
            return _resposta(id_, {"isError": True, "content": [{"type": "text", "text":
                f"{e}. Argumentos aceitos: {', '.join(schema['properties']) or 'nenhum'} "
                f"(obrigatórios: {', '.join(schema.get('required', [])) or 'nenhum'})."}]})
        except Exception as e:                                       # noqa: BLE001
            print("erro na ferramenta", p.get("name"), repr(e), file=sys.stderr)
            return _resposta(id_, {"isError": True, "content": [{"type": "text",
                             "text": f"Falha na ferramenta: {type(e).__name__}: {e}"}]})
    return _resposta(id_, erro={"code": -32601, "message": f"Método não suportado: {metodo}"})


class Manipulador(BaseHTTPRequestHandler):
    server_version = "dataforge-mcp"
    sys_version = ""

    def log_message(self, fmt, *args):
        print(self.address_string(), fmt % args, file=sys.stderr)

    def _json(self, codigo, corpo):
        dados = json.dumps(corpo, ensure_ascii=False).encode("utf-8")
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(dados)))
        self.end_headers()
        self.wfile.write(dados)

    def do_GET(self):
        if self.path == "/saude":
            a = _acervo()
            return self._json(200, {"ok": True, "versao": VERSAO_SERVIDOR,
                                    "linguagem": a["versao"], "paginas": len(a["paginas"])})
        self.send_response(405)
        self.send_header("Allow", "POST")
        self.end_headers()

    def do_DELETE(self):
        self.send_response(204)
        self.end_headers()

    def do_POST(self):
        if self.path.rstrip("/") != "/mcp":
            return self._json(404, {"erro": "use /mcp"})
        if not TOKEN or not hmac.compare_digest(self.headers.get("Authorization", ""),
                                                f"Bearer {TOKEN}"):
            return self._json(401, {"erro": "token inválido"})
        tamanho = int(self.headers.get("Content-Length") or 0)
        if tamanho > 2_000_000:
            return self._json(413, {"erro": "pedido grande demais"})
        try:
            msg = json.loads(self.rfile.read(tamanho) or b"{}")
        except ValueError:
            return self._json(400, _resposta(None, erro={"code": -32700, "message": "JSON inválido"}))
        if isinstance(msg, list):
            res = [r for r in (tratar(m) for m in msg) if r]
            if not res:
                self.send_response(202)
                self.end_headers()
                return
            return self._json(200, res)
        r = tratar(msg)
        if r is None:
            self.send_response(202)
            self.end_headers()
            return
        self._json(200, r)


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "teste":
        f = FERRAMENTAS[sys.argv[2]][0]
        print(json.dumps(f(*sys.argv[3:]), ensure_ascii=False, indent=1)[:4000])
        sys.exit()
    if not TOKEN:
        sys.exit("falta MCP_TOKEN")
    _acervo()
    porta = int(os.environ.get("PORTA", "8080"))
    print(f"dataforge-mcp {VERSAO_SERVIDOR} na porta {porta}", file=sys.stderr)
    ThreadingHTTPServer(("0.0.0.0", porta), Manipulador).serve_forever()
