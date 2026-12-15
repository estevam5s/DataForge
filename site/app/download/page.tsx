import type { Metadata } from 'next';
import Link from 'next/link';
import { NavSite } from '@/components/landing/NavSite';
import { RodapeSite } from '@/components/landing/RodapeSite';
import { CodeBlock } from '@/components/CodeBlock';
import dados from '@/lib/dados-gerados.json';

export const metadata: Metadata = {
  title: 'Download do DataForge',
  description:
    'Todas as formas de instalar: instalador gráfico do Windows, executável sem Python, pip, Docker, Arch Linux, Debian e Ubuntu.',
};

const VERSAO = '1.0.0';

/**
 * O download sai pelo DOMÍNIO DO SITE.
 *
 * Antes isto era `github.com/.../releases/latest/download`, e havia dois
 * problemas. O primeiro, grave: **não existia release nenhum**, e cada
 * um dos sete links dava a página 404 do GitHub — o site anunciava
 * arquivos que não estavam em lugar algum.
 *
 * O segundo continua valendo depois de a release existir: mandar quem
 * quer instalar para outro domínio é um passo a mais, quebra num
 * ambiente que bloqueia o GitHub, e some com o contexto da página.
 *
 * `/baixar/<arquivo>` é declarado em `site/hospedagem.json`, e o nginx
 * da VPS o aplica (`deploy/nginx/dataforge.conf`): o link nasce no
 * domínio do site e o servidor encaminha para o asset do release.
 */
const RELEASES = `/baixar`;

/** Um caminho de instalação. `pronto` diz se já dá para baixar hoje.
 *
 * `espera` é o texto da etiqueta de quem não está pronto. O padrão é
 * "na próxima versão", e ele não serve para todo caso: o executável de
 * Mac Intel **não vem** na próxima versão nem em nenhuma, porque não há
 * máquina Intel para construí-lo no plano gratuito do GitHub. Prometer
 * o que não vem é pior que dizer que não existe.
 */
type Forma = {
  id: string;
  titulo: string;
  para: string;
  comando?: string;
  arquivo?: string;
  tamanho?: string;
  nota?: string;
  pronto: boolean;
  espera?: string;
  recomendado?: boolean;
};

