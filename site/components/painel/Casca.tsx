'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/lib/supabase/auth';
import { EXPO, Pouso, ProvedorAvisos, TituloSobe } from './movimento';

/** O que qualquer pessoa logada vê. */
export const ROTAS_PAINEL = [
  { href: '/painel', titulo: 'Início', icone: 'casa',
    desc: 'Resumo da sua atividade' },
  { href: '/painel/playground', titulo: 'Playground', icone: 'terminal',
    desc: 'Escreva, rode e inspecione' },
  { href: '/painel/praticar', titulo: 'Praticar', icone: 'raio',
    desc: 'Resolva problemas na linguagem' },
  { href: '/painel/laboratorio', titulo: 'Laboratório', icone: 'frasco',
    desc: 'Rode DataForge no navegador' },
  { href: '/painel/referencia', titulo: 'Referência', icone: 'livro',
    desc: 'Sintaxe, biblioteca e comandos' },
  { href: '/painel/projetos', titulo: 'Projetos', icone: 'pasta',
    desc: 'Seus projetos em DataForge' },
  { href: '/painel/trechos', titulo: 'Trechos', icone: 'codigo',
    desc: 'Código guardado para reusar' },
  { href: '/painel/exercicios', titulo: 'Exercícios', icone: 'lista',
    desc: 'Seu progresso nos 200' },
  { href: '/painel/anotacoes', titulo: 'Anotações', icone: 'nota',
    desc: 'O que você anotou lendo a doc' },
  { href: '/painel/pacotes', titulo: 'Pacotes', icone: 'caixa',
    desc: 'O registro do DataForge' },
  { href: '/painel/bibliotecas', titulo: 'Publicar', icone: 'enviar',
    desc: 'Mande uma biblioteca sua para o registro' },
  { href: '/painel/tokens', titulo: 'Tokens', icone: 'chave',
    desc: 'Publicar pelo terminal' },
  { href: '/painel/feedback', titulo: 'Feedback', icone: 'balao',
    desc: 'Conte o que funcionou e o que não' },
  { href: '/painel/conta', titulo: 'Conta', icone: 'pessoa',
    desc: 'Perfil e sessão' },
  { href: '/painel/configurar', titulo: 'Banco (Neon)', icone: 'banco',
    desc: 'Como o painel fala com o Neon' },
];

/** Como a barra lateral agrupa as rotas: por intenção, não por ordem. */
const GRUPOS_PAINEL: { titulo: string; rotas: string[] }[] = [
  { titulo: 'Visão', rotas: ['/painel'] },
  { titulo: 'Aprender', rotas: ['/painel/playground', '/painel/praticar',
    '/painel/laboratorio', '/painel/exercicios', '/painel/referencia'] },
  { titulo: 'Criar', rotas: ['/painel/projetos', '/painel/trechos',
    '/painel/anotacoes'] },
  { titulo: 'Comunidade', rotas: ['/painel/pacotes', '/painel/bibliotecas',
    '/painel/tokens', '/painel/feedback'] },
  { titulo: 'Conta', rotas: ['/painel/conta', '/painel/configurar'] },
];

const GRUPOS_ADMIN: { titulo: string; rotas: string[] }[] = [
  { titulo: 'Plataforma', rotas: ['/painel/admin', '/painel/admin/downloads',
    '/painel/admin/usuarios'] },
  { titulo: 'Conteúdo', rotas: ['/painel/admin/problemas',
    '/painel/admin/bibliotecas', '/painel/admin/feedback'] },
  { titulo: 'Operação', rotas: ['/painel/admin/agendamentos',
    '/painel/admin/eventos'] },
];

