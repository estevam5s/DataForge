"""
DataForge Custom Error Types
"""


class Frame:
    """Um quadro da pilha de chamadas do DataForge."""

    __slots__ = ('name', 'line', 'column', 'filename', 'kind')

    def __init__(self, name, line=0, column=0, filename="", kind="action"):
        self.name = name
        self.line = line
        self.column = column
        self.filename = filename
        self.kind = kind

    def __repr__(self):
        return f"<frame {self.name} L{self.line}>"


class DataForgeError(Exception):
    """Erro do DataForge, com tudo o que o relatorio precisa.

    Alem da mensagem, um erro pode carregar:

        nota    contexto que ajuda a entender o que houve
        dica    o que fazer para resolver
        codigo  identificador estavel (DF0042), para procurar na doc
        doc     ancora na documentacao
        span    quantas colunas sublinhar, quando o erro cobre um trecho
        rotulo  o que escrever sob o sublinhado

    A separacao importa: a mensagem diz o que houve, a dica diz o que
    fazer. Misturar as duas produz mensagens longas que ninguem le.
    """

    #: Codigo padrao da classe; cada erro pode sobrepor.
    CODIGO = "DF0000"

    def __init__(self, message: str, line: int = 0, column: int = 0,
                 nota: str = "", dica: str = "", codigo: str = "",
                 doc: str = "", span: int = 0, rotulo: str = ""):
        self.message = message
        self.line = line
        self.column = column
        #: `nota` e `dica` aceitam uma ACAO, e nao so um texto.
        #:
        #: Sugerir o nome parecido custa caro: `difflib` compara o que
        #: se pediu com TODOS os nomes visiveis. E ha caminhos em que o
        #: erro nasce e morre sem ninguem le-lo — `v["k"] ?? padrao` e
        #: o mais comum de todos, e ele acontece uma vez por chave
        #: ausente, num laco.
        #:
        #: Medido: um programa que conta 997 chaves distintas num vault
        #: gastava SETE SEGUNDOS dentro do `difflib`, chamado do
        #: caminho de SUCESSO. Adiar o texto para a hora de desenhar
        #: tira esse custo inteiro de quem nunca ve a mensagem.
        self._nota = nota
        self._dica = dica
        self.codigo = codigo or self.CODIGO
        self.doc = doc
        self.span = span
        self.rotulo = rotulo
        self.stack = []        # list[Frame], preenchida pelo interpretador
        self.source_line = ""  # texto da linha que falhou
        self.filename = ""
        #: Os OUTROS erros da mesma leitura.
        #:
        #: Um parser que para no primeiro erro de sintaxe obriga a
        #: corrigir-compilar-corrigir uma vez por erro. Quem le tem os
        #: quatro na tela; o erro que viaja continua sendo UM, e os
        #: demais pegam carona aqui — assim todo 'except DataForgeError'
        #: que ja existia continua vendo o primeiro, e quem desenha pode
        #: mostrar a leva inteira.
        self.outros = []       # list[DataForgeError]
        #: O erro que ESTAVA sendo tratado quando este nasceu.
        #:
        #: Embrulhar um erro e a norma — 'handle' pega o erro tecnico e
        #: 'trigger' levanta o erro do dominio —, e sem a causa a
        #: mensagem de fora diz O QUE falhou e perde o PORQUE. A chave
        #: ausente, o arquivo que nao existe, a conexao recusada: tudo
        #: sumia, e quem depura via so a camada de cima.
        #:
        #: E o 'raise … from e' do Python e o 'Caused by' do Java.
        self.causa = None      # DataForgeError | None
        super().__init__(self.format())

    @property
    def nota(self):
        """O contexto. Se veio como acao, ela roda AGORA — e uma vez."""
        if callable(self._nota):
            self._nota = self._nota() or ""
        return self._nota

    @nota.setter
    def nota(self, valor):
        self._nota = valor

    @property
    def dica(self):
        """O que fazer. Mesma regra da nota."""
        if callable(self._dica):
            self._dica = self._dica() or ""
        return self._dica

    @dica.setter
    def dica(self, valor):
        self._dica = valor

    def cadeia(self):
        """Este erro e a fila de causas abaixo dele, do topo para baixo."""
        fila, visto, atual = [], set(), self
        while atual is not None and id(atual) not in visto:
            fila.append(atual)
            visto.add(id(atual))
            atual = getattr(atual, "causa", None)
        return fila

    def _tr(self, texto):
        """O texto no idioma em vigor. Sem traducao, devolve o original."""
        from .idioma import traduzir
        return traduzir(texto)

    def format(self, traduzido=False):
        """A linha unica do erro.

        O padrao e o ORIGINAL, e nao o idioma em vigor, porque
        'super().__init__(self.format())' alimenta 'str(e)': e o que um
        'handle' compara e o que a suite compara. Quem desenha pede
        'traduzido=True'.
        """
        loc = ""
        if self.line:
            loc = f" [line {self.line}"
            if self.column:
                loc += f", col {self.column}"
            loc += "]"
        mensagem = self._tr(self.message) if traduzido else self.message
        return f"{self.__class__.__name__}{loc}: {mensagem}"

    def friendly_name(self):
        """Nome do erro sem o sublinhado interno."""
        return self.__class__.__name__.rstrip('_')

    @staticmethod
    def _curto(caminho):
        """Caminho relativo ao diretório atual, quando isso encurta."""
        import os
        if not caminho or caminho.startswith('<'):
            return caminho or "<stdin>"
        from .caminhos import curto
        relativo = curto(caminho)
        return relativo if len(relativo) < len(caminho) else caminho

    # ── Relatorio ────────────────────────────────────────────

    #: Quantas linhas de contexto mostrar antes e depois da que falhou.
    CONTEXTO = 2

    def _fonte_certa(self, source_lines):
        """As linhas do arquivo que o erro NOMEIA.

        Le do disco quando o que veio nao e dele. Falha em silencio: um
        erro nao pode virar outro erro porque o arquivo sumiu entre a
        execucao e a impressao.
        """
        import os

        if not self.filename or self.filename.startswith("<"):
            return source_lines
        if not os.path.isfile(self.filename):
            return source_lines

        # Ja e a fonte certa? A heuristica e o tamanho: quem chama passa
        # a fonte do arquivo de entrada, e se o erro e nele, a linha
        # cabe. Ler do disco de novo seria so desperdicio.
        try:
            with open(self.filename, encoding="utf-8") as f:
                proprias = f.read().splitlines()
        except OSError:
            return source_lines

        if source_lines and len(source_lines) == len(proprias):
            return source_lines       # muito provavelmente o mesmo arquivo
        return proprias

    def render(self, color=True, source_lines=None, debug=False):
        """Relatorio completo do erro.

            erro[DF0201]: a chave 'b' nao existe neste vault
              ┌─ exemplo.df:2:5
              │
            1 │ v := {"a": 1}
            2 │ out v["b"]
              │     ^^^^^^ esta leitura falhou
              │
              = nota: o vault tem 1 chave: "a"
              = dica: use v["b"] ?? padrao, ou v.has("b") antes de ler
              = doc:  https://dataforge-lang-phi.vercel.app/docs/colecoes
        """
        def tinta(texto, codigo):
            return f"\033[{codigo}m{texto}\033[0m" if color else texto

        VERMELHO, AZUL, CIANO = '1;31', '1;34', '1;36'
        AMARELO, APAGADO = '1;33', '0;90'

        linhas = []
        local = self._curto(self.filename)

        # ── Cabecalho ──
        from .idioma import palavra
        titulo = tinta(f"{palavra('erro')}[{self.codigo}]", VERMELHO)
        # O DESENHO fala o idioma em vigor. 'self.message' fica como
        # nasceu: e o que um 'handle' compara.
        primeira, *resto_msg = self._tr(self.message).split("\n")
        linhas.append(f"{titulo}: {tinta(primeira, '1;37')}")

        # ── Onde ──
        larg = len(str(self.line + self.CONTEXTO)) if self.line else 1
        margem = " " * larg
        seta = tinta("┌─", AZUL)
        linhas.append(f"{margem} {seta} {local}:{self.line}:{self.column}")

        # ── Trecho do codigo, com contexto ──
        #
        # Quem chama passa a fonte do arquivo que MANDOU rodar, e o erro
        # pode ter acontecido dentro de um modulo importado. Desenhar a
        # linha 5 do arquivo de cima quando o erro esta na linha 5 do de
        # baixo aponta um trecho que nada tem a ver — e foi o que
        # acontecia antes de a acao carregar o arquivo onde nasceu.
        source_lines = self._fonte_certa(source_lines)

        if source_lines and 0 < self.line <= len(source_lines):
            barra = tinta("│", AZUL)
            linhas.append(f"{margem} {barra}")

            inicio = max(1, self.line - self.CONTEXTO)
            fim = min(len(source_lines), self.line + self.CONTEXTO)

            for n in range(inicio, fim + 1):
                texto = source_lines[n - 1].rstrip("\n").rstrip()
                numero = str(n).rjust(larg)
                if n == self.line:
                    linhas.append(
                        f"{tinta(numero, VERMELHO)} {barra} {texto}")
                    if self.column:
                        largura = max(1, self.span or 1)
                        marca = ' ' * (self.column - 1) + '^' * largura
                        # Traduz o rotulo NU: com o espaco a frente, a
                        # ancora '^' do catalogo nao casaria.
                        rotulo = f" {self._tr(self.rotulo)}" if self.rotulo else ""
                        linhas.append(
                            f"{margem} {barra} "
                            f"{tinta(marca + rotulo, VERMELHO)}")
                else:
                    linhas.append(
                        f"{tinta(numero, APAGADO)} {barra} "
                        f"{tinta(texto, APAGADO)}")

            linhas.append(f"{margem} {barra}")

        # ── Linhas extras da mensagem ──
        for linha in resto_msg:
            if linha.strip():
                linhas.append(f"{margem} {tinta('=', AZUL)} {linha.strip()}")

        # ── Nota, dica e doc ──
        if self.nota:
            for i, parte in enumerate(self._tr(self.nota).split("\n")):
                marcador = tinta(f"{palavra('nota')}:", CIANO) \
                    if i == 0 else " " * (len(palavra('nota')) + 1)
                linhas.append(f"{margem} {tinta('=', AZUL)} {marcador} {parte}")
        if self.dica:
            for i, parte in enumerate(self._tr(self.dica).split("\n")):
                marcador = tinta(f"{palavra('dica')}:", AMARELO) \
                    if i == 0 else " " * (len(palavra('dica')) + 1)
                linhas.append(f"{margem} {tinta('=', AZUL)} {marcador} {parte}")
        if self.doc:
            from .docs_links import URL_BASE
            url = self.doc if self.doc.startswith("http") else (
                f"{URL_BASE}/{self.doc.lstrip('/')}")
            linhas.append(
                f"{margem} {tinta('=', AZUL)} {tinta('doc: ', APAGADO)}"
                f"{tinta(url, APAGADO)}")

        # ── Pilha de chamadas ──
        if self.stack:
            linhas.append("")
            linhas.append(tinta("  pilha de chamadas (mais recente primeiro):",
                                CIANO))
            # Quadros IGUAIS em sequencia viram uma linha so, com a
            # contagem: uma recursao infinita empilhava mil linhas
            # identicas, e a mensagem do erro sumia do alto da tela.
            grupos = []
            for quadro in reversed(self.stack):
                arquivo = self._curto(quadro.filename) if quadro.filename else local
                chave = (quadro.name, arquivo, quadro.line)
                if grupos and grupos[-1][0] == chave:
                    grupos[-1][1] += 1
                else:
                    grupos.append([chave, 1])
            for (nome, arquivo, linha), vezes in grupos:
                linhas.append(
                    f"    em {tinta(nome, '1;37'):<30} "
                    f"{tinta(f'{arquivo}:{linha}', APAGADO)}")
                if vezes > 1:
                    linhas.append(tinta(
                        f"       … a mesma chamada, mais {vezes - 1} vez(es)",
                        APAGADO))

        # ── A causa ──
        # Embrulhar um erro e a norma, e sem esta secao a mensagem de
        # fora diz o QUE falhou e perde o PORQUE. Ela vem DEPOIS da
        # pilha porque a leitura util e de fora para dentro: primeiro o
        # que o programa tentava fazer, depois o que impediu.
        causa = getattr(self, "causa", None)
        if causa is not None:
            linhas.append("")
            linhas.append(tinta("  causado por:", CIANO))
            desenho = causa.render(color=color, source_lines=None,
                                   debug=debug)
            for linha in desenho.split("\n"):
                linhas.append(f"  {linha}" if linha.strip() else linha)

        # ── Os outros erros da mesma leitura ──
        # Cada um com o seu proprio trecho desenhado: uma lista de
        # "linha 12, linha 40, linha 53" sem o codigo obriga a abrir o
        # arquivo tres vezes, e ai a leva nao economiza nada.
        for outro in self.outros:
            linhas.append("")
            linhas.append(outro.render(color=color, source_lines=source_lines,
                                       debug=debug))

        return "\n".join(linhas)


