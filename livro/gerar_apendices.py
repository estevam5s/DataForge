#!/usr/bin/env python3
"""Gera os apêndices de referência do livro a partir do PRÓPRIO código.

    python3 livro/gerar_apendices.py

Os apêndices A (palavras), D (funções embutidas), E (biblioteca) e F
(linha de comando) não são escritos à mão: saem das mesmas tabelas que
o interpretador, o servidor de linguagem e a CLI usam. Uma lista escrita
à mão envelheceria na primeira palavra nova — e um livro que lista uma
função que não existe é exatamente o tipo de erro que ele promete não
ter. Os exemplos do apêndice A são blocos ```dataforge, e por isso o
construtor os EXECUTA como todos os outros.
"""

import inspect
import os
import sys

LIVRO = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(LIVRO)
CAPS = os.path.join(LIVRO, "capitulos")
sys.path.insert(0, RAIZ)

from dataforge.tokens import (KEYWORDS, CONTEXTUAIS_BLUEPRINT,  # noqa: E402
                              CONTEXTUAIS_KILN, CONTEXTUAIS_TIPO)
from dataforge.exemplos_palavras import PALAVRAS  # noqa: E402
from dataforge.builtins import get_builtins  # noqa: E402
from dataforge.stdlib import get_module  # noqa: E402
from dataforge.stdlib import catalogo  # noqa: E402
from dataforge import cli  # noqa: E402


# As docstrings do interpretador são escritas sem acento (é o estilo dos
# arquivos antigos do repositório). No livro, as palavras que só têm uma
# grafia correta são acentuadas; as ambíguas ("e"/"é", "esta"/"está")
# ficam como estão.
_ACENTOS = dict(p.split(":") for p in """
acao:ação acoes:ações angulo:ângulo aparicao:aparição ate:até codigo:código
colecao:coleção colecoes:coleções combinacoes:combinações comeca:começa
compoe:compõe contrario:contrário criterio:critério cubica:cúbica
digitos:dígitos endereco:endereço espaco:espaço espacos:espaços fracao:fração
fracionario:fracionário funcao:função indice:índice inicio:início
iteravel:iterável ja:já ha:há maiuscula:maiúscula maiusculas:maiúsculas
maos:mãos matematica:matemática maximo:máximo media:média memoria:memória
minimo:mínimo minusculas:minúsculas minusculo:minúsculo multiplo:múltiplo
nao:não nivel:nível numericos:numéricos numero:número numeros:números
ocorrencia:ocorrência ocorrencias:ocorrências padrao:padrão pedaco:pedaço
permutacoes:permutações posicao:posição posicoes:posições potencia:potência
proprio:próprio proximas:próximas sao:são senao:senão so:só tabulacao:tabulação
tras:trás ultima:última ultimo:último unico:único variancia:variância
varias:várias variavel:variável vocabulario:vocabulário
""".split())


def _acentuar(texto):
    import re

    def troca(m):
        w = m.group(0)
        novo = _ACENTOS.get(w.lower())
        if novo is None:
            return w
        if w.isupper() and len(w) > 1:
            return novo.upper()
        if w[0].isupper():
            return novo[0].upper() + novo[1:]
        return novo
    # só fora de trechos de código entre aspas simples
    partes = re.split(r"('[^']*')", texto)
    return "".join(p if p.startswith("'") else
                   re.sub(r"[A-Za-z]+", troca, p) for p in partes)


def _md(texto):
    return str(texto).replace("|", "\\|").replace("\n", " ").strip()


def _sanear(exemplo):
    """Comentário com '//' seguido de número viraria divisão: troca por '#'."""
    linhas = []
    for l in exemplo.rstrip().split("\n"):
        linhas.append(l)
    return "\n".join(linhas)