/** O que só admin e moderador veem. O papel vem do banco, não do cliente. */
export const ROTAS_ADMIN = [
  { href: '/painel/admin', titulo: 'Visão geral', icone: 'grafico',
    desc: 'Métricas da plataforma' },
  { href: '/painel/admin/downloads', titulo: 'Downloads', icone: 'baixar',
    desc: 'Quem instalou a linguagem' },
  { href: '/painel/admin/usuarios', titulo: 'Usuários', icone: 'pessoas',
    desc: 'Quem se registrou' },
  { href: '/painel/admin/problemas', titulo: 'Problemas', icone: 'alvo',
    desc: 'O catálogo de desafios' },
  { href: '/painel/admin/agendamentos', titulo: 'Agendamentos', icone: 'relogio',
    desc: 'O que roda sozinho' },
  { href: '/painel/admin/eventos', titulo: 'Auditoria', icone: 'olho',
    desc: 'Trilha de eventos' },
  { href: '/painel/admin/feedback', titulo: 'Feedback', icone: 'balao',
    desc: 'O que as pessoas escreveram' },
  { href: '/painel/admin/bibliotecas', titulo: 'Bibliotecas', icone: 'enviar',
    desc: 'Revisar o que a comunidade mandou' },
];

const CAMINHOS: Record<string, string> = {
  casa: 'M3 10.5 12 3l9 7.5M5 9.5V20h14V9.5',
  pasta: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  codigo: 'm8 8-5 4 5 4M16 8l5 4-5 4M13 5l-2 14',
  lista: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  nota: 'M5 3h9l5 5v13H5zM14 3v5h5',
  caixa: 'M21 8 12 3 3 8l9 5zM3 8v8l9 5 9-5V8M12 13v8',
  pessoa: 'M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
  sair: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  menu: 'M3 6h18M3 12h18M3 18h18',
  voltar: 'M19 12H5M5 12l6-6M5 12l6 6',
  escudo: 'M12 3l8 3v6c0 5-3.4 8.4-8 9.6C7.4 20.4 4 17 4 12V6z',
  abrir: 'M15 3h6v6M21 3l-9 9M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6',
  balao: 'M21 12a8 8 0 0 1-8 8H8l-5 3 1.4-4.2A8 8 0 1 1 21 12z',
  chave: 'M15 7a4 4 0 1 1-3.9 5H8v3H5v3H2v-3l6.1-6.1A4 4 0 0 1 15 7z',
  enviar: 'M12 19V5M12 5l-6 6M12 5l6 6M4 21h16',
  fechar: 'M6 6l12 12M18 6L6 18',
  raio: 'M13 2 4 14h7l-1 8 9-12h-7z',
  frasco: 'M9 3h6M10 3v6L5 18a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 18l-5-9V3',
  livro: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 3v18',
  grafico: 'M3 21h18M6 17V9M11 17V5M16 17v-6M21 17v-9',
  baixar: 'M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
  pessoas: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8M21 20v-2a4 4 0 0 0-3-3.9',
  alvo: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M12 12h.01',
  relogio: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18M12 7v5l3 2',
  olho: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6',
  chama: 'M12 22a7 7 0 0 0 7-7c0-5-4-6-4-11 0 0-3 2-3 6 0-2-2-3-2-3s-5 3-5 8a7 7 0 0 0 7 7z',
  banco: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  busca: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14M20 20l-4-4',
  paleta: 'M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.5-1.1-.3-.3-.5-.7-.5-1.1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4-4-7.6-9-7.6zM7.5 12h.01M9.5 8h.01M14.5 8h.01',
  mais: 'M5 12h.01M12 12h.01M19 12h.01',
  terminal: 'M3 4h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1M7 9l3 3-3 3M13 15h4',
};

export function Icone({ nome, className = 'h-[18px] w-[18px]' }:
                      { nome: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none"
         stroke="currentColor" strokeWidth="1.7"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={CAMINHOS[nome] ?? CAMINHOS.casa} />
    </svg>
  );
}

type Rota = (typeof ROTAS_PAINEL)[number];
const PALETAS = [
  { id: 'dataforge', nome: 'DataForge', cor: '242 53 81' },
  { id: 'oceano', nome: 'Oceano', cor: '56 132 230' },
  { id: 'salvia', nome: 'Sálvia', cor: '64 160 112' },
  { id: 'ambar', nome: 'Âmbar', cor: '222 146 30' },
  { id: 'mono', nome: 'Mono', cor: '200 196 197' },
] as const;
type Paleta = (typeof PALETAS)[number]['id'];

