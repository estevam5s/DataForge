'use client';

import { useEffect, useRef, useState } from 'react';

export type Heading = { id: string; text: string; level: 2 | 3 };

/**
 * Índice "Nesta página". Acompanha a rolagem destacando a seção visível.
 *
 * ─── Duas coisas que ele precisa fazer, e não fazia ─────────────
 *
 * 1. **Acompanhar sozinho.** Numa página com trinta títulos o índice
 *    é mais alto que a tela, e o item destacado saía de vista: a
 *    pessoa rolava o texto, o marcador vermelho descia para fora do
 *    índice, e para vê-lo era preciso rolar o índice **à mão**. Um
 *    índice que exige ser rolado para mostrar onde você está deixou
 *    de responder à única pergunta dele.
 *
 * 2. **Mostrar `código` como código.** O texto vem dos títulos, e
 *    título de referência costuma ser um nome de arquivo ou de rota
 *    (`` `/api/sintaxe.json` ``). Sem tratamento, as crases apareciam
 *    literais na tela — o índice de `/api` era uma coluna de acentos
 *    graves.
 */
export function Toc({ headings }: { headings: Heading[] }) {
  const [ativo, setAtivo] = useState<string>('');
  const lista = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (headings.length === 0) return;

    const observador = new IntersectionObserver(
      (entradas) => {
        const visiveis = entradas
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visiveis[0]) setAtivo(visiveis[0].target.id);
      },
      // A faixa estreita no topo evita que o último título "ganhe" a disputa
      { rootMargin: '-72px 0px -70% 0px', threshold: 0 },
    );

    const alvos = headings
      .map((h) => document.getElementById(h.id))
      .filter((e): e is HTMLElement => e !== null);
    alvos.forEach((e) => observador.observe(e));
    return () => observador.disconnect();
  }, [headings]);

  /* ── O índice acompanha o item ativo ──────────────────────────
   *
   * `scrollIntoView` está DE FORA de propósito: ele rola todos os
   * ancestrais roláveis, e o de cima é a janela. O índice puxaria a
   * página junto — a pessoa rolaria o texto e o texto pularia sozinho,
   * que é pior que o problema original.
   *
   * Aqui a conta é feita à mão e escrita num contêiner só: o do
   * próprio índice. E só quando o item está FORA da faixa visível —
   * rolar um item que já está à vista faria a coluna tremer a cada
   * título que passa.
   */
  useEffect(() => {
    if (!ativo || !lista.current) return;

    const caixa = lista.current.closest<HTMLElement>('[data-toc-rolagem]');
    if (!caixa) return;

    const item = lista.current.querySelector<HTMLElement>(
      `[data-id="${CSS.escape(ativo)}"]`,
    );
    if (!item) return;

    const margem = 24;
    const topoDoItem = item.offsetTop - caixa.offsetTop;
    const fimDoItem = topoDoItem + item.offsetHeight;
    const topoVisivel = caixa.scrollTop;
    const fimVisivel = topoVisivel + caixa.clientHeight;

    if (topoDoItem < topoVisivel + margem) {
      caixa.scrollTo({ top: Math.max(0, topoDoItem - margem), behavior: 'smooth' });
    } else if (fimDoItem > fimVisivel - margem) {
      caixa.scrollTo({
        top: fimDoItem - caixa.clientHeight + margem,
        behavior: 'smooth',
      });
    }
  }, [ativo]);

  if (headings.length === 0) return null;

  return (
    <nav aria-label="Nesta página" className="text-[13px]">
      <p className="nav-grupo mb-2.5 !px-0">Nesta página</p>
      <ul ref={lista} className="border-l border-line">
        {headings.map((h) => {
          const ativoAqui = ativo === h.id;
          return (
            <li key={h.id} data-id={h.id}>
              <a
                href={`#${h.id}`}
                aria-current={ativoAqui ? 'location' : undefined}
                className={`-ml-px block border-l py-[5px] leading-[18px] transition-colors duration-150 ${
                  h.level === 3 ? 'pl-6' : 'pl-3'
                } ${
                  ativoAqui
                    ? 'border-accent text-strong'
                    : 'border-transparent text-muted hover:text-strong'
                }`}
              >
                <ComCodigo texto={h.text} />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** `crase` vira <code>, como no resto do site. */
function ComCodigo({ texto }: { texto: string }) {
  if (!texto.includes('`')) return <>{texto}</>;
  return (
    <>
      {texto.split(/(`[^`]+`)/g).map((parte, i) =>
        parte.startsWith('`') && parte.endsWith('`') && parte.length > 2 ? (
          <code
            key={i}
            className="rounded bg-raised/70 px-1 py-px text-[0.92em] tracking-tight"
          >
            {parte.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{parte}</span>
        ),
      )}
    </>
  );
}

/**
 * O índice da página quando não há coluna para ele (abaixo de 1280 px).
 *
 * Antes ele simplesmente sumia: no celular e no notebook pequeno, uma
 * página com vinte títulos não tinha sumário nenhum, e a única forma de
 * achar a seção era rolar. `<details>` abre e fecha sem JavaScript, e
 * escolher um título fecha a caixa — senão ela cobriria o texto para o
 * qual a pessoa acabou de pular.
 */
export function IndiceCompacto({ headings }: { headings: Heading[] }) {
  const caixa = useRef<HTMLDetailsElement>(null);
  return (
    <details ref={caixa} className="group rounded-lg border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-[13px] font-medium text-strong [&::-webkit-details-marker]:hidden">
        <span>
          Nesta página <span className="font-normal text-muted">· {headings.length} títulos</span>
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-muted transition-transform duration-200 group-open:rotate-180"
          aria-hidden="true"
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </summary>
      <ul className="border-t border-line px-4 py-2 text-[13.5px]">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              onClick={() => caixa.current?.removeAttribute('open')}
              className={`block py-1.5 text-muted !no-underline transition-colors hover:text-strong ${
                h.level === 3 ? 'pl-4' : ''
              }`}
            >
              <ComCodigo texto={h.text} />
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
