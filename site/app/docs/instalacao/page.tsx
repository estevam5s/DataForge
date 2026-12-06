import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Instalação",
  description: "Guia completo: requisitos, ambiente virtual, Windows, editor e solução de problemas.",
};

const blocos: Bloco[] = [
  {"p": "A forma mais rápida é o instalador: um comando, e o `dataforge` fica pronto. Ele não mexe no Python do sistema — cria um ambiente próprio em `~/.dataforge`."},

  {"h2": "Instalação em um comando"},
  {"h3": "macOS e Linux"},
  { code: `curl -fsSL https://dataforge-lang-phi.vercel.app/instalar.sh | sh`, lang: 'bash' },
  {"p": "Com `wget`, se preferir:"},
  { code: `wget -qO- https://dataforge-lang-phi.vercel.app/instalar.sh | sh`, lang: 'bash' },
  {"callout": {"tipo": "dica", "titulo": "Ler antes de executar", "texto": "Canalizar um script da internet direto para o `sh` pede confiança na origem. Para conferir o que ele faz antes: `curl -fsSL https://dataforge-lang-phi.vercel.app/instalar.sh -o instalar.sh`, leia, e então `sh instalar.sh`."}},

  {"h3": "Windows (PowerShell)"},
  { code: `[Net.ServicePointManager]::SecurityProtocol = 3072; irm https://dataforge-lang-phi.vercel.app/instalar.ps1 | iex`, lang: 'powershell' },
  {"p": "O instalador acrescenta o DataForge ao PATH do usuário. Abra um terminal novo depois."},
  {"callout": {"tipo": "atencao", "titulo": "O `3072` não é enfeite", "texto": "É o código do TLS 1.2. O `powershell.exe` de todo Windows 10 e 11 é o **5.1**, e ele negocia TLS 1.0 por padrão; o host do site recusa abaixo de 1.2. Sem essa metade, o `irm` falha com *«Could not create SSL/TLS secure channel»* **antes de baixar qualquer coisa** — e a mensagem não menciona TLS versão nenhuma."}},

  {"h3": "Windows: as outras seis formas"},
  {"p": "O `irm | iex` é a mais curta, e não é a melhor para todo mundo. As alternativas, com o que cada uma exige:"},
  {"table": {"head": ["Forma", "Precisa de", "Quando usar"], "rows": [
    ["`winget install EstevamSouza.DataForge`", "Windows 11 (ou o winget instalado)", "**confere o SHA-256 sozinho** — é a única em que a verificação é automática"],
    ["`choco install dataforge`", "Chocolatey, e terminal como administrador", "a máquina já usa `choco`; instala para todos os usuários"],
    ["`scoop install dataforge`", "Scoop", "**sem administrador**, e sem escrever em `Program Files` nem no registro"],
    ["instalador gráfico `.exe`", "nada", "não precisa de Python: o runtime vem dentro"],
    ["`.zip` portátil", "nada", "roda de onde estiver, inclusive de um pendrive"],
    ["baixar, ler, executar", "nada", "quem não executa script remoto sem olhar — e está certo"]]}},
  {"p": "As três primeiras dependem de aprovação **fora** deste repositório (um PR no `microsoft/winget-pkgs`, moderação no chocolatey.org, entrada num bucket do Scoop). Os manifestos já existem e são gerados em `packaging/windows/` — a [página de download](/download) diz o estado de cada uma."},

  {"h3": "A forma auditável"},
  {"p": "`irm … | iex` executa o que vier, e quem colou a linha não viu o que veio. Em etapas:"},
  { code: `[Net.ServicePointManager]::SecurityProtocol = 3072
irm https://dataforge-lang-phi.vercel.app/instalar.ps1 -OutFile instalar.ps1
notepad instalar.ps1        # leia
.\\instalar.ps1`, lang: 'powershell' },

  {"h3": "Não funcionou? O diagnóstico"},
  {"p": "Ele confere as **seis** coisas que quebram uma instalação no Windows e diz qual delas está errada — porque *\"a instalação falhou\"* não é uma informação. Ele **não instala nada**."},
  { code: `[Net.ServicePointManager]::SecurityProtocol = 3072; irm https://dataforge-lang-phi.vercel.app/diagnostico.ps1 | iex`, lang: 'powershell' },
  {"table": {"head": ["Ele confere", "O que costuma estar errado"], "rows": [
    ["a versão do PowerShell", "o 5.1 tem duas armadilhas que o 7 não tem: TLS 1.0 e saída cp1252"],
    ["o TLS negociado", "a causa número um — e o erro não menciona TLS"],
    ["a política de execução", "`Restricted` recusa script baixado; `irm … | iex` não passa por arquivo"],
    ["se o site responde", "um proxy de empresa falha aqui com TLS 1.2 perfeitamente habilitado"],
    ["se há Python", "**não é um problema**: o `.exe` e o `.zip` embutem o runtime"],
    ["o PATH", "instalado e invisível: o PATH só vale em terminal aberto **depois**"]]}},
  {"callout": {"tipo": "nota", "titulo": "A armadilha do `python` da Microsoft Store", "texto": "Um `python.exe` em `WindowsApps` que **abre a loja** em vez de rodar. O diagnóstico o reconhece pelo caminho e diz isso, em vez de relatar «Python encontrado» e deixar a instalação falhar depois."}},

  {"h3": "Instalar de outra origem (mirror, ou antes de publicar)"},
  {"p": "`DATAFORGE_SITE` troca a origem do download, e `DATAFORGE_PREFIX` troca o destino. Serve para um espelho interno — e é o que permite **testar uma correção antes de publicá-la**:"},
  { code: `$env:DATAFORGE_SITE = 'http://10.0.2.2:8799'
$env:DATAFORGE_PREFIX = "$env:USERPROFILE\\.dataforge"
.\\instalar.ps1`, lang: 'powershell' },
  {"p": "No macOS e no Linux é o mesmo, mais o `--local`, que instala da cópia em disco sem baixar nada: `sh scripts/instalar.sh --local`."},

  {"h2": "Sem Python na máquina"},
  {"p": "É o caso mais comum, e não um caso de canto: o `python3` de um Mac novo é o **3.9**, o Windows não traz nenhum, e o Debian mínimo vem sem o `python3-venv`. Nos três, o instalador **baixa um Python 3.12 só para o DataForge** — o *python-build-standalone*, o mesmo que o `uv` usa — para dentro de `~/.dataforge/python`. Não pede senha de administrador, não mexe no Python do sistema, e desinstalar continua sendo apagar uma pasta."},
  {"table": {"head": ["O que a máquina tem", "O que o instalador faz"], "rows": [
    ["Python 3.10 ou mais novo", "usa ele, numa venv própria"],
    ["Python mais velho, ou nenhum", "baixa o Python portátil (24 a 65 MB, conforme o sistema) e segue"],
    ["Python sem o módulo `venv` (Debian/Ubuntu)", "baixa o Python portátil, em vez de pedir `sudo apt install`"],
    ["sem rede para o Python portátil", "tenta o **executável** pronto, do release mais recente"]]}},
  {"p": "O Python portátil existe para Linux (glibc e musl, inclusive Alpine), macOS e Windows, em x86-64 e ARM. Para forçar um caminho de propósito:"},
  { code: `# o Python portátil, mesmo havendo outro na máquina
curl -fsSL https://dataforge-lang-phi.vercel.app/instalar.sh | DATAFORGE_PYTHON_PORTATIL=1 sh

# o executável pronto, sem Python nenhum
curl -fsSL https://dataforge-lang-phi.vercel.app/instalar.sh | DATAFORGE_BINARIO=1 sh`, lang: 'bash' },
  {"p": "No Windows, a mesma variável: `$env:DATAFORGE_PYTHON_PORTATIL = 1` antes do `irm … | iex`. Os executáveis também podem ser baixados à mão em [releases](https://github.com/estevam5s/DataForge/releases), com `SHA256SUMS.txt` ao lado para conferir."},
  {"callout": {"tipo": "dica", "texto": "Use o **executável** para escrever programas em DataForge; use o **Python** (do sistema ou o portátil) para contribuir com a linguagem e usar `pip install` de pacotes Python. Os dois rodam exatamente o mesmo interpretador."}},

  {"h2": "Atualizar"},
  {"p": "Um comando, nos três sistemas:"},
  { code: `dataforge atualizar            # a versão mais nova publicada
dataforge atualizar --check    # só mostra a versão e o comando que rodaria
dataforge atualizar --voltar <versão>   # volta a uma versão anterior`, lang: 'bash' },
  {"p": "Ele descobre **como** a linguagem foi instalada e atualiza pelo mesmo caminho — usar o caminho errado deixaria duas cópias, com o `dataforge` do terminal apontando para a velha:"},
  {"table": {"head": ["Instalada", "Atualiza com"], "rows": [
    ["pelo instalador do site (`~/.dataforge`)", "`pip`, dentro da venv do instalador"],
    ["por `pip install dataforge-lang`", "o `pip` do mesmo Python (com `--user`, se foi assim)"],
    ["por `pipx`", "`pipx`"],
    ["como executável pronto", "o instalador de novo"],
    ["de uma cópia do repositório", "não atualiza: é `git pull`"]]}},
  {"p": "A versão mais nova vem do PyPI. No **Windows**, um `.exe` em uso não pode ser trocado por ele mesmo: a atualização roda num processo à parte, que espera o comando terminar, e o registro fica em `~/.dataforge/atualizar.log`. Rodar o instalador de novo também atualiza — ele substitui a instalação inteira."},

  {"h3": "Ajustar a instalação"},
  {"table": {"head": ["Variável", "Padrão", "Para que serve"], "rows": [["`DATAFORGE_PREFIX`", "`~/.dataforge`", "onde instalar"], ["`DATAFORGE_VERSION`", "`1.0.0`", "qual versão"], ["`DATAFORGE_SITE`", "o site oficial", "de onde baixar"], ["`DATAFORGE_BINARIO`", "`0`", "`1` força o executável, sem Python"], ["`DATAFORGE_PYTHON_PORTATIL`", "`0`", "`1` força o Python portátil"], ["`DATAFORGE_FONTE`", "—", "instala de uma pasta local (Windows); no shell, `--local`"]]}},
  { code: `# instalar em outro lugar
DATAFORGE_PREFIX=/opt/dataforge curl -fsSL https://dataforge-lang-phi.vercel.app/instalar.sh | sh

# desinstalar é apagar a pasta
rm -rf ~/.dataforge`, lang: 'bash' },

  {"h2": "O editor, junto"},
  {"p": "O instalador também instala a **coloração de sintaxe** no VS Code, Insiders, Cursor, VSCodium e Windsurf — todos os que encontrar. Reinicie o editor e todo `.df` abre com as palavras reservadas coloridas, 23 snippets e a indentação de 4 espaços que a linguagem exige."},
  { code: `dataforge editor           # refaz a instalação
dataforge editor status    # mostra onde está
DATAFORGE_SEM_EDITOR=1 …   # pula a etapa`, lang: 'bash' },
  {"p": "Detalhes em [Editor e cores](/docs/editor)."},
  {"h2": "Docker"},
  {"p": "Sem instalar nada no seu sistema — nem Python:"},
  { code: `# console interativo
docker run --rm -it estevan5s/dataforge repl

# rodar um arquivo da pasta atual
docker run --rm -v "$PWD:/app" estevan5s/dataforge run main.df

# a suíte de testes de um projeto
docker run --rm -v "$PWD:/app" estevan5s/dataforge test tests/`, lang: 'bash' },
  {"p": "Um apelido no shell deixa o uso igual ao nativo:"},
  { code: `alias dataforge='docker run --rm -it -v "$PWD:/app" estevan5s/dataforge'
dataforge run main.df`, lang: 'bash' },
  {"h3": "Construir a imagem você mesmo"},
  { code: `docker build -t estevan5s/dataforge:1.0.0 .
docker compose run --rm repl`, lang: 'bash' },
  {"p": "A imagem é multi-estágio e roda como usuário sem privilégio. Cerca de 217 MB, a maior parte sendo o Python."},

  {"h2": "Baixar o tarball direto"},
  {"p": "Se você prefere controlar cada passo:"},
  { code: `curl -fsSL -O https://dataforge-lang-phi.vercel.app/dist/dataforge-1.0.0.tar.gz
curl -fsSL -O https://dataforge-lang-phi.vercel.app/dist/dataforge-1.0.0.tar.gz.sha256
shasum -a 256 -c dataforge-1.0.0.tar.gz.sha256

tar -xzf dataforge-1.0.0.tar.gz
cd dataforge-1.0.0
pip install .`, lang: 'bash' },

  {"h2": "A partir do código-fonte"},
  {"h3": "Requisitos"},
  {"table": {"head": ["Item", "Versão mínima", "Como conferir"], "rows": [["Python", "3.10", "`python3 --version`"], ["pip", "qualquer recente", "`python3 -m pip --version`"], ["git", "opcional", "`git --version`"]]}},
  {"p": "DataForge é um interpretador escrito em Python puro. **Não há dependências externas obrigatórias** — nada de compilar, nada de toolchain."},
  {"h3": "Se você ainda não tem Python"},
  { code: `# macOS
brew install python@3.12

# Ubuntu / Debian
sudo apt update && sudo apt install -y python3 python3-pip python3-venv`, lang: 'bash' },
  {"p": "No **Windows**, baixe em [python.org/downloads](https://www.python.org/downloads/) e marque **\"Add Python to PATH\"** durante a instalação."},
  {"h3": "Clonar e instalar"},
  { code: `git clone https://github.com/estevam5s/DataForge.git
cd DataForge
pip install -e .`, lang: 'bash' },
  {"p": "O `-e` instala em modo editável: mudanças no código valem na hora, sem reinstalar. É como você trabalha se for [contribuir](/docs/contribuir)."},

  {"h2": "Ambiente virtual"},
  {"p": "O ambiente virtual isola o DataForge do Python do sistema. É opcional, mas evita conflitos."},
  { code: `# macOS / Linux
python3 -m venv .venv
source .venv/bin/activate

# Windows (PowerShell)
python -m venv .venv
.venv\\Scripts\\Activate.ps1`, lang: 'bash' },
  {"p": "O prompt passa a exibir `(.venv)`. Para sair depois: `deactivate`."},
  {"h2": "Instalar"},
  { code: `pip install .              # instalação normal
pip install -e ".[dev]"    # editável, com pytest — para mexer no interpretador`, lang: 'bash' },
  {"p": "O modo editável faz suas alterações em `dataforge/*.py` valerem imediatamente, sem reinstalar."},
  {"callout": {"tipo": "dica", "titulo": "Rodar sem instalar", "texto": "Dentro da pasta do projeto, `python3 -m dataforge run arquivo.df` funciona sem nenhuma instalação."}},
  {"h2": "Editor"},
  {"p": "A gramática TextMate para realce de sintaxe está em `editor/vscode/`:"},
  { code: `mkdir -p ~/.vscode/extensions/dataforge
cp -r editor/vscode/* ~/.vscode/extensions/dataforge/`, lang: 'bash' },
  {"p": "Reinicie o VS Code. Arquivos `.df` passam a ter realce."},
  {"h2": "Verificar a instalação"},
  { code: `dataforge version
python3 -m pytest tests/ -q          # 272 testes
python3 exercicios/run_all.py        # 460 exercícios`, lang: 'bash' },
  {"h2": "Problemas comuns"},
  {"h3": "`command not found: dataforge`"},
  {"p": "O ambiente virtual não está ativo, ou o `pip install` não rodou. A alternativa que sempre funciona dentro da pasta do projeto é `python3 -m dataforge run arquivo.df`."},
  {"h3": "`No module named dataforge`"},
  {"p": "Você está fora da pasta do projeto e não instalou o pacote. Instale com `pip install .` ou volte para a raiz do repositório."},
  {"h3": "`SyncError: Tab character detected`"},
  {"p": "DataForge exige **espaços**, nunca tabs. No VS Code: paleta de comandos → \"Convert Indentation to Spaces\"."},
  {"h3": "`SyncError: Indentation mismatch`"},
  {"p": "Um bloco tem recuo inconsistente. Use sempre 4 espaços por nível."},
  {"h3": "Erro de build no `pip install`"},
  { code: `pip install --upgrade pip setuptools wheel`, lang: 'bash' },
  {"h2": "Desinstalar"},
  { code: `pip uninstall dataforge-lang`, lang: 'bash' },
  {"p": "Se usou ambiente virtual, apagar a pasta `.venv` também resolve."},
];

