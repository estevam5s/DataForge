'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Cabecalho, Icone } from '@/components/painel/Casca';
import { SoAdmin } from '@/components/painel/Admin';
import {
  Cartao, EXPO, Faisca, GraficoBarras, Ladrilho, MapaCalor, Medidor, MiniBarras,
  Odometro, Osso, Rosca, Segmentado, grade, haQuanto, num, pct,
} from '@/components/painel/movimento';
import {
  carregarResumo, listarEventos, listarExecucoes, listarMetricas, listarUsuarios,
  totalDeDownloads,
  type Evento, type Execucao, type MetricaDia, type Resumo, type UsuarioAdmin,
} from '@/lib/supabase/admin';
import { listarFeedbackAdmin, type Feedback } from '@/lib/supabase/comunidade';

export default function Admin() {
  return (
    <SoAdmin>
      <VisaoGeral />
    </SoAdmin>
  );
}

type Serie = 'submissoes' | 'ativos' | 'novos';
const SERIES: { id: Serie; rotulo: string }[] = [
  { id: 'submissoes', rotulo: 'Submissões' },
  { id: 'ativos', rotulo: 'Ativos' },
  { id: 'novos', rotulo: 'Novos' },
];

const ROTULO_PAPEL: Record<string, string> = { usuario: 'usuários', moderador: 'moderadores', admin: 'admins' };

