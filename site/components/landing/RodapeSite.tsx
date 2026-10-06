import Link from 'next/link';
import dados from '@/lib/dados-gerados.json';
import { Logo } from '@/components/Logo';
import { REPO } from '@/components/Redes';

const colunas = [
  {
    t: 'Começar',
    l: [
      { t: 'Introdução', h: '/docs' },
      { t: 'Primeiros passos', h: '/docs/primeiros-passos' },
      { t: 'Instalação', h: '/docs/instalacao' },
      { t: 'Exercícios', h: '/docs/exercicios' },
    ],
  },
  {
    t: 'Referência',
    l: [
      { t: 'Gramática', h: '/docs/referencia/gramatica' },
      { t: 'Palavras reservadas', h: '/docs/referencia/palavras-reservadas' },
      { t: 'Funções embutidas', h: '/docs/referencia/embutidas' },
      { t: 'Biblioteca Arcane', h: '/docs/biblioteca' },
    ],
  },
  {
    t: 'Ferramentas',
    l: [
      { t: 'CLI', h: '/docs/cli' },
      { t: 'Análise estática', h: '/docs/tecnicas/analise-estatica' },
      { t: 'Testes', h: '/docs/tecnicas/testes' },
      { t: 'Extensão do editor', h: '/docs/editor' },
    ],
  },
  {
    t: 'Projeto',
    l: [
      { t: 'Download', h: '/download' },
      { t: 'Roadmap', h: '/roadmap' },
      { t: 'API pública', h: '/api' },
      { t: 'Contribuir', h: '/docs/contribuir' },
    ],
  },
];

/**
 * O rodapé — só para lugares que existem.
 *
 * Havia um formulário "Inscrever" com campo de e-mail, e o texto logo
 * abaixo admitia que não havia lista nenhuma. Um formulário que não leva
 * a lugar algum é o sinal mais claro de página montada por molde. O que
 * existe de verdade é o GitHub, e é para lá que o rodapé aponta.
 */
export function RodapeSite() {
  return (
    <footer>
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <Logo size={26} />
              <span className="text-[16px] font-bold tracking-tight text-white">DataForge</span>
              <span className="lp-mono text-[11.5px] text-white/40">v{dados.versaoDaLinguagem}</span>
            </Link>
            <p className="mt-5 max-w-[40ch] text-[14.5px] leading-[24px] text-white/55">
              Uma linguagem de programação em português, de código aberto. Os
              lançamentos e o desenvolvimento acontecem no{' '}
              <a href={REPO} target="_blank" rel="noreferrer noopener" className="lp-link-texto">
                GitHub
              </a>
              .
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {colunas.map((c) => (
              <div key={c.t}>
                <p className="text-[13px] font-semibold text-white/85">{c.t}</p>
                <ul className="mt-4 space-y-2.5">
                  {c.l.map((l) => (
                    <li key={l.h}>
                      <Link href={l.h} className="text-[14px] text-white/55 transition-colors hover:text-white">
                        {l.t}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[var(--lp-line)] pt-6 text-[13px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>Licença MIT. Documentação em português.</p>
          <a href={REPO} target="_blank" rel="noreferrer noopener" className="lp-mono transition-colors hover:text-white">
            github.com/estevam5s/DataForge
          </a>
        </div>
      </div>
    </footer>
  );
}