def apendice_a():
    reservadas = sorted(KEYWORDS)
    contextuais = sorted((set(CONTEXTUAIS_BLUEPRINT) | set(CONTEXTUAIS_KILN)
                          | set(CONTEXTUAIS_TIPO)) - set(KEYWORDS))
    outras = sorted(set(PALAVRAS) - set(reservadas) - set(contextuais))
    s = ["# Palavras da linguagem", "",
         "Este apêndice lista cada palavra com significado especial no "
         "DataForge, com uma frase sobre o que ela faz e um exemplo. Os "
         "exemplos não foram escritos para este livro: vêm da mesma tabela "
         "que alimenta o servidor de linguagem do editor (o texto que "
         "aparece ao passar o mouse sobre uma palavra), e cada um foi "
         "executado durante a composição, com a saída real abaixo dele.", "",
         "## As palavras reservadas", "",
         f"São {len(reservadas)} palavras que não podem ser usadas como "
         "nome de variável, ação ou campo:", "", "```text"]
    linha = []
    for p in reservadas:
        linha.append(f"{p:<11}")
        if len(linha) == 6:
            s.append("".join(linha).rstrip())
            linha = []
    if linha:
        s.append("".join(linha).rstrip())
    s += ["```", "",
          "`cluster`, `vault` e `range` **não** são reservadas: são "
          "funções embutidas, e podem ser usadas como nomes.", "",
          "## As palavras contextuais", "",
          "Estas só têm significado especial num lugar específico, e "
          "continuam livres como nomes em todo o resto: "
          + ", ".join(f"`{p}`" for p in contextuais) + ". As de "
          "orientação a objetos valem dentro de um `blueprint`; as do "
          "Kiln, dentro de um bloco `server`; `type`, `opaque` e `where`, "
          "numa declaração de tipo.", ""]

    def bloco(titulo, palavras):
        out = [f"## {titulo}", ""]
        for p in palavras:
            if p not in PALAVRAS:
                continue
            desc, exemplo = PALAVRAS[p]
            out += [f"### `{p}`", "", desc[0].upper() + desc[1:] + ".", "",
                    "```dataforge", _sanear(exemplo), "```", ""]
        return out

    s += bloco("Cada palavra reservada, com um exemplo", reservadas)
    s += bloco("Cada palavra contextual, com um exemplo", contextuais + outras)
    s += ["## Tabela de tradução", "",
          "Para quem vem de outra linguagem, a correspondência das "
          "construções mais comuns:", "",
          "| Conceito | Python / JavaScript | DataForge |",
          "|---|---|---|",
          "| atribuir | `=` | `:=` |",
          "| constante | `const` | `steady` |",
          "| imprimir | `print` / `console.log` | `out` |",
          "| texto interpolado | `f\"…{x}\"` / `` `…${x}` `` | `$\"…{x}\"` |",
          "| se / senão-se / senão | `if` / `elif` / `else` | `given` / `orif` / `otherwise` |",
          "| ternário | `a if c else b` / `c ? a : b` | `a given c otherwise b` |",
          "| escolher por valor | `match` / `switch` | `match` / `point` / `default` |",
          "| para | `for i in range(1, 6)` | `cycle i from 1 to 5` |",
          "| para cada | `for x in xs` | `cycle x in xs` |",
          "| enquanto | `while` | `persist` |",
          "| faça enquanto | `do … while` | `perform … persist` |",
          "| sair / próxima volta | `break` / `continue` | `halt` / `skip` |",
          "| função / devolver | `def` / `return` | `action` / `yield` |",
          "| gerador | `yield` | `stream action` / `emit` |",
          "| classe / instanciar | `class` / `new` | `blueprint` / `spawn` |",
          "| registro imutável | `@dataclass(frozen=True)` | `record` |",
          "| interface | `interface` / `Protocol` | `trait` / `contract` |",
          "| este objeto / super | `self` / `super()` | `self` / `root` |",
          "| importar / exportar | `import` / `export` | `adopt` / `relay` |",
          "| tentar / capturar / finalmente | `try` / `except` / `finally` | `monitor` / `handle` / `ensure` |",
          "| lançar | `raise` / `throw` | `trigger` |",
          "| verdadeiro / falso / nulo | `True` / `False` / `None` | `yes` / `no` / `void` |",
          "| divisão inteira | `//` | `~/` |",
          "| decorador | `@deco` | `mark @deco` |",
          "| lambda | `lambda x: …` / `x => …` | `lambda x: …` |",
          "| compreensão | `[x*2 for x in xs if x]` | `[x * 2 cycle x in xs given x]` |",
          "| filtrar / mapear / reduzir | `filter` / `map` / `reduce` | `>> sift` / `>> morph` / `>> distill` |",
          ""]
    return "\n".join(s)


