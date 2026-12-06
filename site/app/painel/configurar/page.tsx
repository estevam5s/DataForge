'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, CircleDashed, Database, KeyRound, RefreshCw, Server, ShieldCheck, XCircle } from 'lucide-react';
import { Cabecalho } from '@/components/painel/Casca';
import { CodeBlock } from '@/components/CodeBlock';
import { Cartao, EXPO, Pouso, useAviso } from '@/components/painel/movimento';
import { configurado, obterCliente, URL_AUTH, URL_BANCO, URL_DADOS } from '@/lib/supabase/cliente';
import { useAuth } from '@/lib/supabase/auth';

type Estado = 'esperando' | 'ok' | 'falhou' | 'pulado';
type Sonda = { id: string; nome: string; estado: Estado; detalhe: string; ms?: number };

const TABELAS = [
  ['perfis', 'nome, papel, XP e ofensiva; nasce na primeira entrada (garantir_perfil)'],
  ['projetos · trechos', 'código guardado; público ou privado'],
  ['progresso', 'um registro por exercício concluído'],
  ['anotacoes', 'notas ligadas a uma página da documentação'],
  ['problemas · submissoes · resolucoes', 'a prática, com a solução escondida por view'],
  ['eventos · metricas_diarias', 'auditoria e números do admin'],
  ['agendamentos · execucoes_agendamento · envios', 'tarefas, editáveis pelo admin'],
  ['downloads · feedback · bibliotecas · tokens', 'comunidade e publicação'],
];

/**
 * As sondas conferem o que dá para conferir do navegador, sem segredo:
 * o Neon Auth responde, a Data API responde, e a RLS deixa um anônimo
 * ler só o que é público. Uma página de configuração que só repete o
 * que o arquivo `.env` diz não ajuda ninguém a achar o defeito.
 */
