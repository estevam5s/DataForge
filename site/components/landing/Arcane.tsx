import Link from 'next/link';
import dados from '@/lib/dados-gerados.json';

type Modulo = { nome: string; desc: string; funcoes: { nome: string }[] };
const modulos = Object.entries(dados.modulos as Record<string, Modulo>);
const total = modulos.reduce((n, [, m]) => n + m.funcoes.length, 0);

/* Agrupada pelo que cada módulo serve, na ordem em que costuma ser usada.
 *
 * A lista é escrita à mão de propósito — a ordem e o agrupamento são
 * julgamento, e nenhum gerador os adivinha. O preço de uma lista à mão
 * é envelhecer: um módulo novo que ninguém acrescentasse aqui SUMIRIA
 * da página, sem erro e sem aviso, e a seção continuaria dizendo o
 * total certo logo acima.
 *
 * Por isso o que sobra cai em 'Outros' (abaixo), e
 * 'test_a_landing_nao_engole_nenhum_modulo_da_arcane' reprova a
 * suíte enquanto ele estiver lá: aparecer no lugar errado é ruim,
 * desaparecer é pior. */
const grupos: { rotulo: string; modulos: string[] }[] = [
  { rotulo: 'Núcleo', modulos: ['math', 'text', 'io', 'regex', 'collections', 'functional', 'iter', 'decimal', 'bytes', 'algoritmos'] },
  { rotulo: 'Frameworks', modulos: ['kiln', 'vitrine', 'bigorna', 'brasa', 'telegram', 'lavra', 'crucible', 'forge', 'api'] },
  { rotulo: 'Dados', modulos: ['quadro', 'data', 'analytics', 'cortex', 'lago', 'pipeline', 'qualidade', 'stream'] },
  { rotulo: 'Formatos', modulos: ['serialization', 'excel', 'archive', 'database', 'html'] },
  { rotulo: 'Sistema e rede', modulos: ['os', 'process', 'time', 'http', 'web', 'async', 'concurrent', 'ponte', 'malha', 'rede', 'email', 'url', 'github', 'zynio'] },
  { rotulo: 'Qualidade', modulos: ['test', 'bench', 'logging', 'crypto', 'seguranca', 'politica', 'chaves', 'deteccao', 'privacidade', 'integridade', 'observar', 'color', 'meta', 'cli', 'eventos'] },
  { rotulo: 'Objetos', modulos: ['reflexo', 'objetos', 'injecao', 'padroes'] },
  { rotulo: 'Domínio', modulos: ['dominio'] },
  { rotulo: 'Estruturas', modulos: ['estrutura'] },
  { rotulo: 'Reativo', modulos: ['reativo'] },
  { rotulo: 'Tipos', modulos: ['tipos', 'resultado'] },
  { rotulo: 'Memória', modulos: ['posse', 'memoria'] },
  { rotulo: 'Transacional', modulos: ['stm'] },
  { rotulo: 'Metaprogramação', modulos: ['macro', 'dsl'] },
  { rotulo: 'Nativo e interop', modulos: ['c', 'interop', 'js'] },
  { rotulo: 'IoT', modulos: ['iot'] },
  { rotulo: 'Interface', modulos: ['janela'] },
  { rotulo: 'Compilador', modulos: ['compilador'] },
  { rotulo: 'Runtime', modulos: ['laco'] },
  { rotulo: 'Perfil', modulos: ['perfil'] },
  { rotulo: 'Partida', modulos: ['inicio', 'capacidade'] },
  { rotulo: 'Distribuição', modulos: ['abi', 'alvo', 'evolucao'] },
  { rotulo: 'A própria implementação', modulos: ['ecossistema', 'principios', 'percurso', 'gramatica'] },
];

/** O que nenhum grupo reivindicou. Vazio é o estado esperado. */
const sobrando = modulos
  .map(([k]) => k)
  .filter((k) => !grupos.some((g) => g.modulos.includes(k)));

