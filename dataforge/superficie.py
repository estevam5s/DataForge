# -*- coding: utf-8 -*-
"""O que um modulo local OFERECE — lido do arquivo, sem executa-lo.

O problema que isto resolve
---------------------------
O analisador declarava o apelido de um 'adopt' como "Module" e parava
ali. Consequencia, num projeto de 200 arquivos:

    adopt ./pedidos as P

    P.naoExisteMesmo()         # nao acusado
    P.criar(1, 2, 3)           # aridade errada, nao acusada
    P.Pedido("texto", "texto") # tipo errado, nao acusado
    p.zzz                      # campo inexistente, nao acusado

Ou seja: TODA chamada entre modulos era invisivel para a conferencia. E
num sistema grande a maioria das chamadas e entre modulos — num arquivo
de 40 linhas o erro aparece na primeira execucao; num de 200 arquivos,
aparece em producao.

O que e lido
------------
So o que 'relay' exporta, quando ha 'relay'. Um modulo que declara o que
exporta esta dizendo que o resto e interno, e acusar o uso de um nome
interno seria acusar o que o programa faz de certo — mas conferir
ARIDADE de quem foi exportado e sempre justo.

O que NAO e feito
-----------------
O arquivo nao e executado. Nada de 'adopt' recursivo com efeito
colateral, nada de ler banco, nada de subir servidor. So lexer e parser,
e so os nos de definicao do nivel de cima.

Por isso a superficie e conservadora: quando o arquivo nao compila, ou
quando o modulo exporta algo que sai de uma expressao (um 'relay' de
variavel calculada), ela devolve 'aberta = yes' e o analisador volta a
ficar calado. Um falso alarme e pior que um silencio.
"""

import os
import threading

from . import resolucao

#: caminho absoluto -> (mtime, Superficie). Um projeto de 200 arquivos
#: importa os mesmos vizinhos dezenas de vezes, e parsear de novo a cada
#: vez levaria o 'check' de meio segundo a mais de um minuto.
_CACHE = {}
_TRAVA = threading.RLock()

#: Ate onde a leitura desce. Um ciclo 'a -> b -> a' e legitimo em
#: DataForge (o interpretador o detecta em execucao); aqui ele so nao
#: pode virar recursao infinita.
PROFUNDIDADE = 4


class Membro:
    """Uma coisa que o modulo oferece."""

    __slots__ = ("nome", "especie", "minimo", "maximo", "campos", "linha",
                 "retorno", "parametros", "tipos")

    def __init__(self, nome, especie, minimo=0, maximo=None, campos=None,
                 linha=0, retorno="", parametros=(), tipos=None):
        self.nome = nome
        #: 'acao', 'record', 'blueprint', 'enum', 'trait', 'valor'
        self.especie = especie
        #: Quantos argumentos aceita. 'maximo = None' significa variadico.
        self.minimo = minimo
        self.maximo = maximo
        #: Para record e blueprint: os membros de instancia.
        self.campos = set(campos or ())
        self.linha = linha
        #: Os nomes dos parametros, na ordem, e o tipo de cada um que
        #: foi declarado.
        #:
        #: Sem eles, 'D.valor_de("texto")' — onde a acao declara
        #: 'n: Integer' — passava no 'check'. A aridade era conferida e
        #: o TIPO nao: a superficie sabia quantos argumentos, e nao o
        #: que cada um devia ser.
        self.parametros = tuple(parametros or ())
        self.tipos = dict(tipos or {})
        #: O tipo declarado em '-> Tipo', quando ha.
        #:
        #: Sem isto, o tipo se perdia na fronteira do modulo: uma acao
        #: que declara '-> Pedido' devolvia UNKNOWN, e
        #: 'P.criar(1, "Ana").clientte' — o campo errado, com o nome
        #: quase certo — passava no 'check'. No mesmo arquivo ele e
        #: acusado com sugestao; vindo de outro '.df', nao era.
        #:
        #: Num sistema de 200 arquivos a maioria das chamadas atravessa
        #: modulo, e era justamente ali que a conferencia calava.
        self.retorno = retorno or ""

    def aceita(self, quantos):
        if quantos < self.minimo:
            return False
        return self.maximo is None or quantos <= self.maximo

    def esperado(self):
        if self.maximo is None:
            return f"{self.minimo} ou mais"
        if self.minimo == self.maximo:
            return str(self.minimo)
        return f"{self.minimo} a {self.maximo}"

    def __repr__(self):
        return f"<{self.especie} {self.nome}>"


