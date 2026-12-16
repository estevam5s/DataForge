import Link from 'next/link';
import type { ReactNode } from 'react';
import { groupOf, neighbours, sectionOf } from '@/lib/nav';
import { IndiceCompacto, Toc, type Heading } from './Toc';
import { AcoesDaPagina } from './AcoesDaPagina';
import { Icone, type NomeDoIcone } from './IconesDocs';
import { Redimensionavel } from './Redimensionavel';
import { Inline } from './Inline';

/** Transforma um texto de título no id usado pela âncora. */
export function slugify(texto: string) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

/** Título de seção com âncora clicável. */
export function H2({ children }: { children: string }) {
  const id = slugify(children);
  return (
    <h2 id={id} className="group">
      <a href={`#${id}`} className="!no-underline !text-strong">
        {children}
        <span className="ml-2 font-normal text-muted opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true">#</span>
      </a>
    </h2>
  );
}

export function H3({ children }: { children: string }) {
  const id = slugify(children);
  return (
    <h3 id={id} className="group">
      <a href={`#${id}`} className="!no-underline !text-strong">
        {children}
        <span className="ml-2 font-normal text-muted opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true">#</span>
      </a>
    </h3>
  );
}

/** Caixa de destaque: dica, atenção ou perigo. */
export function Callout({
  tipo = 'dica',
  titulo,
  children,
}: {
  tipo?: 'dica' | 'atencao' | 'perigo' | 'nota';
  titulo?: string;
  children: ReactNode;
}) {
  // As cores vêm dos tokens semânticos (`ok`, `info`, `warn`,
  // `danger`), e cada tipo tem um ícone: cor sozinha não distingue
  // "dica" de "atenção" para quem não enxerga a diferença entre verde e
  // âmbar, e o rótulo em caixa alta colorida gritava mais que o texto.
  const estilos: Record<string, { caixa: string; cor: string; icone: NomeDoIcone; padrao: string }> = {
    dica: { caixa: 'border-ok/25 bg-ok/[0.05]', cor: 'text-ok', icone: 'lampada', padrao: 'Dica' },
    nota: { caixa: 'border-info/25 bg-info/[0.05]', cor: 'text-info', icone: 'info', padrao: 'Nota' },
    atencao: { caixa: 'border-warn/30 bg-warn/[0.06]', cor: 'text-warn', icone: 'aviso', padrao: 'Atenção' },
    perigo: { caixa: 'border-danger/30 bg-danger/[0.05]', cor: 'text-danger', icone: 'perigo', padrao: 'Cuidado' },
  };
  const estilo = estilos[tipo];

  return (
    <aside className={`my-6 rounded-lg border px-4 py-3.5 ${estilo.caixa}`}>
      <p className={`mb-1 flex items-center gap-2 text-[13.5px] font-semibold ${estilo.cor}`}>
        <Icone nome={estilo.icone} tamanho={15} />
        {titulo ?? estilo.padrao}
      </p>
      <div className="pl-[23px] text-[14.5px] [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">{children}</div>
    </aside>
  );
}

/** Grade de cartões para páginas-índice. */
export function CardGrid({ children }: { children: ReactNode }) {
  return <div className="my-8 grid gap-3 sm:grid-cols-2">{children}</div>;
}

export function Card({
  href,
  title,
  children,
  meta,
}: {
  href: string;
  title: string;
  children?: ReactNode;
  meta?: string;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-lg border border-line bg-surface p-4 !no-underline transition-colors hover:border-muted/45 hover:bg-raised/50"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="!my-0 font-semibold text-strong">{title}</p>
        {meta ? (
          <span className="shrink-0 rounded border border-line px-1.5 py-px font-mono text-[11px] text-muted">
            {meta}
          </span>
        ) : (
          <Icone
            nome="chevron"
            tamanho={13}
            className="mt-1 text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-strong"
          />
        )}
      </div>
      {children && <p className="!mb-0 !mt-1 text-[13.5px] leading-[21px] text-muted">{children}</p>}
    </Link>
  );
}

