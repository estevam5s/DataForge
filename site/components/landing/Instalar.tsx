'use client';

import Link from 'next/link';
import { useState } from 'react';
import { dataCurta, formatar, useMundo } from '@/lib/numeros';

/**
 * Instalar — o próximo passo de quem rolou até aqui.
 *
 * Eram dois comandos gigantes com um "holofote" que acendia sob o cursor
 * e deixava o resto do texto apagado: bonito, e ilegível no celular (onde
 * não há cursor) e para quem pediu menos movimento. Agora é o comando do
 * SEU sistema, com o botão de copiar, e o primeiro comando depois dele.
 *
 * Os comandos são os mesmos da página /download — o PowerShell com a
 * linha que liga o TLS 1.2, que é o que faz o 'irm' funcionar num
 * Windows antigo.
 */
const SISTEMAS = [
  { nome: 'macOS e Linux', comando: 'curl -fsSL https://dataforge-lang-phi.vercel.app/instalar.sh | sh' },
  {
    nome: 'Windows',
    comando:
      '[Net.ServicePointManager]::SecurityProtocol = 3072; irm https://dataforge-lang-phi.vercel.app/instalar.ps1 | iex',
  },
  { nome: 'pip', comando: 'pip install dataforge-lang' },
  { nome: 'Docker', comando: 'docker run --rm -it estevan5s/dataforge repl' },
];

const DEPOIS = 'dataforge new minha-api --modelo=api';

function Linha({ comando, rotulo }: { comando: string; rotulo: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <div className="flex items-start gap-3 rounded-lg border border-[var(--lp-line)] bg-[var(--lp-surface)] py-3 pl-4 pr-2">
      <code className="lp-mono min-w-0 flex-1 break-all text-[13px] leading-[21px] text-white/85">
        <span className="select-none text-white/30">$ </span>
        {comando}
      </code>
      <button
        type="button"
        aria-label={`Copiar: ${rotulo}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(comando);
            setCopiado(true);
            window.setTimeout(() => setCopiado(false), 1600);
          } catch {
            /* sem área de transferência: o comando continua selecionável */
          }
        }}
        className="shrink-0 rounded-md px-2.5 py-1 text-[12.5px] font-semibold text-white/70 transition-colors hover:bg-white/10 hover:text-white"
      >
        {copiado ? 'Copiado' : 'Copiar'}
      </button>
    </div>
  );
}

export function Instalar() {
  const [i, setI] = useState(0);
  const mundo = useMundo();

  return (
    <section className="border-b border-[var(--lp-line)]">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:py-28">
        <div>
          <h2 className="lp-h2 max-w-[16ch]">Instale em um minuto.</h2>
          <p className="mt-6 max-w-[48ch] text-[16px] leading-[27px] text-white/70">
            Os instaladores criam um ambiente próprio em{' '}
            <code className="lp-codigo">~/.dataforge</code>: não mexem no Python do
            sistema e não pedem administrador.
          </p>
          {mundo.versao && (
            <p className="lp-mono mt-6 text-[12.5px] leading-[21px] text-white/45">
              Último release: {mundo.versao}, {dataCurta(mundo.publicado)}
              {mundo.baixados ? `, ${formatar(mundo.baixados)} downloads` : ''}
            </p>
          )}
          <Link href="/download" className="lp-seta mt-6">
            Executáveis, .deb, Scoop e o diagnóstico do Windows
          </Link>
        </div>

        <div>
          <div role="tablist" aria-label="Sistema" className="flex flex-wrap gap-1 border-b border-[var(--lp-line)]">
            {SISTEMAS.map((s, n) => (
              <button
                key={s.nome}
                role="tab"
                aria-selected={n === i}
                onClick={() => setI(n)}
                className={`-mb-px border-b-2 px-3 py-2.5 text-[14px] font-medium transition-colors ${
                  n === i ? 'border-[var(--lp-accent)] text-white' : 'border-transparent text-white/50 hover:text-white/85'
                }`}
              >
                {s.nome}
              </button>
            ))}
          </div>
          <div className="mt-5">
            <Linha comando={SISTEMAS[i].comando} rotulo={SISTEMAS[i].nome} />
          </div>
          <p className="mt-8 text-[14px] text-white/55">Depois, um projeto que já passa nos próprios testes:</p>
          <div className="mt-3">
            <Linha comando={DEPOIS} rotulo="criar um projeto" />
          </div>
        </div>
      </div>
    </section>
  );
}