const todosOsGrupos = sobrando.length
  ? [...grupos, { rotulo: 'Outros', modulos: sobrando }]
  : grupos;

/** A primeira frase da descrição: o resto é para a página do módulo. */
function primeiraFrase(texto: string) {
  const fim = texto.search(/[.:;](\s|$)/);
  return fim > 0 ? texto.slice(0, fim) : texto;
}

/**
 * A biblioteca, como ÍNDICE.
 *
 * Eram 89 cartões, um por módulo, com a descrição inteira — quase metade
 * da altura da página inicial, e ninguém lê 89 cartões. Os frameworks
 * são o que alguém procura primeiro, e aparecem com uma frase; o resto
 * é um índice por grupo, e cada nome leva à página do módulo, onde a
 * descrição e as assinaturas moram.
 */
export function Arcane() {
  const frameworks = todosOsGrupos.find((g) => g.rotulo === 'Frameworks')!;
  const demais = todosOsGrupos.filter((g) => g !== frameworks);
  const linha = (chave: string) => modulos.find(([k]) => k === chave);

  return (
    <section className="border-b border-[var(--lp-line)]">
      <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <h2 className="lp-h2 max-w-[22ch]">A biblioteca vem junto, e não pede nada para instalar.</h2>
            <p className="mt-5 max-w-[60ch] text-[16px] leading-[27px] text-white/70">
              {modulos.length} módulos e {total} símbolos, escritos só com a
              biblioteca padrão do Python. Cada nome abaixo tem página própria,
              com a assinatura extraída do código; os mesmos dados estão em{' '}
              <Link href="/api" className="lp-link-texto">/api/modulos.json</Link>.
            </p>
          </div>
          <Link href="/docs/biblioteca" className="lp-seta">
            Toda a biblioteca
          </Link>
        </div>

        <h3 className="lp-rotulo mt-14">Frameworks</h3>
        <ul className="mt-4 grid border-t border-[var(--lp-line)] sm:grid-cols-2">
          {frameworks.modulos.map((chave) => {
            const m = linha(chave);
            if (!m) return null;
            return (
              <li key={chave} className="border-b border-[var(--lp-line)] sm:odd:border-r">
                <Link
                  href={`/docs/biblioteca/${chave}`}
                  className="group flex h-full items-baseline gap-4 px-1 py-4 transition-colors hover:bg-white/[0.03] sm:px-4"
                >
                  <span className="lp-mono w-[150px] shrink-0 text-[13.5px] font-medium text-white group-hover:text-[var(--lp-warm)]">
                    {m[1].nome.replace('Arcane.', '')}
                  </span>
                  <span className="text-[14px] leading-[22px] text-white/55">{primeiraFrase(m[1].desc)}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <h3 className="lp-rotulo mt-14">Por assunto</h3>
        {/* Duas colunas em tela larga: são mais de vinte grupos, muitos
            com um módulo só, e numa coluna a lista ocupava três telas. */}
        <dl className="mt-4 border-t border-[var(--lp-line)] lg:columns-2 lg:gap-x-12">
          {demais.map((g) => (
            <div
              key={g.rotulo}
              className="grid break-inside-avoid gap-2 border-b border-[var(--lp-line)] py-3.5 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-5"
            >
              <dt className="text-[14px] font-medium text-white/80">
                {g.rotulo} <span className="lp-mono text-[12px] text-white/35">{g.modulos.length}</span>
              </dt>
              <dd className="lp-mono flex flex-wrap gap-x-4 gap-y-1.5 text-[13px]">
                {g.modulos.map((chave) => {
                  const m = linha(chave);
                  return m ? (
                    <Link
                      key={chave}
                      href={`/docs/biblioteca/${chave}`}
                      title={primeiraFrase(m[1].desc)}
                      className="text-white/60 transition-colors hover:text-white"
                    >
                      {m[1].nome.replace('Arcane.', '')}
                    </Link>
                  ) : null;
                })}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