const FORMAS: { grupo: string; itens: Forma[] }[] = [
  {
    grupo: 'Windows',
    itens: [
      {
        id: 'win-setup',
        titulo: 'Instalador gráfico (.exe)',
        para: 'Quem quer clicar e usar. Não precisa de Python.',
        arquivo: `${RELEASES}/DataForge-${VERSAO}-windows-x64-setup.exe`,
        tamanho: '~13 MB',
        nota: 'Instala na sua pasta de usuário, acrescenta ao PATH e associa os arquivos .df. Não pede senha de administrador.',
        pronto: true,
        recomendado: true,
      },
      {
        id: 'win-ps',
        titulo: 'PowerShell, em um comando',
        para: 'Quem já vive no terminal.',
        nota: 'O `3072` na frente não é enfeite: é o código do TLS 1.2. O `powershell.exe` de todo Windows 10 e 11 é o 5.1, que negocia TLS 1.0 por padrão, e o host do site só aceita 1.2 — sem essa metade, o `irm` falha com «Could not create SSL/TLS secure channel» antes de baixar qualquer coisa.',
        comando: '[Net.ServicePointManager]::SecurityProtocol = 3072; irm https://dataforge.estevamsouza.com.br/instalar.ps1 | iex',
        pronto: true,
      },
      {
        id: 'win-cmd',
        titulo: 'Prompt de Comando (cmd)',
        para: 'Quem abriu o cmd.exe, e não o PowerShell.',
        comando:
          'powershell -NoProfile -ExecutionPolicy Bypass -Command ' +
          '"[Net.ServicePointManager]::SecurityProtocol = 3072; ' +
          'irm https://dataforge.estevamsouza.com.br/instalar.ps1 | iex"',
        nota: 'O `irm` e o `iex` são cmdlets do PowerShell: colados direto no cmd.exe dão «\'irm\' não é reconhecido como um comando». Esta linha chama o PowerShell de dentro do cmd e faz exatamente a mesma coisa.',
        pronto: true,
      },
      {
        id: 'win-winget',
        titulo: 'winget',
        para: 'Já vem no Windows 11. Nada para instalar antes.',
        comando: 'winget install EstevamSouza.DataForge',
        nota: 'O `winget` confere o SHA-256 do instalador contra o manifesto antes de executar — é a única das formas do Windows em que a verificação de integridade é automática. `winget upgrade EstevamSouza.DataForge` atualiza, e `winget uninstall` remove.',
        pronto: false,
        espera: 'o manifesto está no repositório (`packaging/windows/winget/`) e depende de um PR aceito no `microsoft/winget-pkgs`',
      },
      {
        id: 'win-choco',
        titulo: 'Chocolatey',
        para: 'Quem já usa `choco` — e é o que a maioria das empresas usa.',
        comando: 'choco install dataforge',
        nota: 'Roda o instalador em modo silencioso (`/VERYSILENT /NORESTART`) e **não reinicia** a máquina. Precisa de terminal como administrador, porque o Chocolatey instala para todos os usuários.',
        pronto: false,
        espera: 'o `nuspec` está em `packaging/windows/chocolatey/` e depende de aprovação no chocolatey.org',
      },
      {
        id: 'win-scoop',
        titulo: 'Scoop',
        para: 'Quem NÃO quer administrador nem mexer no PATH do sistema.',
        comando: 'scoop install dataforge',
        nota: 'É o único dos três que instala sem administrador: ele usa o `.zip` portátil e põe o `dataforge` no seu PATH de usuário. Nada é escrito em `Program Files` nem no registro da máquina.',
        pronto: false,
        espera: 'o manifesto está em `packaging/windows/scoop/` e depende de entrar num bucket',
      },
      {
        id: 'win-zip',
        titulo: 'Executável em .zip',
        para: 'Quem quer descompactar onde escolher, sem instalador.',
        arquivo: `${RELEASES}/dataforge-windows-x64.zip`,
        tamanho: '~12 MB',
        nota: 'Portátil: descompacte, e `dataforge.exe` funciona de onde estiver — inclusive de um pendrive. Nada no registro, nada no PATH.',
        pronto: true,
      },
      {
        id: 'win-auditavel',
        titulo: 'Baixar, LER, e só então executar',
        para: 'Quem não executa script remoto sem olhar — e está certo.',
        comando:
          '[Net.ServicePointManager]::SecurityProtocol = 3072\n' +
          'irm https://dataforge.estevamsouza.com.br/instalar.ps1 -OutFile instalar.ps1\n' +
          'notepad instalar.ps1        # leia\n' +
          '.\\instalar.ps1',
        nota: '`irm … | iex` executa o que vier — e quem colou a linha não viu o que veio. Estas quatro linhas fazem o mesmo em etapas: baixam, abrem para leitura, e só executam depois. O script tem ~200 linhas e não pede administrador.',
        pronto: true,
      },
      {
        id: 'win-diagnostico',
        titulo: 'Não funcionou? O diagnóstico',
        para: 'Diz o que está errado, em vez de falhar.',
        comando:
          '[Net.ServicePointManager]::SecurityProtocol = 3072; ' +
          'irm https://dataforge.estevamsouza.com.br/diagnostico.ps1 | iex',
        nota: 'Confere as seis coisas que quebram uma instalação no Windows: a versão do PowerShell, o TLS que ele negocia, a política de execução, se o site responde, se há Python, e se o PATH já tem o `dataforge`. Ele **não instala nada** — só olha e relata.',
        pronto: true,
      },
    ],
  },
  {
    grupo: 'macOS',
    itens: [
      {
        id: 'mac-sh',
        titulo: 'Um comando',
        para: 'Detecta Intel ou Apple Silicon sozinho.',
        comando: 'curl -fsSL https://dataforge.estevamsouza.com.br/instalar.sh | sh',
        pronto: true,
        recomendado: true,
      },
      {
        id: 'mac-arm',
        titulo: 'Executável — Apple Silicon',
        para: 'M1, M2, M3, M4. Sem Python na máquina.',
        arquivo: `${RELEASES}/dataforge-macos-arm64.tar.gz`,
        tamanho: '~12 MB',
        pronto: true,
      },
      {
        id: 'mac-x64',
        titulo: 'Executável — Intel',
        para: 'Macs de 2020 ou anteriores.',
        espera: 'não há',
        nota: 'Não há executável para Mac Intel: o GitHub retirou os runners Intel do plano gratuito, e um binário só pode ser construído na arquitetura em que vai rodar. Em Mac Intel, use o comando acima — ele instala pelo Python do sistema e funciona igual.',
        pronto: false,
      },
    ],
  },
  {
    grupo: 'Linux',
    itens: [
      {
        id: 'linux-sh',
        titulo: 'Um comando',
        para: 'Qualquer distribuição, sem tocar no Python do sistema.',
        comando: 'curl -fsSL https://dataforge.estevamsouza.com.br/instalar.sh | sh',
        pronto: true,
        recomendado: true,
      },
      {
        id: 'arch',
        titulo: 'Arch Linux e derivadas',
        para: 'Manjaro, EndeavourOS, CachyOS.',
        comando: 'yay -S dataforge   #  ou: paru -S dataforge',
        nota: 'O PKGBUILD está em packaging/arch/ do repositório. Enquanto o pacote não está no AUR, dá para construir dali: makepkg -si.',
        pronto: false,
      },
      {
        id: 'deb',
        titulo: 'Debian e Ubuntu (.deb)',
        para: 'Também Mint, Pop!_OS, Zorin.',
        arquivo: `${RELEASES}/dataforge_${VERSAO}_all.deb`,
        comando: 'sudo apt install ./dataforge_1.0.0_all.deb',
        tamanho: '~6 MB',
        nota: 'Instala a árvore inteira em /usr/lib/python3/dist-packages e não baixa nada — a linguagem não tem dependência de runtime. Só o comando dataforge entra em /usr/bin: o apelido df ficaria por cima do df do coreutils.',
        pronto: true,
      },
      {
        id: 'linux-bin',
        titulo: 'Executável (.tar.gz)',
        para: 'Qualquer distribuição, sem Python e sem gerenciador.',
        arquivo: `${RELEASES}/dataforge-linux-x64.tar.gz`,
        tamanho: '~18 MB',
        nota: 'Pede glibc 2.31 ou mais nova — Debian 11, Ubuntu 20.04, RHEL 9, Fedora e o que vier depois. Testado sem Python instalado em dez distribuições. Em glibc mais velha (Debian 10, RHEL 8) ou no Alpine, que usa musl, use o comando acima.',
        pronto: true,
      },
    ],
  },
  {
    grupo: 'Multiplataforma',
    itens: [
      {
        id: 'pip',
        titulo: 'pip',
        para: 'Quem já tem Python 3.10+ e quer a linguagem no ambiente dele.',
        comando: 'pip install dataforge-lang',
        nota: 'É o único caminho que deixa você usar a ponte para o Python com os seus próprios pacotes instalados.',
        pronto: true,
        recomendado: true,
      },
      {
        id: 'docker',
        titulo: 'Docker',
        para: 'Sem instalar nada na máquina.',
        comando: 'docker run --rm -it estevan5s/dataforge repl',
        nota: 'Imagem multi-estágio, usuário sem privilégio, 51 MB comprimida. Para rodar um arquivo seu: docker run --rm -v "$PWD:/app" estevan5s/dataforge run main.df. Tags: latest e 1.0.0.',
        // A imagem está publicada — ficou 'false' depois de o push
        // acontecer, e a página anunciava como "na próxima versão" algo
        // que já estava no ar. O inverso do erro dos downloads, e o
        // mesmo defeito: a página e a realidade em dois lugares.
        pronto: true,
      },
      {
        id: 'fonte',
        titulo: 'Do código-fonte',
        para: 'Para contribuir, ou para ler o interpretador.',
        comando: 'git clone https://github.com/estevam5s/DataForge\ncd DataForge\npip install -e ".[dev]"',
        pronto: true,
      },
      {
        id: 'tar',
        titulo: 'Tarball do código',
        para: 'Sem git, sem GitHub.',
        arquivo: `/dist/dataforge-${VERSAO}.tar.gz`,
        tamanho: '~1,3 MB',
        nota: 'Com SHA-256 ao lado, em /dist/dataforge-1.0.0.tar.gz.sha256.',
        pronto: true,
      },
    ],
  },
];

