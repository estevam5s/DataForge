'use client';

import Link from 'next/link';
import { formatar, useMundo } from '@/lib/numeros';

const ID = 'EstevamSouza.dataforge-language';
const LOJA = `https://marketplace.visualstudio.com/items?itemName=${ID}`;

const RECURSOS = [
  {
    t: 'Erros sublinhados ao salvar',
    d: 'O mesmo analisador do dataforge check, servido por um LSP próprio: nome, aridade, tipo e membro, com sugestão.',
  },
  {
    t: 'Depurador com F5',
    d: 'Breakpoint na margem, pilha, variáveis em árvore e avaliação no quadro escolhido. O adaptador fala o DAP.',
  },
  {
    t: 'Cores que não envelhecem',
    d: 'A gramática do editor é gerada de tokens.py, e o gerador recusa rodar se uma palavra ficar sem cor.',
  },
  {
    t: 'Big-O acima de cada ação',
    d: 'A complexidade estimada aparece sobre a declaração, e o custo do import ao lado de cada adopt.',
  },
  {
    t: 'Os comandos da CLI',
    d: 'Rodar com cronômetro, testar, cobertura, formatar, pacotes, Vitrine e DevOps, pela paleta de comandos.',
  },
  {
    t: 'Ícone dos arquivos .df',
    d: 'Um tema de ícone próprio, para o explorador distinguir os arquivos da linguagem.',
  },
];

/**
 * A extensão do editor.
 *
 * Era um título, uma fileira de pílulas com os nomes dos editores e uma
 * grade de seis cartões iguais. O que decide a instalação é saber o que
 * ela faz, em uma linha cada, e como instalar — inclusive sem internet,
 * que é o caso de quem já tem a linguagem.
 */
export function Extensao() {
  const mundo = useMundo();

  return (
    <section className="border-b border-[var(--lp-line)]">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-28">
        <div>
          <h2 className="lp-h2 max-w-[18ch]">A extensão do editor está na loja.</h2>
          <p className="mt-6 max-w-[52ch] text-[16px] leading-[27px] text-white/70">
            Instala no VS Code e em qualquer editor baseado nele: VSCodium, Cursor
            e Windsurf. Quem já tem a linguagem pode instalá-la sem internet com{' '}
            <code className="lp-codigo">dataforge editor</code>: é a mesma extensão,
            empacotada dentro do executável.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href={LOJA} target="_blank" rel="noreferrer noopener" className="lp-btn">
              Instalar no VS Code
            </a>
            <Link href="/docs/editor" className="lp-btn-ghost">
              O que ela faz
            </Link>
          </div>
          <p className="lp-mono mt-6 text-[12.5px] leading-[21px] text-white/45">
            <span className="text-white/30">$</span> code --install-extension {ID}
          </p>
          {mundo.instalacoes !== null && mundo.instalacoes > 0 && (
            <p className="lp-mono mt-2 text-[12.5px] text-white/40">
              {formatar(mundo.instalacoes)} instalações, contadas pela loja
            </p>
          )}
        </div>

        <dl className="border-t border-[var(--lp-line)]">
          {RECURSOS.map((r) => (
            <div key={r.t} className="grid gap-1 border-b border-[var(--lp-line)] py-4 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-6">
              <dt className="text-[15px] font-semibold text-white">{r.t}</dt>
              <dd className="text-[14.5px] leading-[23px] text-white/60">{r.d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
