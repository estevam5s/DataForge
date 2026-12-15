"""
DataForge Standard Library
Module registry and loader.
"""

class _Preguica:
    """Um módulo da biblioteca que só é importado quando alguém o pede.

    A partida importava os 92 de uma vez — asyncio, o cliente HTTP, a
    Vitrine inteira —, e um programa que só imprime '1' pagava ~60 ms
    por isso antes da primeira linha. Agora o registro guarda ESTE
    marcador, e o import acontece no primeiro 'adopt' que precisa dele.

    Chamar o marcador é chamar a classe: quem fazia 'ArcaneIO()' continua
    fazendo. Um marcador por nome, para a identidade continuar separando
    os módulos em '_canonicos'.
    """

    __slots__ = ("modulo", "nome", "_classe")

    def __init__(self, modulo, nome):
        self.modulo = modulo
        self.nome = nome
        self._classe = None

    def carregar(self):
        classe = self._classe
        if classe is None:
            import importlib
            classe = getattr(importlib.import_module(self.modulo, __name__),
                             self.nome)
            self._classe = classe
        return classe

    def __call__(self, *args, **kwargs):
        return self.carregar()(*args, **kwargs)

    def __repr__(self):
        return f"<módulo preguiçoso {self.nome}>"



ArcaneIO = _Preguica('.arcane_io', 'ArcaneIO')
ArcaneMath = _Preguica('.arcane_math', 'ArcaneMath')
ArcaneWeb = _Preguica('.arcane_web', 'ArcaneWeb')
ArcaneCortex = _Preguica('.arcane_cortex', 'ArcaneCortex')
ArcaneData = _Preguica('.arcane_data', 'ArcaneData')
ArcaneRegex = _Preguica('.arcane_regex', 'ArcaneRegex')
ArcaneTest = _Preguica('.arcane_test', 'ArcaneTest')
ArcaneFunctional = _Preguica('.arcane_functional', 'ArcaneFunctional')
ArcaneAsync = _Preguica('.arcane_async', 'ArcaneAsync')
ArcaneText = _Preguica('.arcane_text', 'ArcaneText')
ArcaneAnalytics = _Preguica('.arcane_analytics', 'ArcaneAnalytics')
ArcaneDatabase = _Preguica('.arcane_database', 'ArcaneDatabase')
ArcaneHttp = _Preguica('.arcane_http', 'ArcaneHttp')
ArcaneTime = _Preguica('.arcane_time', 'ArcaneTime')
ArcaneOS = _Preguica('.arcane_os', 'ArcaneOS')
ArcaneProcess = _Preguica('.arcane_process', 'ArcaneProcess')
ArcaneLogging = _Preguica('.arcane_logging', 'ArcaneLogging')
ArcaneCrypto = _Preguica('.arcane_crypto', 'ArcaneCrypto')
ArcaneCollections = _Preguica('.arcane_collections', 'ArcaneCollections')
ArcaneSerialization = _Preguica('.arcane_serialization', 'ArcaneSerialization')
ArcaneKiln = _Preguica('.kiln', 'ArcaneKiln')
ArcaneExcel = _Preguica('.arcane_excel', 'ArcaneExcel')
ArcaneMeta = _Preguica('.arcane_meta', 'ArcaneMeta')
ArcaneCrucible = _Preguica('.crucible', 'ArcaneCrucible')
ArcaneForge = _Preguica('.forge', 'ArcaneForge')
ArcaneColecoesEsp = _Preguica('.arcane_colecoes_esp', 'ArcaneCollections')
ArcaneIter = _Preguica('.arcane_iter', 'ArcaneIter')
ArcaneColor = _Preguica('.arcane_cor', 'ArcaneColor')
ArcaneConcurrent = _Preguica('.arcane_paralelo', 'ArcaneConcurrent')
ArcaneArchive = _Preguica('.arcane_arquivo_seguro', 'ArcaneArchive')
ArcaneCofre = _Preguica('.arcane_arquivo_seguro', 'ArcaneCofre')
ArcaneSeguranca = _Preguica('.arcane_seguranca', 'ArcaneSeguranca')
ArcanePolitica = _Preguica('.arcane_politica', 'ArcanePolitica')
ArcaneChaves = _Preguica('.arcane_chaves', 'ArcaneChaves')
ArcaneDeteccao = _Preguica('.arcane_deteccao', 'ArcaneDeteccao')
ArcaneGitHub = _Preguica('.arcane_github', 'ArcaneGitHub')
ArcaneZynio = _Preguica('.arcane_zynio', 'ArcaneZynio')
ArcaneGramatica = _Preguica('.arcane_gramatica', 'ArcaneGramatica')
ArcanePrivacidade = _Preguica('.arcane_privacidade', 'ArcanePrivacidade')
ArcaneIntegridade = _Preguica('.arcane_integridade', 'ArcaneIntegridade')
ArcaneEvolucao = _Preguica('.arcane_evolucao', 'ArcaneEvolucao')
ArcaneAlgoritmos = _Preguica('.arcane_algoritmos', 'ArcaneAlgoritmos')
ArcanePipeline = _Preguica('.arcane_pipeline', 'ArcanePipeline')
ArcaneQualidade = _Preguica('.arcane_qualidade', 'ArcaneQualidade')
ArcaneLago = _Preguica('.arcane_lago', 'ArcaneLago')
ArcaneQuadro = _Preguica('.arcane_quadro', 'ArcaneQuadro')
ArcaneStream = _Preguica('.arcane_fluxo', 'ArcaneStream')
ArcaneObservar = _Preguica('.arcane_observar', 'ArcaneObservar')
ArcanePonte = _Preguica('.arcane_ponte', 'ArcanePonte')
ArcaneDecimal = _Preguica('.arcane_decimal', 'ArcaneDecimal')
ArcaneAPI = _Preguica('.arcane_api', 'ArcaneAPI')
ArcaneBytes = _Preguica('.arcane_bytes', 'ArcaneBytes')
ArcaneUrl = _Preguica('.arcane_url', 'ArcaneUrl')
ArcaneCli = _Preguica('.arcane_cli', 'ArcaneCli')
ArcaneEmail = _Preguica('.arcane_email', 'ArcaneEmail')
ArcaneBench = _Preguica('.arcane_bench', 'ArcaneBench')
ArcaneEventos = _Preguica('.arcane_eventos', 'ArcaneEventos')
ArcaneC = _Preguica('.arcane_c', 'ArcaneC')
ArcaneInterop = _Preguica('.arcane_interop', 'ArcaneInterop')
ArcaneJS = _Preguica('.arcane_interop', 'ArcaneJS')
ArcaneDsl = _Preguica('.arcane_dsl', 'ArcaneDsl')
ArcaneCompilador = _Preguica('.arcane_compilador', 'ArcaneCompilador')
ArcaneAbi = _Preguica('.arcane_abi', 'ArcaneAbi')
ArcaneAlvo = _Preguica('.arcane_alvo', 'ArcaneAlvo')
ArcaneEcossistema = _Preguica('.arcane_ecossistema', 'ArcaneEcossistema')
ArcanePrincipios = _Preguica('.arcane_principios', 'ArcanePrincipios')
ArcanePercurso = _Preguica('.arcane_percurso', 'ArcanePercurso')
ArcaneCapacidade = _Preguica('.arcane_capacidade', 'ArcaneCapacidade')
ArcaneInicio = _Preguica('.arcane_inicio', 'ArcaneInicio')
ArcaneLaco = _Preguica('.arcane_laco', 'ArcaneLaco')
ArcanePerfil = _Preguica('.arcane_perfil', 'ArcanePerfil')
ArcaneMacro = _Preguica('.arcane_macro', 'ArcaneMacro')
ArcanePosse = _Preguica('.arcane_posse', 'ArcanePosse')
ArcaneResultado = _Preguica('.arcane_resultado', 'ArcaneResultado')
ArcaneStm = _Preguica('.arcane_stm', 'ArcaneStm')
ArcaneTipos = _Preguica('.arcane_tipos', 'ArcaneTipos')
ArcaneHtml = _Preguica('.arcane_html', 'ArcaneHtml')
ArcaneIoT = _Preguica('.arcane_iot', 'ArcaneIoT')
ArcaneJanela = _Preguica('.arcane_janela', 'ArcaneJanela')
ArcaneBigorna = _Preguica('.arcane_bigorna', 'ArcaneBigorna')
ArcaneBrasa = _Preguica('.arcane_brasa', 'ArcaneBrasa')
ArcaneRede = _Preguica('.arcane_rede', 'ArcaneRede')
ArcaneLavra = _Preguica('.lavra', 'ArcaneLavra')
ArcaneVitrine = _Preguica('.vitrine', 'ArcaneVitrine')
ArcaneMalha = _Preguica('.arcane_malha', 'ArcaneMalha')
ArcaneTelegram = _Preguica('.arcane_telegram', 'ArcaneTelegram')
ArcaneReativo = _Preguica('.arcane_reativo', 'ArcaneReativo')
ArcaneDominio = _Preguica('.arcane_dominio', 'ArcaneDominio')
ArcaneEstrutura = _Preguica('.arcane_estrutura', 'ArcaneEstrutura')
ArcaneReflexo = _Preguica('.arcane_reflexo', 'ArcaneReflexo')
ArcaneObjetos = _Preguica('.arcane_objetos', 'ArcaneObjetos')
ArcaneInjecao = _Preguica('.arcane_injecao', 'ArcaneInjecao')
ArcanePadroes = _Preguica('.arcane_padroes', 'ArcanePadroes')
ArcaneMemoria = _Preguica('.arcane_memoria', 'ArcaneMemoria')