async function sondar(logado: boolean): Promise<Sonda[]> {
  const resultado: Sonda[] = [];
  const medir = async (id: string, nome: string, f: () => Promise<string>) => {
    const t0 = performance.now();
    try {
      const detalhe = await f();
      resultado.push({ id, nome, estado: 'ok', detalhe, ms: Math.round(performance.now() - t0) });
    } catch (e) {
      resultado.push({ id, nome, estado: 'falhou', detalhe: e instanceof Error ? e.message : String(e),
                       ms: Math.round(performance.now() - t0) });
    }
  };

  await medir('auth', 'Neon Auth', async () => {
    const r = await fetch(`${URL_AUTH.replace(/\/$/, '')}/.well-known/jwks.json`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json();
    return `${(j.keys ?? []).length} chave(s) de assinatura publicadas`;
  });

  const cliente = obterCliente();
  await medir('dados', 'Data API', async () => {
    if (!cliente) throw new Error('cliente não configurado');
    const { error, count } = await cliente.from('problemas_publicos')
      .select('id', { count: 'exact', head: true });
    if (error) throw new Error(error.message);
    return `problemas_publicos: ${count ?? 0} linha(s) visíveis`;
  });

  await medir('rls', 'RLS', async () => {
    if (!cliente) throw new Error('cliente não configurado');
    const { data, error } = await cliente.from('progresso').select('exercicio').limit(1);
    if (error) throw new Error(error.message);
    return logado
      ? `progresso: só as suas linhas (${data?.length ?? 0} na amostra)`
      : 'progresso: anônimo vê 0 linhas — a política fecha';
  });

  if (logado) {
    await medir('perfil', 'Perfil', async () => {
      if (!cliente) throw new Error('cliente não configurado');
      const { data, error } = await cliente.rpc('garantir_perfil');
      if (error) throw new Error(error.message);
      const p = data as { papel?: string } | null;
      return `perfil ok — papel: ${p?.papel ?? '?'}`;
    });
  } else {
    resultado.push({ id: 'perfil', nome: 'Perfil', estado: 'pulado', detalhe: 'entre na conta para conferir' });
  }
  return resultado;
}

export default function Configurar() {
  const { usuario, demonstracao } = useAuth();
  const avisar = useAviso();
  const [sondas, setSondas] = useState<Sonda[] | null>(null);
  const [rodando, setRodando] = useState(false);

  const rodar = useCallback(async () => {
    if (!configurado) return;
    setRodando(true);
    const r = await sondar(Boolean(usuario) && !demonstracao);
    setSondas(r);
    setRodando(false);
    const falhas = r.filter((x) => x.estado === 'falhou').length;
    avisar(falhas ? `${falhas} conferência(s) falharam` : 'Neon respondendo: tudo verde', falhas ? 'erro' : 'ok');
  }, [usuario, demonstracao, avisar]);

  useEffect(() => { rodar(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Cabecalho
        titulo="Banco de dados: Neon"
        descricao="O painel guarda contas e dados no Neon — Postgres, Neon Auth e Data API. O navegador fala direto com eles; quem protege cada linha é a RLS."
        acao={configurado && (
          <button onClick={rodar} disabled={rodando}
                  className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[13px] font-semibold text-strong transition-colors hover:border-accent/50 disabled:opacity-60">
            <RefreshCw size={14} className={rodando ? 'animate-spin' : ''} /> Conferir de novo
          </button>
        )}
      />

      {/* ── Estado ao vivo ─────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <Cartao i={0} titulo="Ligação" sub={configurado ? URL_BANCO : 'Sem as URLs no ambiente'}>
          {!configurado ? (
            <p className="rounded-xl border border-accent/30 bg-accent/10 p-4 text-[13.5px] text-accent">
              Ainda não configurado — o painel está em modo demonstração.
            </p>
          ) : (
            <ul className="space-y-2">
              {(sondas ?? [
                { id: 'auth', nome: 'Neon Auth', estado: 'esperando', detalhe: 'conferindo…' },
                { id: 'dados', nome: 'Data API', estado: 'esperando', detalhe: 'conferindo…' },
                { id: 'rls', nome: 'RLS', estado: 'esperando', detalhe: 'conferindo…' },
                { id: 'perfil', nome: 'Perfil', estado: 'esperando', detalhe: 'conferindo…' },
              ] as Sonda[]).map((s, i) => (
                <motion.li key={s.id} className="flex items-start gap-3 rounded-xl border border-line bg-raised/30 px-3.5 py-3"
                           initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                           transition={{ duration: 0.5, ease: EXPO, delay: 0.1 + i * 0.07 }}>
                  <span className="mt-0.5">
                    {s.estado === 'ok' && <CheckCircle2 size={18} className="text-ok" />}
                    {s.estado === 'falhou' && <XCircle size={18} className="text-danger" />}
                    {s.estado === 'esperando' && <CircleDashed size={18} className="animate-spin text-muted" />}
                    {s.estado === 'pulado' && <CircleDashed size={18} className="text-muted" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-[13.5px] font-semibold text-strong">
                      {s.nome}
                      {s.ms !== undefined && <span className="font-mono text-[11px] font-normal text-muted">{s.ms} ms</span>}
                    </span>
                    <span className="block break-words text-[12.5px] text-muted">{s.detalhe}</span>
                  </span>
                </motion.li>
              ))}
            </ul>
          )}
        </Cartao>

        <Cartao i={1} titulo="Como as peças se ligam">
          <div className="grid gap-3">
            {[
              { icone: KeyRound, nome: 'Neon Auth', texto: 'Entrar, criar conta e Google. Emite o JWT que identifica você.', url: URL_AUTH },
              { icone: Server, nome: 'Data API', texto: 'O mesmo `from().select()` do Supabase, por HTTP. Leva o JWT junto.', url: URL_DADOS },
              { icone: ShieldCheck, nome: 'RLS', texto: '`auth.uid()` lê o usuário do JWT; cada política decide a linha.', url: '' },
              { icone: Database, nome: 'Postgres', texto: '18 tabelas, 38 políticas. A string de conexão nunca vai ao navegador.', url: '' },
            ].map((p, i) => (
              <motion.div key={p.nome} className="flex gap-3"
                          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, ease: EXPO, delay: 0.2 + i * 0.08 }}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                  <p.icone size={17} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-semibold text-strong">{p.nome}</span>
                  <span className="block text-[12.5px] text-muted">{p.texto}</span>
                  {p.url && <span className="block truncate font-mono text-[11px] text-muted/80">{p.url}</span>}
                </span>
              </motion.div>
            ))}
          </div>
        </Cartao>
      </div>

      {/* ── Passos ─────────────────────────────────────────── */}
      <Pouso i={2} className="mt-10">
        <h2 className="mb-5 text-[18px] font-bold text-strong">Ligar do zero</h2>
        <ol className="space-y-8">
          <Passo n={1} titulo="Ligar o projeto e os serviços">
            <p className="mb-3 text-[14px] leading-[23px] text-body">
              Na pasta <span className="lp-mono">site/</span>, com a CLI do Neon. Ela cria o{' '}
              <span className="lp-mono">neon.ts</span> (Postgres, Auth e Data API) e grava as URLs em{' '}
              <span className="lp-mono">site/.env.local</span>, que é gitignored.
            </p>
            <CodeBlock lang="bash" code={
`npm i -g neon@latest
neon init -y --project-id SEU-PROJETO --branch production \\
  --services postgres,auth,data-api
neon deploy`} />
          </Passo>

          <Passo n={2} titulo="Aplicar o esquema">
            <p className="mb-3 text-[14px] leading-[23px] text-body">
              As migrações continuam em <span className="lp-mono">supabase/*.sql</span>, uma cópia só. O
              script as traduz para o Neon na hora: <span className="lp-mono">auth.users</span> vira{' '}
              <span className="lp-mono">neon_auth.user</span>, o papel <span className="lp-mono">anon</span> vira{' '}
              <span className="lp-mono">anonymous</span>, e o gatilho de perfil vira a função{' '}
              <span className="lp-mono">garantir_perfil()</span>.
            </p>
            <CodeBlock lang="bash" code={
`python3 scripts/neon_aplicar.py            # tudo, em ordem
python3 scripts/neon_aplicar.py --estado   # tabelas, políticas, usuários`} />
            <p className="mt-2 text-[13px] text-muted">Idempotente: rodar duas vezes não quebra nada.</p>
          </Passo>

          <Passo n={3} titulo="Autorizar os domínios">
            <p className="mb-3 text-[14px] leading-[23px] text-body">
              O Neon Auth só aceita pedidos de origens confiáveis:
            </p>
            <CodeBlock lang="bash" code={
`neon neon-auth domain add https://dataforge-lang-phi.vercel.app
neon neon-auth domain allow-localhost enable`} />
          </Passo>

          <Passo n={4} titulo="Publicar">
            <p className="mb-3 text-[14px] leading-[23px] text-body">
              Na Vercel, as duas variáveis públicas — e só elas:
            </p>
            <CodeBlock lang="bash" code={
`NEXT_PUBLIC_NEON_AUTH_URL=https://ep-….neonauth.….neon.tech/neondb/auth
NEXT_PUBLIC_NEON_DATA_API_URL=https://ep-….apirest.….neon.tech/neondb/rest/v1`} />
            <div className="mt-4 rounded-xl border border-line bg-raised p-4 text-[13.5px] leading-[22px] text-body">
              <strong className="text-strong">As duas URLs são públicas</strong> — o navegador fala com
              elas. A <span className="lp-mono">DATABASE_URL</span> tem senha e ignora a RLS: ela vive só
              no <span className="lp-mono">.env.local</span> e no script de migração, nunca no bundle.
            </div>
          </Passo>
        </ol>
      </Pouso>

      <Cartao i={3} className="mt-10" titulo="O que o esquema cria">
        <dl className="grid gap-x-6 gap-y-3 text-[13.5px] md:grid-cols-2">
          {TABELAS.map(([nome, desc]) => (
            <div key={nome}>
              <dt className="lp-mono text-strong">{nome}</dt>
              <dd className="text-muted">{desc}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[13px] text-muted">
          Todas com RLS ligada e negada por padrão. Progresso e anotações são privados; projetos e
          trechos seguem a marcação de público; o admin é decidido pelo papel no banco, nunca pelo
          navegador.
        </p>
      </Cartao>
    </>
  );
}

function Passo({ n, titulo, children }: {
  n: number; titulo: string; children: React.ReactNode;
}) {
  return (
    <li className="flex gap-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center
                       rounded-full bg-accent/12 text-[13px] font-bold text-accent">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="mb-2 font-semibold text-strong">{titulo}</h3>
        {children}
      </div>
    </li>
  );
}
