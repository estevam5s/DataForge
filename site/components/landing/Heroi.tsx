'use client';

import Link from 'next/link';
import { useState } from 'react';
import dados from '@/lib/dados-gerados.json';
import trechos from '@/lib/trechos-landing.json';
import { tokenize, classePorTipo } from '@/lib/highlight';

/* Os números saem do repositório, e não daqui.
 *
 * Estavam escritos à mão — '2332' quando eram 2377, e antes disso
 * '1246' quando eram 2304 — sob um comentário que prometia uma trava.
 * Hoje vêm de 'site/scripts/gerar_dados.py', que conta o repositório,
 * e 'test_a_home_nao_pode_escrever_numero_a_mao' cobra a sincronia. */
const contagem = (dados as unknown as {
  contagem: { testes: number; exemplos: number; arquivosDf: number };
}).contagem;

const totalExercicios = Object.values(
  dados.exercicios as Record<string, unknown[]>,
).reduce((n, l) => n + l.length, 0);

const totalModulos = Object.keys(dados.modulos as Record<string, unknown>).length;

const COMANDO = 'curl -fsSL https://dataforge-lang-phi.vercel.app/instalar.sh | sh';

type Trecho = { titulo: string; desc: string; codigo: string; saida: string };
const programas = (trechos as unknown as { trechos: Trecho[] }).trechos;

/** Realce pelo mesmo tokenizador da documentação, inclusive a regra do '//'. */
function Codigo({ fonte }: { fonte: string }) {
  return (
    <code>
      {tokenize(fonte).map((t, i) => (
        <span key={i} className={classePorTipo[t.kind]}>
          {t.text}
        </span>
      ))}
    </code>
  );
}

export function Heroi() {
  const [copiado, setCopiado] = useState(false);
  const [aba, setAba] = useState(0);
  const atual = programas[aba];

  async function copiar() {
    try {
      await navigator.clipboard.writeText(COMANDO);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1600);
    } catch {
      /* Sem área de transferência (http, permissão negada): o comando
         continua visível e selecionável, que é o que importa. */
    }
  }

  return (
    <header className="border-b border-[var(--lp-line)]">
      {/* A barra NAO mora aqui. Um 'position: sticky' so gruda dentro
          da caixa do pai: dentro deste <header> ela ia ate o fim do
          hero e sumia no resto da pagina. Ela e irma do hero, filha
          direta de '.lp' — e e por isso que o seletor
          '.lp > .lp-barra' do globals.css existe. */}
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-14 lg:pb-24 lg:pt-20">
        {/* 'min-w-0': sem ele o comando 'curl' (uma linha só, sem quebra)
            alarga a coluna da grade além da tela, e no celular o título
            sai cortado à direita. */}
        <div className="min-w-0">
          <p className="lp-mono text-[12.5px] text-white/50">
            Linguagem de programação · código aberto, licença MIT
          </p>
          <h1 className="lp-h1 mt-5 max-w-[16ch] text-white">
            Código que diz o que faz, em português.
          </h1>
          <p className="mt-6 max-w-[54ch] text-[17px] leading-[28px] text-white/70">
            DataForge é uma linguagem interpretada, com tipos quando você quer.
            O mesmo binário traz analisador estático, formatador, testes,
            depurador, servidor de linguagem e dois frameworks web. Tudo escrito
            em Python, sem nenhuma dependência em tempo de execução.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/docs/primeiros-passos" className="lp-btn">
              Escrever o primeiro programa
            </Link>
            <Link href="/download" className="lp-btn-ghost">
              Baixar para o seu sistema
            </Link>
          </div>

          {/* O comando embaixo dos botões: quem já decidiu instalar não
              deveria precisar abrir outra página para copiar uma linha. */}
          <div className="mt-7 flex max-w-[560px] items-center gap-2 rounded-lg border border-[var(--lp-line)] bg-[var(--lp-surface)] py-1.5 pl-4 pr-1.5">
            <code className="lp-mono min-w-0 flex-1 truncate text-[12.5px] text-white/75">
              <span className="text-white/35">$</span> {COMANDO}
            </code>
            <button
              type="button"
              onClick={copiar}
              className="shrink-0 rounded-md px-3 py-1.5 text-[12.5px] font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              aria-live="polite"
            >
              {copiado ? 'Copiado' : 'Copiar'}
            </button>
          </div>
          <p className="lp-mono mt-3 text-[12px] text-white/40">
            Windows, Docker e pip em{' '}
            <Link href="/download" className="text-white/65 underline-offset-4 hover:underline">
              Download
            </Link>
          </p>
        </div>

        {/* O programa e a saída: os dois vêm da execução, gravados por
            'site/scripts/gerar_trechos_landing.py' a cada geração. */}
        <div className="min-w-0 overflow-hidden rounded-xl border border-[var(--lp-line)] bg-[var(--lp-surface)]">
          <div
            role="tablist"
            aria-label="Exemplos"
            className="flex gap-1 overflow-x-auto border-b border-[var(--lp-line)] px-2 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {programas.map((t, n) => (
              <button
                key={t.titulo}
                role="tab"
                aria-selected={n === aba}
                onClick={() => setAba(n)}
                className={`shrink-0 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  n === aba ? 'bg-white/[0.08] text-white' : 'text-white/50 hover:text-white/85'
                }`}
              >
                {t.titulo}
              </button>
            ))}
          </div>
          <pre className="lp-mono max-h-[340px] overflow-auto px-5 py-4 text-[12.5px] leading-[21px] text-white/90">
            <Codigo fonte={atual.codigo} />
          </pre>
          <div className="border-t border-[var(--lp-line)] bg-black/30 px-5 py-3.5">
            <p className="lp-mono text-[11px] uppercase tracking-[0.08em] text-white/35">
              saída de dataforge run
            </p>
            <pre className="lp-mono mt-1.5 whitespace-pre-wrap text-[12.5px] leading-[20px] text-[var(--lp-ok)]">
              {atual.saida}
            </pre>
          </div>
        </div>
      </div>

      {/* 'Funções de teste', e nao 'Testes passando'. O gerador conta os
          'def test_' do repositorio; o pytest reporta mais CASOS, porque
          'parametrize' expande uma funcao em varios. Os dois numeros sao
          verdadeiros e diferentes, e o rotulo tem de dizer qual esta ali. */}
      <dl className="mx-auto grid max-w-[1200px] grid-cols-2 border-t border-[var(--lp-line)] sm:grid-cols-3 lg:grid-cols-5">
        <div className="lp-fato">
          <dt>Versão</dt>
          <dd>{dados.versaoDaLinguagem}</dd>
        </div>
        <div className="lp-fato">
          <dt>Módulos na biblioteca</dt>
          <dd>{totalModulos}</dd>
        </div>
        <div className="lp-fato">
          <dt>Exercícios verificados</dt>
          <dd>{totalExercicios}</dd>
        </div>
        <div className="lp-fato">
          <dt>Funções de teste</dt>
          <dd>{contagem.testes}</dd>
        </div>
        <div className="lp-fato">
          <dt>Dependências no runtime</dt>
          <dd>nenhuma</dd>
        </div>
      </dl>
    </header>
  );
}