_MODULES = {
    "Arcane.IO": ArcaneIO,
    "Arcane.Math": ArcaneMath,
    "Arcane.Web": ArcaneWeb,
    "Arcane.Cortex": ArcaneCortex,
    "Arcane.Data": ArcaneData,
    "Arcane.Regex": ArcaneRegex,
    "Arcane.Test": ArcaneTest,
    "Arcane.Functional": ArcaneFunctional,
    "Arcane.Async": ArcaneAsync,
    "Arcane.Text": ArcaneText,
    "IO": ArcaneIO,
    "Math": ArcaneMath,
    "Web": ArcaneWeb,
    "Cortex": ArcaneCortex,
    "Data": ArcaneData,
    "Regex": ArcaneRegex,
    "Test": ArcaneTest,
    "Functional": ArcaneFunctional,
    "Async": ArcaneAsync,
    "Text": ArcaneText,
    "Arcane.Analytics": ArcaneAnalytics,
    "Arcane.Database": ArcaneDatabase,
    "Analytics": ArcaneAnalytics,
    "Database": ArcaneDatabase,
    "DB": ArcaneDatabase,
    "Arcane.Http": ArcaneHttp,
    "Http": ArcaneHttp,
    "Server": ArcaneHttp,
    "Network": ArcaneWeb,

    # ── DataForge 4.0 ──
    "Arcane.Time": ArcaneTime,
    "Time": ArcaneTime,
    "Arcane.OS": ArcaneOS,
    "OS": ArcaneOS,
    "Arcane.Process": ArcaneProcess,
    "Process": ArcaneProcess,
    "Arcane.Logging": ArcaneLogging,
    "Logging": ArcaneLogging,
    "Log": ArcaneLogging,
    "Arcane.Crypto": ArcaneCrypto,
    "Crypto": ArcaneCrypto,
    "Arcane.Seguranca": ArcaneSeguranca,
    "Arcane.Politica": ArcanePolitica,
    "Politica": ArcanePolitica,
    "Policy": ArcanePolitica,
    "Arcane.Chaves": ArcaneChaves,
    "Chaves": ArcaneChaves,
    "Keys": ArcaneChaves,
    "Arcane.Deteccao": ArcaneDeteccao,
    "Deteccao": ArcaneDeteccao,
    "Detection": ArcaneDeteccao,
    "Arcane.GitHub": ArcaneGitHub,
    "GitHub": ArcaneGitHub,
    # ── Zynio — o escritório pela API ──
    "Arcane.Zynio": ArcaneZynio,
    "Zynio": ArcaneZynio,
    "Arcane.Gramatica": ArcaneGramatica,
    "Gramatica": ArcaneGramatica,
    "Grammar": ArcaneGramatica,
    "Arcane.Privacidade": ArcanePrivacidade,
    "Privacidade": ArcanePrivacidade,
    "Privacy": ArcanePrivacidade,
    "Arcane.Integridade": ArcaneIntegridade,
    "Integridade": ArcaneIntegridade,
    "Integrity": ArcaneIntegridade,
    "Arcane.Evolucao": ArcaneEvolucao,
    "Evolucao": ArcaneEvolucao,
    "Deprecation": ArcaneEvolucao,
    "Arcane.Algoritmos": ArcaneAlgoritmos,
    "Algoritmos": ArcaneAlgoritmos,
    "Algorithms": ArcaneAlgoritmos,
    "Seguranca": ArcaneSeguranca,
    "Security": ArcaneSeguranca,
    "Arcane.Collections": ArcaneCollections,
    "Collections": ArcaneCollections,
    "Arcane.Serialization": ArcaneSerialization,
    "Serialization": ArcaneSerialization,
    "Serde": ArcaneSerialization,

    # ── Kiln 4.2 — framework web ──
    "Kiln": ArcaneKiln,
    "Arcane.Kiln": ArcaneKiln,
    "Arcane.Excel": ArcaneExcel,
    "Excel": ArcaneExcel,
    "Xlsx": ArcaneExcel,

    # ── Metadados de decorador ──
    "Arcane.Meta": ArcaneMeta,
    "Meta": ArcaneMeta,

    # ── Crucible — o framework de testes ──
    "Crucible": ArcaneCrucible,
    "Arcane.Crucible": ArcaneCrucible,

    # ── Iteradores e cor ──
    "Arcane.Iter": ArcaneIter,
    "Iter": ArcaneIter,
    "Arcane.Concurrent": ArcaneConcurrent,
    "Concurrent": ArcaneConcurrent,
    "Paralelo": ArcaneConcurrent,

    # ── Engenharia de dados ──
    "Arcane.Pipeline": ArcanePipeline,
    "Pipeline": ArcanePipeline,
    "Fluxo": ArcanePipeline,
    "Arcane.Stream": ArcaneStream,
    "Stream": ArcaneStream,
    "Corrente": ArcaneStream,
    "Arcane.Observar": ArcaneObservar,
    "Observar": ArcaneObservar,
    "Observe": ArcaneObservar,
    "Arcane.Lago": ArcaneLago,
    "Arcane.Quadro": ArcaneQuadro,
    "Quadro": ArcaneQuadro,
    "Lago": ArcaneLago,
    "Lake": ArcaneLago,
    "Parquet": ArcaneLago,
    "Arcane.API": ArcaneAPI,
    "API": ArcaneAPI,

    # ── Dados binarios, rede, eventos, CLI, e-mail e HTML ──
    "Arcane.Bytes": ArcaneBytes,
    "Bytes": ArcaneBytes,
    "Binario": ArcaneBytes,

    "Arcane.Url": ArcaneUrl,
    "Url": ArcaneUrl,
    "Endereco": ArcaneUrl,

    "Arcane.Rede": ArcaneRede,
    "Rede": ArcaneRede,
    "Net": ArcaneRede,

    "Arcane.Bench": ArcaneBench,
    "Bench": ArcaneBench,
    "Arcane.Eventos": ArcaneEventos,
    "Eventos": ArcaneEventos,
    "Arcane.C": ArcaneC,
    "C": ArcaneC,
    "Nativo": ArcaneC,
    "Arcane.Interop": ArcaneInterop,
    "Interop": ArcaneInterop,
    "Arcane.JS": ArcaneJS,
    "Arcane.Macro": ArcaneMacro,
    "Macro": ArcaneMacro,
    "Arcane.Compilador": ArcaneCompilador,
    "Compilador": ArcaneCompilador,
    "Arcane.Laco": ArcaneLaco,
    "Laco": ArcaneLaco,
    "Reator": ArcaneLaco,
    "Arcane.Perfil": ArcanePerfil,
    "Perfil": ArcanePerfil,
    "Arcane.Inicio": ArcaneInicio,
    "Inicio": ArcaneInicio,
    "Arcane.Capacidade": ArcaneCapacidade,
    "Capacidade": ArcaneCapacidade,
    "Arcane.Abi": ArcaneAbi,
    "Abi": ArcaneAbi,
    "Arcane.Alvo": ArcaneAlvo,
    "Alvo": ArcaneAlvo,
    "Arcane.Ecossistema": ArcaneEcossistema,
    "Ecossistema": ArcaneEcossistema,
    "Arcane.Principios": ArcanePrincipios,
    "Principios": ArcanePrincipios,
    "Arcane.Percurso": ArcanePercurso,
    "Percurso": ArcanePercurso,
    "Arcane.Dsl": ArcaneDsl,
    "Dsl": ArcaneDsl,
    "Arcane.Posse": ArcanePosse,
    "Posse": ArcanePosse,
    "Arcane.Stm": ArcaneStm,
    "Stm": ArcaneStm,
    "Transacional": ArcaneStm,
    "Arcane.Resultado": ArcaneResultado,
    "Resultado": ArcaneResultado,
    "Result": ArcaneResultado,
    "Arcane.Tipos": ArcaneTipos,
    "Tipos": ArcaneTipos,

    "Arcane.Cli": ArcaneCli,
    "Cli": ArcaneCli,

    "Arcane.Email": ArcaneEmail,
    "Email": ArcaneEmail,

    "Arcane.Html": ArcaneHtml,
    "Html": ArcaneHtml,
    "Arcane.IoT": ArcaneIoT,
    "IoT": ArcaneIoT,
    "Arduino": ArcaneIoT,
    "Arcane.Janela": ArcaneJanela,
    "Janela": ArcaneJanela,
    "Desktop": ArcaneJanela,
    "Arcane.Bigorna": ArcaneBigorna,
    "Bigorna": ArcaneBigorna,
    "Arcane.Brasa": ArcaneBrasa,
    "Brasa": ArcaneBrasa,

    # ── Lavra — a consulta tipada ──
    "Arcane.Lavra": ArcaneLavra,
    "Lavra": ArcaneLavra,
    "Consulta": ArcaneLavra,

    # ── Vitrine — dashboards e aplicacoes de dados ──
    "Arcane.Vitrine": ArcaneVitrine,
    "Vitrine": ArcaneVitrine,
    "Painel": ArcaneVitrine,

    # ── Telegram — bots ──
    "Arcane.Telegram": ArcaneTelegram,

    # ── Reativo — valores que avisam quando mudam ──
    "Arcane.Reativo": ArcaneReativo,

    # ── Dominio — as pecas de um modelo (DDD) ──
    "Arcane.Dominio": ArcaneDominio,

    # ── Estrutura — layout binario, janela e ponteiro ──
    "Arcane.Estrutura": ArcaneEstrutura,

    # ── Malha — chamada entre servicos ──
    "Arcane.Malha": ArcaneMalha,
    "Arcane.Reflexo": ArcaneReflexo,
    "Reflexo": ArcaneReflexo,
    "Arcane.Objetos": ArcaneObjetos,
    "Objetos": ArcaneObjetos,
    "Arcane.Injecao": ArcaneInjecao,
    "Injecao": ArcaneInjecao,
    "DI": ArcaneInjecao,
    "Arcane.Padroes": ArcanePadroes,
    "Padroes": ArcanePadroes,
    "Arcane.Memoria": ArcaneMemoria,
    "Memoria": ArcaneMemoria,
    "Malha": ArcaneMalha,
    "Mesh": ArcaneMalha,
    "Telegram": ArcaneTelegram,
    "Bot": ArcaneTelegram,
    "Reativo": ArcaneReativo,
    "Reactive": ArcaneReativo,
    "Sinais": ArcaneReativo,
    "Dominio": ArcaneDominio,
    "Domain": ArcaneDominio,
    "DDD": ArcaneDominio,
    "Estrutura": ArcaneEstrutura,
    "Struct": ArcaneEstrutura,
    "Est": ArcaneEstrutura,

    "Arcane.Decimal": ArcaneDecimal,
    "Decimal": ArcaneDecimal,
    "Exato": ArcaneDecimal,

    "Arcane.Ponte": ArcanePonte,
    "Ponte": ArcanePonte,
    "Bridge": ArcanePonte,

    "Arcane.Qualidade": ArcaneQualidade,
    "Qualidade": ArcaneQualidade,
    "Quality": ArcaneQualidade,

    "Arcane.Archive": ArcaneArchive,
    "Archive": ArcaneArchive,
    "Zip": ArcaneArchive,
    "Arcane.Color": ArcaneColor,
    "Color": ArcaneColor,
    "Cor": ArcaneColor,

    # ── Forge — bancos de dados e ORM ──
    "Forge": ArcaneForge,
    "Arcane.Forge": ArcaneForge,
    "Banco": ArcaneForge,
}