class Superficie:
    """O que um modulo oferece, e se podemos confiar na lista.

    `aberta` e a valvula: quando `yes`, o analisador nao acusa nada
    sobre este modulo. Ela liga sozinha no caso de o arquivo nao
    compilar, de a profundidade acabar, ou de o modulo reexportar algo
    que so existe em execucao.
    """

    __slots__ = ("membros", "aberta", "motivo", "caminho", "importa")

    def __init__(self, membros=None, aberta=False, motivo="", caminho="",
                 importa=None):
        self.membros = dict(membros or {})
        self.aberta = aberta
        self.motivo = motivo
        self.caminho = caminho
        #: Os caminhos absolutos que este arquivo adota. E com isto que
        #: o analisador acha ciclo sem executar nada.
        self.importa = list(importa or ())

    def tem(self, nome):
        return self.aberta or nome in self.membros

    def obter(self, nome):
        return self.membros.get(nome)

    def nomes(self):
        return sorted(self.membros)

    def __repr__(self):
        estado = "aberta" if self.aberta else f"{len(self.membros)} membro(s)"
        return f"<superficie {os.path.basename(self.caminho)} {estado}>"


ABERTA = Superficie(aberta=True, motivo="modulo nao lido")


def de_modulo(nome, arquivo, profundidade=PROFUNDIDADE, vistos=None):
    """A superficie do modulo que `nome` pede, visto de `arquivo`."""
    caminho = (resolucao.achar(nome, arquivo)
               or resolucao.achar_em_pacotes(nome, arquivo)
               or resolucao.achar_no_proprio_pacote(nome, arquivo))
    if caminho is None:
        return None            # nao e um modulo local — quem chama decide
    return de_arquivo(caminho, profundidade, vistos)


def de_modulo_padrao(nome, modulo):
    """A superficie de um modulo da BIBLIOTECA.

    Ela e a mais confiavel de todas: o modulo esta carregado, e a lista
    de simbolos e o proprio dicionario — nao ha heuristica nenhuma.

    A aridade sai de 'inspect'. Quando ela nao da para saber — um
    'staticmethod' embrulhado, um 'lambda' com '*args' — o membro fica
    VARIADICO, e o analisador nao cobra contagem. Cobrar uma aridade
    adivinhada daria falso alarme, que e pior que silencio.
    """
    import inspect

    membros = {}
    for chave, valor in modulo.items():
        if chave.startswith("__"):
            continue
        minimo, maximo = _aridade_de(valor, inspect)
        especie = "acao" if callable(valor) else "valor"
        membros[chave] = Membro(chave, especie, minimo, maximo)
    return Superficie(membros, caminho=f"<{nome}>")


def _aridade_de(valor, inspect):
    """(minimo, maximo) de um simbolo da biblioteca.

    O primeiro parametro de muitas funcoes da stdlib e o objeto que
    recebe a chamada — 'Banco.insert(db, …)' —, e ele conta como
    argumento normal para quem escreve DataForge. Nao ha ajuste a fazer.
    """
    if not callable(valor):
        return 0, None
    try:
        assinatura = inspect.signature(valor)
    except (TypeError, ValueError):
        return 0, None

    minimo = 0
    maximo = 0
    for parametro in assinatura.parameters.values():
        if parametro.kind in (parametro.VAR_POSITIONAL,
                              parametro.VAR_KEYWORD):
            return minimo, None        # variadico: nao cobra teto
        maximo += 1
        if parametro.default is parametro.empty:
            minimo += 1
    return minimo, maximo