/** A paleta do painel, lembrada no navegador. Só troca o destaque. */
function usePaleta(): [Paleta, (p: Paleta) => void] {
  const [paleta, setPaleta] = useState<Paleta>('dataforge');
  useEffect(() => {
    const g = localStorage.getItem('df-paleta') as Paleta | null;
    if (g && PALETAS.some((p) => p.id === g)) setPaleta(g);
  }, []);
  const mudar = useCallback((p: Paleta) => {
    setPaleta(p);
    try { localStorage.setItem('df-paleta', p); } catch { /* modo privado */ }
  }, []);
  return [paleta, mudar];
}

function Relogio() {
  const [agora, setAgora] = useState<Date | null>(null);
  useEffect(() => {
    setAgora(new Date());
    const t = setInterval(() => setAgora(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  if (!agora) return null;
  return (
    <span className="hidden items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[12px] text-muted xl:inline-flex">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok/60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
      </span>
      {agora.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })}
      {' · '}
      {agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
    </span>
  );
}

/**
 * A paleta de comandos (Ctrl/⌘+K): toda rota do painel por nome ou
 * descrição. Com 23 rotas, procurar é mais rápido que ler a barra.
 */
function Comandos({ aberto, fechar, rotas }: {
  aberto: boolean; fechar: () => void; rotas: Rota[];
}) {
  const router = useRouter();
  const [busca, setBusca] = useState('');
  const [sel, setSel] = useState(0);
  const campo = useRef<HTMLInputElement>(null);
  const achadas = useMemo(() => {
    const q = busca.trim().toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '');
    const lista = [...rotas, ...LINKS_EXTRAS];
    if (!q) return lista;
    return lista.filter((r) => `${r.titulo} ${r.desc} ${r.href}`.toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q));
  }, [busca, rotas]);

  useEffect(() => {
    if (aberto) { setBusca(''); setSel(0); setTimeout(() => campo.current?.focus(), 30); }
  }, [aberto]);

  const ir = (href: string) => { fechar(); router.push(href); };

  return (
    <AnimatePresence>
      {aberto && (
        <motion.div className="fixed inset-0 z-[95] flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={fechar}>
          <motion.div role="dialog" aria-modal="true" aria-label="Ir para"
                      className="w-full max-w-[560px] overflow-hidden rounded-2xl border border-line bg-surface shadow-pop"
                      initial={{ y: -12, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: -8, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: EXPO }}
                      onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Icone nome="busca" className="h-4 w-4 text-muted" />
              <input ref={campo} value={busca}
                     onChange={(e) => { setBusca(e.target.value); setSel(0); }}
                     onKeyDown={(e) => {
                       if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, achadas.length - 1)); }
                       if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                       if (e.key === 'Enter' && achadas[sel]) ir(achadas[sel].href);
                       if (e.key === 'Escape') fechar();
                     }}
                     placeholder="Ir para… (praticar, trechos, usuários)"
                     className="h-12 flex-1 bg-transparent text-[14.5px] text-strong outline-none placeholder:text-muted" />
              <kbd className="rounded border border-line px-1.5 text-[11px] text-muted">esc</kbd>
            </div>
            <ul className="max-h-[52vh] overflow-y-auto p-2" role="listbox">
              {achadas.length === 0 && (
                <li className="px-3 py-8 text-center text-[13.5px] text-muted">Nada com esse nome.</li>
              )}
              {achadas.map((r, i) => (
                <li key={r.href} role="option" aria-selected={i === sel}>
                  <button onMouseEnter={() => setSel(i)} onClick={() => ir(r.href)}
                          className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${
                            i === sel ? 'text-strong' : 'text-body'}`}>
                    {i === sel && (
                      <motion.span layoutId="cmd-sel" className="absolute inset-0 rounded-xl bg-raised"
                                   transition={{ duration: 0.25, ease: EXPO }} />
                    )}
                    <span className="relative grid h-8 w-8 place-items-center rounded-lg border border-line text-accent">
                      <Icone nome={r.icone} className="h-4 w-4" />
                    </span>
                    <span className="relative min-w-0 flex-1">
                      <span className="block text-[14px] font-semibold">{r.titulo}</span>
                      <span className="block truncate text-[12px] text-muted">{r.desc}</span>
                    </span>
                    <span className="relative font-mono text-[11px] text-muted">{r.href}</span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const LINKS_EXTRAS = [
  { href: '/docs', titulo: 'Documentação', icone: 'livro', desc: 'A linguagem inteira, com exemplos que rodam' },
  { href: '/', titulo: 'Site', icone: 'voltar', desc: 'Voltar à página inicial' },
];

function LinkDaBarra({ r, ativo, aoClicar }: { r: Rota; ativo: boolean; aoClicar: () => void }) {
  return (
    <Link href={r.href} onClick={aoClicar} aria-current={ativo ? 'page' : undefined}
          className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] transition-colors ${
            ativo ? 'font-semibold text-strong' : 'text-body hover:text-strong'}`}>
      {ativo && (
        <motion.span layoutId="barra-ativa" className="absolute inset-0 rounded-xl border border-line bg-raised"
                     transition={{ duration: 0.45, ease: EXPO }}>
          <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-accent" />
        </motion.span>
      )}
      <span className={`relative transition-colors ${ativo ? 'text-accent' : 'text-muted group-hover:text-strong'}`}>
        <Icone nome={r.icone} />
      </span>
      <span className="relative">{r.titulo}</span>
    </Link>
  );
}

export function Casca({ children }: { children: React.ReactNode }) {
  const caminho = usePathname();
  const { usuario, perfil, admin, sair, demonstracao } = useAuth();
  const [menuAberto, setMenuAberto] = useState(false);
  const [comandos, setComandos] = useState(false);
  const [paleta, setPaleta] = usePaleta();
  const [escolherPaleta, setEscolherPaleta] = useState(false);

  // Dentro da administração a barra troca inteira. O teste é por
  // CAMINHO e não pelo papel: um admin no painel comum continua
  // vendo o painel comum, que é o que ele pediu ao clicar.
  const emAdmin = (caminho ?? '').startsWith('/painel/admin');

  // '/painel' casaria com tudo; a raiz precisa de igualdade exata.
  // '/painel/admin' idem, senão as subpáginas o deixariam sempre ativo.
  const atual = (href: string) => {
    const limpo = caminho?.replace(/\/$/, '') ?? '';
    if (href === '/painel' || href === '/painel/admin') return limpo === href;
    return limpo.startsWith(href);
  };

  const nome = (usuario?.user_metadata?.nome as string)
    ?? (usuario?.user_metadata?.name as string)
    ?? usuario?.email?.split('@')[0] ?? 'você';
  const iniciais = nome.split(/\s+/).filter(Boolean).slice(0, 2)
    .map((p) => p[0]?.toUpperCase()).join('');

  const rotasVisiveis: Rota[] = emAdmin ? ROTAS_ADMIN : ROTAS_PAINEL;
  const grupos = emAdmin ? GRUPOS_ADMIN : GRUPOS_PAINEL;
  const porHref = (h: string) => rotasVisiveis.find((r) => r.href === h);
  const rotaAtual = [...ROTAS_PAINEL, ...ROTAS_ADMIN]
    .filter((r) => atual(r.href))
    .sort((a, b) => b.href.length - a.href.length)[0];

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setComandos((v) => !v);
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  // O dock do celular: as quatro mais usadas, e o resto na gaveta.
  const dock = emAdmin
    ? ['/painel/admin', '/painel/admin/usuarios', '/painel/admin/feedback', '/painel/admin/eventos']
    : ['/painel', '/painel/praticar', '/painel/playground', '/painel/trechos'];

  return (
    <MotionConfig reducedMotion="user">
    <ProvedorAvisos>
    <div className="pn min-h-screen" data-paleta={paleta}>
      {demonstracao && (
        <div className="border-b border-accent/25 bg-accent/10 px-4 py-2.5
                        text-center text-[13px]">
          <strong className="text-strong">Modo demonstração.</strong>{' '}
          <span className="text-muted">
            Sem as URLs do Neon — os dados são de exemplo e somem ao
            recarregar.{' '}
          </span>
          <Link href="/painel/configurar" className="link-quiet underline">
            como ligar
          </Link>
        </div>
      )}

      <div className="flex">
        {/* Barra lateral */}
        <aside className={`fixed inset-y-0 left-0 z-50 w-[260px] shrink-0
                           border-r border-line bg-base transition-transform duration-300
                           lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
                           ${menuAberto ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex h-full min-h-0 flex-col p-4">
            <div className="mb-4 flex items-center justify-between px-2">
              <Link href="/" className="flex items-center gap-2">
                <Logo size={32} />
              </Link>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
                emAdmin ? 'bg-accent/15 text-accent' : 'bg-raised text-muted'}`}>
                {emAdmin ? 'Admin' : 'Painel'}
              </span>
            </div>

            <button onClick={() => setComandos(true)}
                    className="mb-4 flex items-center gap-2.5 rounded-xl border border-line bg-raised/50 px-3 py-2 text-left text-[13px] text-muted transition-colors hover:border-accent/40 hover:text-strong">
              <Icone nome="busca" className="h-4 w-4" />
              <span className="flex-1">Ir para…</span>
              <kbd className="rounded border border-line px-1.5 text-[10.5px]">⌘K</kbd>
            </button>

            {perfil && !emAdmin && (
              <div className="mb-4 grid grid-cols-2 gap-2 px-1">
                <div className="rounded-xl border border-line bg-raised/40 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">XP</p>
                  <p className="text-[17px] font-bold tabular-nums text-strong">{perfil.xp}</p>
                </div>
                <div className="rounded-xl border border-line bg-raised/40 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">Ofensiva</p>
                  <p className="flex items-center gap-1 text-[17px] font-bold tabular-nums text-strong">
                    {perfil.ofensiva}
                    {perfil.ofensiva > 0 && <Icone nome="chama" className="h-4 w-4 text-accent" />}
                  </p>
                </div>
              </div>
            )}

            {/* A ADMINISTRAÇÃO É UMA ÁREA PRÓPRIA, e não um apêndice.
                Dentro de `/painel/admin` a barra troca INTEIRA, e há um
                caminho explícito de volta. Quem está no painel comum
                abre a administração numa ABA NOVA, com `rel="noopener"`:
                sem ele a página aberta ganha `window.opener` e pode
                redirecionar a aba de origem (tabnabbing reverso). */}
            <nav className="min-h-0 flex-1 overflow-y-auto pr-1">
              {emAdmin ? (
                <>
                  {grupos.map((g) => (
                    <div key={g.titulo} className="mb-3">
                      <p className="mb-1 px-3 text-[10.5px] font-bold uppercase tracking-[0.12em] text-accent/90">
                        {g.titulo}
                      </p>
                      {g.rotas.map(porHref).filter(Boolean).map((r) => (
                        <LinkDaBarra key={r!.href} r={r!} ativo={atual(r!.href)}
                                     aoClicar={() => setMenuAberto(false)} />
                      ))}
                    </div>
                  ))}

                  <Link
                    href="/painel"
                    onClick={() => setMenuAberto(false)}
                    className="mt-2 flex items-center gap-3 rounded-xl border
                               border-line px-3 py-2 text-[13.5px] text-body
                               transition-colors hover:bg-raised hover:text-strong"
                  >
                    <Icone nome="voltar" />
                    Voltar ao painel
                  </Link>
                </>
              ) : (
                <>
                  {grupos.map((g) => (
                    <div key={g.titulo} className="mb-3">
                      <p className="mb-1 px-3 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">
                        {g.titulo}
                      </p>
                      {g.rotas.map(porHref).filter(Boolean).map((r) => (
                        <LinkDaBarra key={r!.href} r={r!} ativo={atual(r!.href)}
                                     aoClicar={() => setMenuAberto(false)} />
                      ))}
                    </div>
                  ))}

                  {admin && (
                    <a
                      href="/painel/admin"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 flex items-center gap-3 rounded-xl border
                                 border-accent/30 bg-accent/8 px-3 py-2.5
                                 text-[13.5px] font-semibold text-accent
                                 transition-colors hover:bg-accent/15"
                    >
                      <Icone nome="escudo" />
                      <span className="flex-1">Administração</span>
                      <Icone nome="abrir" />
                    </a>
                  )}
                </>
              )}
            </nav>

            <div className="mt-3 border-t border-line pt-3">
              <div className="mb-2 flex items-center gap-3 px-2">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/15 text-[12.5px] font-bold text-accent">
                  {iniciais || '·'}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold text-strong">
                    {nome}
                    {admin && (
                      <span className="ml-1.5 rounded-full bg-accent/15 px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide text-accent">
                        {perfil?.papel}
                      </span>
                    )}
                  </p>
                  <p className="truncate text-[12px] text-muted">{usuario?.email}</p>
                </div>
              </div>
              {/* Sair do painel não pode ser a única saída do painel. */}
              <div className="grid grid-cols-3 gap-1">
                <Link href="/" onClick={() => setMenuAberto(false)} title="Voltar ao site"
                      className="flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-[11px] text-muted transition-colors hover:bg-raised hover:text-strong">
                  <Icone nome="voltar" className="h-4 w-4" />
                  Site
                </Link>
                <Link href="/docs" onClick={() => setMenuAberto(false)} title="Documentação"
                      className="flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-[11px] text-muted transition-colors hover:bg-raised hover:text-strong">
                  <Icone nome="livro" className="h-4 w-4" />
                  Docs
                </Link>
                <button onClick={() => sair()} title="Sair"
                        className="flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-[11px] text-muted transition-colors hover:bg-raised hover:text-strong">
                  <Icone nome="sair" className="h-4 w-4" />
                  Sair
                </button>
              </div>
            </div>
          </div>
        </aside>

        <AnimatePresence>
          {menuAberto && (
            <motion.button
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setMenuAberto(false)}
              aria-label="Fechar menu"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            />
          )}
        </AnimatePresence>

        <main className="min-w-0 flex-1 pb-24 lg:pb-0">
          {/* Barra superior: onde estou, ir para, e as preferências. */}
          <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-base/80 px-4 py-2.5 backdrop-blur-md lg:px-8">
            <button
              onClick={() => setMenuAberto((v) => !v)}
              className="rounded-lg p-1.5 text-muted hover:text-strong lg:hidden"
              aria-label="Abrir menu"
            >
              <Icone nome={menuAberto ? 'fechar' : 'menu'} />
            </button>
            <nav aria-label="Trilha" className="flex min-w-0 items-center gap-1.5 text-[13px]">
              <Link href={emAdmin ? '/painel/admin' : '/painel'} className="text-muted hover:text-strong">
                {emAdmin ? 'Administração' : 'Painel'}
              </Link>
              {rotaAtual && rotaAtual.href !== '/painel' && rotaAtual.href !== '/painel/admin' && (
                <>
                  <span className="text-muted/60">/</span>
                  <AnimatePresence mode="wait">
                    <motion.span key={rotaAtual.href} className="truncate font-semibold text-strong"
                                 initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                                 transition={{ duration: 0.25, ease: EXPO }}>
                      {rotaAtual.titulo}
                    </motion.span>
                  </AnimatePresence>
                </>
              )}
            </nav>
            <div className="ml-auto flex items-center gap-1.5">
              <Relogio />
              <button onClick={() => setComandos(true)} aria-label="Ir para (Ctrl+K)"
                      className="rounded-lg p-2 text-muted transition-colors hover:bg-raised hover:text-strong lg:hidden">
                <Icone nome="busca" className="h-[18px] w-[18px]" />
              </button>
              <div className="relative">
                <button onClick={() => setEscolherPaleta((v) => !v)} aria-label="Paleta de cores"
                        aria-expanded={escolherPaleta}
                        className="rounded-lg p-2 text-muted transition-colors hover:bg-raised hover:text-accent">
                  <Icone nome="paleta" className="h-[18px] w-[18px]" />
                </button>
                <AnimatePresence>
                  {escolherPaleta && (
                    <motion.div className="absolute right-0 top-11 z-50 w-[210px] rounded-2xl border border-line bg-surface p-2 shadow-pop"
                                initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -4, scale: 0.98 }} transition={{ duration: 0.25, ease: EXPO }}
                                onMouseLeave={() => setEscolherPaleta(false)}>
                      <p className="px-2 pb-1.5 pt-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">Destaque</p>
                      {PALETAS.map((p) => (
                        <button key={p.id} onClick={() => { setPaleta(p.id); setEscolherPaleta(false); }}
                                className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] ${
                                  paleta === p.id ? 'bg-raised font-semibold text-strong' : 'text-body hover:bg-raised/60'}`}>
                          <i className="h-4 w-4 rounded-full ring-2 ring-line" style={{ background: `rgb(${p.cor})` }} />
                          {p.nome}
                          {paleta === p.id && <span className="ml-auto text-accent">✓</span>}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <ThemeToggle />
            </div>
          </div>

          <div className="relative">
            <div className="pn-grade pointer-events-none absolute inset-x-0 top-0 h-[260px]" aria-hidden />
            <AnimatePresence mode="wait">
              <motion.div key={caminho}
                          className="relative mx-auto max-w-[1240px] px-5 py-8 lg:px-10 lg:py-10"
                          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
                          transition={{ duration: 0.5, ease: EXPO }}>
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Dock do celular */}
      <nav aria-label="Atalhos" className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-2xl border border-line bg-surface/90 p-1.5 shadow-pop backdrop-blur-md lg:hidden">
        {dock.map(porHref).filter(Boolean).map((r) => {
          const ativo = atual(r!.href);
          return (
            <Link key={r!.href} href={r!.href} aria-current={ativo ? 'page' : undefined}
                  className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10.5px] font-semibold ${
                    ativo ? 'text-accent' : 'text-muted'}`}>
              {ativo && <motion.span layoutId="dock-ativo" className="absolute inset-0 rounded-xl bg-raised"
                                     transition={{ duration: 0.4, ease: EXPO }} />}
              <span className="relative"><Icone nome={r!.icone} className="h-5 w-5" /></span>
              <span className="relative">{r!.titulo}</span>
            </Link>
          );
        })}
        <button onClick={() => setMenuAberto(true)}
                className="flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10.5px] font-semibold text-muted">
          <Icone nome="mais" className="h-5 w-5" />
          Mais
        </button>
      </nav>

      <Comandos aberto={comandos} fechar={() => setComandos(false)}
                rotas={admin ? [...ROTAS_PAINEL, ...ROTAS_ADMIN] : ROTAS_PAINEL} />
    </div>
    </ProvedorAvisos>
    </MotionConfig>
  );
}

