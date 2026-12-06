"""Componentes de aplicação de dados de verdade — o que um painel pede depois do básico.

| Componente | O que resolve |
|---|---|
| `filtros(dados)` | o painel de filtros gerado das COLUNAS: faixa para número, pílulas para categoria, busca para texto. Devolve as linhas filtradas |
| `perfil(dados)` | o retrato de um conjunto: tipo, ausentes, distintos, mínimo, máximo, média e a distribuição de cada coluna |
| `pivo(dados, linhas, colunas, valor)` | a tabela dinâmica: soma, média, contagem, mínimo ou máximo, com totais |
| `kanban(colunas, cartoes)` | quadro de cartões que andam entre colunas; o estado sobrevive entre execuções |
| `calendario(eventos)` | o mês em grade, com navegação e o dia escolhido devolvido |
| `arvore(dados)` | um vault aninhado como árvore que abre e fecha; devolve o caminho escolhido |
| `linha_do_tempo(eventos)` | o que aconteceu, em ordem, com data e tom |
| `diferenca(antes, depois)` | o que mudou entre dois textos, linha a linha |

Os interativos usam o mesmo gancho do cliente que as pílulas já usam
(`data-v-pilula`): um clique manda um valor e a página roda de novo. Nada
de JavaScript novo — e por isso a Sonda (`V.testar`) os exercita sem
navegador, com `s.clicar_valor(chave, valor)`.
"""

import calendar
import datetime as _dt
import difflib
import math

from . import componentes as C
from . import conteudo as CT
from . import entradas as E

_str = C._str
_por = C._por
_ctx = C._ctx


def _linhas(dados):
    """Cluster de vaults — o formato que `IO.read_csv`, o banco e o quadro devolvem."""
    if dados is None:
        return []
    if hasattr(dados, "to_dict") and hasattr(dados, "columns"):
        return list(dados.to_dict())
    if hasattr(dados, "linhas") and callable(getattr(dados, "linhas")):
        return list(dados.linhas())
    if isinstance(dados, dict) and dados and all(isinstance(v, list) for v in dados.values()):
        altura = max(len(v) for v in dados.values())
        return [{k: (v[i] if i < len(v) else None) for k, v in dados.items()}
                for i in range(altura)]
    linhas = []
    for item in dados:
        if isinstance(item, dict):
            linhas.append(item)
        elif hasattr(item, "campos"):
            linhas.append(dict(item.campos))
        else:
            from ...errors import TypeError_
            raise TypeError_("cada linha precisa ser um vault (ou um record)", 0, 0,
                             doc="tecnicas/vitrine")
    return linhas


def _colunas(linhas):
    vistos = []
    for l in linhas:
        for k in l:
            if k not in vistos:
                vistos.append(k)
    return vistos


def _ausente(v):
    return v is None or (isinstance(v, str) and not v.strip()) or (
        isinstance(v, float) and math.isnan(v))


def _numerico(valores):
    presentes = [v for v in valores if not _ausente(v)]
    return bool(presentes) and all(
        isinstance(v, (int, float)) and not isinstance(v, bool) for v in presentes)


# ═══════════════════════════════════════════════════════════
#  filtros
# ═══════════════════════════════════════════════════════════

def filtros(dados, colunas=None, titulo="Filtros", categorias_ate=12, chave=None):
    """Gera um filtro por coluna e devolve as linhas que passam em todos.

    O tipo de cada filtro vem do DADO, não de uma declaração: número vira
    faixa (do menor ao maior que existem), coluna com até
    `categorias_ate` valores distintos vira pílulas, e o resto vira busca
    por trecho. Uma linha com o valor ausente passa por um filtro que
    ninguém mexeu — e sai quando alguém mexe.
    """
    linhas = _linhas(dados)
    nomes = list(colunas) if colunas else _colunas(linhas)
    base = chave or f"filtros:{titulo}"
    if titulo:
        C.subtitulo(titulo)
    condicoes = []
    for col in nomes:
        valores = [l.get(col) for l in linhas]
        presentes = [v for v in valores if not _ausente(v)]
        if not presentes:
            continue
        if _numerico(presentes):
            menor, maior = min(presentes), max(presentes)
            if menor == maior:
                continue
            passo = 1 if all(isinstance(v, int) for v in presentes) else (maior - menor) / 100
            de, ate = E.faixa(str(col), menor, maior, passo=passo, chave=f"{base}:{col}")
            ativo = (de, ate) != (menor, maior)
            condicoes.append(lambda l, c=col, a=de, b=ate, on=ativo:
                             (not on) or (not _ausente(l.get(c)) and a <= l.get(c) <= b))
            continue
        distintos = sorted({_str(v) for v in presentes})
        if len(distintos) <= categorias_ate:
            escolhidos = E.pilulas(str(col), distintos, padrao=[], varios=True,
                                   chave=f"{base}:{col}")
            condicoes.append(lambda l, c=col, s=set(escolhidos):
                             (not s) or _str(l.get(c)) in s)
        else:
            trecho = C.entrada(str(col), "", "contém…", "busca", f"{base}:{col}")
            t = (trecho or "").strip().lower()
            condicoes.append(lambda l, c=col, t=t:
                             (not t) or t in _str(l.get(c)).lower())
    filtradas = [l for l in linhas if all(f(l) for f in condicoes)]
    CT.legenda(f"{len(filtradas)} de {len(linhas)} linha(s)")
    return filtradas


