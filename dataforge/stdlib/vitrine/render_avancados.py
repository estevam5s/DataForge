"""O desenho dos componentes de `avancados.py`.

Mesma regra do resto da Vitrine: HTML escrito no servidor, todo texto
escapado (`_e`/`_a`), o gráfico em SVG, e a interação pelo gancho que o
cliente já tem — `data-v-pilula` manda um valor e a página roda de novo.
"""

import datetime as _dt

from . import render as R

_e = R._e
_a = R._a


def _num(v):
    if v is None:
        return "—"
    if isinstance(v, float):
        if v.is_integer():
            return f"{int(v):,}".replace(",", ".")
        return f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    if isinstance(v, int) and not isinstance(v, bool):
        return f"{v:,}".replace(",", ".")
    return _e(v)


def _barrinhas(contagem):
    if not contagem:
        return ""
    maior = max(contagem) or 1
    largura = 120 / len(contagem)
    barras = "".join(
        f'<rect x="{i * largura + 0.5:.1f}" y="{30 - (n / maior) * 28:.1f}" '
        f'width="{max(largura - 1.5, 1):.1f}" height="{(n / maior) * 28:.1f}" rx="1.2"/>'
        for i, n in enumerate(contagem))
    return (f'<svg class="v-perfil-hist" viewBox="0 0 120 30" role="img" '
            f'aria-label="distribuição">{barras}</svg>')


def d_perfil(no):
    p = no.props
    cartoes = []
    for c in p["colunas"]:
        ausentes = c["ausentes"]
        pct = (ausentes / c["total"] * 100) if c["total"] else 0
        if c["tipo"] == "número":
            corpo = (
                f'{_barrinhas(c.get("distribuicao"))}'
                f'<dl class="v-perfil-dl">'
                f'<dt>mín</dt><dd>{_num(c["minimo"])}</dd>'
                f'<dt>máx</dt><dd>{_num(c["maximo"])}</dd>'
                f'<dt>média</dt><dd>{_num(c["media"])}</dd>'
                f'<dt>mediana</dt><dd>{_num(c["mediana"])}</dd>'
                f'<dt>desvio</dt><dd>{_num(c["desvio"])}</dd></dl>')
        else:
            maior = max((n for _, n in c.get("mais_comuns", [])), default=1)
            itens = "".join(
                f'<li><span class="v-perfil-rot">{_e(k)}</span>'
                f'<span class="v-perfil-barra"><i style="width:{n / maior * 100:.0f}%"></i></span>'
                f'<b>{n}</b></li>' for k, n in c.get("mais_comuns", []))
            corpo = f'<ul class="v-perfil-top">{itens}</ul>'
        alerta = " v-perfil-alerta" if pct >= 20 else ""
        cartoes.append(
            f'<article class="v-perfil-col">'
            f'<header><strong>{_e(c["coluna"])}</strong>'
            f'<span class="v-selo v-selo-neutro">{_e(c["tipo"])}</span></header>'
            f'<p class="v-perfil-meta{alerta}">{c["distintos"]} distintos · '
            f'{ausentes} ausente(s) ({pct:.0f}%)</p>{corpo}</article>')
    titulo = f'<h3 class="v-sub">{_e(p["titulo"])}</h3>' if p.get("titulo") else ""
    return (f'<section class="v-perfil">{titulo}'
            f'<p class="v-legenda-txt">{p["linhas"]} linha(s) · {len(p["colunas"])} coluna(s)</p>'
            f'<div class="v-perfil-grade">{"".join(cartoes)}</div></section>')


def d_pivo(no):
    p = no.props
    cab = "".join(f'<th scope="col">{_e(c)}</th>' for c in p["colunas"])
    if p["totais"]:
        cab += '<th scope="col" class="v-pivo-total">total</th>'
    def linha(l, classe=""):
        celulas = "".join(f"<td>{_num(l.get(c))}</td>" for c in p["colunas"])
        if p["totais"]:
            celulas += f'<td class="v-pivo-total">{_num(l.get("total"))}</td>'
        return f'<tr class="{classe}"><th scope="row">{_e(l[p["linha"]])}</th>{celulas}</tr>'
    corpo = "".join(linha(l) for l in p["tabela"])
    rodape = f"<tfoot>{linha(p['rodape'], 'v-pivo-rodape')}</tfoot>" if p.get("rodape") else ""
    titulo = f'<h3 class="v-sub">{_e(p["titulo"])}</h3>' if p.get("titulo") else ""
    return (f'<section class="v-pivo">{titulo}<div class="v-tabela-rolagem">'
            f'<table class="v-tabela"><caption class="v-legenda-txt">{_e(p["agregacao"])} por '
            f'{_e(p["linha"])}</caption><thead><tr><th scope="col">{_e(p["linha"])}</th>{cab}'
            f'</tr></thead><tbody>{corpo}</tbody>{rodape}</table></div></section>')