function Etiqueta({ children, tom }: { children: string; tom: 'ok' | 'espera' }) {
  const cor =
    tom === 'ok'
      ? 'border-[color:var(--accent)]/40 text-accent'
      : 'border-[color:var(--border)] text-muted';
  return (
    <span className={`rounded-full border px-2 py-[2px] text-[11px] font-semibold ${cor}`}>
      {children}
    </span>
  );
}

function Cartao({ forma }: { forma: Forma }) {
  return (
    <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[15px] font-bold text-strong">{forma.titulo}</h3>
        {forma.recomendado && <Etiqueta tom="ok">recomendado</Etiqueta>}
        {!forma.pronto && (
          <Etiqueta tom="espera">{forma.espera ?? 'na próxima versão'}</Etiqueta>
        )}
        {forma.tamanho && (
          <span className="ml-auto text-[12px] text-muted">{forma.tamanho}</span>
        )}
      </div>

      <p className="mt-1 text-[13px] leading-[20px] text-muted">{forma.para}</p>

      {forma.comando && (
        <div className="mt-3">
          <CodeBlock code={forma.comando} lang="bash" />
        </div>
      )}

      {forma.arquivo && forma.pronto && (
        <a
          href={forma.arquivo}
          className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[color:var(--accent)]/40 px-3 py-[6px] text-[13px] font-semibold text-accent transition hover:bg-[color:var(--accent)]/10"
        >
          Baixar
          <span aria-hidden>↓</span>
        </a>
      )}

      {forma.nota && (
        <p className="mt-3 text-[12px] leading-[19px] text-muted">{forma.nota}</p>
      )}
    </div>
  );
}

