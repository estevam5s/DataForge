'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Flame, Trophy } from 'lucide-react';
import { Icone, ROTAS_PAINEL } from '@/components/painel/Casca';
import {
  Anel, Cartao, EXPO, Faisca, GraficoBarras, Ladrilho, MapaCalor, Medidor,
  MiniBarras, Osso, Pouso, Rosca, Segmentado, TituloSobe, grade, haQuanto, num, pct,
  type Ponto,
} from '@/components/painel/movimento';
import { useAuth } from '@/lib/supabase/auth';
import {
  listarAnotacoes, listarProgresso, listarProjetos, listarTrechos,
  type Anotacao, type Progresso, type Projeto, type Trecho,
} from '@/lib/supabase/dados';
import {
  listarPlacar, listarResolucoes, listarSubmissoes,
  type LinhaPlacar, type Resolucao, type Submissao,
} from '@/lib/supabase/pratica';
import dados from '@/lib/dados-gerados.json';

const EXERCICIOS = dados.exercicios as Record<string, { num: string; titulo: string; arquivo: string }[]>;
const MODULOS = Object.keys(EXERCICIOS).sort();
const TOTAL_EXERCICIOS = MODULOS.reduce((n, m) => n + EXERCICIOS[m].length, 0);
const NOME_MODULO = (m: string) => m.replace(/^\d+-/, '').replace(/-/g, ' ');

type Periodo = '7d' | '30d' | '12m';
const PERIODOS: { id: Periodo; rotulo: string }[] = [
  { id: '7d', rotulo: '7 dias' }, { id: '30d', rotulo: '30 dias' }, { id: '12m', rotulo: '12 meses' },
];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

type Tudo = {
  projetos: Projeto[]; trechos: Trecho[]; anotacoes: Anotacao[];
  progresso: Progresso[]; resolucoes: Resolucao[]; submissoes: Submissao[];
  placar: LinhaPlacar[];
};

/**
 * Atividade de demonstração — só quando NÃO há banco, e a faixa no topo
 * da casca diz isso. Determinística (sem `Math.random`): o mesmo painel
 * em toda visita, para a revisão de interface comparar telas.
 */
function atividadeDemo(): { progresso: Progresso[]; submissoes: Submissao[] } {
  const agora = Date.now();
  const datas = Array.from({ length: 64 }, (_, i) => {
    const dias = (i * 7919) % 300;
    const hora = [9, 14, 20, 22, 10, 16][i % 6];
    const d = new Date(agora - dias * 86400000);
    d.setHours(hora, (i * 13) % 60);
    return d.toISOString();
  });
  const progresso = MODULOS.slice(0, 6).flatMap((m, k) =>
    EXERCICIOS[m].slice(0, Math.max(2, 9 - k * 1.5)).map((e, j) => ({
      exercicio: e.arquivo.replace(/\.df$/, ''), modulo: m, concluido: true,
      tentativas: 1 + ((j + k) % 3), concluido_em: datas[(k * 9 + j) % datas.length],
    })));
  const estados = ['aceito', 'aceito', 'errado', 'aceito', 'erro_execucao'] as const;
  const submissoes = datas.map((d, i) => ({
    id: `s${i}`, problema_id: `p${i % 12}`, estado: estados[i % estados.length],
    testes_ok: 3, testes_total: 4, duracao_ms: 20 + (i % 40), criado_em: d,
  }));
  return { progresso, submissoes };
}