# ═══════════════════════════════════════════════════════════
#  perfil
# ═══════════════════════════════════════════════════════════

def _histograma(valores, faixas=12):
    if not valores:
        return []
    menor, maior = min(valores), max(valores)
    if menor == maior:
        return [len(valores)]
    largura = (maior - menor) / faixas
    contagem = [0] * faixas
    for v in valores:
        i = min(int((v - menor) / largura), faixas - 1)
        contagem[i] += 1
    return contagem


def perfil(dados, titulo="Perfil dos dados"):
    """O retrato de cada coluna — e o vault com os números, para o programa usar."""
    linhas = _linhas(dados)
    resultado = []
    for col in _colunas(linhas):
        valores = [l.get(col) for l in linhas]
        presentes = [v for v in valores if not _ausente(v)]
        info = {"coluna": col, "total": len(valores),
                "ausentes": len(valores) - len(presentes),
                "distintos": len({_str(v) for v in presentes})}
        if _numerico(presentes):
            info["tipo"] = "número"
            n = len(presentes)
            media = sum(presentes) / n
            ordenados = sorted(presentes)
            meio = n // 2
            info.update({
                "minimo": ordenados[0], "maximo": ordenados[-1],
                "media": media,
                "mediana": ordenados[meio] if n % 2 else (ordenados[meio - 1] + ordenados[meio]) / 2,
                "desvio": math.sqrt(sum((v - media) ** 2 for v in presentes) / n),
                "distribuicao": _histograma(presentes),
            })
        else:
            info["tipo"] = "texto" if all(isinstance(v, str) for v in presentes) else "misto"
            freq = {}
            for v in presentes:
                freq[_str(v)] = freq.get(_str(v), 0) + 1
            info["mais_comuns"] = [[k, n] for k, n in
                                   sorted(freq.items(), key=lambda x: (-x[1], x[0]))[:5]]
        resultado.append(info)
    _por("perfil", {"titulo": _str(titulo), "linhas": len(linhas), "colunas": resultado})
    return resultado


# ═══════════════════════════════════════════════════════════
#  pivo
# ═══════════════════════════════════════════════════════════

_AGREGACOES = {
    "soma": sum,
    "media": lambda xs: sum(xs) / len(xs) if xs else 0,
    "contagem": len,
    "minimo": lambda xs: min(xs) if xs else 0,
    "maximo": lambda xs: max(xs) if xs else 0,
}


