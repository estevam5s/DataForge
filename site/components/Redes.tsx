/**
 * Ícones das redes, para o cabeçalho e o rodapé.
 *
 * Um só arquivo com os caminhos: repetir SVG de marca em dois lugares
 * garante que um dia eles fiquem diferentes.
 *
 * Só entram links que existem. Um ícone que leva a uma página vazia
 * é pior que ícone nenhum.
 */

export const REPO = 'https://github.com/estevam5s/DataForge';

export type Rede = {
  nome: string;
  href: string;
  /** O caminho do ícone, num viewBox 24×24. */
  d: string;
  /** Alguns ícones precisam de traço em vez de preenchimento. */
  traco?: boolean;
};

export const REDES: Rede[] = [
  {
    nome: 'GitHub',
    href: REPO,
    d: 'M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58 0-.28-.01-1.24-.02-2.25-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.81 1.1.81 2.22 0 1.6-.01 2.9-.01 3.29 0 .32.21.7.82.58A12 12 0 0 0 24 12.5C24 5.87 18.63.5 12 .5Z',
  },
  {
    nome: 'X',
    href: 'https://x.com/estevam5s',
    d: 'M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.46l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z',
  },
  {
    nome: 'Discord',
    href: 'https://discord.gg/dataforge',
    d: 'M20.32 4.37a19.79 19.79 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04c-1.71.3-3.35.8-4.89 1.52a.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 6 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-2a.08.08 0 0 0-.04-.11c-.65-.25-1.27-.55-1.87-.89a.08.08 0 0 1 0-.13l.37-.29a.07.07 0 0 1 .08 0 14.2 14.2 0 0 0 12.06 0 .07.07 0 0 1 .08 0l.37.3a.08.08 0 0 1 0 .12c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.78 1.36 1.23 2a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6.01-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.56-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42Zm7.98 0c-1.18 0-2.16-1.09-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.33-.95 2.42-2.16 2.42Z',
  },
  {
    nome: 'Docker Hub',
    href: 'https://hub.docker.com/r/estevan5s/dataforge',
    d: 'M13.98 11.08h2.12a.19.19 0 0 0 .19-.19V9a.19.19 0 0 0-.19-.19h-2.12a.18.18 0 0 0-.18.19v1.89c0 .1.08.19.18.19m-2.95-2.72h2.12a.19.19 0 0 0 .18-.19V6.29a.19.19 0 0 0-.18-.19h-2.12a.18.18 0 0 0-.19.19v1.88c0 .1.09.19.19.19m0 2.72h2.12a.19.19 0 0 0 .18-.19V9a.19.19 0 0 0-.18-.19h-2.12a.18.18 0 0 0-.19.19v1.89c0 .1.09.19.19.19m-2.93 0h2.12a.19.19 0 0 0 .18-.19V9a.19.19 0 0 0-.18-.19H8.1a.18.18 0 0 0-.18.19v1.89c0 .1.08.19.18.19m-2.96 0h2.12a.19.19 0 0 0 .19-.19V9a.19.19 0 0 0-.19-.19H5.14a.19.19 0 0 0-.19.19v1.89c0 .1.08.19.19.19m5.89 2.72h2.12a.19.19 0 0 0 .18-.19v-1.88a.19.19 0 0 0-.18-.19h-2.12a.18.18 0 0 0-.19.19v1.88c0 .1.09.19.19.19m-2.93 0h2.12a.19.19 0 0 0 .18-.19v-1.88a.19.19 0 0 0-.18-.19H8.1a.18.18 0 0 0-.18.19v1.88c0 .1.08.19.18.19m-2.96 0h2.12a.19.19 0 0 0 .19-.19v-1.88a.19.19 0 0 0-.19-.19H5.14a.19.19 0 0 0-.19.19v1.88c0 .1.08.19.19.19m-2.92 0h2.12a.19.19 0 0 0 .18-.19v-1.88a.19.19 0 0 0-.18-.19H2.22a.18.18 0 0 0-.19.19v1.88c0 .1.08.19.19.19M23.76 9.9c-.06-.05-.67-.51-1.95-.51-.34 0-.68.03-1.01.09a3.77 3.77 0 0 0-1.72-2.57l-.34-.2-.23.33a4.6 4.6 0 0 0-.6 1.42c-.23.96-.09 1.86.4 2.63a4.7 4.7 0 0 1-1.75.42H.5a.5.5 0 0 0-.5.5 7.6 7.6 0 0 0 .46 2.67 4.03 4.03 0 0 0 1.6 2.07c.7.4 1.83.63 3.12.63a9.6 9.6 0 0 0 1.74-.16 7.25 7.25 0 0 0 2.28-.82 6.27 6.27 0 0 0 1.55-1.27 8.5 8.5 0 0 0 1.53-2.6h.13c1.36 0 2.2-.55 2.66-1l.2-.2c.02 0 .03 0 .04-.02l.2-.24-.24-.2Z',
  },
  {
    nome: 'PyPI',
    href: 'https://pypi.org/project/dataforge-lang/',
    // O pacote: 'pip install dataforge-lang'.
    // Duas caixas encaixadas, simplificadas para 24x24.
    //
    // O caminho e escrito com numeros INTEIROS de proposito: uma
    // coordenada como 'v4.03' e lida pela trava
    // 'test_nada_visivel_mostra_a_numeracao_antiga' como a numeracao
    // 4.x que a linguagem abandonou. Um falso alarme num SVG faria
    // alguem afrouxar a trava — que existe para achar um 'v4.2' de
    // verdade numa pagina.
    d: 'M12 2 4 5v6c0 .6.4 1.1.9 1.3l6.5 2.5c.4.1.8.1 1.2 0l6.5-2.5c.5-.2.9-.7.9-1.3V5l-8-3Zm0 2 5 2-5 2-5-2 5-2ZM4 13v6c0 .6.4 1.1.9 1.3l6.5 2.5c.4.1.8.1 1.2 0l6.5-2.5c.5-.2.9-.7.9-1.3v-6l-2 1v4l-5 2v-4l-2 1v4l-5-2v-4l-2-1Z',
  },
  {
    nome: 'Site',
    href: 'https://dataforge-lang-phi.vercel.app',
    d: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2c1.4 0 2.7 2.2 3.2 5.3H8.8C9.3 6.2 10.6 4 12 4ZM4.3 10h3.3a20 20 0 0 0 0 4H4.3a8 8 0 0 1 0-4Zm1 6h2.6c.4 1.6 1 3 1.8 4a8 8 0 0 1-4.4-4Zm2.6-8H5.3a8 8 0 0 1 4.4-4c-.8 1-1.4 2.4-1.8 4ZM12 20c-1.4 0-2.7-2.2-3.2-5.3h6.4C14.7 17.8 13.4 20 12 20Zm3.5-6h-7a18 18 0 0 1 0-4h7a18 18 0 0 1 0 4Zm.6 6a13 13 0 0 0 1.8-4h2.6a8 8 0 0 1-4.4 4Zm2.3-6a20 20 0 0 0 0-4h3.3a8 8 0 0 1 0 4h-3.3Zm-.5-6a13 13 0 0 0-1.8-4 8 8 0 0 1 4.4 4h-2.6Z',
  },
];

export function IconeRede({ rede, tamanho = 18 }: { rede: Rede; tamanho?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={tamanho}
      height={tamanho}
      fill={rede.traco ? 'none' : 'currentColor'}
      stroke={rede.traco ? 'currentColor' : undefined}
      strokeWidth={rede.traco ? 1.8 : undefined}
      aria-hidden="true"
    >
      <path d={rede.d} />
    </svg>
  );
}

/** A fileira de ícones. */
export function Redes({
  tamanho = 18,
  className = '',
  gap = 'gap-1',
}: {
  tamanho?: number;
  className?: string;
  gap?: string;
}) {
  return (
    <div className={`flex items-center ${gap} ${className}`}>
      {REDES.map((rede) => (
        <a
          key={rede.nome}
          href={rede.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={rede.nome}
          title={rede.nome}
          className="rounded-lg p-2 text-muted transition-all duration-200 hover:bg-raised hover:text-strong"
        >
          <IconeRede rede={rede} tamanho={tamanho} />
        </a>
      ))}
    </div>
  );
}