# ═══════════════════════════════════════════════════════════
#  As classes de erro
# ═══════════════════════════════════════════════════════════
#
# Elas nao sao escritas a mao: nascem da tabela em
# 'catalogo_erros.py', a mesma de onde sai o texto de
# 'dataforge explain'. Escrever as duas listas separadamente
# garantia divergencia — um erro com classe e sem explicacao, ou
# com explicacao sob o codigo errado.
#
# O que se ganha alem de nao divergir: a hierarquia fica
# declarada num lugar so, e e ela que 'handle' usa para decidir o
# que captura. 'handle RuntimeError' pega DivisionByZeroError
# porque a tabela diz que uma deriva da outra.

def _construir_classes():
    """Cria uma classe por entrada do catalogo, respeitando a heranca.

    Percorre em rodadas: numa passada so, uma classe cuja mae ainda
    nao existe ficaria de fora. Poucas rodadas bastam — a hierarquia
    tem tres niveis.
    """
    from .catalogo_erros import ERROS

    criadas = {"DataForgeError": DataForgeError}
    pendentes = [e for e in ERROS if e["classe"]]

    while pendentes:
        avancou = False
        restantes = []
        for entrada in pendentes:
            mae = criadas.get(entrada["pai"])
            if mae is None:
                restantes.append(entrada)
                continue
            classe = type(entrada["classe"], (mae,), {
                "CODIGO": entrada["codigo"],
                "__doc__": entrada["titulo"],
                "__module__": __name__,
            })
            criadas[entrada["classe"]] = classe
            avancou = True
        if not avancou:
            faltando = ", ".join(f'{e["classe"]}<-{e["pai"]}' for e in restantes)
            raise RuntimeError(f"catalogo de erros com mae inexistente: {faltando}")
        pendentes = restantes

    return criadas


