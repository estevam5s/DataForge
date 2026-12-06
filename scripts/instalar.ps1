<#
    Instalador do DataForge para Windows.

        irm https://dataforge-lang.vercel.app/instalar.ps1 | iex

    Variáveis (opcionais, antes de rodar):
        $env:DATAFORGE_VERSION = "1.1.1"
        $env:DATAFORGE_PREFIX  = "$HOME\.dataforge"
        $env:DATAFORGE_EXTRAS  = "--com-exemplos --abrir-docs"

    Extras aceitos:
        --com-editor      instala a extensão do editor   (padrão: sim)
        --sem-editor      não instala
        --com-exemplos    baixa os 42 exemplos e 200 exercícios
        --abrir-docs      abre a documentação ao terminar

    Vão por variável de ambiente porque `irm ... | iex` não repassa
    argumentos — é o mesmo motivo do instalador de shell.
#>

$ErrorActionPreference = 'Stop'

# TLS 1.2, antes de qualquer download.
#
# 'powershell.exe' e o Windows PowerShell 5.1 — o que existe em toda
# instalacao de Windows 10 e 11 — e ele negocia
# 'SecurityProtocol = Ssl3, Tls', isto e, TLS 1.0. O host do site recusa
# TLS 1.0 e 1.1 (medido), entao TODO download falha com
#
#     The request was aborted: Could not create SSL/TLS secure channel.
#
# E o mesmo motivo pelo qual o comando publicado na pagina traz esta
# linha: sem ela o 'irm' morre antes de o script chegar a rodar. No
# PowerShell 7 a linha e inofensiva — quem negocia ali e o sistema.
try {
    [Net.ServicePointManager]::SecurityProtocol =
        [Net.ServicePointManager]::SecurityProtocol -bor 3072
} catch { }

$Versao  = if ($env:DATAFORGE_VERSION) { $env:DATAFORGE_VERSION } else { '1.1.1' }
$Prefixo = if ($env:DATAFORGE_PREFIX)  { $env:DATAFORGE_PREFIX }  else { "$HOME\.dataforge" }
$Site    = if ($env:DATAFORGE_SITE)    { $env:DATAFORGE_SITE }    else { 'https://dataforge-lang.vercel.app' }

$Extras      = if ($env:DATAFORGE_EXTRAS) { $env:DATAFORGE_EXTRAS } else { '' }
$ComEditor   = -not ($Extras -match '--sem-editor') -and -not $env:DATAFORGE_SEM_EDITOR
$ComExemplos = $Extras -match '--com-exemplos'
$AbrirDocs   = $Extras -match '--abrir-docs' 

function Info($m)  { Write-Host "==> " -ForegroundColor Cyan -NoNewline; Write-Host $m }
function Ok($m)    { Write-Host "  ok " -ForegroundColor Green -NoNewline; Write-Host $m }
function Aviso($m) { Write-Host "  !  " -ForegroundColor Yellow -NoNewline; Write-Host $m }
# 'throw', e nao 'exit': quem rodou 'irm … | iex' esta na PROPRIA
# sessao, e um 'exit' ali fecha a janela — levando junto a mensagem que
# explica o que houve, que e justamente o que a pessoa precisa ler.
function Erro($m)  { Write-Host "erro: $m" -ForegroundColor Red; throw $m }

Write-Host ""
Write-Host "  DataForge" -ForegroundColor Cyan -NoNewline
Write-Host " · linguagem de programação · v$Versao" -ForegroundColor DarkGray
Write-Host ""

# ── Python ──────────────────────────────────────────────────

$Python = $null
foreach ($candidato in @('python', 'python3', 'py')) {
    try {
        $saida = & $candidato -c 'import sys; print(sys.version_info[:2])' 2>$null
        if ($LASTEXITCODE -eq 0) {
            $ok = & $candidato -c 'import sys; sys.exit(0 if sys.version_info >= (3,10) else 1)' 2>$null
            if ($LASTEXITCODE -eq 0) { $Python = $candidato; break }
        }
    } catch { }
}

if (-not $Python) {
    Erro @"
não achei Python 3.10 ou mais novo.

Instale de uma destas formas:
  winget install Python.Python.3.12
  https://python.org/downloads

Marque 'Add Python to PATH' durante a instalação,
abra um terminal novo e rode este instalador de novo.
"@
}
Ok "python: $(& $Python --version)"

# ── Ambiente virtual ────────────────────────────────────────

Info "instalando em $Prefixo"
if (Test-Path $Prefixo) {
    Aviso "já existe — substituindo"
    Remove-Item -Recurse -Force $Prefixo
}
New-Item -ItemType Directory -Path $Prefixo -Force | Out-Null

& $Python -m venv "$Prefixo\venv"
if ($LASTEXITCODE -ne 0) { Erro "não consegui criar o ambiente virtual" }
Ok "ambiente virtual criado"

$Pip = "$Prefixo\venv\Scripts\pip.exe"

# ── Download ────────────────────────────────────────────────

Info "baixando o DataForge $Versao"
$Temp    = Join-Path ([System.IO.Path]::GetTempPath()) "dataforge-$(Get-Random)"
New-Item -ItemType Directory -Path $Temp -Force | Out-Null
$Arquivo = "$Temp\dataforge.tar.gz"

$origens = @(
    "$Site/dist/dataforge-$Versao.tar.gz",
    "https://github.com/estevam5s/DataForge/archive/refs/tags/v$Versao.tar.gz",
    "https://github.com/estevam5s/DataForge/archive/refs/heads/main.tar.gz"
)