def de_arquivo(caminho, profundidade=PROFUNDIDADE, vistos=None):
    """A superficie de um .df, do cache quando possivel."""
    caminho = os.path.abspath(caminho)
    vistos = vistos or set()

    if caminho in vistos:
        # Ciclo. Devolver aberta em vez de vazia: o modulo existe, so
        # nao sabemos o que ele tem sem entrar em loop.
        return Superficie(aberta=True, motivo="ciclo de import",
                          caminho=caminho)
    if profundidade <= 0:
        return Superficie(aberta=True, motivo="profundidade esgotada",
                          caminho=caminho)

    try:
        marca = os.path.getmtime(caminho)
    except OSError:
        return Superficie(aberta=True, motivo="arquivo ilegivel",
                          caminho=caminho)

    with _TRAVA:
        guardado = _CACHE.get(caminho)
        if guardado is not None and guardado[0] == marca:
            return guardado[1]

    superficie = _ler(caminho, profundidade, vistos | {caminho})
    with _TRAVA:
        _CACHE[caminho] = (marca, superficie)
    return superficie


def limpar_cache():
    """Para o LSP, que reanalisa o arquivo a cada tecla."""
    with _TRAVA:
        _CACHE.clear()


def _ler(caminho, profundidade, vistos):
    from .lexer import tokenize
    from .parser import parse

    try:
        with open(caminho, encoding="utf-8") as f:
            fonte = f.read()
        programa = parse(tokenize(fonte, caminho), caminho)
    except Exception:                             # noqa: BLE001
        # Um arquivo que nao compila e problema DELE, e o 'check' sobre
        # ele vai dizer isso. Aqui, calar: acusar o uso de um simbolo
        # porque o outro arquivo esta quebrado seria culpar o inocente.
        return Superficie(aberta=True, motivo="nao compila",
                          caminho=caminho)

    definidos = {}
    exportados = []
    importados = []
    reexporta_calculado = False

    for stmt in getattr(programa, "body", []) or []:
        tipo = type(stmt).__name__

        if tipo == "ActionDeclaration":
            definidos[stmt.name] = _de_acao(stmt)
        elif tipo == "RecordDeclaration":
            definidos[stmt.name] = _de_record(stmt)
        elif tipo == "BlueprintDeclaration":
            definidos[stmt.name] = _de_blueprint(stmt)
        elif tipo == "EnumDeclaration":
            # 'members' e uma LISTA DE PARES (nome, valor_expr|None), e
            # nao um dicionario: 'list(...)' devolvia os pares, e um par
            # com valor traz um no da arvore dentro — que nao e
            # hashavel, e 'set(campos)' estourava com um traceback do
            # Python em cima de 'dataforge check'. 'methods' e dict, e
            # ali 'list' ja da os nomes.
            definidos[stmt.name] = Membro(
                stmt.name, "enum", 1, 1,
                campos=(_nomes_de_pares(getattr(stmt, "members", ()))
                        + list(getattr(stmt, "methods", {}) or {})),
                linha=getattr(stmt, "line", 0))
        elif tipo == "TraitDeclaration":
            definidos[stmt.name] = Membro(
                stmt.name, "trait", 0, None,
                linha=getattr(stmt, "line", 0))
        elif tipo == "ContractDeclaration":
            # Um contrato atravessa o 'adopt' como TIPO: 'repo: M.Repositorio'
            # e 'with M.Repositorio' precisam dele. Sem este ramo o nome
            # caia no "relay de algo que este leitor nao viu", e o
            # analisador calava sobre o modulo inteiro.
            definidos[stmt.name] = Membro(
                stmt.name, "trait", 0, 0,
                campos=[m.name for m in getattr(stmt, "members", ()) or ()],
                linha=getattr(stmt, "line", 0))
        elif tipo == "SteadyDeclaration":
            # Uma constante do topo e um membro como qualquer outro.
            #
            # Este ramo NAO existia, e a falta nao dava erro: ela fazia
            # 'relay somar, VERSAO' cair no ramo "relay de um nome que
            # este leitor nao viu", que devolve 'aberta = yes' — a
            # valvula que faz o analisador CALAR sobre o modulo inteiro.
            #
            # Uma linha banal — exportar a versao do modulo — desligava,
            # de uma vez, a checagem de membro inexistente, de aridade e
            # de tipo para todas as chamadas aquele arquivo. E com o
            # 'check' respondendo "sem erros", que e o pior jeito de
            # falhar que este analisador tem: ele nao erra, ele cala.
            nome = getattr(stmt, "name", None)
            if nome:
                definidos.setdefault(nome, Membro(
                    nome, "valor", 0, None,
                    linha=getattr(stmt, "line", 0)))
        elif tipo in ("TypeDeclaration", "TraitDeclaration"):
            # 'type Id := Integer' e 'trait Forma' sao nomes do topo como
            # quaisquer outros. Sem este ramo, 'relay Id' caia em "relay de
            # um nome que nao vi" e abria a superficie INTEIRA — o analisador
            # calava sobre todo o modulo por causa de um alias.
            nome = getattr(stmt, "name", None) or getattr(stmt, "nome", None)
            if nome:
                definidos.setdefault(nome, Membro(
                    nome, "tipo" if tipo == "TypeDeclaration" else "trait", 0, 0,
                    linha=getattr(stmt, "line", 0)))
        elif tipo == "Assignment":
            nome = _nome_do_alvo(stmt)
            if nome:
                # Uma variavel do nivel de cima e um valor, e chamar um
                # valor pode ser legitimo (um lambda). Variadico.
                definidos.setdefault(nome, Membro(
                    nome, "valor", 0, None,
                    linha=getattr(stmt, "line", 0)))
        elif tipo == "RelayStatement":
            if getattr(stmt, "origem", None):
                # 'relay from ./outro' e 'relay {a, b as c} from ./outro':
                # a superficie do outro arquivo e lida e os nomes passam
                # adiante. Abrir aqui (calar) faria toda fachada — o
                # index.df de uma biblioteca — desligar a conferencia de
                # quem a usa.
                outra = _superficie_de(stmt.origem, caminho, profundidade, vistos)
                if outra is None or outra.aberta:
                    reexporta_calculado = True
                else:
                    sel = getattr(stmt, "selecao", None)
                    pares = sel if sel else [(n, n) for n in outra.nomes()]
                    for original, exportado in pares:
                        membro = outra.obter(original)
                        if membro is None:
                            reexporta_calculado = True
                            continue
                        if exportado != original:
                            membro = Membro(exportado, membro.especie, membro.minimo,
                                            membro.maximo, membro.campos, membro.linha,
                                            membro.retorno, membro.parametros, membro.tipos)
                        definidos[exportado] = membro
                        exportados.append(exportado)
            apelidos = getattr(stmt, "apelidos", None) or {}
            for nome in getattr(stmt, "names", []) or []:
                if nome in apelidos:
                    for exportado in apelidos[nome]:
                        exportados.append((nome, exportado))
                else:
                    exportados.append(nome)
        elif tipo == "AdoptStatement":
            alvo = _modulo_local(getattr(stmt, "module", ""), caminho)
            if alvo:
                importados.append(alvo)
            # 'adopt ./x as X' + 'relay X' reexporta um modulo inteiro.
            alias = getattr(stmt, "alias", None)
            if not alias:
                bruto = str(getattr(stmt, "module", ""))
                alias = bruto.replace("\\", "/").rstrip("/").split("/")[-1]
                alias = alias.split(".")[-1] if "." in alias else alias
            if alias:
                definidos.setdefault(alias, Membro(alias, "valor", 0, None))
            if getattr(stmt, "tudo", False):
                # 'adopt * from ./m' traz os nomes de m para o topo deste
                # arquivo — e e assim que eles podem sair num 'relay'.
                outra = _superficie_de(stmt.module, caminho, profundidade, vistos)
                if outra is not None and not outra.aberta:
                    for n in outra.nomes():
                        definidos.setdefault(n, outra.obter(n))
            for par in (getattr(stmt, "selection", None) or []):
                apelido = par[1] if isinstance(par, (list, tuple)) else par
                definidos.setdefault(apelido, Membro(apelido, "valor",
                                                     0, None))

    if exportados:
        membros = {}
        for nome in exportados:
            exportado = nome
            if isinstance(nome, tuple):      # 'relay local as exportado'
                nome, exportado = nome
            achado = definidos.get(nome)
            if achado is None:
                # 'relay' de algo que este leitor nao viu — um nome que
                # nasce dentro de um 'given', de um laco, de um
                # 'monitor'. Existe em execucao e nao aqui.
                reexporta_calculado = True
                continue
            if exportado != nome:
                achado = Membro(exportado, achado.especie, achado.minimo,
                                achado.maximo, achado.campos, achado.linha,
                                achado.retorno, achado.parametros, achado.tipos)
            membros[exportado] = achado
        if reexporta_calculado:
            return Superficie(membros, aberta=True,
                              motivo="relay de nome calculado",
                              caminho=caminho, importa=importados)
        return Superficie(membros, caminho=caminho, importa=importados)

    # Sem 'relay', tudo o que e do nivel de cima esta visivel — e como o
    # interpretador se comporta.
    return Superficie(definidos, caminho=caminho, importa=importados)