#: Modulos servidos sob o mesmo nome, juntos.
#:
#: 'Arcane.Collections' e o caso: uma parte trazia 'group_by' e
#: 'sort_by_field', a outra traz fila, heap e conjunto. Sao o mesmo
#: assunto, e obrigar quem escreve a lembrar em qual metade esta cada
#: funcao seria arbitrario.
#: A chave e o nome OFICIAL — o apelido chega ate aqui ja traduzido
#: por '_CANONICO'. Listar apelido por apelido daria o mesmo modulo
#: completo por um nome e pela metade por outro.
_COMPLEMENTOS = {
    "Arcane.Collections": (ArcaneColecoesEsp,),
    "Arcane.Crypto": (ArcaneCofre,),
}


def _canonicos():
    """Para cada apelido, o nome oficial do modulo que ele aponta.

    'Zip', 'Archive' e 'Arcane.Archive' sao o MESMO modulo, e ele
    precisa se chamar 'Arcane.Archive' venha por onde vier. Carimbar o
    apelido pedido fazia o mesmo modulo aparecer como varios: o site
    contava 33 modulos onde ha 29, e a descricao do catalogo — indexada
    pelo nome oficial — nao era encontrada para nenhum apelido.

    O oficial e a forma 'Arcane.X' quando existe; senao, o primeiro
    nome registrado.
    """
    por_objeto = {}
    for chave, valor in _MODULES.items():
        por_objeto.setdefault(id(valor), []).append(chave)

    mapa = {}
    for chaves in por_objeto.values():
        oficial = next((c for c in chaves if c.startswith("Arcane.")), chaves[0])
        for c in chaves:
            mapa[c] = oficial
    return mapa


