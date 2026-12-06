'use client';

/**
 * O vocabulário visual do painel: peças pequenas, animadas e reusáveis.
 *
 * Saiu do desenho de referência em `prompt/dashboard.md` (um painel de
 * vendas), traduzido para o que o painel do DataForge mostra — e com
 * três regras que ele também segue:
 *
 * 1. **Chega rápido e assenta devagar.** Toda entrada usa a mesma curva
 *    (`EXPO`); nada quica. Um painel que dança cansa na terceira visita.
 * 2. **`prefers-reduced-motion` desliga o movimento, não o conteúdo.**
 *    O `MotionConfig reducedMotion="user"` da casca faz isso para as
 *    transições; a contagem que sobe pula direto para o número final.
 * 3. **Nada é número inventado.** As peças desenham o que recebem; quem
 *    decide de onde vem o dado é a página — e a página diz quando é
 *    demonstração.
 *
 * Os gráficos são SVG escrito à mão, como em `Admin.tsx`: uma biblioteca
 * de gráficos custaria mais que todo o resto do painel.
 */

import {
  createContext, useCallback, useContext, useEffect, useId, useMemo, useRef,
  useState, type ReactNode,
} from 'react';
import {
  AnimatePresence, animate, motion, useMotionValue, useReducedMotion,
  useTransform,
} from 'motion/react';
import Link from 'next/link';
import { Check, Info, TriangleAlert, X } from 'lucide-react';

/* ── a curva da casa ─────────────────────────────────────────── */
export const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const SUAVE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* ── formatação pt-BR ────────────────────────────────────────── */
export const num = (n: number) => Math.round(n).toLocaleString('pt-BR');
export const pct = (n: number, casas = 0) =>
  `${(n * 100).toLocaleString('pt-BR', { maximumFractionDigits: casas, minimumFractionDigits: casas })}%`;
export function haQuanto(iso: string | null | undefined): string {
  if (!iso) return '—';
  const min = (Date.now() - new Date(iso).getTime()) / 60000;
  if (min < 1) return 'agora';
  if (min < 60) return `há ${Math.round(min)} min`;
  if (min < 1440) return `há ${Math.round(min / 60)} h`;
  const d = Math.round(min / 1440);
  return d === 1 ? 'ontem' : `há ${d} dias`;
}

/* ═══════════════════════════════════════════════════════════════
   Entrada em cascata
   ═══════════════════════════════════════════════════════════════ */

/** Um bloco que entra subindo, atrasado pela posição `i` na página. */
export function Pouso({ i = 0, className = '', children, como = 'section' }: {
  i?: number; className?: string; children: ReactNode; como?: 'section' | 'div' | 'li';
}) {
  const Comp = como === 'div' ? motion.div : como === 'li' ? motion.li : motion.section;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EXPO, delay: 0.04 + i * 0.055 }}
    >
      {children}
    </Comp>
  );
}