def _superficie_de(nome, de_onde, profundidade, vistos):
    """A superficie de um modulo pedido de dentro de outro arquivo."""
    from .stdlib import get_module
    padrao = get_module(str(nome))
    if padrao is not None:
        return de_modulo_padrao(str(nome), padrao)
    alvo = _modulo_local(nome, de_onde)
    if not alvo or alvo in vistos:
        return None
    return de_arquivo(alvo, profundidade - 1, vistos)


def _modulo_local(nome, de_onde):
    """O caminho absoluto de um 'adopt', quando ele e um arquivo local."""
    if not nome or str(nome).startswith("Python."):
        return None
    from .stdlib import get_module
    if get_module(str(nome)) is not None:
        return None
    alvo = (resolucao.achar(nome, de_onde)
            or resolucao.achar_em_pacotes(nome, de_onde)
            or resolucao.achar_no_proprio_pacote(nome, de_onde))
    return os.path.abspath(alvo) if alvo else None


def ciclo_a_partir_de(caminho, limite=40):
    """O ciclo de import que comeca e volta neste arquivo, ou None.

    Devolve a CADEIA — ['a.df', 'b.df', 'a.df'] — e nao so um sim ou
    nao: um ciclo de quatro arquivos e impossivel de quebrar sem saber
    por onde ele passa.

    Um ciclo estoura em EXECUCAO, no primeiro 'adopt'. Achar isso antes
    de rodar e exatamente o trabalho do analisador, e ele nao fazia:
    'dataforge check' passava limpo num projeto que nao sobe.

    O limite existe para o caso de um grafo enorme; ele e generoso o
    bastante para nunca esconder um ciclo real de projeto.
    """
    inicio = os.path.abspath(caminho)
    # Busca em largura: o ciclo mais CURTO primeiro, que e o mais facil
    # de quebrar — e o que a mensagem deve mostrar.
    fila = [[inicio]]
    vistos = set()
    passos = 0
    while fila and passos < limite:
        passos += 1
        cadeia = fila.pop(0)
        atual = cadeia[-1]
        superficie = de_arquivo(atual)
        for vizinho in superficie.importa:
            if vizinho == inicio:
                return cadeia + [vizinho]
            if vizinho in vistos:
                continue
            vistos.add(vizinho)
            fila.append(cadeia + [vizinho])
    return None