_CANONICO = _canonicos()


def get_module(name: str):
    """Um modulo da biblioteca padrao, pelo nome.

    Carimba '__name__' em quem nao declarou. Nao e enfeite: o
    interpretador usa esse campo para saber que o dicionario e um
    MODULO, e nao um vault comum — e so entao os simbolos dele
    ganham prioridade sobre os metodos de vault.

    Sem o carimbo, um modulo com um simbolo chamado 'set', 'get',
    'keys' ou 'merge' via esse nome ser engolido pelo metodo de vault
    de mesmo nome. Foi o que aconteceu com 'Collections.set': ele
    resolvia para o 'set' do vault, e a mensagem falava de argumento
    faltando — sem nenhuma pista da causa.
    """
    if name not in _MODULES:
        return None
    oficial = _CANONICO.get(name, name)
    mod = _MODULES[name]
    if callable(mod) and not isinstance(mod, dict):
        mod = mod()
    for extra in _COMPLEMENTOS.get(oficial, ()):
        # Um modulo montado de duas partes. O complemento vence nos
        # nomes repetidos — MENOS naqueles em que os dois nao fazem a
        # mesma coisa.
        #
        # Eram doze desses em 'Arcane.Collections', e o sombreamento
        # quebrava tres usos documentados:
        #
        #     C.index_by(itens, "categoria")  'String' object is not callable
        #     C.rotate([1, 2, 3], 1)          'Cluster' has no attribute 'rotate'
        #     C.union([3, 1], [1, 2])         {1, 2, 3} — um Set, sem ordem
        #
        # Nenhuma das duas versoes era "a certa": elas atendem entradas
        # diferentes. 'colecoes_juntas' decide pelo que RECEBEU.
        mod = {**mod, **extra()}
    if oficial == "Arcane.Collections":
        from .colecoes_juntas import RESOLVIDOS
        mod = {**mod, **RESOLVIDOS}
    if isinstance(mod, dict):
        mod.setdefault("__name__", oficial)
    return mod


