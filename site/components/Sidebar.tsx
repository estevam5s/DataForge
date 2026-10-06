'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { navGroups, type NavSection } from '@/lib/nav';
import { Icone } from './IconesDocs';

/** Sem acento e em minúsculas: "laço" acha "Laços" e "laco". */
function normalizar(texto: string) {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/**
 * O trecho que casou com o filtro, marcado.
 *
 * A posição é procurada no texto NORMALIZADO e aplicada no original:
 * os dois têm o mesmo comprimento, porque a normalização só remove os
 * acentos combinantes que o NFD separou — e o original não os tem
 * separados. Por isso a conta é feita no NFD do original.
 */
function Realce({ texto, termo }: { texto: string; termo: string }) {
  if (!termo) return <>{texto}</>;
  const decomposto = texto.normalize('NFD');
  const semAcento = decomposto.replace(/[̀-ͯ]/g, '');
  const i = semAcento.toLowerCase().indexOf(termo);
  if (i < 0) return <>{texto}</>;

  // Mapeia a posição no texto sem acento de volta ao decomposto.
  const mapa: number[] = [];
  for (let k = 0; k < decomposto.length; k++) {
    if (!/[̀-ͯ]/.test(decomposto[k])) mapa.push(k);
  }
  const inicio = mapa[i];
  const fim = i + termo.length < mapa.length ? mapa[i + termo.length] : decomposto.length;
  return (
    <>
      {decomposto.slice(0, inicio).normalize('NFC')}
      <mark className="rounded-[3px] bg-accent/15 px-px text-strong">
        {decomposto.slice(inicio, fim).normalize('NFC')}
      </mark>
      {decomposto.slice(fim).normalize('NFC')}
    </>
  );
}

/**
 * Uma seção que abre e fecha com altura animada.
 *
 * `height: auto` não anima. Medimos o conteúdo e animamos até a altura
 * exata; ao terminar, soltamos para `auto` — senão uma seção que muda de
 * tamanho depois (por quebra de linha, por zoom) fica cortada.
 */
function Painel({ aberto, children, id }: { aberto: boolean; children: React.ReactNode; id: string }) {
  const conteudo = useRef<HTMLDivElement>(null);
  const [altura, setAltura] = useState<number | undefined>(aberto ? undefined : 0);

  useEffect(() => {
    const elemento = conteudo.current;
    if (!elemento) return;

    if (aberto) {
      setAltura(elemento.scrollHeight);
      const t = setTimeout(() => setAltura(undefined), 220);
      return () => clearTimeout(t);
    }
    // Fixa a altura atual antes de ir a zero: de `auto` não há transição.
    setAltura(elemento.scrollHeight);
    const t = requestAnimationFrame(() => setAltura(0));
    return () => cancelAnimationFrame(t);
  }, [aberto]);

  return (
    <div
      id={id}
      style={{ height: altura }}
      className="overflow-hidden transition-[height] duration-200 ease-out"
      aria-hidden={!aberto}
    >
      <div ref={conteudo}>{children}</div>
    </div>
  );
}

/**
 * A barra lateral da documentação.
 *
 * Três decisões, e o defeito de cada uma:
 *
 * | Decisão | Sem ela |
 * |---|---|
 * | grupos acima das seções | 43 títulos no mesmo nível, e achar "concorrência" exigia ler os 43 |
 * | a seção é texto normal, e só o grupo é caixa alta | quarenta rótulos gritando juntos; nenhum era lido, e os longos eram cortados |
 * | o filtro mostra a ROTA, não só a seção | com 190 rotas, saber que "Laços" está em "Visão geral" é metade da resposta |
 *
 * `atalho` liga o `/` para focar o filtro. Só a barra da tela larga o
 * liga: a da gaveta do celular é uma segunda instância, e duas
 * disputariam a mesma tecla.
 */
export function Sidebar({
  onNavigate,
  atalho = false,
}: {
  onNavigate?: () => void;
  atalho?: boolean;
}) {
  const pathname = usePathname() ?? '/';
  const atual = pathname.replace(/\/$/, '') || '/';
  const [filtro, setFiltro] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const termo = normalizar(filtro.trim());

  // Aberta fica UMA seção: a que contém a página atual.
  //
  // Antes este efeito só acrescentava — nunca tirava. Cada navegação
  // deixava a seção anterior aberta, e depois de alguns cliques a barra
  // estava com tudo escancarado. Trocar o conjunto inteiro a cada rota
  // dá o comportamento de sanfona; abrir outras à mão continua valendo
  // até a próxima navegação.
  const secaoDaRota = (caminho: string) =>
    navGroups.flatMap((g) => g.sections).find((s) => s.items.some((i) => i.href === caminho))?.title;

  const [abertas, setAbertas] = useState<Set<string>>(() => {
    const dona = secaoDaRota(atual);
    return new Set(dona ? [dona] : []);
  });

  useEffect(() => {
    const dona = secaoDaRota(atual);
    setAbertas(new Set(dona ? [dona] : []));
    setFiltro('');
  }, [atual]);

  useEffect(() => {
    if (!atalho) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo && (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName))) return;
      e.preventDefault();
      campo.current?.focus();
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [atalho]);

  const alternar = (titulo: string) =>
    setAbertas((anteriores) => {
      const proximas = new Set(anteriores);
      proximas.has(titulo) ? proximas.delete(titulo) : proximas.add(titulo);
      return proximas;
    });

  // Com filtro, cada seção mostra só o que casou — ou tudo, se o
  // próprio nome da seção casou: quem digita "kiln" quer a seção inteira.
  const grupos = useMemo(() => {
    if (!termo) return navGroups.map((g) => ({ ...g, secoes: g.sections }));
    return navGroups
      .map((g) => ({
        ...g,
        secoes: g.sections
          .map((s): NavSection => {
            if (normalizar(s.title).includes(termo)) return s;
            return { ...s, items: s.items.filter((i) => normalizar(i.title).includes(termo)) };
          })
          .filter((s) => s.items.length > 0),
      }))
      .filter((g) => g.secoes.length > 0);
  }, [termo]);

  const achados = grupos.reduce((n, g) => n + g.secoes.reduce((m, s) => m + s.items.length, 0), 0);

  const buscarNoSite = () => {
    window.dispatchEvent(new CustomEvent('df:buscar', { detail: filtro.trim() }));
  };

  return (
    <nav aria-label="Navegação da documentação" className="pb-3">
      <div className="sticky top-0 z-10 -mx-1 bg-base px-1 pb-3 pt-1">
        <label className="group relative flex items-center">
          <span className="sr-only">Filtrar a navegação</span>
          <Icone nome="filtro" tamanho={14} className="pointer-events-none absolute left-2.5 text-muted" />
          <input
            ref={campo}
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setFiltro('');
                campo.current?.blur();
              }
            }}
            placeholder="Filtrar páginas"
            className="h-8 w-full rounded-md border border-line bg-surface pl-8 pr-8 text-[13px] text-strong placeholder:text-muted/80 transition-colors hover:border-muted/40 focus:border-accent/60 focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-accent/20"
          />
          {filtro ? (
            <button
              type="button"
              onClick={() => {
                setFiltro('');
                campo.current?.focus();
              }}
              className="absolute right-1.5 rounded p-0.5 text-muted hover:text-strong"
              aria-label="Limpar o filtro"
            >
              <Icone nome="fechar" tamanho={13} />
            </button>
          ) : (
            atalho && <kbd className="kbd pointer-events-none absolute right-2">/</kbd>
          )}
        </label>
        {termo && (
          <p className="mt-2 px-1 text-[11.5px] text-muted" aria-live="polite">
            {achados === 0
              ? 'Nenhuma página com esse nome.'
              : `${achados} ${achados === 1 ? 'página' : 'páginas'}`}
          </p>
        )}
      </div>

      {termo && achados === 0 && (
        <div className="px-1 text-[13px] text-muted">
          <p>O filtro olha só os títulos da barra.</p>
          <button
            type="button"
            onClick={buscarNoSite}
            className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 font-medium text-strong transition-colors hover:bg-raised"
          >
            <Icone nome="busca" tamanho={13} />
            Buscar &ldquo;{filtro.trim()}&rdquo; no site
          </button>
        </div>
      )}

      {grupos.map((grupo, g) => (
        <div key={grupo.title} className={g === 0 ? '' : 'mt-5'}>
          <p className="nav-grupo mb-1">{grupo.title}</p>

          {grupo.secoes.map((secao) => {
            const unico = secao.standalone && secao.items.length === 1;

            if (unico) {
              const item = secao.items[0];
              const ativo = item.href === atual;
              return (
                <Link
                  key={secao.title}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={ativo ? 'page' : undefined}
                  className={`block rounded-md px-2.5 py-[5px] text-[13.5px] font-medium leading-[19px] transition-colors duration-150 ${
                    ativo ? 'bg-raised text-strong' : 'text-texto hover:bg-raised/60 hover:text-strong'
                  }`}
                >
                  <Realce texto={secao.title} termo={termo} />
                </Link>
              );
            }

            const aberta = Boolean(termo) || abertas.has(secao.title);
            const contemAtual = secao.items.some((i) => i.href === atual);
            const idPainel = `secao-${normalizar(secao.title).replace(/[^a-z0-9]+/g, '-')}`;

            return (
              <div key={secao.title}>
                <button
                  type="button"
                  onClick={() => alternar(secao.title)}
                  aria-expanded={aberta}
                  aria-controls={idPainel}
                  disabled={Boolean(termo)}
                  className={`group flex w-full items-center gap-2 rounded-md px-2.5 py-[5px] text-left text-[13.5px] font-medium leading-[19px] transition-colors duration-150 disabled:cursor-default ${
                    contemAtual ? 'text-strong' : 'text-texto hover:bg-raised/60 hover:text-strong'
                  }`}
                >
                  <span className="min-w-0 flex-1 truncate" title={secao.title}>
                    <Realce texto={secao.title} termo={termo} />
                  </span>
                  <Icone
                    nome="chevron"
                    tamanho={13}
                    className={`text-muted/70 transition-transform duration-200 group-hover:text-muted ${
                      aberta ? 'rotate-90' : ''
                    }`}
                  />
                </button>

                <Painel aberto={aberta} id={idPainel}>
                  <ul className="relative mb-1.5 ml-[18px] mt-0.5 border-l border-line">
                    {secao.items.map((item) => {
                      const ativo = item.href === atual;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={onNavigate}
                            aria-current={ativo ? 'page' : undefined}
                            tabIndex={aberta ? undefined : -1}
                            className={`relative -ml-px block border-l py-[4px] pl-3 pr-2 text-[13px] leading-[18px] transition-colors duration-150 ${
                              ativo
                                ? 'border-accent font-medium text-strong'
                                : 'border-transparent text-muted hover:border-muted/50 hover:text-strong'
                            }`}
                          >
                            <Realce texto={item.title} termo={termo} />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </Painel>
              </div>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