def _nomes_de_pares(pares):
    """Os nomes de uma lista de pares (nome, valor).

    Vale para 'enum': o parser guarda os membros como pares, e nem
    todo par tem valor. Aceita tambem um dicionario e um nome solto,
    porque nao vale estourar aqui — esta funcao roda dentro de um
    'check', e um traceback do Python num analisador estatico e pior
    que qualquer imprecisao no resultado.
    """
    saida = []
    for item in (pares or ()):
        if isinstance(item, str):
            saida.append(item)
        elif isinstance(item, (tuple, list)) and item:
            saida.append(str(item[0]))
    return saida


def _tipos_sem_genericos(stmt):
    """Os tipos dos parâmetros, com cada '<T>' trocado pelo que ele promete.

    'T extends Number' atravessa como 'Number', que é o que o outro
    arquivo pode cobrar. Um 'T' sem limite SAI da tabela: levado como
    nome, ele virava um tipo que o arquivo de quem chama não conhece, e o
    melhor que a conferência podia fazer era calar por acaso.
    """
    genericos = set(getattr(stmt, "type_params", None) or ())
    limites = getattr(stmt, "type_bounds", None) or {}
    saida = {}
    for nome, tipo in (getattr(stmt, "param_types", {}) or {}).items():
        if tipo in genericos:
            if limites.get(tipo):
                saida[nome] = limites[tipo]
            continue
        saida[nome] = tipo
    return saida


