import Link from 'next/link';

/**
 * O vocabulário — o argumento da linguagem, e a tabela que o prova.
 *
 * Esta parte da página era três coisas: um leque de cartas inclinadas
 * ("passe o cursor sobre uma carta"), um texto que se desfazia em
 * desfoque conforme a rolagem e uma frase de manifesto sobre fundo
 * estrelado. As três diziam o mesmo, e nenhuma mostrava a linguagem.
 * A tabela mostra: quem vem de Python ou JavaScript lê a coluna da
 * esquerda e entende a da direita em dez segundos.
 */
const TRADUCAO: [string, string][] = [
  ['if / elif / else', 'given / orif / otherwise'],
  ['for x in xs', 'cycle x in xs'],
  ['for i in range(1, 6)', 'cycle i from 1 to 5'],
  ['while', 'persist'],
  ['def / return', 'action / yield'],
  ['class / new', 'blueprint / spawn'],
  ['@dataclass(frozen=True)', 'record'],
  ['try / catch / finally', 'monitor / handle / ensure'],
  ['throw', 'trigger'],
  ['import / export', 'adopt / relay'],
  ['true / false / null', 'yes / no / void'],
  ['filter / map / reduce', '>> sift / >> morph / >> distill'],
];

export function Sintaxe() {
  return (
    <section className="border-b border-[var(--lp-line)]">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-28">
        <div>
          <h2 className="lp-h2 max-w-[18ch]">Palavras que dizem a intenção, e não a mecânica.</h2>
          <p className="mt-6 max-w-[52ch] text-[16px] leading-[27px] text-white/70">
            Onde outras linguagens dizem <code className="lp-codigo">if</code>,{' '}
            <code className="lp-codigo">for</code>, <code className="lp-codigo">class</code> e{' '}
            <code className="lp-codigo">try</code>, o DataForge diz{' '}
            <code className="lp-codigo">given</code>, <code className="lp-codigo">cycle</code>,{' '}
            <code className="lp-codigo">blueprint</code> e <code className="lp-codigo">monitor</code>.
            Não é troca de nome: cada palavra descreve o que a pessoa quer fazer.
          </p>
          <p className="mt-4 max-w-[52ch] text-[16px] leading-[27px] text-white/70">
            O resto veio junto, porque uma linguagem sem ferramenta é só uma
            gramática: analisador, formatador, linter, testes, depurador e o
            gerador de documentação estão no mesmo comando.
          </p>
          <Link href="/docs/referencia/gramatica" className="lp-seta mt-8">
            A referência completa da linguagem
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--lp-line)]">
          <table className="lp-mono w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--lp-line)] bg-[var(--lp-surface)] text-[11.5px] uppercase tracking-[0.08em] text-white/45">
                <th className="px-5 py-3 font-medium">Em Python ou JavaScript</th>
                <th className="px-5 py-3 font-medium">Em DataForge</th>
              </tr>
            </thead>
            <tbody>
              {TRADUCAO.map(([de, para]) => (
                <tr key={de} className="border-b border-[var(--lp-line)] last:border-b-0">
                  <td className="px-5 py-2.5 text-white/55">{de}</td>
                  <td className="px-5 py-2.5 text-white">{para}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