const headings = [{ id: 'instalacao-em-um-comando', text: "Instalação em um comando", level: 2 as const }, { id: 'macos-e-linux', text: "macOS e Linux", level: 3 as const }, { id: 'windows-powershell', text: "Windows (PowerShell)", level: 3 as const }, { id: 'windows-as-outras-seis-formas', text: "Windows: as outras seis formas", level: 3 as const }, { id: 'a-forma-auditavel', text: "A forma auditável", level: 3 as const }, { id: 'nao-funcionou-o-diagnostico', text: "Não funcionou? O diagnóstico", level: 3 as const }, { id: 'instalar-de-outra-origem-mirror-ou-antes-de-publicar', text: "Instalar de outra origem (mirror, ou antes de publicar)", level: 3 as const }, { id: 'sem-python-na-maquina', text: "Sem Python na máquina", level: 2 as const }, { id: 'atualizar', text: "Atualizar", level: 2 as const }, { id: 'ajustar-a-instalacao', text: "Ajustar a instalação", level: 3 as const }, { id: 'o-editor-junto', text: "O editor, junto", level: 2 as const }, { id: 'docker', text: "Docker", level: 2 as const }, { id: 'construir-a-imagem-voce-mesmo', text: "Construir a imagem você mesmo", level: 3 as const }, { id: 'baixar-o-tarball-direto', text: "Baixar o tarball direto", level: 2 as const }, { id: 'a-partir-do-codigo-fonte', text: "A partir do código-fonte", level: 2 as const }, { id: 'requisitos', text: "Requisitos", level: 3 as const }, { id: 'se-voce-ainda-nao-tem-python', text: "Se você ainda não tem Python", level: 3 as const }, { id: 'clonar-e-instalar', text: "Clonar e instalar", level: 3 as const }, { id: 'ambiente-virtual', text: "Ambiente virtual", level: 2 as const }, { id: 'instalar', text: "Instalar", level: 2 as const }, { id: 'editor', text: "Editor", level: 2 as const }, { id: 'verificar-a-instalacao', text: "Verificar a instalação", level: 2 as const }, { id: 'problemas-comuns', text: "Problemas comuns", level: 2 as const }, { id: 'command-not-found-dataforge', text: "`command not found: dataforge`", level: 3 as const }, { id: 'no-module-named-dataforge', text: "`No module named dataforge`", level: 3 as const }, { id: 'syncerror-tab-character-detected', text: "`SyncError: Tab character detected`", level: 3 as const }, { id: 'syncerror-indentation-mismatch', text: "`SyncError: Indentation mismatch`", level: 3 as const }, { id: 'erro-de-build-no-pip-install', text: "Erro de build no `pip install`", level: 3 as const }, { id: 'desinstalar', text: "Desinstalar", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Instalação"}
      description={"Guia completo: requisitos, ambiente virtual, Windows, editor e solução de problemas."}
      href={"/docs/instalacao"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