def _assinatura(nome, funcao):
    alvo = getattr(funcao, "funcao", None) or getattr(funcao, "func", None) \
        or getattr(funcao, "fn", None) or funcao
    try:
        sig = inspect.signature(alvo)
        partes = []
        for p in sig.parameters.values():
            if p.kind == p.VAR_POSITIONAL:
                partes.append(f"...{p.name}")
            elif p.kind == p.VAR_KEYWORD:
                continue
            elif p.default is not p.empty:
                padrao = p.default
                txt = ("void" if padrao is None else "yes" if padrao is True
                       else "no" if padrao is False else repr(padrao))
                partes.append(f"{p.name} := {txt}")
            else:
                partes.append(p.name)
        return f"{nome}({', '.join(partes)})"
    except (TypeError, ValueError):
        return f"{nome}(…)"


def _resumo(funcao):
    alvo = getattr(funcao, "funcao", None) or getattr(funcao, "func", None) \
        or getattr(funcao, "fn", None) or funcao
    doc = inspect.getdoc(alvo) or ""
    for linha in doc.split("\n"):
        linha = linha.strip()
        if linha:
            return linha
    return ""


def apendice_d():
    b = get_builtins()
    nomes = sorted(n for n in b if not n.startswith("_"))
    s = ["# Funções embutidas", "",
         f"As {len(nomes)} funções e constantes disponíveis em todo programa, "
         "sem `adopt`. A assinatura e a descrição foram extraídas do "
         "código do interpretador. Um parâmetro com `:=` tem valor "
         "padrão, e `...nome` aceita qualquer quantidade de argumentos.", "",
         "| Função | O que faz |", "|---|---|"]
    for n in nomes:
        f = b[n]
        if callable(f):
            s.append(f"| `{_md(_assinatura(n, f))}` | {_md(_acentuar(_resumo(f)))} |")
        else:
            s.append(f"| `{n}` | constante: `{_md(repr(f))[:40]}` |")
    s.append("")
    return "\n".join(s)


def apendice_e():
    d = catalogo.DESCRICOES
    s = ["# A biblioteca padrão", "",
         f"Os {len(d)} módulos que acompanham a linguagem, com o que cada um "
         "faz e os nomes que oferece. A lista sai do catálogo que o "
         "próprio DataForge usa para gerar a sua documentação, e os nomes "
         "de cada módulo foram lidos do módulo carregado. Para a "
         "assinatura e a descrição de cada função, use "
         "`dataforge doc <módulo>`.", ""]
    for nome in sorted(d):
        descricao, apelido = d[nome]
        m = get_module(nome)
        if m is None:
            continue
        simbolos = sorted(k for k in m if not str(k).startswith("_"))
        s += [f"### `{nome}`", "", _md(descricao), "",
              f"*Apelido: {apelido}. {len(simbolos)} nome(s).*", "",
              ", ".join(f"`{x}`" for x in simbolos), ""]
    return "\n".join(s)


def apendice_f():
    s = ["# A linha de comando", "",
         "Todos os comandos de `dataforge`, agrupados como em "
         "`dataforge help`. A lista sai do catálogo da própria linha de "
         "comando; `dataforge help <comando>` mostra as opções e "
         "exemplos de cada um.", ""]
    total = 0
    for grupo, comandos in cli.GRUPOS:
        s += [f"## {grupo}", "", "| Comando | Faz | Uso |", "|---|---|---|"]
        for c in comandos:
            total += 1
            s.append(f"| `{c.nome}` | {_md(c.resumo)} | `{_md(c.uso)}` |")
        s.append("")
    s.insert(2, f"São {total} comandos.")
    s.insert(3, "")
    return "\n".join(s)


#: A largura que cabe na página do PDF (17 cm, corpo do código em 8,5 pt).
LARGURA = 76