export default function Pagina() {
  const totalExercicios = Object.values(dados.exercicios).reduce(
    (soma, lista) => soma + lista.length,
    0,
  );

  return (
    // '.lp' — o layout do SITE, e nao o da documentacao.
    //
    // A pagina usava o <Header> de '/docs': barra de busca, 'Começar',
    // 'Exercícios', 'Kiln', 'Biblioteca'. Instalar a linguagem nao e
    // um assunto da documentacao, e quem chega pela home trocava de
    // mundo ao clicar em Download — outra barra, outra cor, outro
    // rodape.
    <div className="lp min-h-screen">
      <NavSite />

      <main id="conteudo" className="mx-auto max-w-[900px] px-4 py-14 sm:px-10 sm:py-20">
        <p className="nav-label mb-2 text-accent">Download</p>
        <h1 className="text-[32px] font-extrabold leading-[1.15] tracking-tight text-strong sm:text-[38px]">
          DataForge {VERSAO}
        </h1>
        <p className="mt-3 max-w-[640px] text-[16px] leading-[26px] text-muted">
          Todas as formas de instalar, em um lugar. Se você só quer experimentar,
          o{' '}
          <Link href="/instalar" className="text-accent underline-offset-2 hover:underline">
            assistente de instalação
          </Link>{' '}
          detecta o seu sistema e monta o comando.
        </p>

        <div className="mt-6 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
          <p className="text-[13px] leading-[21px] text-muted">
            <strong className="text-strong">Qual escolher.</strong> Se você{' '}
            <strong className="text-strong">usa</strong> a linguagem e não mexe em
            Python, pegue o executável ou o instalador — eles trazem o Python
            dentro. Se você <strong className="text-strong">já programa em Python</strong> e
            quer usar os seus pacotes pela{' '}
            <Link href="/docs/tecnicas/ponte" className="text-accent underline-offset-2 hover:underline">
              ponte
            </Link>
            , use o <code className="text-accent">pip</code>: é o único caminho em
            que o <code className="text-accent">adopt Python.numpy</code> enxerga o
            que você já tem instalado.
          </p>
        </div>

        {FORMAS.map((secao) => (
          <section key={secao.grupo} className="mt-10">
            <h2 className="text-[20px] font-bold tracking-tight text-strong">
              {secao.grupo}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {secao.itens.map((forma) => (
                <Cartao key={forma.id} forma={forma} />
              ))}
            </div>
          </section>
        ))}

        <section className="mt-12 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5">
          <h2 className="text-[16px] font-bold text-strong">Conferir o que você baixou</h2>
          <p className="mt-2 text-[13px] leading-[21px] text-muted">
            Cada release traz um <code className="text-accent">SHA256SUMS.txt</code> com a
            soma de todos os arquivos. Vale conferir — um download pela metade
            existe, tem o nome certo, e não funciona.
          </p>
          <p className="mt-2 text-[13px] leading-[21px] text-muted">
            Baixe as somas por{' '}
            <a href="/baixar/SHA256SUMS.txt" className="text-accent hover:underline">
              /baixar/SHA256SUMS.txt
            </a>
            . Os arquivos acima saem deste domínio, e não do GitHub: um
            ambiente que bloqueia o GitHub não impede a instalação.
          </p>
          <div className="mt-3">
            <CodeBlock
              code={`# Linux e macOS\nsha256sum -c SHA256SUMS.txt\n\n# Windows (PowerShell)\nGet-FileHash dataforge-windows-x64.zip -Algorithm SHA256`}
              lang="bash"
            />
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-[20px] font-bold tracking-tight text-strong">
            Depois de instalar
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Link
              href="/docs/primeiros-passos"
              className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 transition hover:border-[color:var(--accent)]/40"
            >
              <p className="text-[14px] font-bold text-strong">Primeiros passos</p>
              <p className="mt-1 text-[12px] leading-[19px] text-muted">
                Do <code>dataforge repl</code> ao primeiro programa.
              </p>
            </Link>
            <Link
              href="/docs/exercicios"
              className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 transition hover:border-[color:var(--accent)]/40"
            >
              <p className="text-[14px] font-bold text-strong">
                {totalExercicios} exercícios
              </p>
              <p className="mt-1 text-[12px] leading-[19px] text-muted">
                Cada um com <code>assert</code>, todos verificados.
              </p>
            </Link>
            <Link
              href="/docs/editor"
              className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 transition hover:border-[color:var(--accent)]/40"
            >
              <p className="text-[14px] font-bold text-strong">O editor</p>
              <p className="mt-1 text-[12px] leading-[19px] text-muted">
                <code>dataforge editor</code> instala a extensão do VS Code.
              </p>
            </Link>
          </div>
        </section>
      </main>

      <RodapeSite />
    </div>
  );
}
