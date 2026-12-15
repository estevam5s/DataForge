'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTemSessao } from '@/lib/supabase/sessao-leve';
import dados from '@/lib/dados-gerados.json';
import { useEffect, useRef, useState } from 'react';
import { Logo } from './Logo';
import { Search } from './Search';
import { ThemeToggle } from './ThemeToggle';
import { Sidebar } from './Sidebar';
import { IconeRede, REDES } from './Redes';
import { Icone } from './IconesDocs';

/**
 * O cabeçalho.
 *
 * Era um cartão flutuante — borda arredondada, desfoque, sombra que
 * acendia ao rolar — com seis ícones de rede enfileirados e um botão
 * vermelho com brilho. Cada peça sozinha é defensável; juntas, elas
 * disputavam com o título da página pelo olho de quem chega.
 *
 * Hoje é uma barra de 56 px colada no topo, com uma linha embaixo, e
 * cada coisa tem um peso só:
 *
 * | Peça | Por quê |
 * |---|---|
 * | marca + nome + versão | a marca sozinha não diz em que documentação se está, nem de qual versão |
 * | a busca à esquerda, larga | é a ação mais frequente numa documentação de 460 páginas |
 * | GitHub visível, o resto em "Comunidade" | é o único destino que quem lê a doc procura daqui; os outros cinco ícones eram ruído em toda página |
 * | a rota atual marcada | "Download" e "Roadmap" agora dizem quando você está neles |
 */
