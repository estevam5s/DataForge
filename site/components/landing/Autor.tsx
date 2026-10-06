import Image from 'next/image';
import Link from 'next/link';
import dados from '@/lib/dados-gerados.json';

const AUTOR = {
  nome: 'Estevam Souza',
  papel: 'Autor da linguagem',
  // A foto é ARQUIVO DO REPOSITÓRIO, e não o endereço do LinkedIn.
  // Aquela URL é assinada e expira (`e=1853812800`): num dia qualquer
  // a página passaria a mostrar um buraco, sem nada explicando.
  foto: '/marca/estevam.jpg',
  github: 'https://github.com/estevam5s',
  linkedin: 'https://www.linkedin.com/in/estevam-souza',
  x: 'https://x.com/estevam5s',
  site: 'https://estevamsouza.com.br',
};

const contagem = (dados as unknown as {
  contagem: { testes: number; arquivosDf: number };
}).contagem;

const modulos = Object.keys(dados.modulos as Record<string, unknown>).length;
const simbolos = Object.values(
  dados.modulos as Record<string, { funcoes: unknown[] }>,
).reduce((n, m) => n + m.funcoes.length, 0);

/** O que uma pessoa só escreveu, em números que dá para conferir. */
const OBRA = [
  ['Lexer, parser e AST', 'tokens, INDENT/DEDENT, interpolação, 81 palavras'],
  ['Interpretador de árvore', 'e um compilador para fechamentos, de 1,5× a 1,8× mais rápido'],
  ['Analisador estático', 'nomes, aridade, tipos e membros, atravessando arquivos'],
  ['Dois frameworks web', 'Kiln (rotas, WebSocket, SSE) e Vitrine (dashboards)'],
  ['Gerenciador de pacotes', 'semver, lockfile, registro estático, integridade'],
  ['Servidor de linguagem e depurador', 'LSP e DAP, falados por stdio'],
];

/**
 * Quem escreveu.
 *
 * O conteúdo é de uma pessoa real e fica como está. O que mudou é a
 * forma: sem brilho de fundo, sem grade de cartões, e a obra como uma
 * lista que se lê de cima para baixo.
 */
export function Autor() {
  return (
    <section className="border-b border-[var(--lp-line)]">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-28">
        <div>
          <div className="flex items-center gap-5">
            <Image
              src={AUTOR.foto}
              alt={`Retrato de ${AUTOR.nome}`}
              width={96}
              height={96}
              className="h-[80px] w-[80px] shrink-0 rounded-xl object-cover ring-1 ring-white/10 sm:h-[96px] sm:w-[96px]"
              priority={false}
            />
            <div>
              <h2 className="text-[24px] font-semibold tracking-tight text-white">{AUTOR.nome}</h2>
              <p className="mt-1 text-[14px] text-white/50">{AUTOR.papel}</p>
            </div>
          </div>
          <p className="mt-8 max-w-[54ch] text-[16px] leading-[27px] text-white/70">
            DataForge é obra de uma pessoa. São {contagem.arquivosDf} arquivos{' '}
            <code className="lp-codigo">.df</code>, {modulos} módulos de biblioteca com{' '}
            {simbolos} símbolos e {contagem.testes} funções de teste, em Python e sem
            nenhuma dependência em tempo de execução.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]">
            <a href={AUTOR.github} target="_blank" rel="noreferrer noopener" className="lp-link-texto">GitHub</a>
            <a href={AUTOR.linkedin} target="_blank" rel="noreferrer noopener" className="lp-link-texto">LinkedIn</a>
            <a href={AUTOR.x} target="_blank" rel="noreferrer noopener" className="lp-link-texto">X</a>
            <a href={AUTOR.site} target="_blank" rel="noreferrer noopener" className="lp-link-texto">estevamsouza.com.br</a>
          </div>
          <p className="mt-8 max-w-[54ch] text-[13.5px] leading-[22px] text-white/45">
            Licença MIT. O{' '}
            <Link href="/docs/contribuir" className="lp-link-texto">guia de contribuição</Link>{' '}
            diz em quais dos cinco lugares cada recurso da linguagem encosta.
          </p>
        </div>

        <dl className="border-t border-[var(--lp-line)]">
          {OBRA.map(([t, d]) => (
            <div key={t} className="grid gap-1 border-b border-[var(--lp-line)] py-4 sm:grid-cols-[240px_minmax(0,1fr)] sm:gap-6">
              <dt className="text-[15px] font-semibold text-white">{t}</dt>
              <dd className="text-[14.5px] leading-[23px] text-white/60">{d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