def d_kanban(no):
    p = no.props
    colunas = p["colunas"]
    blocos = []
    for i, col in enumerate(colunas):
        cartoes = [c for c in p["cartoes"] if c["coluna"] == col]
        itens = []
        for c in cartoes:
            esquerda = (f'<button type="button" class="v-kanban-mover" data-v-pilula="{_a(p["chave"])}" '
                        f'data-v-valor="{_a(c["id"])}|{_a(colunas[i - 1])}" '
                        f'aria-label="mover {_a(c["titulo"])} para {_a(colunas[i - 1])}">◀</button>'
                        if i > 0 else "")
            direita = (f'<button type="button" class="v-kanban-mover" data-v-pilula="{_a(p["chave"])}" '
                       f'data-v-valor="{_a(c["id"])}|{_a(colunas[i + 1])}" '
                       f'aria-label="mover {_a(c["titulo"])} para {_a(colunas[i + 1])}">▶</button>'
                       if i < len(colunas) - 1 else "")
            cor = f' style="border-left-color:{_a(c["cor"])}"' if c.get("cor") else ""
            detalhe = f'<p>{_e(c["detalhe"])}</p>' if c.get("detalhe") else ""
            itens.append(f'<li class="v-kanban-cartao"{cor}><strong>{_e(c["titulo"])}</strong>'
                         f'{detalhe}<div class="v-kanban-acoes">{esquerda}{direita}</div></li>')
        blocos.append(f'<section class="v-kanban-coluna" aria-label="{_a(col)}">'
                      f'<header>{_e(col)}<span>{len(cartoes)}</span></header>'
                      f'<ul>{"".join(itens) or "<li class=v-kanban-vazio>vazio</li>"}</ul></section>')
    return f'<div class="v-kanban">{"".join(blocos)}</div>'


def d_calendario(no):
    p = no.props
    dias = "".join(f'<th scope="col">{d}</th>' for d in ("dom", "seg", "ter", "qua", "qui", "sex", "sáb"))
    linhas = []
    for semana in p["semanas"]:
        celulas = []
        for d in semana:
            if not d:
                celulas.append('<td class="v-cal-fora"></td>')
                continue
            data = f'{p["ano"]:04d}-{p["mes"]:02d}-{d:02d}'
            eventos = p["eventos"].get(data, [])
            classes = ["v-cal-dia"]
            if data == p["hoje"]:
                classes.append("v-cal-hoje")
            if data == p.get("escolhido"):
                classes.append("v-cal-escolhido")
            marcas = "".join(f'<span class="v-cal-evento">{_e(t)}</span>' for t in eventos[:3])
            mais = f'<span class="v-cal-mais">+{len(eventos) - 3}</span>' if len(eventos) > 3 else ""
            celulas.append(
                f'<td><button type="button" class="{" ".join(classes)}" '
                f'data-v-pilula="{_a(p["chave_dia"])}" data-v-valor="{data}" '
                f'aria-pressed="{"true" if data == p.get("escolhido") else "false"}" '
                f'aria-label="{d} — {len(eventos)} evento(s)"><b>{d}</b>{marcas}{mais}</button></td>')
        linhas.append(f'<tr>{"".join(celulas)}</tr>')
    return (f'<section class="v-cal"><header class="v-cal-topo">'
            f'<button type="button" class="v-botao v-botao-sec" data-v-pilula="{_a(p["chave_mes"])}" '
            f'data-v-valor="{p["anterior"]}" aria-label="mês anterior">◀</button>'
            f'<strong>{_e(p["titulo"])}</strong>'
            f'<button type="button" class="v-botao v-botao-sec" data-v-pilula="{_a(p["chave_mes"])}" '
            f'data-v-valor="{p["seguinte"]}" aria-label="próximo mês">▶</button></header>'
            f'<table class="v-cal-grade"><thead><tr>{dias}</tr></thead><tbody>{"".join(linhas)}'
            f'</tbody></table></section>')


def _nos(nos, chave, escolhido, nivel=0):
    itens = []
    for n in nos:
        if n.get("folha"):
            on = " v-arvore-on" if n["caminho"] == escolhido else ""
            itens.append(f'<li><button type="button" class="v-arvore-folha{on}" '
                         f'data-v-pilula="{_a(chave)}" data-v-valor="{_a(n["caminho"])}">'
                         f'{_e(n["nome"])}</button></li>')
            continue
        folha_unica = (len(n["filhos"]) == 1 and n["filhos"][0].get("folha"))
        if folha_unica:
            f = n["filhos"][0]
            on = " v-arvore-on" if f["caminho"] == escolhido else ""
            itens.append(f'<li><button type="button" class="v-arvore-folha{on}" '
                         f'data-v-pilula="{_a(chave)}" data-v-valor="{_a(f["caminho"])}">'
                         f'<span class="v-arvore-chave">{_e(n["nome"])}</span>: {_e(f["nome"])}</button></li>')
            continue
        aberto = " open" if nivel < 1 or (escolhido and str(escolhido).startswith(n["caminho"])) else ""
        itens.append(f'<li><details{aberto}><summary>{_e(n["nome"])} '
                     f'<span class="v-arvore-n">{len(n["filhos"])}</span></summary>'
                     f'{_nos(n["filhos"], chave, escolhido, nivel + 1)}</details></li>')
    return f'<ul>{"".join(itens)}</ul>'


