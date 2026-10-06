import Link from 'next/link';
import dados from '@/lib/dados-gerados.json';

type Exercicio = { num: string; titulo: string };
const modulos = Object.entries(dados.exercicios as Record<string, Exercicio[]>);
const total = modulos.reduce((n, [, l]) => n + l.length, 0);

/* O nome de cada módulo vem do conteúdo das páginas de exercício, por
 * 'gerar_dados.py'. Derivado da pasta, '03-colecoes' virava "Colecoes". */
const titulos = (dados as unknown as { titulosDosExercicios: Record<string, string> })
  .titulosDosExercicios;

function rotulo(chave: string) {
  return titulos[chave] ?? chave.replace(/^\d+-/, '').replace(/-/g, ' ');
}

/**
 * Aprender fazendo.
 *
 * Era um título gigante centralizado sobre um brilho vermelho e quatro
 * números numa grade. O que convence alguém a começar é ver por onde se
 * começa: a lista dos primeiros módulos, cada um com quantos exercícios
 * tem, levando à página dele. Os números saem de 'gerar_dados.py', que
 * conta o repositório — nenhum é escrito aqui.
 */
export function Aprender() {
  return (
    <section className="border-b border-[var(--lp-line)]">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:py-28">
        <div>
          <h2 className="lp-h2 max-w-[18ch]">
            {total} exercícios que conferem o próprio resultado.
          </h2>
          <p className="mt-6 max-w-[52ch] text-[16px] leading-[27px] text-white/70">
            São {modulos.length} módulos, do primeiro <code className="lp-codigo">out</code> até
            escrever um interpretador. Cada exercício termina com um{' '}
            <code className="lp-codigo">assert</code>, e a suíte inteira roda a cada
            mudança na linguagem: um exercício que deixa de funcionar reprova a versão.
          </p>
          <p className="mt-4 max-w-[52ch] text-[16px] leading-[27px] text-white/70">
            A documentação passa pela mesma régua: cada bloco de código do site roda
            com <code className="lp-codigo">dataforge run</code> antes de ser publicado.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/docs/exercicios" className="lp-btn">
              Começar pelos exercícios
            </Link>
            <Link href="/docs/receitas/interpretador" className="lp-btn-ghost">
              Receita: um interpretador
            </Link>
          </div>
        </div>

        <div>
          <ol className="border-t border-[var(--lp-line)]">
            {modulos.slice(0, 10).map(([chave, lista]) => (
              <li key={chave} className="border-b border-[var(--lp-line)]">
                <Link
                  href={`/docs/exercicios/${chave}`}
                  className="group flex items-baseline gap-4 py-3 transition-colors hover:bg-white/[0.03]"
                >
                  <span className="lp-mono w-8 shrink-0 text-[12.5px] text-white/35">{chave.slice(0, 2)}</span>
                  <span className="flex-1 text-[15px] text-white/85 group-hover:text-white">{rotulo(chave)}</span>
                  <span className="lp-mono text-[12.5px] tabular-nums text-white/40">
                    {lista.length} exercícios
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <Link href="/docs/exercicios" className="lp-seta mt-5">
            Os {modulos.length} módulos
          </Link>
        </div>
      </div>
    </section>
  );
}