def pivo(dados, linhas, colunas, valor=None, agregacao="soma", totais=True, titulo=""):
    """Tabela dinâmica. Devolve um cluster de vaults (uma linha por grupo).

    `agregacao` é `"soma"`, `"media"`, `"contagem"`, `"minimo"` ou
    `"maximo"`. Sem `valor`, conta as linhas.
    """
    if agregacao not in _AGREGACOES:
        from ...errors import ValueError_
        raise ValueError_(f"agregação '{agregacao}' não existe", 0, 0,
                          dica="use: " + ", ".join(_AGREGACOES), doc="tecnicas/vitrine")
    registros = _linhas(dados)
    f = _AGREGACOES[agregacao if valor is not None else "contagem"]
    chaves_l = sorted({_str(r.get(linhas)) for r in registros})
    chaves_c = sorted({_str(r.get(colunas)) for r in registros})
    grupos = {}
    for r in registros:
        alvo = r.get(valor) if valor is not None else 1
        if valor is not None and (_ausente(alvo) or isinstance(alvo, bool)):
            continue
        grupos.setdefault((_str(r.get(linhas)), _str(r.get(colunas))), []).append(alvo)
    tabela = []
    for l in chaves_l:
        linha = {linhas: l}
        for c in chaves_c:
            xs = grupos.get((l, c), [])
            linha[c] = f(xs) if xs else None
        if totais:
            todos = [x for c in chaves_c for x in grupos.get((l, c), [])]
            linha["total"] = f(todos) if todos else None
        tabela.append(linha)
    rodape = None
    if totais:
        rodape = {linhas: "total"}
        for c in chaves_c:
            xs = [x for l in chaves_l for x in grupos.get((l, c), [])]
            rodape[c] = f(xs) if xs else None
        tudo = [x for xs in grupos.values() for x in xs]
        rodape["total"] = f(tudo) if tudo else None
    _por("pivo", {"titulo": _str(titulo), "linha": _str(linhas), "colunas": chaves_c,
                  "tabela": tabela, "rodape": rodape, "totais": bool(totais),
                  "agregacao": agregacao})
    return tabela + ([rodape] if rodape else [])


# ═══════════════════════════════════════════════════════════
#  kanban
# ═══════════════════════════════════════════════════════════

def kanban(colunas, cartoes, chave="kanban"):
    """Cartões em colunas, que andam com ◀ ▶. Devolve os cartões, já movidos.

    Cada cartão é um vault com `id`, `titulo` e `coluna` (e, se quiser,
    `detalhe` e `cor`). Onde cada um está fica guardado na sessão: a
    página roda de novo a cada clique e o quadro continua como ficou.
    """
    ctx = _ctx()
    nomes = [_str(c) for c in colunas]
    base = ctx.chave_para("kanban", "quadro", chave)
    posicoes = dict(ctx.valor_de(f"{base}:posicoes", {}) or {})
    movimento = ctx.valor_de(f"{base}:mover", "")
    if movimento and movimento != ctx.valor_de(f"{base}:feito", ""):
        ident, _, destino = str(movimento).partition("|")
        if destino in nomes:
            posicoes[ident] = destino
        ctx.guardar_valor(f"{base}:feito", movimento)
    ctx.guardar_valor(f"{base}:posicoes", posicoes)
    atual = []
    for c in cartoes:
        c = dict(c)
        ident = _str(c.get("id", c.get("titulo")))
        coluna = posicoes.get(ident, _str(c.get("coluna", nomes[0] if nomes else "")))
        c["coluna"] = coluna if coluna in nomes else (nomes[0] if nomes else coluna)
        atual.append(c)
    _por("kanban", {"colunas": nomes, "cartoes": [
        {"id": _str(c.get("id", c.get("titulo"))), "titulo": _str(c.get("titulo", "")),
         "detalhe": _str(c.get("detalhe", "")) if c.get("detalhe") is not None else "",
         "cor": _str(c.get("cor", "")), "coluna": c["coluna"]} for c in atual],
        "chave": f"{base}:mover"}, chave=base)
    return atual


# ═══════════════════════════════════════════════════════════
#  calendario
# ═══════════════════════════════════════════════════════════

_MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
          "agosto", "setembro", "outubro", "novembro", "dezembro"]