def reiniciar_por_execucao():
    """Zera o estado que pertence a UMA execucao de programa.

    Quase todo modulo da biblioteca e sem memoria: 'Arcane.Math.sqrt'
    nao lembra da chamada anterior. O Crucible e a excecao — ele
    ACUMULA, porque 'crucible'/'trial' registram e 'Crucible.run()'
    executa o que foi registrado.

    Esse registro era um objeto de modulo, um por PROCESSO. Dois
    programas no mesmo processo compartilhavam a lista de testes: o
    'dataforge test' cria um interpretador por arquivo, e o segundo
    arquivo via os trials do primeiro — contagem errada, e a falha de um
    reaparecendo no relatorio do outro. Num framework de teste, um
    relatorio errado e a pior falha possivel.

    Chamado uma vez por interpretador, na primeira execucao. Nao a cada
    'adopt': um programa com dois 'adopt Crucible' apagaria o que o
    primeiro registrou. Nem a cada 'run': o REPL chama 'run' por linha,
    e a suite montada na linha 3 precisa existir na linha 4.
    """
    # Se ninguem importou o Crucible ainda, nao ha registro a zerar — e
    # importa-lo so para isso custava ~2 ms em toda partida.
    import sys
    if __name__ + ".crucible" not in sys.modules:
        return
    from .crucible import REGISTRO
    REGISTRO.reiniciar()


def list_modules():
    """List all available standard library modules."""
    return list(_MODULES.keys())