ERROS_POR_NOME = _construir_classes()
globals().update(ERROS_POR_NOME)

#: Todo nome de erro que 'handle' aceita, incluindo a forma sem
#: sublinhado ('TypeError' para a classe 'TypeError_'). O sublinhado
#: existe so para nao colidir com o builtin do Python; quem escreve
#: DataForge nunca o ve.
ALIAS_DE_ERRO = {}
for _nome, _classe in ERROS_POR_NOME.items():
    ALIAS_DE_ERRO[_nome] = _classe
    if _nome.endswith("_"):
        ALIAS_DE_ERRO[_nome[:-1]] = _classe
del _nome, _classe


def erro_por_nome(nome):
    """A classe de erro com este nome, ou None.

    Aceita 'TypeError' e 'TypeError_' indistintamente.
    """
    return ALIAS_DE_ERRO.get(nome)


def nomes_de_erro():
    """Todo nome capturavel por 'handle', em ordem."""
    return sorted(ALIAS_DE_ERRO)


class ControlSignal(BaseException):
    """Base for internal control-flow signals.

    Derives from BaseException (not Exception) on purpose: 'halt', 'skip' and
    'yield' are control flow, not errors, so a 'monitor/handle' block must never
    swallow them.
    """
    pass


class HaltSignal(ControlSignal):
    """Internal signal for 'halt' (break).

    'line'/'column' sao de CLASSE (zero): o laco que o captura nao paga
    nada, e so o 'halt' escrito no codigo preenche a posicao — e o que
    faz um 'halt' fora de laco apontar para a linha dele, e nao '0:0'.
    """
    line = 0
    column = 0

    def __init__(self, line=0, column=0):
        if line:
            self.line = line
            self.column = column
        super().__init__()