export function Header() {
  const [menuAberto, setMenuAberto] = useState(false);
  const temSessao = useTemSessao();

  // Dentro da documentação, os atalhos de assunto SAEM do topo.
  //
  // "Começar", "Exercícios", "Kiln" e "Biblioteca" são quatro das 190
  // rotas que a barra lateral já lista — e a barra lateral está ali,
  // aberta, a dois centímetros. Fora da documentação eles continuam: na
  // home e na página de download não há barra lateral, e ali eles são a
  // única porta.
  const caminho = usePathname() ?? '';
  const naDocumentacao = caminho.startsWith('/docs');
  const atual = (href: string) =>
    caminho === href || caminho.startsWith(`${href}/`) ? ('page' as const) : undefined;

  // Com o menu do celular aberto, a página atrás não deve rolar.
  useEffect(() => {
    document.body.style.overflow = menuAberto ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuAberto]);

  const github = REDES.find((r) => r.nome === 'GitHub');

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-line bg-base">
        <div className="mx-auto flex h-full max-w-[1600px] items-center gap-2 px-3 sm:px-4">
          <button
            onClick={() => setMenuAberto(true)}
            className="-ml-1 rounded-md p-2 text-muted transition-colors hover:bg-raised hover:text-strong lg:hidden"
            aria-label="Abrir navegação"
          >
            <Icone nome="menu" tamanho={18} />
          </button>

          <Link
            href="/docs"
            className="flex shrink-0 items-center gap-2 rounded-md py-1 pr-1"
            aria-label="DataForge — início da documentação"
          >
            <Logo size={28} />
            <span className="text-[15px] font-bold tracking-[-0.2px] text-strong">DataForge</span>
          </Link>
          <Link
            href="/docs/versoes"
            className="hidden rounded border border-line px-1.5 py-px font-mono text-[11px] text-muted transition-colors hover:border-muted/50 hover:text-strong sm:block"
            title="Notas de versão"
          >
            v{dados.versaoDaLinguagem}
          </Link>

          {/* A busca fica à esquerda, logo depois da marca, e larga: é
              a ação mais frequente aqui, e no meio do cabeçalho ela
              ficava isolada entre a marca e os links. */}
          <div className="ml-3 hidden md:block md:w-[200px] lg:ml-5 lg:w-[220px] xl:w-[320px]">
            <Search />
          </div>

          <nav aria-label="Principal" className="ml-auto flex items-center gap-0.5">
            {/* Na documentação a marca leva ao início DELA, e quem chegou
                por um link direto não tinha como voltar à página
                principal sem editar o endereço. */}
            {naDocumentacao && (
              <Link
                href="/"
                className="link-topo inline-flex items-center gap-1.5"
                title="Voltar à página principal do DataForge"
              >
                <Icone nome="voltar" tamanho={14} />
                <span className="hidden sm:inline">Voltar ao site</span>
                <span className="sm:hidden">Site</span>
              </Link>
            )}
            {!naDocumentacao && (
              <>
                <Link href="/docs/primeiros-passos" className="link-topo hidden lg:block">
                  Começar
                </Link>
                <Link href="/docs/exercicios" className="link-topo hidden xl:block">
                  Exercícios
                </Link>
                <Link href="/docs/kiln" className="link-topo hidden xl:block">
                  Kiln
                </Link>
                <Link href="/docs/biblioteca" className="link-topo hidden xl:block">
                  Biblioteca
                </Link>
              </>
            )}
            {naDocumentacao && (
              <Link href="/docs" aria-current={caminho.startsWith('/docs') ? 'page' : undefined} className="link-topo hidden xl:block">
                Documentação
              </Link>
            )}
            <Link href="/docs/livro" aria-current={caminho.startsWith('/docs/livro') ? 'page' : undefined} className="link-topo hidden lg:block">
              Livro
            </Link>
            <Link href="/download" aria-current={atual('/download')} className="link-topo hidden lg:block">
              Download
            </Link>
            <Link href="/roadmap" aria-current={atual('/roadmap')} className="link-topo hidden lg:block">
              Roadmap
            </Link>

            <span className="mx-2 hidden h-5 w-px bg-line lg:block" aria-hidden="true" />

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('df:buscar', { detail: '' }))}
              className="rounded-md p-2 text-muted transition-colors hover:bg-raised hover:text-strong md:hidden"
              aria-label="Buscar na documentação"
            >
              <Icone nome="busca" tamanho={17} />
            </button>

            {github && (
              <a
                href={github.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="Código no GitHub"
                className="hidden rounded-md p-2 text-muted transition-colors hover:bg-raised hover:text-strong sm:block"
              >
                <IconeRede rede={github} tamanho={17} />
              </a>
            )}
            <Comunidade />
            <ThemeToggle />

            {/* Quem já entrou vê o painel; quem não entrou vê as duas
                portas. `temSessao` é `null` enquanto a resposta não
                chega, e nesse intervalo NADA é desenhado: mostrar
                "Entrar" e trocar por "Painel" um instante depois é o
                pulo que faz a página parecer quebrada. */}
            {temSessao === true && (
              <Link
                href="/painel"
                className="ml-2 hidden h-8 items-center rounded-md bg-accent px-3 text-[13px] font-semibold text-white transition-colors hover:bg-accent-soft sm:inline-flex"
              >
                Painel
              </Link>
            )}
            {temSessao === false && (
              <span className="ml-2 hidden items-center gap-1 sm:flex">
                <Link
                  href="/painel"
                  className="inline-flex h-8 items-center whitespace-nowrap rounded-md px-3 text-[13px] font-medium text-texto transition-colors hover:bg-raised hover:text-strong"
                >
                  Entrar
                </Link>
                <Link
                  href="/painel?criar=1"
                  className="inline-flex h-8 items-center whitespace-nowrap rounded-md bg-accent px-3 text-[13px] font-semibold text-white transition-colors hover:bg-accent-soft"
                >
                  Criar conta
                </Link>
              </span>
            )}
          </nav>
        </div>
      </header>

      {/* Navegação do celular */}
      {menuAberto && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navegação">
          <button
            className="absolute inset-0 bg-black/55 animate-[fade_.16s_ease]"
            onClick={() => setMenuAberto(false)}
            aria-label="Fechar navegação"
          />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-[340px] flex-col border-r border-line bg-base shadow-pop animate-[entrar-lado_.2s_ease-out]">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
              <span className="flex items-center gap-2">
                <Logo size={26} />
                <span className="text-[15px] font-bold text-strong">DataForge</span>
                <span className="font-mono text-[11px] text-muted">v{dados.versaoDaLinguagem}</span>
              </span>
              <button
                onClick={() => setMenuAberto(false)}
                className="rounded-md p-2 text-muted transition-colors hover:bg-raised hover:text-strong"
                aria-label="Fechar"
              >
                <Icone nome="fechar" tamanho={17} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 pt-3">
              {/* As rotas de TOPO, que no celular ficam escondidas
                  (`hidden lg:block`). Sem esta fila, '/roadmap' e
                  '/download' seriam inalcançáveis no telefone: o menu
                  do celular mostra a barra lateral, e nenhuma das duas
                  está nela — a do roadmap de propósito. */}
              <div className="mb-4 grid grid-cols-2 gap-1.5 border-b border-line pb-4 lg:hidden">
                {[
                  { href: '/', rotulo: 'Voltar ao site' },
                  { href: '/docs/livro', rotulo: 'Livro' },
                  { href: '/roadmap', rotulo: 'Roadmap' },
                  { href: '/download', rotulo: 'Download' },
                  ...(temSessao === false
                    ? [
                        { href: '/painel', rotulo: 'Entrar' },
                        { href: '/painel?criar=1', rotulo: 'Criar conta' },
                      ]
                    : temSessao === true
                      ? [{ href: '/painel', rotulo: 'Painel' }]
                      : []),
                ].map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setMenuAberto(false)}
                    className="rounded-md border border-line px-3 py-2 text-center text-[13px] font-medium text-strong transition-colors hover:bg-raised"
                  >
                    {l.rotulo}
                  </Link>
                ))}
              </div>

              <Sidebar onNavigate={() => setMenuAberto(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * As redes que não são o GitHub, num menu.
 *
 * Elas ficavam numa fileira de seis ícones sem rótulo em toda página: o
 * leitor via um pássaro, uma baleia e um cubo e tinha de passar o mouse
 * para saber o que era cada um. Aqui cada uma vem com o nome.
 */
function Comunidade() {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const outras = REDES.filter((r) => r.nome !== 'GitHub' && r.nome !== 'Site');

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (caixa.current && !caixa.current.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('pointerdown', fora);
      document.removeEventListener('keydown', tecla);
    };
  }, [aberto]);

  return (
    <div ref={caixa} className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-haspopup="menu"
        aria-label="Comunidade e canais"
        title="Comunidade"
        className={`rounded-md p-2 transition-colors hover:bg-raised hover:text-strong ${
          aberto ? 'bg-raised text-strong' : 'text-muted'
        }`}
      >
        <Icone nome="pessoas" tamanho={17} />
      </button>
      {aberto && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+6px)] w-[220px] rounded-lg border border-line bg-surface p-1 shadow-pop animate-[fade_.12s_ease]"
        >
          <p className="nav-grupo px-2 pb-1 pt-1.5">Comunidade</p>
          {outras.map((rede) => (
            <a
              key={rede.nome}
              role="menuitem"
              href={rede.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setAberto(false)}
              className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] text-texto transition-colors hover:bg-raised hover:text-strong"
            >
              <span className="text-muted">
                <IconeRede rede={rede} tamanho={15} />
              </span>
              <span className="flex-1">{rede.nome}</span>
              <Icone nome="externo" tamanho={11} className="text-muted" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