def calendario(eventos=None, mes=None, chave="calendario"):
    """O mês em grade. Devolve o dia escolhido (`"2026-12-05"`) ou `void`.

    `eventos` é um cluster de vaults com `data` (`"AAAA-MM-DD"`) e
    `titulo`. `mes` é `"AAAA-MM"`; sem ele, o mês de hoje. As setas
    navegam, e o mês visto fica na sessão.
    """
    ctx = _ctx()
    base = ctx.chave_para("calendario", "mes", chave)
    hoje = _dt.date.today()
    padrao = mes or f"{hoje.year:04d}-{hoje.month:02d}"
    visto = _str(ctx.valor_de(f"{base}:mes", padrao))
    try:
        ano, m = (int(x) for x in visto.split("-")[:2])
        _dt.date(ano, m, 1)
    except (ValueError, TypeError):
        ano, m = hoje.year, hoje.month
    ctx.guardar_valor(f"{base}:mes", f"{ano:04d}-{m:02d}")
    escolhido = ctx.valor_de(f"{base}:dia", None)
    ctx.guardar_valor(f"{base}:dia", escolhido)
    por_dia = {}
    for e in (eventos or []):
        e = dict(e) if not hasattr(e, "campos") else dict(e.campos)
        por_dia.setdefault(_str(e.get("data", ""))[:10], []).append(_str(e.get("titulo", "")))
    semanas = calendar.Calendar(firstweekday=6).monthdayscalendar(ano, m)
    anterior = (ano - 1, 12) if m == 1 else (ano, m - 1)
    seguinte = (ano + 1, 1) if m == 12 else (ano, m + 1)
    _por("calendario", {
        "titulo": f"{_MESES[m - 1]} de {ano}", "ano": ano, "mes": m,
        "semanas": semanas, "eventos": por_dia, "escolhido": escolhido,
        "hoje": hoje.isoformat(), "chave_mes": f"{base}:mes", "chave_dia": f"{base}:dia",
        "anterior": f"{anterior[0]:04d}-{anterior[1]:02d}",
        "seguinte": f"{seguinte[0]:04d}-{seguinte[1]:02d}"}, chave=base)
    return escolhido


# ═══════════════════════════════════════════════════════════
#  arvore
# ═══════════════════════════════════════════════════════════

def _nos(valor, caminho, limite=400):
    if isinstance(valor, dict):
        return [{"nome": _str(k), "caminho": f"{caminho}/{k}" if caminho else _str(k),
                 "filhos": _nos(v, f"{caminho}/{k}" if caminho else _str(k), limite)}
                for k, v in list(valor.items())[:limite]]
    if isinstance(valor, (list, tuple)):
        return [{"nome": f"[{i}]", "caminho": f"{caminho}/{i}",
                 "filhos": _nos(v, f"{caminho}/{i}", limite)}
                for i, v in enumerate(list(valor)[:limite])]
    return [{"nome": _str(valor), "caminho": caminho, "filhos": [], "folha": True}]


def arvore(dados, titulo="", chave="arvore"):
    """Um vault aninhado como árvore. Devolve o caminho escolhido (`"a/b/0"`) ou `void`."""
    ctx = _ctx()
    base = ctx.chave_para("arvore", titulo or "arvore", chave)
    escolhido = ctx.valor_de(base, None)
    ctx.guardar_valor(base, escolhido)
    _por("arvore", {"titulo": _str(titulo), "nos": _nos(dados, ""),
                    "escolhido": escolhido, "chave": base}, chave=base)
    return escolhido


# ═══════════════════════════════════════════════════════════
#  linha_do_tempo e diferenca
# ═══════════════════════════════════════════════════════════

_TONS = {"neutro", "sucesso", "erro", "aviso", "info", "primaria"}


def linha_do_tempo(eventos, titulo=""):
    """Eventos em ordem: cada um com `quando`, `titulo` e (opcional) `detalhe` e `tom`."""
    itens = []
    for e in eventos or []:
        e = dict(e) if not hasattr(e, "campos") else dict(e.campos)
        tom = _str(e.get("tom", "neutro"))
        itens.append({"quando": _str(e.get("quando", "")), "titulo": _str(e.get("titulo", "")),
                      "detalhe": _str(e.get("detalhe", "")) if e.get("detalhe") is not None else "",
                      "tom": tom if tom in _TONS else "neutro"})
    _por("linha_do_tempo", {"titulo": _str(titulo), "itens": itens})
    return None


def diferenca(antes, depois, titulo="", contexto=3):
    """O que mudou entre dois textos. Devolve `{"acrescentadas", "removidas", "igual"}`."""
    a = _str(antes).splitlines()
    b = _str(depois).splitlines()
    linhas = []
    mais = menos = 0
    for l in difflib.unified_diff(a, b, lineterm="", n=max(0, int(contexto))):
        if l.startswith(("---", "+++")):
            continue
        if l.startswith("@@"):
            linhas.append(["sec", l])
        elif l.startswith("+"):
            mais += 1
            linhas.append(["mais", l[1:]])
        elif l.startswith("-"):
            menos += 1
            linhas.append(["menos", l[1:]])
        else:
            linhas.append(["igual", l[1:]])
    _por("diferenca", {"titulo": _str(titulo), "linhas": linhas, "mais": mais, "menos": menos})
    return {"acrescentadas": mais, "removidas": menos, "igual": mais == 0 and menos == 0}
