'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import dados from '@/lib/dados-gerados.json';
import { Logo } from '@/components/Logo';
import { IconeRede, REDES } from '@/components/Redes';
import { Icone } from '@/components/IconesDocs';

const links = [
  { t: 'Documentação', h: '/docs' },
  { t: 'Exercícios', h: '/docs/exercicios' },
  { t: 'Biblioteca', h: '/docs/biblioteca' },
  { t: 'Kiln', h: '/docs/kiln' },
  { t: 'Download', h: '/download' },
  { t: 'Roadmap', h: '/roadmap' },
];

const github = REDES.find((r) => r.nome === 'GitHub')!;

/**
 * Barra da landing.
 *
 * `sticky`, não `absolute`: assim ela acompanha a rolagem em vez de
 * ficar presa ao topo do documento e sumir na primeira rolada.
 *
 * A classe `lp-barra` não é decoração: ela isenta esta barra do
 * `overflow-x: clip` que as seções da landing têm. Qualquer `overflow`
 * diferente de `visible` num ANCESTRAL desliga o sticky do filho — sem
 * erro e sem aviso, ele simplesmente vira `relative` e some depois da
 * primeira dobra.
 *
 * Era uma pílula flutuante de 76 px com desfoque, a marca sozinha e a
 * versão escrita à mão — "v1.0.0" quando a linguagem já estava na 1.1.1.
 * Hoje é a mesma barra da documentação: colada, com uma linha embaixo, a
 * marca com o nome, e a versão lida dos dados gerados.
 */
export function NavSite() {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    document.body.style.overflow = aberto ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [aberto]);

  return (
    <>
      <div className="lp-barra sticky inset-x-0 top-0 z-50 border-b border-[var(--lp-line)] bg-[var(--lp-bg)]">
        <nav className="mx-auto flex h-[60px] max-w-[1200px] items-center gap-6 px-5 sm:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="DataForge, início">
            <Logo size={30} />
            <span className="text-[16px] font-bold tracking-[-0.2px] text-white">DataForge</span>
          </Link>
          <Link
            href="/docs/versoes"
            className="lp-mono -ml-3 hidden rounded border border-[var(--lp-line)] px-1.5 py-px text-[11px] text-white/50 transition-colors hover:border-white/25 hover:text-white sm:block"
            title="Notas de versão"
          >
            v{dados.versaoDaLinguagem}
          </Link>

          <div className="ml-4 hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <Link key={l.h} href={l.h} className="lp-link">
                {l.t}
              </Link>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <a
              href={github.href}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Repositório no GitHub"
              className="hidden rounded-md p-2 text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white sm:block"
            >
              <IconeRede rede={github} tamanho={18} />
            </a>
            <Link
              href="/docs/primeiros-passos"
              className="hidden h-9 items-center rounded-md bg-white px-4 text-[14px] font-semibold text-black transition-colors hover:bg-white/85 sm:inline-flex"
            >
              Começar
            </Link>
            <button
              onClick={() => setAberto((v) => !v)}
              className="rounded-md p-2 text-white/70 transition-colors hover:text-white lg:hidden"
              aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={aberto}
            >
              <Icone nome={aberto ? 'fechar' : 'menu'} tamanho={20} />
            </button>
          </div>
        </nav>
      </div>

      {/* No celular, o menu ocupa a tela: uma caixinha com seis links
          numa tela de 390 px força a mira e desperdiça o espaço. */}
      {aberto && (
        <div className="fixed inset-0 top-[60px] z-[60] flex flex-col bg-[var(--lp-bg)] lg:hidden">
          <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-5 py-6">
            {links.map((l) => (
              <Link
                key={l.h}
                href={l.h}
                onClick={() => setAberto(false)}
                className="rounded-lg px-3 py-3.5 text-[20px] font-semibold tracking-tight text-white/90 transition-colors hover:bg-white/5 hover:text-white"
              >
                {l.t}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-3 border-t border-[var(--lp-line)] px-5 py-5">
            <Link
              href="/docs/primeiros-passos"
              onClick={() => setAberto(false)}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-white text-[15px] font-semibold text-black"
            >
              Começar
            </Link>
            <a
              href={github.href}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--lp-line)] px-4 text-[14px] text-white/80"
            >
              <IconeRede rede={github} tamanho={16} />
              GitHub
            </a>
          </div>
        </div>
      )}
    </>
  );
}