export default function Inicio() {
  const { usuario, perfil, demonstracao } = useAuth();
  const [t, setT] = useState<Tudo | null>(null);
  const [periodo, setPeriodo] = useState<Periodo>('30d');

  useEffect(() => {
    Promise.all([
      listarProjetos(), listarTrechos(), listarAnotacoes(), listarProgresso(),
      listarResolucoes(), listarSubmissoes(500), listarPlacar(5),
    ]).then(([p, tr, a, g, r, s, pl]) => {
      const demo = demonstracao ? atividadeDemo() : null;
      setT({
        projetos: p.dados, trechos: tr.dados, anotacoes: a.dados,
        progresso: demo ? demo.progresso : g.dados,
        resolucoes: r.dados,
        submissoes: demo ? demo.submissoes : s.dados,
        placar: pl.dados,
      });
    });
  }, [demonstracao]);

  const nome = (usuario?.user_metadata?.nome as string)
    ?? (usuario?.user_metadata?.name as string)
    ?? usuario?.email?.split('@')[0] ?? 'você';
  const hora = new Date().getHours();
  const saudacao = hora < 5 ? 'Boa madrugada' : hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';

  /* ── as contas, todas a partir do que o banco devolveu ───────── */
  const c = useMemo(() => {
    if (!t) return null;
    const feitos = t.progresso.filter((x) => x.concluido);
    const porModulo = MODULOS.map((m) => ({
      modulo: m,
      feitos: feitos.filter((x) => x.modulo === m).length,
      total: EXERCICIOS[m].length,
    }));
    const proximo = porModulo.find((m) => m.feitos < m.total);
    const aceitas = t.submissoes.filter((s) => s.estado === 'aceito').length;
    const datas = [
      ...feitos.map((x) => x.concluido_em),
      ...t.submissoes.map((s) => s.criado_em),
    ].filter(Boolean) as string[];

    // série por dia/mês, e a do período anterior para comparar
    const serie = (p: Periodo): Ponto[] => {
      const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
      if (p === '12m') {
        return Array.from({ length: 12 }, (_, i) => {
          const ini = new Date(hoje.getFullYear(), hoje.getMonth() - 11 + i, 1);
          const fim = new Date(ini.getFullYear(), ini.getMonth() + 1, 1);
          const iniA = new Date(ini.getFullYear() - 1, ini.getMonth(), 1);
          const fimA = new Date(iniA.getFullYear(), iniA.getMonth() + 1, 1);
          const conta = (a: Date, b: Date) => datas.filter((d) => { const x = new Date(d); return x >= a && x < b; }).length;
          return { chave: MESES[ini.getMonth()], valor: conta(ini, fim), anterior: conta(iniA, fimA) };
        });
      }
      const n = p === '7d' ? 7 : 30;
      return Array.from({ length: n }, (_, i) => {
        const ini = new Date(hoje.getTime() - (n - 1 - i) * 86400000);
        const fim = new Date(ini.getTime() + 86400000);
        const iniA = new Date(ini.getTime() - n * 86400000);
        const fimA = new Date(iniA.getTime() + 86400000);
        const conta = (a: Date, b: Date) => datas.filter((d) => { const x = new Date(d); return x >= a && x < b; }).length;
        return {
          chave: p === '7d' ? ini.toLocaleDateString('pt-BR', { weekday: 'short' }) : `${ini.getDate()}/${ini.getMonth() + 1}`,
          valor: conta(ini, fim), anterior: conta(iniA, fimA),
        };
      });
    };
    const ultimos7 = serie('7d');
    const soma = (xs: Ponto[], k: 'valor' | 'anterior') => xs.reduce((s, x) => s + (x[k] ?? 0), 0);
    const agora7 = soma(ultimos7, 'valor'), antes7 = soma(ultimos7, 'anterior');

    const recentes = [
      ...t.submissoes.slice(0, 6).map((s) => ({
        quando: s.criado_em, icone: s.estado === 'aceito' ? 'raio' : 'alvo',
        texto: s.estado === 'aceito' ? 'Submissão aceita' : 'Submissão com erro',
        detalhe: `${s.testes_ok}/${s.testes_total} testes`, href: '/painel/praticar',
      })),
      ...t.trechos.slice(0, 4).map((x) => ({
        quando: x.criado_em, icone: 'codigo', texto: `Trecho “${x.titulo}”`,
        detalhe: x.linguagem, href: '/painel/trechos',
      })),
      ...t.anotacoes.slice(0, 4).map((x) => ({
        quando: x.atualizado_em, icone: 'nota', texto: x.titulo ?? 'Anotação',
        detalhe: x.rota, href: '/painel/anotacoes',
      })),
    ].sort((a, b) => (b.quando ?? '').localeCompare(a.quando ?? '')).slice(0, 7);

    return {
      feitos: feitos.length, porModulo, proximo, aceitas,
      taxa: t.submissoes.length ? aceitas / t.submissoes.length : 0,
      resolvidos: t.resolucoes.filter((r) => r.resolvido).length,
      calor: grade(datas), serie, ultimos7, agora7, antes7, recentes,
      variacao7: antes7 ? (agora7 - antes7) / antes7 : agora7 ? 1 : 0,
    };
  }, [t]);

  const serie = c ? c.serie(periodo) : [];
  const fatias = c
    ? (() => {
        const ordenados = [...c.porModulo].filter((m) => m.feitos > 0).sort((a, b) => b.feitos - a.feitos);
        const topo = ordenados.slice(0, 5).map((m) => ({ rotulo: NOME_MODULO(m.modulo), valor: m.feitos }));
        const resto = ordenados.slice(5).reduce((s, m) => s + m.feitos, 0);
        return resto ? [...topo, { rotulo: 'outros módulos', valor: resto }] : topo;
      })()
    : [];

  return (
    <>
      {/* ── Cabeçalho ─────────────────────────────────────────── */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <motion.p className="mb-1 text-[13px] font-semibold uppercase tracking-[0.14em] text-accent"
                    initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: EXPO }}>
            {saudacao}
          </motion.p>
          <TituloSobe texto={`Olá, ${nome}`} className="text-[30px] font-extrabold tracking-tight text-strong sm:text-[36px]" />
          <motion.p className="mt-1.5 text-[15px] text-muted"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35, duration: 0.6 }}>
            {c?.proximo
              ? <>Você parou em <strong className="text-strong">{NOME_MODULO(c.proximo.modulo)}</strong> — {c.proximo.total - c.proximo.feitos} exercício(s) para fechar o módulo.</>
              : 'Seu resumo: o que praticou, o que guardou e onde parou.'}
          </motion.p>
        </div>
        <motion.div className="flex flex-wrap gap-2"
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6, ease: EXPO }}>
          <Link href="/painel/praticar"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-[13.5px] font-semibold text-white transition-transform hover:-translate-y-0.5">
            Praticar agora <ArrowRight size={15} />
          </Link>
          <Link href="/painel/playground"
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[13.5px] font-semibold text-strong transition-colors hover:border-accent/50">
            Abrir playground
          </Link>
        </motion.div>
      </div>

      {/* ── KPIs ──────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Ladrilho i={0} rotulo="XP" dica="Pontos ganhos resolvendo problemas na primeira vez."
                  valor={perfil?.xp ?? (t ? 0 : null)} variacao={c?.variacao7} destaque>
          <Faisca valores={c?.ultimos7.map((p) => p.valor) ?? []} atraso={0.3} />
        </Ladrilho>
        <Ladrilho i={1} rotulo="Ofensiva" dica="Dias seguidos com prática."
                  valor={perfil?.ofensiva ?? (t ? 0 : null)} sufixo="dias">
          <MiniBarras valores={c?.ultimos7.map((p) => p.valor) ?? Array(7).fill(0)} atraso={0.35} />
        </Ladrilho>
        <Ladrilho i={2} rotulo="Exercícios" valor={c ? c.feitos : null} sufixo={`/ ${TOTAL_EXERCICIOS}`}
                  href="/painel/exercicios">
          <div className="flex items-center gap-3">
            <Anel fracao={c ? c.feitos / TOTAL_EXERCICIOS : 0} atraso={0.4} />
            <p className="text-[12.5px] text-muted">
              {c ? pct(c.feitos / TOTAL_EXERCICIOS, 1) : '—'} da trilha completa
            </p>
          </div>
        </Ladrilho>
        <Ladrilho i={3} rotulo="Problemas resolvidos" valor={c ? c.resolvidos : null} href="/painel/praticar">
          <div className="flex items-center gap-3">
            <Anel fracao={c?.taxa ?? 0} atraso={0.45}>{c ? Math.round(c.taxa * 100) : 0}</Anel>
            <p className="text-[12.5px] text-muted">taxa de acerto em {c ? num(t!.submissoes.length) : '—'} submissões</p>
          </div>
        </Ladrilho>
      </div>

      {/* ── Atividade + medidor ───────────────────────────────── */}
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <Cartao i={4} titulo="Atividade" sub="Exercícios concluídos e submissões, comparados ao período anterior."
                acao={<Segmentado rotulo="Período" itens={PERIODOS} valor={periodo} aoMudar={setPeriodo} />}>
          {c ? (
            <GraficoBarras key={periodo} dados={serie}
                           legenda={{ atual: 'este período', anterior: 'período anterior' }} />
          ) : <Osso className="h-[260px] w-full" />}
        </Cartao>
        <Cartao i={5} titulo="Progresso na trilha" sub={`${TOTAL_EXERCICIOS} exercícios em ${MODULOS.length} módulos`}>
          {c ? (
            <Medidor fracao={c.feitos / TOTAL_EXERCICIOS} rotulo="da trilha concluída"
                     detalhe={
                       <ul className="mx-auto mt-3 max-w-[300px] space-y-2 text-left">
                         {c.porModulo.filter((m) => m.feitos > 0).slice(0, 3).map((m, i) => (
                           <li key={m.modulo}>
                             <div className="flex justify-between text-[12px]">
                               <span className="truncate capitalize text-body">{NOME_MODULO(m.modulo)}</span>
                               <span className="tabular-nums text-muted">{m.feitos}/{m.total}</span>
                             </div>
                             <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-raised">
                               <motion.div className="h-full rounded-full bg-accent"
                                           initial={{ width: 0 }} animate={{ width: `${(m.feitos / m.total) * 100}%` }}
                                           transition={{ duration: 1.1, ease: EXPO, delay: 0.6 + i * 0.1 }} />
                             </div>
                           </li>
                         ))}
                       </ul>
                     } />
          ) : <Osso className="mx-auto h-[220px] w-[260px]" />}
        </Cartao>
      </div>

      {/* ── Quando você pratica + por módulo ──────────────────── */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Cartao i={6} titulo="Quando você pratica" sub="Dia da semana × hora, pelo horário deste navegador.">
          {c ? <MapaCalor valores={c.calor} unidade="atividades" /> : <Osso className="h-[200px] w-full" />}
        </Cartao>
        <Cartao i={7} titulo="Concluídos por módulo" sub="Os cinco módulos com mais exercícios feitos.">
          {c ? (fatias.length
            ? <Rosca fatias={fatias} rotuloCentro="concluídos" />
            : <p className="py-10 text-center text-[13.5px] text-muted">Conclua o primeiro exercício para ver a divisão.</p>)
            : <Osso className="h-[170px] w-full" />}
        </Cartao>
      </div>

      {/* ── Continue / recente / placar ───────────────────────── */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Cartao i={8} titulo="Continue de onde parou">
          {c?.proximo ? (
            <div>
              <p className="text-[12px] uppercase tracking-[0.1em] text-muted">Próximo módulo</p>
              <p className="mt-1 text-[18px] font-bold capitalize text-strong">{NOME_MODULO(c.proximo.modulo)}</p>
              <ul className="mt-3 space-y-1.5">
                {EXERCICIOS[c.proximo.modulo]
                  .filter((e) => !t!.progresso.some((p) => p.concluido && p.exercicio === e.arquivo.replace(/\.df$/, '')))
                  .slice(0, 4).map((e) => (
                    <li key={e.arquivo} className="flex items-center gap-2 text-[13px] text-body">
                      <span className="font-mono text-[11.5px] text-muted">{e.num}</span>
                      <span className="truncate">{e.titulo}</span>
                    </li>
                  ))}
              </ul>
              <Link href="/painel/exercicios" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent">
                Abrir exercícios <ArrowRight size={14} />
              </Link>
            </div>
          ) : c ? <p className="text-[13.5px] text-muted">Trilha completa. 🎯</p> : <Osso className="h-32 w-full" />}
        </Cartao>

        <Cartao i={9} titulo="Atividade recente">
          {c ? (c.recentes.length ? (
            <ol className="relative space-y-3 before:absolute before:inset-y-1 before:left-[15px] before:w-px before:bg-line">
              {c.recentes.map((r, i) => (
                <motion.li key={`${r.quando}-${i}`} className="relative flex gap-3"
                           initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                           transition={{ duration: 0.5, ease: EXPO, delay: 0.5 + i * 0.05 }}>
                  <span className="relative z-[1] grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-accent">
                    <Icone nome={r.icone} className="h-3.5 w-3.5" />
                  </span>
                  <Link href={r.href} className="min-w-0 flex-1 hover:text-accent">
                    <p className="truncate text-[13px] font-semibold text-strong">{r.texto}</p>
                    <p className="truncate text-[11.5px] text-muted">{r.detalhe} · {haQuanto(r.quando)}</p>
                  </Link>
                </motion.li>
              ))}
            </ol>
          ) : <p className="text-[13.5px] text-muted">Nada ainda. Resolva um problema ou guarde um trecho.</p>)
            : <Osso className="h-40 w-full" />}
        </Cartao>

        <Cartao i={10} titulo="Placar" sub="Quem mais somou XP."
                acao={<Trophy className="h-4 w-4 text-accent" aria-hidden />}>
          {t ? (t.placar.length ? (
            <ol className="space-y-1.5">
              {t.placar.map((l, i) => (
                <motion.li key={l.id} className={`flex items-center gap-3 rounded-xl px-2.5 py-2 ${
                  l.id === usuario?.id ? 'bg-accent/10' : ''}`}
                           initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                           transition={{ duration: 0.5, ease: EXPO, delay: 0.55 + i * 0.05 }}>
                  <span className={`grid h-7 w-7 place-items-center rounded-full text-[12px] font-bold ${
                    i === 0 ? 'bg-accent text-white' : 'bg-raised text-muted'}`}>{l.posicao}</span>
                  <span className="min-w-0 flex-1 truncate text-[13.5px] text-strong">{l.nome ?? 'anônimo'}</span>
                  {l.ofensiva > 0 && <span className="flex items-center gap-0.5 text-[11.5px] text-muted"><Flame size={12} className="text-accent" />{l.ofensiva}</span>}
                  <span className="w-14 text-right text-[13px] font-bold tabular-nums text-strong">{num(l.xp)}</span>
                </motion.li>
              ))}
            </ol>
          ) : <p className="text-[13.5px] text-muted">O placar aparece quando alguém somar XP.</p>)
            : <Osso className="h-40 w-full" />}
        </Cartao>
      </div>

      {/* ── Seus números guardados ────────────────────────────── */}
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {[
          { rotulo: 'Projetos', valor: t?.projetos.length, href: '/painel/projetos', icone: 'pasta' },
          { rotulo: 'Trechos', valor: t?.trechos.length, href: '/painel/trechos', icone: 'codigo' },
          { rotulo: 'Anotações', valor: t?.anotacoes.length, href: '/painel/anotacoes', icone: 'nota' },
        ].map((x, i) => (
          <Pouso key={x.href} i={11 + i} como="div">
            <Link href={x.href} className="pn-card flex items-center gap-4 rounded-2xl p-4">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent">
                <Icone nome={x.icone} />
              </span>
              <span className="flex-1">
                <span className="block text-[12px] uppercase tracking-[0.08em] text-muted">{x.rotulo}</span>
                <span className="block text-[22px] font-extrabold tabular-nums text-strong">{x.valor ?? '—'}</span>
              </span>
              <ArrowRight size={16} className="text-muted" />
            </Link>
          </Pouso>
        ))}
      </div>

      {/* ── Atalhos ───────────────────────────────────────────── */}
      <Pouso i={14} className="mt-8">
        <h2 className="mb-3 text-[15px] font-bold text-strong">Ir para</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ROTAS_PAINEL.filter((r) => r.href !== '/painel').map((r, i) => (
            <motion.div key={r.href} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: EXPO, delay: 0.7 + i * 0.025 }}>
              <Link href={r.href} className="pn-card group flex h-full items-start gap-3 rounded-2xl p-4">
                <span className="mt-0.5 text-accent transition-transform group-hover:scale-110"><Icone nome={r.icone} /></span>
                <span>
                  <span className="block font-semibold text-strong transition-colors group-hover:text-accent">{r.titulo}</span>
                  <span className="block text-[12.5px] text-muted">{r.desc}</span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </Pouso>
    </>
  );
}