function VisaoGeral() {
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [metricas, setMetricas] = useState<MetricaDia[] | null>(null);
  const [execucoes, setExecucoes] = useState<Execucao[] | null>(null);
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[] | null>(null);
  const [eventos, setEventos] = useState<Evento[] | null>(null);
  const [feedback, setFeedback] = useState<Feedback[] | null>(null);
  const [downloads, setDownloads] = useState<number | null>(null);
  const [serie, setSerie] = useState<Serie>('submissoes');

  useEffect(() => {
    carregarResumo().then((r) => setResumo(r.dados));
    listarMetricas(30).then((r) => setMetricas(r.dados));
    listarExecucoes(8).then((r) => setExecucoes(r.dados));
    listarUsuarios(500).then((r) => setUsuarios(r.dados));
    listarEventos(500).then((r) => setEventos(r.dados));
    listarFeedbackAdmin().then((r) => setFeedback(r.dados));
    totalDeDownloads().then(setDownloads);
  }, []);

  const taxa = resumo && resumo.submissoes > 0 ? resumo.aceitas / resumo.submissoes : 0;
  const dia = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

  const contas = useMemo(() => {
    const m = metricas ?? [];
    const pontos = m.map((x) => ({
      chave: dia(x.dia),
      valor: serie === 'submissoes' ? x.submissoes : serie === 'ativos' ? x.usuarios_ativos : x.usuarios_novos,
      anterior: serie === 'submissoes' ? x.submissoes_aceitas : undefined,
    }));
    const metade = Math.floor(m.length / 2);
    const soma = (xs: MetricaDia[], k: keyof MetricaDia) => xs.reduce((s, x) => s + Number(x[k] ?? 0), 0);
    const variacao = (k: keyof MetricaDia) => {
      const a = soma(m.slice(metade), k), b = soma(m.slice(0, metade), k);
      return b ? (a - b) / b : 0;
    };
    const papeis = (usuarios ?? []).reduce<Record<string, number>>((acc, u) => {
      acc[u.papel] = (acc[u.papel] ?? 0) + 1; return acc;
    }, {});
    const estadosFeedback = (feedback ?? []).reduce<Record<string, number>>((acc, f) => {
      acc[f.estado] = (acc[f.estado] ?? 0) + 1; return acc;
    }, {});
    const ativos7 = (usuarios ?? []).filter((u) => u.ultima_pratica
      && Date.now() - new Date(u.ultima_pratica).getTime() < 7 * 86400000).length;
    return {
      pontos, papeis, estadosFeedback, ativos7,
      varUsuarios: variacao('usuarios_novos'),
      varSubmissoes: variacao('submissoes'),
      varAtivos: variacao('usuarios_ativos'),
      calor: grade((eventos ?? []).map((e) => e.criado_em)),
      tiposEvento: Object.entries((eventos ?? []).reduce<Record<string, number>>((acc, e) => {
        acc[e.tipo] = (acc[e.tipo] ?? 0) + 1; return acc;
      }, {})).sort((a, b) => b[1] - a[1]).slice(0, 5),
    };
  }, [metricas, usuarios, feedback, eventos, serie]);

  return (
    <>
      <Cabecalho
        titulo="Visão geral"
        descricao="A plataforma inteira numa tela: contas, prática, comunidade e o que roda sozinho. Os números vêm do Neon, filtrados pela RLS do seu papel."
        acao={
          <div className="flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[13px] text-muted">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
            </span>
            <Odometro valor={contas.ativos7} className="font-bold text-strong" />
            ativos em 7 dias
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Ladrilho i={0} rotulo="Usuários" valor={resumo?.usuarios ?? null} variacao={contas.varUsuarios}
                  href="/painel/admin/usuarios" destaque>
          <Faisca valores={(metricas ?? []).map((m) => m.usuarios_novos)} atraso={0.3} />
        </Ladrilho>
        <Ladrilho i={1} rotulo="Submissões" valor={resumo?.submissoes ?? null} variacao={contas.varSubmissoes}>
          <MiniBarras valores={(metricas ?? []).slice(-14).map((m) => m.submissoes)} atraso={0.35} />
        </Ladrilho>
        <Ladrilho i={2} rotulo="Downloads" dica="Instalações registradas pelo instalador e pelo site."
                  valor={downloads} href="/painel/admin/downloads">
          <p className="text-[12.5px] text-muted">o mesmo número que a página inicial mostra</p>
        </Ladrilho>
        <Ladrilho i={3} rotulo="Problemas" valor={resumo?.problemas ?? null} href="/painel/admin/problemas">
          <p className="text-[12.5px] text-muted">{num(resumo?.resolvidos ?? 0)} resoluções · {resumo?.agendamentos ?? 0} tarefas agendadas</p>
        </Ladrilho>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <Cartao i={4} titulo="Últimos 30 dias"
                sub={serie === 'submissoes' ? 'Submissões por dia, com as aceitas ao lado.' : 'Consolidado de madrugada pela tarefa metricas_diarias.'}
                acao={<Segmentado rotulo="Série" itens={SERIES} valor={serie} aoMudar={setSerie} />}>
          {metricas === null ? <Osso className="h-[260px] w-full" /> : metricas.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line px-6 py-12 text-center">
              <p className="font-semibold text-strong">Ainda não há métricas</p>
              <p className="mx-auto mt-1.5 max-w-[52ch] text-[13.5px] text-muted">
                A tarefa <code className="font-mono">metricas_diarias</code> consolida o dia anterior. Rode-a à mão em{' '}
                <Link href="/painel/admin/agendamentos" className="text-accent">Agendamentos</Link>.
              </p>
            </div>
          ) : (
            <GraficoBarras key={serie} dados={contas.pontos}
                           legenda={{ atual: SERIES.find((s) => s.id === serie)!.rotulo.toLowerCase(),
                                      anterior: serie === 'submissoes' ? 'aceitas' : undefined }} />
          )}
        </Cartao>
        <Cartao i={5} titulo="Taxa de acerto" sub="Submissões aceitas sobre o total.">
          {resumo ? (
            <Medidor fracao={taxa} rotulo={`${num(resumo.aceitas)} de ${num(resumo.submissoes)} aceitas`}
                     detalhe={<p className="text-[12px] text-muted">{pct(taxa, 1)} das tentativas passam em todos os testes</p>} />
          ) : <Osso className="mx-auto h-[220px] w-[260px]" />}
        </Cartao>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Cartao i={6} titulo="Quando a plataforma é usada" sub="Eventos de auditoria por dia da semana e hora.">
          {eventos === null ? <Osso className="h-[200px] w-full" /> : <MapaCalor valores={contas.calor} unidade="eventos" />}
        </Cartao>
        <Cartao i={7} titulo="Contas por papel" sub="O papel mora no banco; só um admin o muda.">
          {usuarios === null ? <Osso className="h-[170px] w-full" /> : (
            <Rosca fatias={Object.entries(contas.papeis).map(([p, n]) => ({ rotulo: ROTULO_PAPEL[p] ?? p, valor: n }))}
                   rotuloCentro="contas" />
          )}
        </Cartao>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Cartao i={8} titulo="Últimas execuções" sub="O que as tarefas agendadas fizeram."
                acao={<Link href="/painel/admin/agendamentos" className="text-[12.5px] font-semibold text-accent">ver tudo</Link>}>
          {execucoes === null ? <Osso className="h-40 w-full" /> : execucoes.length === 0 ? (
            <p className="text-[13.5px] text-muted">Nenhuma execução registrada ainda.</p>
          ) : (
            <ul className="space-y-2">
              {execucoes.map((e, i) => (
                <motion.li key={e.id} className="flex items-start gap-2.5 text-[12.5px]"
                           initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                           transition={{ duration: 0.5, ease: EXPO, delay: 0.4 + i * 0.04 }}>
                  {e.sucesso === null ? <Clock size={15} className="mt-0.5 text-muted" />
                    : e.sucesso ? <CheckCircle2 size={15} className="mt-0.5 text-ok" />
                    : <XCircle size={15} className="mt-0.5 text-danger" />}
                  <span className="min-w-0 flex-1">
                    <span className="block text-strong">{haQuanto(e.comecou_em)}
                      {e.linhas_afetadas !== null && <span className="text-muted"> · {e.linhas_afetadas} linha(s)</span>}
                    </span>
                    {e.detalhe && <span className="block truncate text-muted">{e.detalhe}</span>}
                  </span>
                </motion.li>
              ))}
            </ul>
          )}
        </Cartao>

        <Cartao i={9} titulo="Feedback" sub="Por estado."
                acao={<Link href="/painel/admin/feedback" className="text-[12.5px] font-semibold text-accent">responder</Link>}>
          {feedback === null ? <Osso className="h-40 w-full" /> : feedback.length === 0 ? (
            <p className="text-[13.5px] text-muted">Ninguém escreveu ainda.</p>
          ) : (
            <ul className="space-y-3">
              {Object.entries(contas.estadosFeedback).map(([estado, n], i) => (
                <li key={estado}>
                  <div className="flex justify-between text-[12.5px]">
                    <span className="capitalize text-body">{estado.replace(/_/g, ' ')}</span>
                    <span className="tabular-nums font-semibold text-strong">{n}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-raised">
                    <motion.div className="h-full rounded-full bg-accent"
                                initial={{ width: 0 }} animate={{ width: `${(n / feedback.length) * 100}%` }}
                                transition={{ duration: 1, ease: EXPO, delay: 0.4 + i * 0.08 }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Cartao>

        <Cartao i={10} titulo="Eventos mais comuns" sub="Dos últimos 500."
                acao={<Link href="/painel/admin/eventos" className="text-[12.5px] font-semibold text-accent">auditoria</Link>}>
          {eventos === null ? <Osso className="h-40 w-full" /> : contas.tiposEvento.length === 0 ? (
            <p className="text-[13.5px] text-muted">Nenhum evento registrado.</p>
          ) : (
            <ul className="space-y-2">
              {contas.tiposEvento.map(([tipo, n]) => (
                <li key={tipo} className="flex items-center gap-2.5 rounded-lg bg-raised/40 px-3 py-2 text-[13px]">
                  <span className="font-mono text-body">{tipo}</span>
                  <span className="ml-auto tabular-nums font-semibold text-strong">{num(n)}</span>
                </li>
              ))}
            </ul>
          )}
        </Cartao>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: '/painel/admin/usuarios', icone: 'pessoas', titulo: 'Usuários', desc: 'Papéis e atividade' },
          { href: '/painel/admin/problemas', icone: 'alvo', titulo: 'Problemas', desc: 'Publicar e revisar o catálogo' },
          { href: '/painel/admin/bibliotecas', icone: 'enviar', titulo: 'Bibliotecas', desc: 'Aprovar o que chegou' },
          { href: '/painel/admin/downloads', icone: 'baixar', titulo: 'Downloads', desc: 'Origem, sistema e versão' },
        ].map((a, i) => (
          <motion.div key={a.href} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: EXPO, delay: 0.6 + i * 0.05 }}>
            <Link href={a.href} className="pn-card group flex items-center gap-3 rounded-2xl p-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent"><Icone nome={a.icone} /></span>
              <span className="flex-1">
                <span className="block font-semibold text-strong group-hover:text-accent">{a.titulo}</span>
                <span className="block text-[12.5px] text-muted">{a.desc}</span>
              </span>
              <ArrowRight size={15} className="text-muted transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        ))}
      </div>
    </>
  );
}
