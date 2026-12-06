"""
DataForge Linter — `dataforge lint`

Encontra o que compila mas provavelmente não é o que você quis dizer.
Não altera semântica e não repete o que o Type Checker já reporta: aqui moram
questões de higiene e estilo.

Regras
------
  unused-variable    variável atribuída e nunca lida
  unused-import      módulo importado com 'adopt' e nunca usado
  unused-parameter   parâmetro de ação nunca lido no corpo
  shadowed-name      nome local que esconde um de fora sem 'shadow'
  empty-block        bloco cujo corpo não faz nada
  magic-number       número solto repetido — provável constante
  long-action        ação com corpo muito longo
  deep-nesting       aninhamento profundo demais
  naming-convention  blueprint/record/enum fora de PascalCase, ação fora de snake_case
  redundant-else     'otherwise' depois de um ramo que sempre retorna
  double-negation    'not not x'
  comparison-to-bool x is yes / x is no
  todo-comment       comentário TODO/FIXME (informativo)
  windows-path       caminho do Windows entre aspas — as contrabarras viram escape
"""

import re

from . import ast_nodes as ast
from .typechecker import Diagnostic

LIMITE_LINHAS_ACAO = 60
LIMITE_ANINHAMENTO = 5
MIN_REPETICOES_MAGICAS = 5
NUMEROS_TOLERADOS = {0, 1, 2, 3, -1, -2, 10, 12, 24, 60, 100, 360, 1000}

# Métodos que o runtime chama pelo nome: a grafia é parte do contrato.
METODOS_ESPECIAIS = {
    "toString", "setup", "initiate",
    "add", "sub", "mul", "div", "mod", "pow", "floordiv",
}