def _de_acao(stmt):
    """`params` e uma lista de nomes; `defaults`, um vault por nome.

    O rest chega como um nome com prefixo '...' — e o que o parser
    produz para `action f(a, ...resto)`.
    """
    parametros = [str(p) for p in (getattr(stmt, "params", []) or [])]
    padroes = getattr(stmt, "defaults", {}) or {}
    variadico = any(p.startswith("...") for p in parametros)
    fixos = [p for p in parametros if not p.startswith("...")]
    obrigatorios = sum(1 for p in fixos if p not in padroes)
    return Membro(stmt.name, "acao", obrigatorios,
                  None if variadico else len(fixos),
                  linha=getattr(stmt, "line", 0),
                  retorno=str(getattr(stmt, "return_type", "") or ""),
                  parametros=fixos,
                  tipos=_tipos_sem_genericos(stmt))


def _de_record(stmt):
    """`fields` e uma lista de tuplas `(nome, tipo, padrao)`."""
    campos = [f[0] if isinstance(f, (list, tuple)) else getattr(f, "name", f)
              for f in (getattr(stmt, "fields", []) or [])]
    metodos = list(getattr(stmt, "methods", {}) or {})
    # Um record aceita os campos posicionalmente ou por nome, e todos
    # podem ter padrao: o minimo e zero.
    return Membro(stmt.name, "record", 0, len(campos),
                  campos=list(campos) + metodos,
                  linha=getattr(stmt, "line", 0))


def _de_blueprint(stmt):
    """Os metodos de um blueprint moram no `body`, nao num vault."""
    parametros = [str(p) for p in
                  (getattr(stmt, "constructor_params", []) or [])]
    metodos = {}
    membros = set(parametros)
    dinamico = bool(getattr(stmt, "metaclass", ""))
    sobrecarregado = set()
    for filho in (getattr(stmt, "body", []) or []):
        nome = getattr(filho, "name", None)
        if nome:
            membros.add(nome)
            if type(filho).__name__ == "ActionDeclaration":
                metodos[nome] = filho
                if getattr(filho, "is_overload", False):
                    sobrecarregado.add(nome)
                if nome in ("__getattr__", "__getattribute__"):
                    dinamico = True
        elif type(filho).__name__ == "Assignment" and \
                type(getattr(filho, "target", None)).__name__ == "Identifier":
            # 'porta := 80' solto no corpo e campo, como no analisador
            membros.add(filho.target.name)
    for campo in (getattr(stmt, "fields_decl", []) or []):
        membros.add(campo[0] if isinstance(campo, (list, tuple))
                    else getattr(campo, "name", campo))

    # Se ele herda de algo, a lista de membros nao esta fechada: a mae
    # pode estar em outro arquivo, e a regra de "calar quando a mae nao
    # foi vista" ja existe no analisador de instancia.
    herda = bool(getattr(stmt, "parents", None) or
                 getattr(stmt, "traits", None)) or dinamico

    setup = metodos.get("setup") or metodos.get("initiate")
    if setup is not None and setup.name in sobrecarregado:
        minimo, maximo = 0, None
    elif parametros:
        padroes = getattr(stmt, "constructor_defaults", None) or {}
        minimo, maximo = 0, len(parametros)
        if padroes and not setup:
            maximo = len(parametros)
    elif setup is not None:
        acao = _de_acao(setup)
        minimo, maximo = acao.minimo, acao.maximo
    else:
        minimo, maximo = 0, 0

    return Membro(stmt.name, "blueprint", minimo, maximo,
                  # Conjunto vazio quando herda: significa "nao sei", e
                  # quem consulta trata assim.
                  campos=set() if herda else membros,
                  linha=getattr(stmt, "line", 0))


def _nome_do_alvo(stmt):
    alvo = getattr(stmt, "target", None)
    if alvo is None:
        return None
    if isinstance(alvo, str):
        return alvo
    return getattr(alvo, "name", None)