class SkipSignal(ControlSignal):
    """Internal signal for 'skip' (continue)."""
    line = 0
    column = 0

    def __init__(self, line=0, column=0):
        if line:
            self.line = line
            self.column = column
        super().__init__()


class HaltRotulado(ControlSignal):
    """'halt fora' — sai do laço chamado 'fora', atravessando os de dentro.

    NÃO deriva de 'HaltSignal', e é isso que o faz funcionar: os laços de
    dentro capturam 'HaltSignal' e deixam este passar. Quem o converte é
    o 'RotuloDeLaco' do laço nomeado, que levanta o 'HaltSignal' comum —
    e o próprio laço o trata como sempre tratou. Nenhum dos treze pontos
    que capturam 'halt' precisou mudar.
    """

    def __init__(self, rotulo, line=0, column=0):
        self.rotulo = rotulo
        self.line = line
        self.column = column
        super().__init__()


class SkipRotulado(ControlSignal):
    """'skip fora' — vai para a próxima volta do laço chamado 'fora'."""

    def __init__(self, rotulo, line=0, column=0):
        self.rotulo = rotulo
        self.line = line
        self.column = column
        super().__init__()


class YieldSignal(ControlSignal):
    """Internal signal for 'yield' (return)."""

    def __init__(self, value=None):
        self.value = value
        super().__init__()


class ChamadaDeCauda(ControlSignal):
    """'yield f(...)' onde 'f' e a propria acao — um salto, nao uma chamada.

    'yield' devolve e encerra. Se o que ele devolve e uma chamada a
    propria acao, nada mais acontece depois dela: o quadro atual so
    existe para repassar o resultado. Reusa-lo em vez de empilhar outro
    e o que permite recursao de acumulador sobre dado de qualquer
    tamanho, em vez de morrer no limite de mil.

    Deriva de 'ControlSignal', como 'yield' e 'halt': e desvio de fluxo,
    e 'monitor' nao pode engoli-lo.
    """

    #: Os campos NAO se chamam 'args'.
    #:
    #: 'BaseException' ja tem um 'args', e 'super().__init__()' o zera —
    #: os argumentos do salto sumiam entre uma volta e a seguinte, e o
    #: parametro chegava 'void' na segunda. O erro aparecia longe da
    #: causa: "unsupported operand for -: 'NoneType' and 'int'".
    def __init__(self, argumentos=None, nomeados=None):
        self.argumentos = argumentos if argumentos is not None else []
        self.nomeados = nomeados if nomeados is not None else {}
        super().__init__()
