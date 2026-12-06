'use client';

import { useAuth } from '@/lib/supabase/auth';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ShieldAlert } from 'lucide-react';
import { Contagem, EXPO, GraficoBarras, Osso, Pouso } from './movimento';

/**
 * Porta do painel administrativo.
 *
 * Esconder a tela no cliente **não é** o controle de acesso: o cliente é
 * do usuário e ele pode contornar qualquer verificação em JavaScript. O
 * controle real é a RLS do banco, que devolve zero linhas para quem não
 * tem papel. Isto aqui existe para não mostrar uma tela vazia e confusa
 * a quem não deveria estar nela.
 */
export function SoAdmin({ children }: { children: React.ReactNode }) {
  const { admin, carregando, usuario } = useAuth();

  if (carregando) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        <Osso className="h-28" /><Osso className="h-28" /><Osso className="h-28" />
        <Osso className="h-64 sm:col-span-3" />
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="rounded-xl border border-line bg-raised/25 px-6 py-12 text-center">
        <p className="font-semibold text-strong">Entre para continuar</p>
        <Link href="/painel" className="mt-3 inline-block text-[14px] text-accent">
          ir para o painel
        </Link>
      </div>
    );
  }

  if (!admin) {
    return (
      <Pouso como="div" className="rounded-2xl border border-line bg-raised/25 px-6 py-12 text-center">
        <motion.span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-accent/12 text-accent"
                     initial={{ scale: 0.7, rotate: -10 }} animate={{ scale: 1, rotate: 0 }}
                     transition={{ duration: 0.8, ease: EXPO }}>
          <ShieldAlert size={22} />
        </motion.span>
        <p className="font-semibold text-strong">Esta área é da administração.</p>
        <p className="mx-auto mt-1.5 max-w-[44ch] text-[14px] text-muted">
          Sua conta não tem esse papel. Se você deveria ter, peça a alguém que já é
          admin — a promoção acontece no banco, não por aqui.
        </p>
        <Link href="/painel" className="mt-4 inline-block text-[14px] text-accent">
          voltar ao painel
        </Link>
      </Pouso>
    );
  }

  return <>{children}</>;
}

/** Cartão de número: conta subindo quando o valor é numérico. */
export function Numero({
  rotulo,
  valor,
  nota,
  destaque = false,
  i = 0,
}: {
  rotulo: string;
  valor: string | number;
  nota?: string;
  destaque?: boolean;
  i?: number;
}) {
  // '42%' também conta: o número sobe e o sufixo fica.
  const m = typeof valor === 'string' ? /^(\d+(?:[.,]\d+)?)(%?)$/.exec(valor) : null;
  const numero = typeof valor === 'number' ? valor : m ? Number(m[1].replace(',', '.')) : null;
  const sufixo = m?.[2] ?? '';
  return (
    <Pouso i={i} como="div"
           className={`pn-card rounded-2xl p-4 ${destaque ? 'pn-card-destaque' : ''}`}>
      <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{rotulo}</p>
      <p className={`mt-1.5 text-[28px] font-extrabold leading-tight tracking-tight ${
          destaque ? 'text-accent' : 'text-strong'}`}>
        {numero !== null
          ? <Contagem valor={numero} atraso={0.1 + i * 0.05}
                      formato={(n) => `${Math.round(n).toLocaleString('pt-BR')}${sufixo}`} />
          : valor}
      </p>
      {nota && <p className="mt-0.5 text-[12px] text-muted">{nota}</p>}
    </Pouso>
  );
}

/**
 * Gráfico de barras: a mesma peça do início do painel, com a lente
 * que acompanha o cursor. SVG e CSS — nada de biblioteca de gráficos.
 */
export function Barras({
  dados,
  rotulo,
}: {
  dados: { chave: string; valor: number }[];
  rotulo: string;
}) {
  return (
    <Pouso className="pn-card rounded-2xl p-5">
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
        {rotulo}
      </p>
      <GraficoBarras dados={dados} altura={150} />
    </Pouso>
  );
}

/** Tabela simples, com cabeçalho fixo. */
export function Tabela({
  cabecalho,
  children,
}: {
  cabecalho: string[];
  children: React.ReactNode;
}) {
  return (
    <Pouso className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="pn-tabela w-full text-[13.5px]">
        <thead className="sticky top-0 bg-raised/60 backdrop-blur">
          <tr>
            {cabecalho.map((c) => (
              <th
                key={c}
                className="whitespace-nowrap px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-wide text-muted"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line/60">{children}</tbody>
      </table>
    </Pouso>
  );
}