def d_arvore(no):
    p = no.props
    titulo = f'<h3 class="v-sub">{_e(p["titulo"])}</h3>' if p.get("titulo") else ""
    escolhido = (f'<p class="v-legenda-txt">escolhido: <code>{_e(p["escolhido"])}</code></p>'
                 if p.get("escolhido") else "")
    return (f'<section class="v-arvore" role="tree">{titulo}'
            f'{_nos(p["nos"], p["chave"], p.get("escolhido"))}{escolhido}</section>')


def d_linha_do_tempo(no):
    p = no.props
    itens = []
    for i in p["itens"]:
        detalhe = f"<p>{_e(i['detalhe'])}</p>" if i.get("detalhe") else ""
        itens.append(
            f'<li class="v-tempo-item v-tempo-{_a(i["tom"])}"><span class="v-tempo-ponto"></span>'
            f'<time>{_e(i["quando"])}</time><strong>{_e(i["titulo"])}</strong>{detalhe}</li>')
    titulo = f'<h3 class="v-sub">{_e(p["titulo"])}</h3>' if p.get("titulo") else ""
    return f'<section class="v-tempo">{titulo}<ol>{"".join(itens)}</ol></section>'


def d_diferenca(no):
    p = no.props
    linhas = "".join(
        f'<div class="v-dif-{t}"><span class="v-dif-marca">'
        f'{"+" if t == "mais" else "−" if t == "menos" else "" if t == "igual" else "…"}</span>'
        f'<code>{_e(texto)}</code></div>' for t, texto in p["linhas"])
    titulo = f'<h3 class="v-sub">{_e(p["titulo"])}</h3>' if p.get("titulo") else ""
    resumo = (f'<p class="v-legenda-txt"><span class="v-dif-n-mais">+{p["mais"]}</span> '
              f'<span class="v-dif-n-menos">−{p["menos"]}</span></p>')
    corpo = linhas or '<p class="v-legenda-txt">Os dois textos são iguais.</p>'
    return f'<section class="v-dif">{titulo}{resumo}<div class="v-dif-corpo">{corpo}</div></section>'


R._DESENHO.update({
    "perfil": d_perfil, "pivo": d_pivo, "kanban": d_kanban,
    "calendario": d_calendario, "arvore": d_arvore,
    "linha_do_tempo": d_linha_do_tempo, "diferenca": d_diferenca,
})

