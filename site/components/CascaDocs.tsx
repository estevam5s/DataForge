'use client';

import Link from 'next/link';
import dados from '@/lib/dados-gerados.json';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { SidebarRolagem } from '@/components/SidebarRolagem';
import { Redimensionavel } from '@/components/Redimensionavel';
import { Icone } from '@/components/IconesDocs';
import { REPO } from '@/components/Redes';

/**
 * A casca da documentação — cabeçalho, barra lateral e a coluna do texto.
 *
 * Ela é um COMPONENTE, e não o layout da rota, porque `/api` precisa
 * da mesma casca e não fica sob `/docs`. Duas cópias da moldura
 * divergiriam no primeiro ajuste.
 *
 * **A barra lateral é uma coluna, não um cartão.** Ela era um cartão
 * flutuante com borda arredondada, desfoque e brilho, e o cabeçalho
 * outro — três camadas de vidro antes do texto. Numa página de
 * referência, que se lê por meia hora, a moldura tem de sumir: uma
 * linha de 1 px separa a navegação do texto, e é só.
 *
 * **O aside acompanha a altura do conteúdo** (`self-stretch`, no
 * `Redimensionavel`) para o `sticky` de dentro ter até onde grudar. Com
 * o rodapé fora do flex, o container terminava onde o texto terminava e
 * a barra desaparecia justamente na última tela.
 *
 * O rodapé da barra (praticar, versão, código) fica fixo embaixo dela:
 * com 190 rotas, um rodapé no fim da lista nunca seria visto.
 */
export function CascaDaDocumentacao({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-base">
      <Header />

      {/* A casca ocupa a LARGURA INTEIRA: a navegação encosta na
          esquerda, o índice na direita, e o texto fica no meio. Com um
          teto de 1600 px centralizado, num monitor largo as duas barras
          ficavam no meio da tela, com faixas vazias dos lados. */}
      <div className="flex w-full items-start">
        {/* A largura é de quem lê: um nome como
            `Arcane.Arquivo_Seguro.abrir_zip_seguro` não cabe em 260 px,
            e num monitor largo sobra tela. Ver `Redimensionavel.tsx`. */}
        <Redimensionavel
          id="docs-lateral"
          lado="esquerda"
          padrao={288}
          minimo={220}
          maximo={520}
          rotulo="Largura da barra de navegação"
          className="hidden border-r border-line lg:block"
        >
          <div className="sticky top-14 flex h-[calc(100vh-56px)] flex-col">
            <SidebarRolagem>
              <Sidebar atalho />
            </SidebarRolagem>

            <div className="shrink-0 border-t border-line px-3 py-2.5">
              <Link
                href="/painel"
                className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] font-medium text-texto transition-colors hover:bg-raised hover:text-strong"
              >
                <Icone nome="terminal" tamanho={15} className="text-accent" />
                <span className="flex-1">Praticar no painel</span>
                <Icone nome="chevron" tamanho={12} className="text-muted" />
              </Link>
              <div className="mt-1 flex items-center justify-between px-2 text-[12px] text-muted">
                <Link
                  href="/docs/versoes"
                  className="font-mono transition-colors hover:text-strong"
                  title="Notas de versão"
                >
                  v{dados.versaoDaLinguagem}
                </Link>
                <a
                  href={REPO}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-strong"
                >
                  Código-fonte
                  <Icone nome="externo" tamanho={11} />
                </a>
              </div>
            </div>
          </div>
        </Redimensionavel>

        {/* A documentação NÃO tem rodapé. Ele repetia, em toda página,
            os mesmos links que a barra lateral já oferece — e empurrava
            para baixo o "Próximo", que é o que alguém que terminou de
            ler realmente quer. */}
        <div className="min-w-0 flex-1">
          <main id="conteudo">{children}</main>
        </div>
      </div>
    </div>
  );
}