class Linter:
    """Analisa estilo e higiene do código."""

    def __init__(self, filename="<stdin>", source="", ignorar=()):
        self.filename = filename
        self.source = source
        self.diagnostics = []
        self._profundidade = 0
        self._numeros = {}
        # Regras desligadas — vem de [lint] ignore no forge.toml.
        # Uma regra que nao serve ao projeto e pior que nenhuma: ensina
        # a ignorar a saida inteira.
        self.ignorar = set(ignorar or ())

    def warn(self, mensagem, node, hint="", code=""):
        if code and code in self.ignorar:
            return
        self.diagnostics.append(Diagnostic(
            'warning', mensagem, getattr(node, 'line', 0),
            getattr(node, 'column', 0), hint, code))

    # ── Entrada ────────────────────────────────────────────

    def lint(self, program):
        self._analisar_uso(program.body)
        self._checar_bloco(program.body, topo=True)
        for stmt in program.body:
            self._checar_expressoes(stmt)
        self._checar_numeros_magicos()
        self._checar_caminhos_de_windows()
        self._checar_comentarios()
        self._checar_heranca_antiga(program.body)
        self._checar_campo_sem_self(program.body)
        return sorted(self.diagnostics, key=lambda d: (d.line, d.column))

    def _checar_campo_sem_self(self, nos):
        """Um método que lê 'taxa' quando o objeto TEM um campo 'taxa'.

        Dentro de um método, um nome sem 'self.' é procurado como variável
        comum: se existir uma com o mesmo nome no topo do arquivo, é ela
        que vale, calada. 'yield self.saldo * taxa' usava a taxa de fora,
        e não a da conta — e o 'check' não dizia nada (achado escrevendo o
        capítulo de blueprints do livro).

        Só avisa quando as três coisas se juntam: o nome é campo do
        blueprint, é variável do topo, e não é parâmetro nem variável do
        método. Fora disso, o nome solto ou é local, ou não existe — e
        aí o 'check' já acusa.
        """
        def nomes_ligados(corpo):
            ligados = set()
            for no in self._todos_os_nos(corpo):
                if isinstance(no, ast.Assignment) and isinstance(no.target, ast.Identifier):
                    ligados.add(no.target.name)
                for campo in ("var", "variable"):
                    valor = getattr(no, campo, None)
                    if isinstance(valor, str):
                        ligados.add(valor)
                for valor in getattr(no, "vars", None) or []:
                    if isinstance(valor, str):
                        ligados.add(valor)
                for valor in getattr(no, "params", None) or []:
                    if isinstance(valor, str):
                        ligados.add(valor)
            return ligados

        globais = {n.target.name for n in nos
                   if isinstance(n, ast.Assignment) and isinstance(n.target, ast.Identifier)}
        globais |= {n.name for n in nos if isinstance(n, ast.SteadyDeclaration)}
        for bp in nos:
            if not isinstance(bp, ast.BlueprintDeclaration):
                continue
            campos = set(bp.constructor_params or [])
            campos |= {n.target.name for n in bp.body
                       if isinstance(n, ast.Assignment) and isinstance(n.target, ast.Identifier)}
            suspeitos = campos & globais
            if not suspeitos:
                continue
            for metodo in bp.body:
                if not isinstance(metodo, ast.ActionDeclaration):
                    continue
                locais = set(metodo.params or []) | nomes_ligados(metodo.body)
                avisados = set()
                for no in self._todos_os_nos(metodo.body):
                    if (isinstance(no, ast.Identifier) and no.name in suspeitos
                            and no.name not in locais and no.name not in avisados):
                        avisados.add(no.name)
                        aviso = (f"'{no.name}' here is the variable outside "
                                 f"the object, not the field of '{bp.name}'")
                        self.warn(
                            aviso,
                            no, f"Write 'self.{no.name}' to read the field",
                            "campo-sem-self")

    @staticmethod
    def _todos_os_nos(corpo):
        """Todos os nós de uma lista de instruções, em profundidade."""
        import dataclasses
        pilha = list(corpo)
        while pilha:
            no = pilha.pop()
            if not dataclasses.is_dataclass(no):
                continue
            yield no
            for campo in dataclasses.fields(no):
                valor = getattr(no, campo.name)
                if isinstance(valor, list):
                    pilha.extend(v for v in valor if dataclasses.is_dataclass(v))
                    pilha.extend(x for v in valor if isinstance(v, (tuple, list))
                                 for x in v if dataclasses.is_dataclass(x))
                elif isinstance(valor, dict):
                    pilha.extend(v for v in valor.values() if dataclasses.is_dataclass(v))
                elif dataclasses.is_dataclass(valor):
                    pilha.append(valor)

    def _checar_heranca_antiga(self, nos):
        """'blueprint Circulo(Forma):' herda — a forma antiga, que se lê
        igual aos parâmetros do construtor. Achado em três programas do
        repositório, escritos achando que os parênteses eram outra coisa."""
        for no in nos:
            if isinstance(no, ast.BlueprintDeclaration):
                if no.heranca_entre_parenteses:
                    nomes = ", ".join(no.parents)
                    self.warn(
                        f"'{no.name}({nomes})' herda pela forma antiga, entre "
                        f"parênteses, que se confunde com os parâmetros do "
                        f"construtor",
                        no,
                        f"escreva 'blueprint {no.name} extends {nomes}:' para "
                        f"um blueprint, ou 'with {nomes}' para um trait",
                        "heranca-entre-parenteses")
                self._checar_heranca_antiga(no.body)
            elif isinstance(no, ast.ActionDeclaration):
                self._checar_heranca_antiga(no.body)

    # ── Percurso ───────────────────────────────────────────

    def _checar_bloco(self, statements, topo=False, escopo_externo=None):
        """Percorre um bloco. A análise de uso acontece por ESCOPO, não por
        bloco: uma variável atribuída dentro de um 'given' pode muito bem ser
        lida depois, fora dele."""
        for stmt in statements:
            self._checar_statement(stmt, escopo_externo or set())

    def _analisar_uso(self, statements, rotulo=""):
        """Reporta atribuições e imports sem leitura dentro de um escopo.

        Um escopo é o topo do arquivo ou o corpo de uma ação: blocos aninhados
        (given, cycle, monitor) compartilham o escopo de quem os contém.
        """
        atribuidos = {}
        importados = {}
        lidos = set()

        def descer(nos):
            for node in nos:
                if node is None:
                    continue
                if isinstance(node, ast.Assignment) and isinstance(
                        node.target, ast.Identifier):
                    atribuidos.setdefault(node.target.name, node)
                elif isinstance(node, ast.AdoptStatement):
                    alias = node.alias or node.module.split('.')[-1]
                    importados[alias] = node
                elif isinstance(node, ast.DestructuringAssignment):
                    for nome, _ in node.targets:
                        atribuidos.setdefault(nome, node)
                elif isinstance(node, ast.RelayStatement) and not node.origem:
                    # Exportar é usar: o nome sai pelo 'relay' para quem
                    # adota o módulo. Sem isto, todo valor que um módulo
                    # exporta era acusado de "nunca lido" — o falso alarme
                    # no padrão mais comum de um módulo de dados.
                    lidos.update(str(n) for n in node.names)

                # Uma ação aninhada abre seu próprio escopo, mas o que ela lê
                # conta como leitura aqui (closures).
                if isinstance(node, ast.ActionDeclaration):
                    self._coletar_leituras(node, lidos)
                    continue
                if isinstance(node, (ast.BlueprintDeclaration, ast.RecordDeclaration,
                                     ast.EnumDeclaration, ast.TraitDeclaration)):
                    self._coletar_leituras(node, lidos)
                    continue

                self._coletar_leituras(node, lidos)
                for corpo in self._blocos_de(node):
                    descer(corpo)

        descer(statements)

        for nome, node in atribuidos.items():
            if nome.startswith('_') or nome in lidos:
                continue
            self.warn(f"Variable '{nome}' is assigned but never read", node,
                      f"Remove it, or rename it to '_{nome}' to say it is on purpose",
                      "unused-variable")

        for alias, node in importados.items():
            if alias not in lidos:
                self.warn(f"Module '{node.module}' is imported but never used", node,
                          "Remove the 'adopt' line", "unused-import")

    @staticmethod
    def _blocos_de(node):
        """Os corpos de bloco que um nó carrega (sem entrar em ações)."""
        saida = []
        for atributo in ('body', 'else_body', 'handle_body', 'ensure_body',
                         'otherwise_body', 'default_body', 'blocks'):
            # 'handle_body' continua na lista pelo 'retry', que tem uma
            # clausula so; o 'monitor' guarda as suas em 'handles'.
            corpo = getattr(node, atributo, None)
            if isinstance(corpo, list) and corpo and isinstance(corpo[0], ast.ASTNode):
                saida.append(corpo)
        for clausula in getattr(node, 'handles', []) or []:
            saida.append(clausula.body)
        for _, corpo in getattr(node, 'orif_blocks', []) or []:
            saida.append(corpo)
        for caso in getattr(node, 'points', []) or []:
            saida.append(caso[1] if isinstance(caso, tuple) else caso.body)
        return saida

    def _checar_statement(self, node, nomes_externos):
        if node is None:
            return

        if isinstance(node, ast.ActionDeclaration):
            self._checar_acao(node, nomes_externos)
            return

        if isinstance(node, (ast.BlueprintDeclaration, ast.RecordDeclaration,
                             ast.EnumDeclaration, ast.TraitDeclaration)):
            self._checar_nome_de_tipo(node)
            # TraitDeclaration guarda os métodos numa lista; record e enum,
            # num vault; blueprint usa 'body'.
            corpo = getattr(node, 'body', None)
            if corpo is None:
                corpo = getattr(node, 'methods', [])
            if isinstance(corpo, dict):
                corpo = list(corpo.values())
            if not isinstance(corpo, list):
                corpo = []
            self._descer(corpo or [], nomes_externos)
            return

        if isinstance(node, ast.GivenBlock):
            self._checar_vazio(node.body, node, "given")
            sempre_retorna = self._sempre_encerra(node.body)
            self._descer(node.body, nomes_externos)
            for _, corpo in node.orif_blocks:
                self._checar_vazio(corpo, node, "orif")
                self._descer(corpo, nomes_externos)
            if node.otherwise_body:
                if sempre_retorna and not node.orif_blocks:
                    self.warn(
                        "The 'otherwise' is redundant: the 'given' branch always ends",
                        node,
                        "Unindent the 'otherwise' body — it runs anyway",
                        "redundant-else")
                self._descer(node.otherwise_body, nomes_externos)
            return

        for atributo in ('body', 'else_body', 'handle_body', 'ensure_body',
                         'otherwise_body', 'default_body', 'blocks'):
            # 'handle_body' continua na lista pelo 'retry', que tem uma
            # clausula so; o 'monitor' guarda as suas em 'handles'.
            corpo = getattr(node, atributo, None)
            if isinstance(corpo, list) and corpo and isinstance(corpo[0], ast.ASTNode):
                self._descer(corpo, nomes_externos)

        if isinstance(node, ast.MatchBlock):
            for caso in node.points:
                corpo = caso[1] if isinstance(caso, tuple) else caso.body
                self._checar_vazio(corpo, node, "point")
                self._descer(corpo, nomes_externos)

        if isinstance(node, (ast.CycleFromTo, ast.CycleIn, ast.PersistBlock,
                             ast.PerformBlock)):
            self._checar_vazio(node.body, node, "loop")

    def _descer(self, corpo, nomes_externos):
        self._profundidade += 1
        if self._profundidade == LIMITE_ANINHAMENTO and corpo:
            self.warn(
                f"Nesting is {LIMITE_ANINHAMENTO} levels deep here", corpo[0],
                "Pull the inner part into its own action", "deep-nesting")
        try:
            self._checar_bloco(corpo, escopo_externo=nomes_externos)
        finally:
            self._profundidade -= 1

    def _checar_acao(self, node, nomes_externos):
        # Uma ação sem corpo é uma assinatura (trait ou método abstrato):
        # nada aqui se aplica a ela.
        e_assinatura = not node.body

        if (node.name not in METODOS_ESPECIAIS
                and not re.fullmatch(r"[a-z_][a-z0-9_]*|<lambda>|<async>", node.name)):
            self.warn(
                f"Action '{node.name}' does not follow snake_case", node,
                f"Rename it to '{self._para_snake(node.name)}'", "naming-convention")

        if e_assinatura:
            return

        lidos = set()
        for stmt in node.body:
            self._coletar_leituras(stmt, lidos)

        for param in node.params:
            if param.startswith('_') or param in ('self', 'this'):
                continue
            if param not in lidos:
                self.warn(
                    f"Parameter '{param}' of action '{node.name}' is never used",
                    node,
                    f"Remove it, or rename it to '_{param}'", "unused-parameter")

        for param in node.params:
            if param in nomes_externos:
                self.warn(
                    f"Parameter '{param}' hides an outer name", node,
                    "Rename the parameter to avoid confusion", "shadowed-name")

        linhas = self._extensao(node)
        if linhas > LIMITE_LINHAS_ACAO:
            self.warn(
                f"Action '{node.name}' has {linhas} lines", node,
                f"Split it: actions above {LIMITE_LINHAS_ACAO} lines are hard to follow",
                "long-action")

        self._checar_vazio(node.body, node, f"action '{node.name}'")
        self._analisar_uso(node.body, node.name)
        internos = set(nomes_externos) | set(node.params)
        self._descer(node.body, internos)

    def _checar_nome_de_tipo(self, node):
        rotulo = type(node).__name__.replace('Declaration', '').lower()
        if not re.fullmatch(r"[A-Z][A-Za-z0-9]*", node.name):
            self.warn(
                f"{rotulo.capitalize()} '{node.name}' does not follow PascalCase",
                node, f"Rename it to '{self._para_pascal(node.name)}'",
                "naming-convention")

    def _checar_vazio(self, corpo, node, rotulo):
        if corpo is not None and len(corpo) == 0:
            self.warn(f"Empty block in {rotulo}", node,
                      "Remove it, or add a comment saying why it is empty",
                      "empty-block")

    def _checar_expressoes(self, node, dentro_de_assert=False):
        """Varre a subárvore inteira procurando expressões suspeitas.

        Dentro de 'assert' as regras afrouxam: 'assert f(x) is yes' e valores
        literais são a forma normal de escrever uma expectativa.
        """
        if isinstance(node, ast.AssertStatement):
            dentro_de_assert = True
        for filho in self._filhos(node):
            if isinstance(filho, ast.NotOp) and isinstance(filho.operand, ast.NotOp):
                self.warn("Double negation: 'not not x'", filho,
                          "Drop both 'not' — the value is already boolean",
                          "double-negation")
            if (not dentro_de_assert and isinstance(filho, ast.ComparisonOp)
                    and filho.op in ('is', 'isnt')):
                for lado in (filho.left, filho.right):
                    if isinstance(lado, ast.BooleanLiteral):
                        forma = "yes" if lado.value else "no"
                        self.warn(
                            f"Comparing to '{forma}' is redundant", filho,
                            "Use the value directly (or 'not valor')",
                            "comparison-to-bool")
            if (not dentro_de_assert and isinstance(filho, ast.IntegerLiteral)
                    and filho.value not in NUMEROS_TOLERADOS):
                self._numeros.setdefault(filho.value, []).append(filho)
            self._checar_expressoes(filho, dentro_de_assert)

    def _checar_numeros_magicos(self):
        for valor, ocorrencias in self._numeros.items():
            if len(ocorrencias) >= MIN_REPETICOES_MAGICAS:
                self.warn(
                    f"The number {valor} appears {len(ocorrencias)} times", ocorrencias[0],
                    f"Name it: 'steady NOME := {valor}'", "magic-number")

    #: Uma contrabarra seguida de letra, dentro de texto entre aspas.
    #:
    #: Os escapes que a linguagem conhece sao 'n', 't', 'r', '0', a
    #: propria contrabarra e a aspa. Qualquer outra letra depois da
    #: contrabarra fica literal — e e justamente isso que faz o
    #: problema passar despercebido: metade do caminho sobrevive.
    #: So os que mudam o texto EM SILENCIO.
    #:
    #: A contrabarra dobrada fica de fora de proposito: quem escreveu
    #: '\\\\' ja sabe o que esta fazendo, e avisar ali seria um falso
    #: alarme que ensina a ignorar a regra.
    _ESCAPES = set("ntr0")

    #: Parece um caminho do Windows?
    _CAMINHO_WINDOWS = re.compile(r'^(?:[A-Za-z]:\\|\\\\[^\\])')

    def _checar_caminhos_de_windows(self):
        """Um caminho do Windows escrito entre aspas vira outra coisa.

        `"C:\\temp\\notas"` nao e o que esta escrito: `\\t` e uma
        tabulacao e `\\n` e uma quebra de linha, entao o texto chega ao
        programa como `C:<TAB>emp<NL>otas`. Nada reclama — o arquivo
        simplesmente nao e encontrado, e a mensagem fala do caminho
        deformado, que ninguem reconhece.

        Foi assim que um teste do Kiln caiu so no Windows: a pasta de
        templates entrava num literal, e `\\U` sobreviveu enquanto `\\n`
        nao.

        A barra normal funciona nos tres sistemas — inclusive no
        Windows, que aceita as duas.
        """
        for numero, linha in enumerate(self.source.split("\n"), start=1):
            # Comentario nao e texto; nao ha escape para processar ali.
            sem_comentario = re.split(r'(?<!:)//(?!\d)|(?<!\\)#', linha)[0]
            for achado in re.finditer(r'"((?:[^"\\\n]|\\.)*)"', sem_comentario):
                bruto = achado.group(1)
                if not self._CAMINHO_WINDOWS.match(bruto):
                    continue
                comidos = [c for i, c in enumerate(bruto)
                           if i and bruto[i - 1] == "\\" and c in self._ESCAPES
                           and (i < 2 or bruto[i - 2] != "\\")]
                if not comidos:
                    continue
                node = type('_N', (), {'line': numero,
                                       'column': achado.start() + 1})()
                lista = ", ".join(f"'\\{c}'" for c in comidos)
                eh = ("is an escape sequence" if len(comidos) == 1
                      else "are escape sequences")
                self.warn(
                    f"This looks like a Windows path, but {lista} {eh}, "
                    f"not part of a folder name.",
                    node,
                    "Use forward slashes — Windows accepts them too:\n"
                    "    " + bruto.replace("\\", "/") + "\n"
                    "or double each backslash.",
                    "windows-path")

    def _checar_comentarios(self):
        """Marcadores TODO/FIXME. Nao confundir com a palavra 'todo'.

        Em portugues, 'todo' e 'toda' abrem frases o tempo todo — e
        este repositorio escreve palavra em MAIUSCULA para enfatizar,
        entao "um '__len__' mudaria a verdade de TODO objeto que
        declara tamanho" virava uma pendencia. A maiuscula sozinha nao
        basta: o marcador precisa do **dois-pontos**, que e como todo
        mundo o escreve.

        E ele nao pode estar DENTRO de um texto. O exercicio 317
        demonstra um lint de brinquedo, e o codigo de exemplo dele —
        uma string com `// TODO: arrumar isto` — era lido como
        pendencia do proprio arquivo. Um lint que acusa o exemplo de
        outro lint e um lint que se ignora.
        """
        dentro_de_texto = self._linhas_de_texto()
        for numero, linha in enumerate(self.source.split("\n"), start=1):
            if numero in dentro_de_texto:
                continue
            achado = re.search(
                r"(?://|#)\s*(TODO|FIXME|XXX|HACK)\b(:)[ ]*(.*)", linha)
            if achado is None:
                achado = re.search(
                    r"(?://|#)\s*(todo|fixme|xxx|hack)(:)[ ]*(.*)",
                    linha, re.IGNORECASE)
            if achado:
                marca = achado.group(1).upper()
                resto = achado.group(3).strip()
                node = type('_N', (), {'line': numero, 'column': achado.start() + 1})()
                self.warn(f"{marca}: {resto}" if resto else f"{marca} comment", node,
                          "Track it in an issue, or resolve it", "todo-comment")

    def _linhas_de_texto(self):
        """As linhas cobertas por um literal de texto.

        Sai do LEXER, e nao de uma contagem de aspas: um apostrofo
        dentro de um comentario faria a contagem inverter e o resto do
        arquivo sumir da conferencia. Um arquivo que nao tokeniza
        devolve o conjunto vazio — este e um aviso, e nao pode ser o
        motivo de o lint falhar.
        """
        try:
            from .lexer import tokenize
            from .tokens import TokenType
            fichas = tokenize(self.source, self.filename)
        except Exception:                                    # noqa: BLE001
            return set()

        cobertas = set()
        for ficha in fichas:
            if ficha.type not in (TokenType.STRING, TokenType.INTERP_STRING):
                continue
            quantas = str(getattr(ficha, "value", "") or "").count("\n")
            for i in range(quantas + 1):
                cobertas.add(ficha.line + i)
        return cobertas

    # ── Utilidades ─────────────────────────────────────────

    @staticmethod
    def _filhos(node):
        if not isinstance(node, ast.ASTNode):
            return
        for campo, valor in vars(node).items():
            if campo in ('line', 'column'):
                continue
            if isinstance(valor, ast.ASTNode):
                yield valor
            elif isinstance(valor, list):
                for item in valor:
                    if isinstance(item, ast.ASTNode):
                        yield item
                    elif isinstance(item, tuple):
                        for sub in item:
                            if isinstance(sub, ast.ASTNode):
                                yield sub
            elif isinstance(valor, dict):
                for item in valor.values():
                    if isinstance(item, ast.ASTNode):
                        yield item

    def _coletar_leituras(self, node, destino):
        """Nomes lidos em qualquer lugar da subárvore."""
        if not isinstance(node, ast.ASTNode):
            return
        if isinstance(node, ast.Identifier):
            destino.add(node.name)
        if isinstance(node, ast.InterpolatedString):
            for tipo, conteudo in node.parts:
                if tipo == 'expr':
                    self._coletar_leituras(conteudo, destino)
                elif tipo == 'fmt':
                    # A parte com formato tambem le nomes. Sem isto, um
                    # 'adopt' usado so em '{M.pi():.2f}' seria acusado de
                    # nao usado — e falso alarme ensina a ignorar o lint
                    # inteiro.
                    self._coletar_leituras(conteudo[0], destino)
        if isinstance(node, (ast.SiftOperation, ast.MorphOperation,
                             ast.DistillOperation)):
            if getattr(node, 'func_ref', None):
                destino.add(node.func_ref)
        if isinstance(node, ast.MarkDecorator):
            # O nome de um decorador e TEXTO na arvore ('app.rota'), e
            # nao um Identifier — entao ele nao era visto como leitura.
            # O efeito era um falso alarme no padrao mais comum de quem
            # registra rotas: 'action registra(app)' com um
            # 'mark @app.rota(...)' dentro era acusado de nao usar
            # 'app'. Um falso alarme ensina a ignorar o lint inteiro.
            destino.add(str(node.name).split('.')[0])
        if isinstance(node, ast.MemberAccess) and isinstance(node.object, ast.Identifier):
            destino.add(node.object.name)
        # O alvo de uma atribuição simples não conta como leitura
        pular = None
        if isinstance(node, ast.Assignment) and isinstance(node.target, ast.Identifier):
            pular = node.target
        for filho in self._filhos(node):
            if filho is pular:
                continue
            self._coletar_leituras(filho, destino)

    @staticmethod
    def _sempre_encerra(corpo):
        return bool(corpo) and isinstance(
            corpo[-1], (ast.YieldStatement, ast.HaltStatement, ast.SkipStatement,
                        ast.TriggerStatement, ast.PropagateStatement))

    def _extensao(self, node):
        """Quantas linhas o corpo de uma acao ocupa.

        Nem todo no do AST tem linha preenchida — alguns nascem com 0.
        Um unico zero na conta puxava o minimo para o comeco do arquivo e
        transformava uma acao de duas linhas em 'has 197 lines'.
        """
        linhas = []

        def descer(n):
            linha = getattr(n, 'line', 0)
            if linha:
                linhas.append(linha)
            for filho in self._filhos(n):
                descer(filho)

        inicio = getattr(node, 'line', 0)
        if inicio:
            linhas.append(inicio)
        for stmt in node.body:
            descer(stmt)

        if not linhas:
            return 0
        return max(linhas) - min(linhas) + 1

    @staticmethod
    def _para_snake(nome):
        s = re.sub(r'(.)([A-Z][a-z]+)', r'\1_\2', nome)
        return re.sub(r'([a-z0-9])([A-Z])', r'\1_\2', s).lower()

    @staticmethod
    def _para_pascal(nome):
        return ''.join(p.capitalize() for p in re.split(r'[_\-\s]+', nome) if p)


#: Todas as regras, para validar o que se pede em [lint] ignore.
REGRAS = {
    "unused-variable", "unused-import", "unused-parameter", "shadowed-name",
    "empty-block", "magic-number", "long-action", "deep-nesting",
    "naming-convention", "redundant-else", "double-negation",
    "comparison-to-bool", "todo-comment", "windows-path",
    "heranca-entre-parenteses",
    "campo-sem-self",
}


def lint_program(program, filename="<stdin>", source="", ignorar=()):
    """Analisa estilo e higiene, devolvendo os avisos encontrados.

    'ignorar' desliga regras pelo nome — o que o forge.toml declara em
    [lint] ignore.
    """
    return Linter(filename, source, ignorar).lint(program)