/** Título que sobe palavra por palavra. */
export function TituloSobe({ texto, className = '' }: { texto: string; className?: string }) {
  const palavras = texto.split(' ');
  return (
    <h1 className={className} aria-label={texto}>
      {palavras.map((p, i) => (
        <span key={`${p}-${i}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
          <motion.span
            className="inline-block"
            initial={{ y: '105%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, ease: EXPO, delay: 0.05 + i * 0.06 }}
          >
            {p}{i < palavras.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Números
   ═══════════════════════════════════════════════════════════════ */

/** Contagem que sobe até `valor`. Sem movimento, mostra o final direto. */
export function Contagem({ valor, formato = num, duracao = 1.2, atraso = 0, className }: {
  valor: number; formato?: (n: number) => string; duracao?: number;
  atraso?: number; className?: string;
}) {
  const reduzir = useReducedMotion();
  const mv = useMotionValue(0);
  const [texto, setTexto] = useState(() => formato(reduzir ? valor : 0));
  useEffect(() => {
    if (reduzir) { setTexto(formato(valor)); return; }
    const c = animate(mv, valor, {
      duration: duracao, delay: atraso, ease: EXPO,
      onUpdate: (v) => setTexto(formato(v)),
    });
    return () => c.stop();
  }, [valor, duracao, atraso, reduzir, formato, mv]);
  return <span className={`tabular-nums ${className ?? ''}`}>{texto}</span>;
}

/** Odômetro: cada dígito rola para o novo valor. */
export function Odometro({ valor, className = '' }: { valor: number; className?: string }) {
  const digitos = num(valor).split('');
  return (
    <span className={`inline-flex overflow-hidden tabular-nums ${className}`} aria-hidden>
      {digitos.map((d, i) => (
        /\d/.test(d) ? (
          <span key={`${digitos.length - i}`} className="relative inline-block h-[1.15em] w-[0.62em] overflow-hidden">
            <motion.span
              className="absolute left-0 top-0 flex flex-col"
              animate={{ y: `-${Number(d) * 1.15}em` }}
              transition={{ duration: 0.9, ease: EXPO }}
            >
              {Array.from({ length: 10 }, (_, k) => (
                <span key={k} className="block h-[1.15em] leading-[1.15em]">{k}</span>
              ))}
            </motion.span>
          </span>
        ) : <span key={`s${i}`}>{d}</span>
      ))}
    </span>
  );
}

/** A variação, com a palavra — a seta sozinha não diz nada a um leitor de tela. */
export function Variacao({ v, pontos = false }: { v: number; pontos?: boolean }) {
  if (!Number.isFinite(v) || v === 0) {
    return <span className="rounded-full bg-raised px-2 py-0.5 text-[11.5px] font-semibold text-muted">estável</span>;
  }
  const sobe = v > 0;
  const texto = pontos ? `${Math.abs(v).toFixed(1)} pts` : pct(Math.abs(v), 1);
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${
      sobe ? 'bg-ok/12 text-ok' : 'bg-danger/12 text-danger'}`}>
      <span aria-hidden>{sobe ? '↑' : '↓'}</span>
      <span className="sr-only">{sobe ? 'aumento de' : 'queda de'}</span>
      {texto}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Ladrilhos
   ═══════════════════════════════════════════════════════════════ */

export function Ladrilho({ i = 0, rotulo, dica, valor, formato, sufixo, variacao, pontos, children, href, destaque = false }: {
  i?: number; rotulo: string; dica?: string; valor: number | null;
  formato?: (n: number) => string; sufixo?: string; variacao?: number;
  pontos?: boolean; children?: ReactNode; href?: string; destaque?: boolean;
}) {
  const corpo = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-muted">
          {rotulo}
          {dica && (
            <span className="ml-1 cursor-help align-middle text-muted/70" title={dica}>
              <Info className="inline h-3 w-3" aria-hidden />
              <span className="sr-only">{dica}</span>
            </span>
          )}
        </p>
        {variacao !== undefined && <Variacao v={variacao} pontos={pontos} />}
      </div>
      <p className={`mt-2 text-[30px] font-extrabold leading-none tracking-tight ${destaque ? 'text-accent' : 'text-strong'}`}>
        {valor === null
          ? <span className="inline-block h-[30px] w-20 animate-pulse rounded-md bg-raised" />
          : <Contagem valor={valor} formato={formato} atraso={0.1 + i * 0.06} />}
        {sufixo && valor !== null && <span className="ml-1 text-[14px] font-semibold text-muted">{sufixo}</span>}
      </p>
      {children && <div className="mt-4">{children}</div>}
    </>
  );
  const classe = `pn-card group relative block overflow-hidden rounded-2xl p-5 ${destaque ? 'pn-card-destaque' : ''}`;
  return (
    <Pouso i={i} como="div">
      {href
        ? <Link href={href} className={classe}>{corpo}</Link>
        : <div className={classe}>{corpo}</div>}
    </Pouso>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Controles
   ═══════════════════════════════════════════════════════════════ */

/** Controle segmentado; a pílula ativa desliza entre as opções. */
export function Segmentado<T extends string>({ itens, valor, aoMudar, rotulo, contagens }: {
  itens: { id: T; rotulo: string }[]; valor: T; aoMudar: (v: T) => void;
  rotulo: string; contagens?: Partial<Record<T, number>>;
}) {
  const id = useId();
  return (
    <div role="tablist" aria-label={rotulo}
         className="inline-flex rounded-full border border-line bg-raised/60 p-1">
      {itens.map((it) => {
        const ativo = it.id === valor;
        return (
          <button key={it.id} role="tab" aria-selected={ativo}
                  onClick={() => aoMudar(it.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                    ativo ? 'text-[rgb(var(--pn-on-pill))]' : 'text-muted hover:text-strong'}`}>
            {ativo && (
              <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-full bg-[rgb(var(--pn-pill))]"
                           transition={{ duration: 0.45, ease: EXPO }} />
            )}
            <span className="relative">
              {it.rotulo}
              {contagens?.[it.id] !== undefined && (
                <span className="ml-1.5 tabular-nums opacity-70">{contagens[it.id]}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Interruptor acessível. */
export function Interruptor({ ligado, aoMudar, rotulo }: {
  ligado: boolean; aoMudar: (v: boolean) => void; rotulo: string;
}) {
  return (
    <button role="switch" aria-checked={ligado} aria-label={rotulo} onClick={() => aoMudar(!ligado)}
            className={`relative h-6 w-11 rounded-full transition-colors ${ligado ? 'bg-accent' : 'bg-line'}`}>
      <motion.span className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow"
                   animate={{ left: ligado ? 22 : 2 }} transition={{ duration: 0.35, ease: EXPO }} />
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Gráficos pequenos
   ═══════════════════════════════════════════════════════════════ */

/** Linha de tendência com a área por baixo; desenha-se ao entrar. */
export function Faisca({ valores, atraso = 0, altura = 44 }: {
  valores: number[]; atraso?: number; altura?: number;
}) {
  const gid = useId();
  if (valores.length < 2) return <div style={{ height: altura }} />;
  const max = Math.max(...valores, 1);
  const min = Math.min(...valores, 0);
  const W = 200;
  const pts = valores.map((v, i) => [
    (i / (valores.length - 1)) * W,
    altura - 4 - ((v - min) / (max - min || 1)) * (altura - 8),
  ]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${altura}`} preserveAspectRatio="none" className="w-full" style={{ height: altura }} aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity="0.28" />
          <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d={`${d} L${W} ${altura} L0 ${altura} Z`} fill={`url(#${gid})`}
                   initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                   transition={{ duration: 0.9, delay: atraso + 0.5 }} />
      <motion.path d={d} fill="none" stroke="rgb(var(--accent))" strokeWidth="2"
                   strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
                   initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                   transition={{ duration: 1.2, ease: EXPO, delay: atraso }} />
    </svg>
  );
}

/** Barrinhas que crescem uma a uma. */
export function MiniBarras({ valores, atraso = 0 }: { valores: number[]; atraso?: number }) {
  const max = Math.max(...valores, 1);
  return (
    <div className="flex h-11 items-end gap-[3px]" aria-hidden>
      {valores.map((v, i) => (
        <motion.span key={i} className="flex-1 origin-bottom rounded-[3px] bg-accent/75"
                     style={{ height: `${Math.max((v / max) * 100, 6)}%` }}
                     initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                     transition={{ duration: 0.7, ease: EXPO, delay: atraso + i * 0.03 }} />
      ))}
    </div>
  );
}

/** Anel de progresso, de 0 a 1. */
export function Anel({ fracao, tamanho = 44, espessura = 5, atraso = 0, children }: {
  fracao: number; tamanho?: number; espessura?: number; atraso?: number; children?: ReactNode;
}) {
  const r = (tamanho - espessura) / 2;
  const c = 2 * Math.PI * r;
  const f = Math.max(0, Math.min(1, fracao || 0));
  return (
    <span className="relative inline-grid place-items-center" style={{ width: tamanho, height: tamanho }}>
      <svg width={tamanho} height={tamanho} className="-rotate-90" aria-hidden>
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r} fill="none" stroke="rgb(var(--line))" strokeWidth={espessura} />
        <motion.circle cx={tamanho / 2} cy={tamanho / 2} r={r} fill="none" stroke="rgb(var(--accent))"
                       strokeWidth={espessura} strokeLinecap="round" strokeDasharray={c}
                       initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - f) }}
                       transition={{ duration: 1.3, ease: EXPO, delay: atraso }} />
      </svg>
      {children && <span className="absolute text-[11px] font-bold text-strong">{children}</span>}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════
   O medidor
   ═══════════════════════════════════════════════════════════════ */

const MARCAS = 31;
const ARCO = 'M30 125 A90 90 0 0 1 210 125';
const COMPRIMENTO = Math.PI * 90;

/** Medidor semicircular de 0 a 1, com marcas que acendem até o valor. */
export function Medidor({ fracao, rotulo, detalhe }: { fracao: number; rotulo: string; detalhe?: ReactNode }) {
  const f = Math.max(0, Math.min(1, fracao || 0));
  const acesas = Math.round(f * (MARCAS - 1));
  const angulo = useMotionValue(-90);
  const pontaX = useTransform(angulo, (a) => 120 + Math.sin((a * Math.PI) / 180) * 73);
  const pontaY = useTransform(angulo, (a) => 125 - Math.cos((a * Math.PI) / 180) * 73);
  useEffect(() => {
    const c = animate(angulo, -90 + f * 180, { duration: 1.6, ease: EXPO, delay: 0.2 });
    return () => c.stop();
  }, [f, angulo]);
  return (
    <div className="relative mx-auto w-full max-w-[300px]">
      <svg viewBox="0 0 240 140" className="w-full" role="img" aria-label={`${rotulo}: ${pct(f)}`}>
        <path d={ARCO} fill="none" stroke="rgb(var(--line))" strokeWidth="14" strokeLinecap="round" />
        <motion.path d={ARCO} fill="none" stroke="rgb(var(--accent))" strokeWidth="14" strokeLinecap="round"
                     strokeDasharray={`${COMPRIMENTO} ${COMPRIMENTO}`}
                     initial={{ strokeDashoffset: COMPRIMENTO }}
                     animate={{ strokeDashoffset: COMPRIMENTO * (1 - f) }}
                     style={{ opacity: f > 0 ? 1 : 0 }}
                     transition={{ duration: 1.6, ease: EXPO, delay: 0.2 }} />
        {Array.from({ length: MARCAS }, (_, i) => {
          const a = Math.PI - (i / (MARCAS - 1)) * Math.PI;
          const grande = i % 5 === 0;
          const x1 = 120 + Math.cos(a) * 104, y1 = 125 - Math.sin(a) * 104;
          const x2 = 120 + Math.cos(a) * (grande ? 116 : 111), y2 = 125 - Math.sin(a) * (grande ? 116 : 111);
          const acesa = i <= acesas && f > 0;
          return (
            <motion.line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={grande ? 2.2 : 1.4}
                         strokeLinecap="round" stroke={acesa ? 'rgb(var(--accent))' : 'rgb(var(--muted) / 0.45)'}
                         initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                         transition={{ delay: 0.25 + (i / MARCAS) * 1.2, duration: 0.3 }} />
          );
        })}
        <motion.line x1="120" y1="125" x2={pontaX} y2={pontaY} stroke="rgb(var(--strong))" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="120" cy="125" r="6" fill="rgb(var(--strong))" />
      </svg>
      <div className="-mt-3 text-center">
        <p className="text-[34px] font-extrabold leading-none tracking-tight text-strong">
          <Contagem valor={f * 100} formato={(n) => `${Math.round(n)}%`} duracao={1.6} atraso={0.2} />
        </p>
        <p className="mt-1 text-[12.5px] text-muted">{rotulo}</p>
        {detalhe && <div className="mt-2">{detalhe}</div>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Barras grandes, com a lente que acompanha o cursor
   ═══════════════════════════════════════════════════════════════ */

export type Ponto = { chave: string; valor: number; anterior?: number };

export function GraficoBarras({ dados, formato = num, altura = 220, legenda }: {
  dados: Ponto[]; formato?: (n: number) => string; altura?: number;
  legenda?: { atual: string; anterior?: string };
}) {
  const [foco, setFoco] = useState<number | null>(null);
  const max = useMemo(() => {
    const topo = Math.max(1, ...dados.map((d) => Math.max(d.valor, d.anterior ?? 0)));
    const passo = Math.pow(10, Math.floor(Math.log10(topo)));
    return Math.ceil((topo * 1.08) / passo) * passo;
  }, [dados]);
  const temAnterior = dados.some((d) => d.anterior !== undefined);
  const ativo = foco ?? dados.length - 1;
  const atual = dados[ativo];

  if (dados.length === 0) {
    return <div className="grid h-[180px] place-items-center text-[13px] text-muted">Sem dados no período.</div>;
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div aria-live="polite">
          <p className="text-[12px] text-muted">{atual?.chave}</p>
          <p className="text-[26px] font-extrabold leading-tight tracking-tight text-strong">
            <Contagem valor={atual?.valor ?? 0} formato={formato} duracao={0.6} />
          </p>
        </div>
        {legenda && (
          <div className="flex gap-4 text-[12px] text-muted">
            <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-accent" />{legenda.atual}</span>
            {temAnterior && legenda.anterior && (
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-line" />{legenda.anterior}</span>
            )}
          </div>
        )}
      </div>
      <div className="relative" style={{ height: altura }} onMouseLeave={() => setFoco(null)}>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <div key={g} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-line/70"
               style={{ bottom: `${g * 100}%` }}>
            <span className="absolute -top-2.5 right-0 bg-surface pl-1 text-[10px] tabular-nums text-muted">{formato(max * g)}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end gap-[6px] pr-10">
          {dados.map((d, i) => {
            const emFoco = i === ativo;
            return (
              <button key={d.chave} type="button"
                      className="relative flex h-full flex-1 items-end justify-center gap-[2px] focus:outline-none"
                      onMouseEnter={() => setFoco(i)} onFocus={() => setFoco(i)}
                      aria-label={`${d.chave}: ${formato(d.valor)}`}>
                {emFoco && (
                  <motion.span layoutId="lente" className="absolute inset-x-[-3px] bottom-0 top-0 rounded-lg bg-accent/[0.07]"
                               transition={{ duration: 0.4, ease: EXPO }} />
                )}
                {temAnterior && (
                  <motion.span className="relative w-1/3 origin-bottom rounded-t-[4px] bg-line"
                               style={{ height: `${((d.anterior ?? 0) / max) * 100}%` }}
                               initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                               transition={{ duration: 0.9, ease: EXPO, delay: 0.1 + i * 0.025 }} />
                )}
                <motion.span className={`relative origin-bottom rounded-t-[5px] transition-colors ${temAnterior ? 'w-1/2' : 'w-[70%]'} ${
                                emFoco ? 'bg-accent' : 'bg-accent/55'}`}
                             style={{ height: `${Math.max((d.valor / max) * 100, d.valor ? 1.5 : 0)}%` }}
                             initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                             transition={{ duration: 0.9, ease: EXPO, delay: 0.12 + i * 0.025 }} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-2 flex gap-[6px] pr-10">
        {dados.map((d, i) => (
          <span key={d.chave} className={`flex-1 truncate text-center text-[10.5px] ${i === ativo ? 'font-bold text-strong' : 'text-muted'}`}>
            {dados.length > 16 && i % Math.ceil(dados.length / 8) !== 0 && i !== ativo ? '' : d.chave}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Mapa de calor (dia da semana × faixa do dia)
   ═══════════════════════════════════════════════════════════════ */

export const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
export const FAIXAS = ['0h–8h', '8h–12h', '12h–18h', '18h–24h'];

/** Conta datas ISO numa grade [faixa][dia]. */
export function grade(datas: (string | null | undefined)[]): number[][] {
  const g = FAIXAS.map(() => DIAS.map(() => 0));
  for (const iso of datas) {
    if (!iso) continue;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) continue;
    const dia = (d.getDay() + 6) % 7;
    const h = d.getHours();
    const f = h < 8 ? 0 : h < 12 ? 1 : h < 18 ? 2 : 3;
    g[f][dia] += 1;
  }
  return g;
}

export function MapaCalor({ valores, unidade = 'eventos' }: { valores: number[][]; unidade?: string }) {
  const max = Math.max(1, ...valores.flat());
  const [foco, setFoco] = useState<[number, number] | null>(null);
  const v = foco ? valores[foco[0]][foco[1]] : null;
  return (
    <div>
      <div className="grid grid-cols-[56px_repeat(7,1fr)] gap-1.5">
        <span />
        {DIAS.map((d) => <span key={d} className="text-center text-[10.5px] font-semibold text-muted">{d}</span>)}
        {valores.map((linha, f) => (
          <div key={f} className="contents">
            <span className="self-center text-[10.5px] text-muted">{FAIXAS[f]}</span>
            {linha.map((x, d) => (
              <motion.button key={d} type="button"
                             aria-label={`${DIAS[d]}, ${FAIXAS[f]}: ${x} ${unidade}`}
                             onMouseEnter={() => setFoco([f, d])} onFocus={() => setFoco([f, d])}
                             onMouseLeave={() => setFoco(null)}
                             className="aspect-[1.6] rounded-md outline-none ring-strong/60 focus-visible:ring-2"
                             style={{ background: x === 0 ? 'rgb(var(--raised))' : `rgb(var(--accent) / ${0.14 + (x / max) * 0.86})` }}
                             initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
                             whileHover={{ scale: 1.08 }}
                             transition={{ duration: 0.5, ease: EXPO, delay: 0.15 + (f * 7 + d) * 0.012 }} />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-[11.5px] text-muted">
        <span aria-live="polite">
          {foco ? <><strong className="text-strong">{v}</strong> {unidade} · {DIAS[foco[1]]}, {FAIXAS[foco[0]]}</> : 'Passe o cursor numa célula'}
        </span>
        <span className="flex items-center gap-1">
          menos
          {[0.14, 0.4, 0.65, 1].map((o) => <i key={o} className="h-2.5 w-4 rounded-sm" style={{ background: `rgb(var(--accent) / ${o})` }} />)}
          mais
        </span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Rosca
   ═══════════════════════════════════════════════════════════════ */

export const CORES = ['rgb(var(--accent))', 'rgb(var(--info))', 'rgb(var(--ok))', 'rgb(var(--warn))', 'rgb(var(--muted))', 'rgb(var(--accent-soft) / 0.5)'];

export function Rosca({ fatias, centro, rotuloCentro }: {
  fatias: { rotulo: string; valor: number }[]; centro?: string; rotuloCentro?: string;
}) {
  const total = fatias.reduce((s, f) => s + f.valor, 0);
  const [foco, setFoco] = useState<number | null>(null);
  const R = 62, C = 2 * Math.PI * R, VAO = 1.4;
  let acumulado = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative h-[160px] w-[160px] shrink-0">
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" role="img"
             aria-label={fatias.map((f) => `${f.rotulo}: ${f.valor}`).join(', ')}>
          <circle cx="80" cy="80" r={R} fill="none" stroke="rgb(var(--raised))" strokeWidth="18" />
          {total > 0 && fatias.map((f, i) => {
            const frac = f.valor / total;
            const tam = Math.max(frac * C - VAO, 0);
            const ini = acumulado;
            acumulado += frac * C;
            return (
              <motion.circle key={f.rotulo} cx="80" cy="80" r={R} fill="none" stroke={CORES[i % CORES.length]}
                             strokeWidth={foco === i ? 22 : 18} strokeDasharray={`${tam} ${C}`}
                             strokeDashoffset={-ini}
                             onMouseEnter={() => setFoco(i)} onMouseLeave={() => setFoco(null)}
                             initial={{ strokeDasharray: `0 ${C}` }} animate={{ strokeDasharray: `${tam} ${C}` }}
                             transition={{ duration: 1.1, ease: EXPO, delay: 0.2 + i * 0.08 }}
                             style={{ cursor: 'pointer', transition: 'stroke-width .25s' }} />
            );
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-[22px] font-extrabold leading-none text-strong">
              {foco !== null ? num(fatias[foco].valor) : centro ?? num(total)}
            </p>
            <p className="mt-1 max-w-[90px] truncate text-[11px] text-muted">
              {foco !== null ? fatias[foco].rotulo : rotuloCentro ?? 'total'}
            </p>
          </div>
        </div>
      </div>
      <ul className="min-w-[160px] flex-1 space-y-2">
        {fatias.map((f, i) => (
          <li key={f.rotulo} onMouseEnter={() => setFoco(i)} onMouseLeave={() => setFoco(null)}
              className={`flex items-center gap-2.5 rounded-lg px-2 py-1 text-[13px] transition-colors ${foco === i ? 'bg-raised' : ''}`}>
            <i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CORES[i % CORES.length] }} />
            <span className="flex-1 truncate text-body">{f.rotulo}</span>
            <span className="tabular-nums font-semibold text-strong">{num(f.valor)}</span>
            <span className="w-10 text-right tabular-nums text-muted">{total ? pct(f.valor / total) : '0%'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Avisos (toasts)
   ═══════════════════════════════════════════════════════════════ */

type Tom = 'ok' | 'erro' | 'info';
type Aviso = { id: number; texto: string; tom: Tom };
const CtxAviso = createContext<(texto: string, tom?: Tom) => void>(() => {});

export function ProvedorAvisos({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const seq = useRef(0);
  const avisar = useCallback((texto: string, tom: Tom = 'ok') => {
    const id = ++seq.current;
    setAvisos((a) => [...a.slice(-3), { id, texto, tom }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <CtxAviso.Provider value={avisar}>
      {children}
      <div className="pointer-events-none fixed inset-x-3 bottom-[88px] z-[90] grid justify-items-center gap-2 lg:bottom-6"
           role="status" aria-live="polite">
        <AnimatePresence>
          {avisos.map((a) => (
            <motion.div key={a.id} layout
                        className="pointer-events-auto flex max-w-[min(420px,calc(100vw-32px))] items-center gap-2.5 rounded-full bg-[rgb(var(--pn-pill))] py-2.5 pl-2.5 pr-4 text-[13.5px] font-semibold text-[rgb(var(--pn-on-pill))] shadow-pop"
                        initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.2 } }}
                        transition={{ duration: 0.45, ease: SUAVE }}>
              <span className={`grid h-[26px] w-[26px] flex-none place-items-center rounded-full ${
                a.tom === 'erro' ? 'bg-danger text-white' : a.tom === 'info' ? 'bg-info text-white' : 'bg-ok text-white'}`}>
                {a.tom === 'erro' ? <TriangleAlert size={14} aria-hidden /> : a.tom === 'info' ? <Info size={14} aria-hidden /> : <Check size={14} strokeWidth={2.6} aria-hidden />}
              </span>
              {a.texto}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </CtxAviso.Provider>
  );
}

export const useAviso = () => useContext(CtxAviso);

/* ═══════════════════════════════════════════════════════════════
   Gaveta lateral
   ═══════════════════════════════════════════════════════════════ */

export function Gaveta({ aberta, aoFechar, titulo, children, rodape }: {
  aberta: boolean; aoFechar: () => void; titulo: ReactNode; children: ReactNode; rodape?: ReactNode;
}) {
  useEffect(() => {
    if (!aberta) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') aoFechar(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aberta, aoFechar]);
  return (
    <AnimatePresence>
      {aberta && (
        <>
          <motion.button aria-label="Fechar" className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-[2px]"
                         onClick={aoFechar} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside role="dialog" aria-modal="true"
                        className="fixed inset-y-0 right-0 z-[81] flex w-full max-w-[460px] flex-col border-l border-line bg-surface shadow-pop"
                        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                        transition={{ duration: 0.55, ease: EXPO }}>
            <header className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="font-semibold text-strong">{titulo}</div>
              <button onClick={aoFechar} className="rounded-lg p-1.5 text-muted hover:bg-raised hover:text-strong" aria-label="Fechar">
                <X size={18} />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
            {rodape && <footer className="border-t border-line px-5 py-4">{rodape}</footer>}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/** Retângulo que pulsa enquanto o dado não chega. */
export function Osso({ className = '' }: { className?: string }) {
  return <span className={`block animate-pulse rounded-md bg-raised ${className}`} />;
}

/** Cartão com título, subtítulo e ação — a unidade dos painéis. */
export function Cartao({ i = 0, titulo, sub, acao, children, className = '' }: {
  i?: number; titulo?: ReactNode; sub?: ReactNode; acao?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <Pouso i={i} className={`pn-card rounded-2xl p-5 ${className}`}>
      {(titulo || acao) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {titulo && <h2 className="text-[15px] font-bold text-strong">{titulo}</h2>}
            {sub && <p className="mt-0.5 text-[12.5px] text-muted">{sub}</p>}
          </div>
          {acao}
        </header>
      )}
      {children}
    </Pouso>
  );
}