$baixou = $false
foreach ($url in $origens) {
    try {
        Invoke-WebRequest -Uri $url -OutFile $Arquivo -UseBasicParsing
        Ok "baixado de $(([System.Uri]$url).Host)"
        $baixou = $true
        break
    } catch { }
}
if (-not $baixou) {
    Erro "não consegui baixar o DataForge $Versao. Confira sua conexão."
}

# tar faz parte do Windows 10 build 17063 em diante
$Fonte = "$Temp\fonte"
New-Item -ItemType Directory -Path $Fonte -Force | Out-Null
tar -xzf $Arquivo -C $Fonte --strip-components=1
if ($LASTEXITCODE -ne 0) { Erro "falha ao descompactar" }
Ok "código baixado"

# ── Instalação ──────────────────────────────────────────────

Info "instalando"
& $Pip install --quiet $Fonte
if ($LASTEXITCODE -ne 0) { Erro "a instalação falhou" }
Ok "pacote instalado"

New-Item -ItemType Directory -Path "$Prefixo\bin" -Force | Out-Null
foreach ($nome in @('dataforge', 'df')) {
    @"
@echo off
"$Prefixo\venv\Scripts\dataforge.exe" %*
"@ | Set-Content -Path "$Prefixo\bin\$nome.cmd" -Encoding OEM
}
Ok "comandos: dataforge, df"

# ── PATH do usuário ─────────────────────────────────────────

$PathUsuario = [Environment]::GetEnvironmentVariable('Path', 'User')
if ($PathUsuario -notlike "*$Prefixo\bin*") {
    [Environment]::SetEnvironmentVariable(
        'Path', "$Prefixo\bin;$PathUsuario", 'User')
    Ok "adicionado ao PATH do usuário"
    $novoTerminal = $true
}

$env:Path = "$Prefixo\bin;$env:Path"
$versaoInstalada = & "$Prefixo\bin\dataforge.cmd" version 2>&1 | Select-Object -First 1

# Coloracao no VS Code. Sem editor instalado o comando avisa e sai — nao
# e motivo para a instalacao inteira falhar.
if ($ComEditor) {
    & "$Prefixo\bin\dataforge.cmd" editor *> $null
    if ($LASTEXITCODE -eq 0) { Ok "extensão instalada no editor" }
}

if ($ComExemplos) {
    # Do pacote já baixado: um segundo download só para isto dobraria
    # o tempo de instalação de quem só quer olhar dois programas.
    if (Test-Path "$Fonte\exercicios\62-programas-completos") {
        Copy-Item "$Fonte\exercicios\62-programas-completos" "$Prefixo\exemplos" -Recurse -Force
        if (Test-Path "$Fonte\exercicios") {
            Copy-Item "$Fonte\exercicios" "$Prefixo\exercicios" -Recurse -Force
        }
        Ok "exemplos em $Prefixo\exemplos"
    } else {
        Aviso "os exemplos não vieram no pacote"
    }
}

Write-Host ""
Write-Host "  $versaoInstalada instalado" -ForegroundColor Green
Write-Host ""
if ($novoTerminal) {
    Write-Host "  Abra um terminal novo para o PATH valer." -ForegroundColor Yellow
    Write-Host ""
}
Write-Host "  Comece por:"
Write-Host "    dataforge repl" -ForegroundColor Cyan
Write-Host "    dataforge init meu-projeto" -ForegroundColor Cyan
Write-Host ""
Write-Host "  documentação: https://dataforge-lang.vercel.app/docs" -ForegroundColor DarkGray
Write-Host "  desinstalar:  Remove-Item -Recurse -Force $Prefixo" -ForegroundColor DarkGray
Write-Host ""

# Avisa que houve mais uma instalacao.
#
# O que vai: origem, versao, sistema e arquitetura. O que NAO vai: nada
# que identifique quem instalou. Silencioso e opcional —
# $env:DATAFORGE_SEM_TELEMETRIA=1 desliga, e falha de rede nunca derruba
# uma instalacao bem-sucedida.
#
# A chave abaixo e a ANONIMA do Supabase, ja publica no bundle do site.
# O que protege a tabela e o RLS, nao a chave.
if (-not $env:DATAFORGE_SEM_TELEMETRIA) {
    try {
        $arq = if ($env:PROCESSOR_ARCHITECTURE) { $env:PROCESSOR_ARCHITECTURE } else { '' }
        $corpo = @{
            p_origem      = 'powershell'
            p_versao      = $Versao
            p_sistema     = 'windows'
            p_arquitetura = $arq
        } | ConvertTo-Json -Compress

        Invoke-RestMethod -Method Post -TimeoutSec 4 `
            -Uri 'https://teimsogvbhllhzkvioam.supabase.co/rest/v1/rpc/registrar_download' `
            -Headers @{ apikey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlaW1zb2d2YmhsbGh6a3Zpb2FtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4MTM5OTIsImV4cCI6MjEwNDM4OTk5Mn0.0_ZtGzWaYXkRrijJubIodeAJpVSiIC5Mz48mHCjfsmM' } `
            -ContentType 'application/json' -Body $corpo | Out-Null
    } catch { }
}

if ($AbrirDocs) {
    # Sem 'Erro' se falhar: uma instalação bem-sucedida não pode
    # falhar por causa de um extra opcional.
    try { Start-Process "$Site/docs/primeiros-passos" } catch { }
}
