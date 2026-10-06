'use client';

import { useState } from 'react';
import Link from 'next/link';
import trechos from '@/lib/trechos-landing.json';
import { tokenize, classePorTipo } from '@/lib/highlight';

type Ferramenta = {
  nome: string;
  titulo: string;
  texto: string;
  comando: string;
  arquivo: string;
  entrada: string;
  saida: string;
};

/* As saídas abaixo NÃO são escritas aqui: 'site/scripts/gerar_trechos_landing.py'
 * roda cada comando sobre o arquivo de entrada e grava o que saiu, e o
 * '--check' dele reprova quando o gravado diverge da execução de hoje.
 * Eram textos copiados à mão, em inglês, de uma versão antiga do runtime. */
const ferramentas = (trechos as unknown as { ferramentas: Ferramenta[] }).ferramentas;

/** As linhas de saída ganham cor pelo que dizem — erro, aviso, sucesso. */
function tom(linha: string) {
  if (/\berro\b|✗|FALHOU|error\[/.test(linha)) return 'text-[var(--lp-err)]';
  if (/\baviso\b|▲|acima de/.test(linha)) return 'text-[var(--lp-warn)]';
  if (/✓|passaram|●/.test(linha)) return 'text-[var(--lp-ok)]';
  if (/^\s*(sugestão|=)/.test(linha)) return 'text-white/45';
  return 'text-white/80';
}

export function Ferramentas() {
  const [i, setI] = useState(0);
  const atual = ferramentas[i];

  return (
    <section className="border-b border-[var(--lp-line)]">
      <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <h2 className="lp-h2 max-w-[22ch]">As ferramentas estão no mesmo comando.</h2>
          <Link href="/docs/cli" className="lp-seta">
            Todos os comandos da CLI
          </Link>
        </div>

        <div className="mt-12 grid overflow-hidden rounded-xl border border-[var(--lp-line)] lg:grid-cols-[300px_minmax(0,1fr)]">
          <div role="tablist" aria-label="Ferramentas" className="border-b border-[var(--lp-line)] lg:border-b-0 lg:border-r">
            {ferramentas.map((f, n) => (
              <button
                key={f.nome}
                role="tab"
                aria-selected={n === i}
                onClick={() => setI(n)}
                className={`block w-full border-b border-[var(--lp-line)] px-5 py-4 text-left transition-colors last:border-b-0 ${
                  n === i ? 'bg-white/[0.05]' : 'hover:bg-white/[0.025]'
                }`}
              >
                <span className="lp-mono block text-[12.5px] text-white/45">dataforge {f.nome}</span>
                <span className={`mt-1 block text-[15px] font-semibold ${n === i ? 'text-white' : 'text-white/75'}`}>
                  {f.titulo}
                </span>
                {n === i && (
                  <span className="mt-2 block text-[13.5px] leading-[21px] text-white/55">{f.texto}</span>
                )}
              </button>
            ))}
          </div>

          <div className="min-w-0 bg-[var(--lp-surface)]">
            <div className="flex items-center justify-between border-b border-[var(--lp-line)] px-5 py-2.5">
              <span className="lp-mono text-[12px] text-white/50">{atual.arquivo}</span>
              <span className="lp-mono text-[11px] uppercase tracking-[0.08em] text-white/30">entrada</span>
            </div>
            <pre className="lp-mono max-h-[260px] overflow-auto px-5 py-4 text-[12.5px] leading-[21px] text-white/85">
              <code>
                {tokenize(atual.entrada).map((t, k) => (
                  <span key={k} className={classePorTipo[t.kind]}>{t.text}</span>
                ))}
              </code>
            </pre>
            <div className="border-t border-[var(--lp-line)] bg-black/35 px-5 py-4">
              <p className="lp-mono text-[12.5px] text-white/45">
                <span className="text-white/30">$</span> {atual.comando}
              </p>
              <pre className="lp-mono mt-2 max-h-[320px] overflow-auto text-[12.5px] leading-[20px]">
                {atual.saida.split('\n').map((l, k) => (
                  <span key={k} className={`block ${tom(l)}`}>{l || ' '}</span>
                ))}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