R.EXTRA_CSS.append("""
.v-perfil-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.v-perfil-col{border:1px solid var(--v-borda);border-radius:var(--v-raio);padding:12px 14px;background:var(--v-superficie)}
.v-perfil-col header{display:flex;justify-content:space-between;align-items:center;gap:8px}
.v-perfil-meta{font-size:.78rem;color:var(--v-texto-fraco);margin:4px 0 8px}
.v-perfil-alerta{color:var(--v-aviso)}
.v-perfil-hist{width:100%;height:34px;fill:var(--v-primaria);opacity:.85}
.v-perfil-dl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin:6px 0 0;font-size:.8rem}
.v-perfil-dl dt{color:var(--v-texto-fraco)}.v-perfil-dl dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}
.v-perfil-top{list-style:none;margin:0;padding:0;font-size:.8rem}
.v-perfil-top li{display:grid;grid-template-columns:minmax(0,1fr) 60px auto;gap:8px;align-items:center;margin:3px 0}
.v-perfil-rot{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.v-perfil-barra{height:6px;background:var(--v-fundo-alt);border-radius:3px;overflow:hidden}
.v-perfil-barra i{display:block;height:100%;background:var(--v-primaria)}
.v-pivo .v-pivo-total{font-weight:700}
.v-pivo .v-pivo-rodape th,.v-pivo .v-pivo-rodape td{font-weight:700;border-top:2px solid var(--v-borda)}
.v-pivo td{text-align:right;font-variant-numeric:tabular-nums}
.v-kanban{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(220px,1fr);gap:12px;overflow-x:auto;padding-bottom:6px}
.v-kanban-coluna{background:var(--v-fundo-alt);border-radius:var(--v-raio);padding:10px}
.v-kanban-coluna header{display:flex;justify-content:space-between;font-weight:700;font-size:.85rem;margin-bottom:8px}
.v-kanban-coluna header span{color:var(--v-texto-fraco);font-weight:600}
.v-kanban-coluna ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.v-kanban-cartao{background:var(--v-superficie);border:1px solid var(--v-borda);border-left:3px solid var(--v-primaria);border-radius:var(--v-raio);padding:9px 10px;transition:transform .2s}
.v-kanban-cartao:hover{transform:translateY(-1px)}
.v-kanban-cartao p{margin:4px 0 0;font-size:.8rem;color:var(--v-texto-fraco)}
.v-kanban-acoes{display:flex;justify-content:space-between;margin-top:6px}
.v-kanban-mover{border:1px solid var(--v-borda);background:none;color:inherit;border-radius:6px;padding:1px 8px;cursor:pointer}
.v-kanban-mover:hover{background:var(--v-fundo-alt)}
.v-kanban-vazio{font-size:.8rem;color:var(--v-texto-fraco);text-align:center;padding:8px}
.v-cal-topo{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;text-transform:capitalize}
.v-cal-grade{width:100%;border-collapse:separate;border-spacing:4px;table-layout:fixed}
.v-cal-grade th{font-size:.72rem;color:var(--v-texto-fraco);font-weight:600}
.v-cal-dia{width:100%;min-height:62px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:4px 6px;border:1px solid var(--v-borda);border-radius:8px;background:var(--v-superficie);color:inherit;cursor:pointer;text-align:left}
.v-cal-dia:hover{border-color:var(--v-primaria)}
.v-cal-hoje b{background:var(--v-primaria);color:var(--v-primaria-texto,#fff);border-radius:999px;padding:0 6px}
.v-cal-escolhido{outline:2px solid var(--v-primaria);outline-offset:-1px}
.v-cal-evento{font-size:.68rem;background:color-mix(in srgb,var(--v-primaria) 18%,transparent);border-radius:4px;padding:0 4px;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.v-cal-mais{font-size:.68rem;color:var(--v-texto-fraco)}
.v-arvore ul{list-style:none;margin:0;padding-left:16px;border-left:1px dashed var(--v-borda)}
.v-arvore>ul{padding-left:0;border:0}
.v-arvore summary{cursor:pointer;padding:2px 0;font-weight:600}
.v-arvore-n{font-size:.7rem;color:var(--v-texto-fraco);font-weight:500}
.v-arvore-folha{background:none;border:0;color:inherit;padding:2px 6px;border-radius:6px;cursor:pointer;font:inherit;text-align:left}
.v-arvore-folha:hover{background:var(--v-fundo-alt)}
.v-arvore-on{background:color-mix(in srgb,var(--v-primaria) 20%,transparent)}
.v-arvore-chave{color:var(--v-texto-fraco)}
.v-tempo ol{list-style:none;margin:0;padding:0 0 0 18px;border-left:2px solid var(--v-borda)}
.v-tempo-item{position:relative;padding:0 0 14px 14px}
.v-tempo-ponto{position:absolute;left:-25px;top:4px;width:12px;height:12px;border-radius:50%;background:var(--v-superficie);border:2px solid var(--v-texto-fraco)}
.v-tempo-sucesso .v-tempo-ponto{border-color:var(--v-sucesso);background:var(--v-sucesso)}
.v-tempo-erro .v-tempo-ponto{border-color:var(--v-erro);background:var(--v-erro)}
.v-tempo-aviso .v-tempo-ponto{border-color:var(--v-aviso);background:var(--v-aviso)}
.v-tempo-info .v-tempo-ponto{border-color:var(--v-info);background:var(--v-info)}
.v-tempo-primaria .v-tempo-ponto{border-color:var(--v-primaria);background:var(--v-primaria)}
.v-tempo-item time{display:block;font-size:.74rem;color:var(--v-texto-fraco)}
.v-tempo-item p{margin:2px 0 0;font-size:.85rem;color:var(--v-texto-fraco)}
.v-dif-corpo{border:1px solid var(--v-borda);border-radius:var(--v-raio);overflow:auto;font-family:var(--v-fonte-mono);font-size:.82rem}
.v-dif-corpo>div{display:flex;gap:8px;padding:0 10px;white-space:pre}
.v-dif-mais{background:color-mix(in srgb,var(--v-sucesso) 14%,transparent)}
.v-dif-menos{background:color-mix(in srgb,var(--v-erro) 14%,transparent)}
.v-dif-sec{color:var(--v-texto-fraco);background:var(--v-fundo-alt)}
.v-dif-marca{width:1ch;flex:0 0 auto;color:var(--v-texto-fraco)}
.v-dif-n-mais{color:var(--v-sucesso);font-weight:700}.v-dif-n-menos{color:var(--v-erro);font-weight:700}
""")
