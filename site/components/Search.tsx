'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { allRoutes, groupOf, sectionOf } from '@/lib/nav';
import { Icone } from './IconesDocs';

/**
 * Busca por título de página, aberta com ⌘K / Ctrl+K.
 *
 * O índice são as próprias rotas — suficiente para um site de documentação
 * com pouco mais de cem páginas, e sem depender de serviço externo.
 */
export function Search() {
  const [aberto, setAberto] = useState(false);
  const [termo, setTermo] = useState('');
  const [selecionado, setSelecionado] = useState(0);
  const campo = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const resultados = useMemo(() => {
    const t = termo.trim().toLowerCase();
    if (!t) return allRoutes.slice(0, 8);
    const normalizar = (s: string) =>
      s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const alvo = normalizar(t);
    return allRoutes
      .map((r) => {
        const titulo = normalizar(r.title);
        const secao = normalizar(sectionOf(r.href)?.title ?? '');
        // Prefixo do título pesa mais que ocorrência no meio ou na seção
        let peso = -1;
        if (titulo.startsWith(alvo)) peso = 0;
        else if (titulo.includes(alvo)) peso = 1;
        else if (r.href.includes(alvo)) peso = 2;
        else if (secao.includes(alvo)) peso = 3;
        return { rota: r, peso };
      })
      .filter((x) => x.peso >= 0)
      .sort((a, b) => a.peso - b.peso)
      .slice(0, 12)
      .map((x) => x.rota);
  }, [termo]);

  const fechar = useCallback(() => {
    setAberto(false);
    setTermo('');
    setSelecionado(0);
  }, []);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAberto((v) => !v);
      }
      if (e.key === 'Escape') fechar();
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [fechar]);

  useEffect(() => {
    if (aberto) setTimeout(() => campo.current?.focus(), 30);
  }, [aberto]);

  // Outras partes da casca pedem a busca por evento: o filtro da barra
  // lateral, quando não acha nada ("buscar isto no site"), e a lupa do
  // celular, onde o campo não cabe no topo. Um contexto React só para
  // isso amarraria três componentes que hoje não se conhecem.
  useEffect(() => {
    const pedido = (e: Event) => {
      const termo = (e as CustomEvent<string>).detail ?? '';
      setTermo(termo);
      setAberto(true);
    };
    window.addEventListener('df:buscar', pedido);
    return () => window.removeEventListener('df:buscar', pedido);
  }, []);

  useEffect(() => setSelecionado(0), [termo]);

  const navegarComTeclado = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelecionado((i) => Math.min(i + 1, resultados.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelecionado((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && resultados[selecionado]) {
      e.preventDefault();
      router.push(resultados[selecionado].href);
      fechar();
    }
  };

  return (
    <>
      <button
        onClick={() => setAberto(true)}
        className="flex h-8 w-full items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-left text-[13px] text-muted transition-colors hover:border-muted/40 hover:text-texto"
        aria-label="Buscar na documentação"
      >
        <Icone nome="busca" tamanho={14} />
        <span className="flex-1 truncate">Buscar na documentação</span>
        <kbd className="kbd">⌘K</kbd>
      </button>

      {aberto && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-3 pt-[10vh] animate-[fade_.12s_ease]"
          onClick={fechar}
          role="dialog"
          aria-modal="true"
          aria-label="Busca"
        >
          <div
            className="w-full max-w-[600px] overflow-hidden rounded-xl border border-line bg-surface shadow-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Icone nome="busca" tamanho={16} className="text-muted" />
              <input
                ref={campo}
                value={termo}
                onChange={(e) => setTermo(e.target.value)}
                onKeyDown={navegarComTeclado}
                placeholder="Buscar páginas, módulos, exercícios…"
                className="flex-1 bg-transparent py-3.5 text-[15px] text-strong placeholder:text-muted focus:outline-none focus-visible:outline-none"
                aria-label="Termo de busca"
              />
              <kbd className="kbd">esc</kbd>
            </div>

            <ul className="max-h-[52vh] overflow-y-auto p-2">
              {!termo.trim() && (
                <li className="nav-grupo px-3 pb-1 pt-1.5">Começar por</li>
              )}
              {resultados.length === 0 && (
                <li className="px-3 py-8 text-[14px] text-muted">
                  <p>
                    Nenhum título com <span className="text-strong">&ldquo;{termo}&rdquo;</span>.
                  </p>
                  <p className="mt-1 text-[13px]">
                    A busca olha títulos e caminhos das páginas. Tente o nome do módulo
                    (<code className="font-mono text-[12px]">Arcane.Regex</code>) ou da palavra
                    da linguagem (<code className="font-mono text-[12px]">match</code>).
                  </p>
                </li>
              )}
              {resultados.map((r, i) => (
                <li key={r.href}>
                  <Link
                    href={r.href}
                    onClick={fechar}
                    onMouseEnter={() => setSelecionado(i)}
                    className={`flex items-center gap-3 rounded-md px-3 py-2 text-[14px] transition-colors ${
                      i === selecionado ? 'bg-raised text-strong' : 'text-texto'
                    }`}
                  >
                    <span className="min-w-0 flex-1 truncate">{r.title}</span>
                    <span className="hidden shrink-0 truncate text-[12px] text-muted sm:block">
                      {[groupOf(r.href)?.title, sectionOf(r.href)?.title]
                        .filter((t, k, l) => t && l.indexOf(t) === k)
                        .join(' › ')}
                    </span>
                    <Icone
                      nome="chevron"
                      tamanho={12}
                      className={i === selecionado ? 'text-accent' : 'text-transparent'}
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4 border-t border-line px-4 py-2 text-[11.5px] text-muted">
              <span className="flex items-center gap-1"><kbd className="kbd">↑</kbd><kbd className="kbd">↓</kbd> navegar</span>
              <span className="flex items-center gap-1"><kbd className="kbd">↵</kbd> abrir</span>
              <span className="hidden items-center gap-1 sm:flex"><kbd className="kbd">esc</kbd> fechar</span>
              <span className="ml-auto">{allRoutes.length} páginas</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