/** Tabela simples a partir de dados — evita repetir markup. */
export function Table({
  head,
  rows,
}: {
  head: string[];
  rows: (ReactNode)[][];
}) {
  return (
    <div className="my-6 overflow-x-auto">
      <table>
        <thead>
          <tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((linha, i) => (
            <tr key={i}>{linha.map((c, k) => <td key={k}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Moldura de uma página de documentação: o caminho, o título, as ações,
 * o conteúdo, o índice lateral e a navegação anterior/próxima.
 */
export function DocPage({
  title,
  description,
  href,
  headings = [],
  children,
}: {
  title: string;
  description?: string;
  href: string;
  headings?: Heading[];
  children: ReactNode;
}) {
  const { prev, next } = neighbours(href);
  const secao = sectionOf(href);
  const grupo = groupOf(href);

  // O caminho substitui o rótulo vermelho em caixa alta que ficava em
  // cima do título. Ele dizia a seção e não levava a lugar nenhum; o
  // caminho diz o grupo e a seção, e cada parte é um link.
  const migalhas: { rotulo: string; href?: string }[] = [{ rotulo: 'Docs', href: '/docs' }];
  if (href !== '/docs' && grupo) migalhas.push({ rotulo: grupo.title });
  if (secao && !secao.standalone) {
    const abertura = secao.items[0].href;
    migalhas.push({ rotulo: secao.title, href: abertura === href ? undefined : abertura });
  }

  return (
    /* O RODAPÉ FICA DENTRO DESTA LINHA, na coluna do texto.
     *
     * `position: sticky` só gruda enquanto o elemento está dentro do
     * container dele. Com o rodapé fora deste flex, o container
     * terminava onde o artigo terminava — e o "Nesta página"
     * desgrudava na última tela, que é justamente onde quem leu tudo
     * ainda quer pular para outra seção.
     */
    <div className="flex w-full min-w-0 items-stretch gap-8 xl:gap-12">
      <div className="min-w-0 flex-1">
        <article className="entra-conteudo min-w-0 px-4 pb-16 pt-6 sm:px-8 lg:px-12 lg:pt-8">
          {/* O texto fica no meio do espaço entre as duas barras, e
              cresce um pouco em monitor largo: 860 px é a medida de
              leitura, e 960 ainda é, numa tela de 2560. */}
          <div className="mx-auto max-w-content min-[1920px]:max-w-[960px]">
            <nav aria-label="Caminho" className="mb-4">
              <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12.5px] text-muted">
                {migalhas.map((m, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    {i > 0 && <Icone nome="chevron" tamanho={11} className="text-muted/60" />}
                    {m.href ? (
                      <Link href={m.href} className="transition-colors hover:text-strong">
                        {m.rotulo}
                      </Link>
                    ) : (
                      <span>{m.rotulo}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>

            <div className="prose-df">
              <h1>{title}</h1>
              {description && (
                <p className="!mb-5 !mt-0 text-[16.5px] leading-[27px] text-muted">
                  <Inline texto={description} />
                </p>
              )}
            </div>

            {/* Em tela larga as ações moram na coluna do índice; aqui
                elas só aparecem quando essa coluna não existe — duas
                cópias dos mesmos botões na mesma tela é ruído. */}
            <div className="mb-8 border-b border-line pb-5 xl:pb-2">
              <div className="xl:hidden">
                <AcoesDaPagina titulo={title} href={href} />
              </div>
            </div>

            {headings.length > 1 && (
              <div className="mb-8 xl:hidden">
                <IndiceCompacto headings={headings} />
              </div>
            )}

            <div className="prose-df">{children}</div>

            <nav aria-label="Páginas vizinhas" className="mt-16 grid gap-3 sm:grid-cols-2">
              {prev ? (
                <Link
                  href={prev.href}
                  className="group flex items-center gap-3 rounded-lg border border-line px-4 py-3.5 transition-colors hover:border-muted/45 hover:bg-raised/40"
                >
                  <Icone
                    nome="chevron"
                    tamanho={14}
                    className="rotate-180 text-muted transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-strong"
                  />
                  <span className="min-w-0">
                    <span className="block text-[12px] text-muted">Anterior</span>
                    <span className="block truncate text-[14px] font-semibold text-strong">{prev.title}</span>
                  </span>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              {next && (
                <Link
                  href={next.href}
                  className="group flex items-center justify-end gap-3 rounded-lg border border-line px-4 py-3.5 text-right transition-colors hover:border-muted/45 hover:bg-raised/40 sm:col-start-2"
                >
                  <span className="min-w-0">
                    <span className="block text-[12px] text-muted">
                      Próximo
                      {sectionOf(next.href) !== secao && sectionOf(next.href) && (
                        <> · {sectionOf(next.href)!.title}</>
                      )}
                    </span>
                    <span className="block truncate text-[14px] font-semibold text-strong">{next.title}</span>
                  </span>
                  <Icone
                    nome="chevron"
                    tamanho={14}
                    className="text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-strong"
                  />
                </Link>
              )}
            </nav>
          </div>
        </article>
      </div>

      {/* O índice também é redimensionável, e pelo lado de dentro: um
          título longo cabia em 220 px na base e não cabe em toda
          página. */}
      <Redimensionavel
        id="docs-indice"
        lado="direita"
        padrao={260}
        minimo={180}
        maximo={420}
        rotulo="Largura do índice desta página"
        className="hidden pr-4 xl:block"
      >
        {/* `data-toc-rolagem`: é este contêiner que o índice rola
            para acompanhar o título ativo, e só ele. Sem a marca, o
            `Toc` teria de adivinhar qual ancestral rola — e erraria
            para a janela, puxando a página junto. */}
        <div
          data-toc-rolagem
          className="sticky top-14 max-h-[calc(100vh-56px)] overflow-y-auto pb-8 pt-8 [scrollbar-width:thin]"
        >
          <Toc headings={headings} />
          <div className={headings.length > 0 ? 'mt-6 border-t border-line pt-4' : ''}>
            <AcoesDaPagina titulo={title} href={href} compacto />
          </div>
        </div>
      </Redimensionavel>
    </div>
  );
}