def _caber(linha):
    """Quebra uma produção larga demais, alinhando a continuação depois
    do '=' — como a própria referência já faz nas produções longas.

    Quebra antes de um ' | ' quando há um, senão no último espaço que
    cabe. Uma linha que já cabe sai como estava.
    """
    if len(linha) <= LARGURA:
        return linha
    igual = linha.find("= ")
    recuo = " " * (igual + 2 if 0 <= igual < 30 else len(linha) - len(linha.lstrip()) + 2)
    partes, resto = [], linha
    while len(resto) > LARGURA:
        corte = resto.rfind(" | ", 0, LARGURA)
        if corte <= len(recuo):
            corte = resto.rfind(" ", 0, LARGURA)
        if corte <= len(recuo):
            break
        partes.append(resto[:corte].rstrip())
        resto = recuo + resto[corte:].lstrip()
    partes.append(resto)
    return "\n".join(partes)


def apendice_b():
    import re
    with open(os.path.join(RAIZ, "doc", "REFERENCIA.md"), encoding="utf-8") as f:
        ref = f.read()
    secao = ref[ref.index("## 12. Gramática (EBNF)"):]
    ebnf = re.search(r"```ebnf\n(.*?)```", secao, re.S).group(1).rstrip()
    ebnf = "\n".join(_caber(l) for l in ebnf.split("\n"))
    s = ["# Gramática", "",
         "Esta é a gramática formal do DataForge, na notação EBNF (*Extended "
         "Backus-Naur Form*), a mesma da referência da linguagem. Ela "
         "descreve quais sequências de tokens formam um programa válido.", "",
         "## Como ler", "",
         "| Notação | Significa |", "|---|---|",
         "| `a = b c ;` | a regra `a` é `b` seguido de `c` |",
         "| `\"texto\"` | o texto literal, como aparece no programa |",
         "| `a \\| b` | `a` ou `b` |",
         "| `[ a ]` | `a` é opcional |",
         "| `{ a }` | `a` repetido zero ou mais vezes |",
         "| `( a b )` | agrupamento |",
         "| `NEWLINE`, `INDENT`, `DEDENT` | os tokens de fim de linha e de recuo |",
         "| `(* … *)` | comentário |", "",
         "As regras de expressão vão da precedência mais baixa (`pipeline`) "
         "para a mais alta (`primário`): cada uma lê os seus operandos pela "
         "regra seguinte, exatamente como o parser recursivo descendente do "
         "capítulo {{cap:39-interpretador}}.", "",
         "## A gramática completa", "",
         "```text", ebnf, "```", "",
         "## Precedência dos operadores", "",
         "Da mais alta para a mais baixa:", "",
         "| Nível | Operadores | Associatividade |", "|---|---|---|",
         "| 1 | chamada `()`, índice `[]`, membro `.` e `?.` | esquerda |",
         "| 2 | `**` | direita |",
         "| 3 | `-x`, `+x`, `not` unário | direita |",
         "| 4 | `*` `/` `%` `~/` `//` | esquerda |",
         "| 5 | `+` `-` | esquerda |",
         "| 6 | comparações, `in`, `not in` | encadeável |",
         "| 7 | `not` | direita |",
         "| 8 | `and` | esquerda |",
         "| 9 | `or` | esquerda |",
         "| 10 | `??` | esquerda |",
         "| 11 | `a given c otherwise b` | direita |",
         "| 12 | `>>` | esquerda |", "",
         "A gramática é conferida contra o parser: o módulo "
         "`Arcane.Gramatica` traz cada produção com um exemplo que o parser "
         "de verdade precisa aceitar, e a suíte de testes da linguagem "
         "falha se algum deixar de ser aceito.", ""]
    return "\n".join(s)


def main():
    for nome, gerar in (("a-palavras", apendice_a), ("b-gramatica", apendice_b),
                        ("d-embutidas", apendice_d),
                        ("e-biblioteca", apendice_e), ("f-cli", apendice_f)):
        caminho = os.path.join(CAPS, nome + ".md")
        with open(caminho, "w", encoding="utf-8") as f:
            f.write(gerar())
        print("gerado", caminho)


if __name__ == "__main__":
    main()