/** Cabeçalho de página do painel. */
export function Cabecalho({ titulo, descricao, acao }: {
  titulo: string; descricao?: string; acao?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <TituloSobe texto={titulo}
                    className="text-[28px] font-extrabold tracking-tight text-strong sm:text-[32px]" />
        {descricao && (
          <motion.p className="mt-1.5 max-w-[68ch] text-[15px] text-muted"
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: EXPO, delay: 0.25 }}>
            {descricao}
          </motion.p>
        )}
      </div>
      {acao && (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: EXPO, delay: 0.3 }}>
          {acao}
        </motion.div>
      )}
    </div>
  );
}

/** Estado vazio, com o que fazer a seguir. */
export function Vazio({ titulo, texto, acao }: {
  titulo: string; texto: string; acao?: React.ReactNode;
}) {
  return (
    <Pouso i={1} como="div" className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <motion.span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-line bg-raised text-accent"
                   initial={{ rotate: -8, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }}
                   transition={{ duration: 0.8, ease: EXPO, delay: 0.15 }}>
        <Icone nome="caixa" className="h-5 w-5" />
      </motion.span>
      <p className="font-semibold text-strong">{titulo}</p>
      <p className="mx-auto mt-1.5 max-w-[46ch] text-[14px] text-muted">
        {texto}
      </p>
      {acao && <div className="mt-5">{acao}</div>}
    </Pouso>
  );
}
