/**
 * Os ícones da casca da documentação — uma família só, traço de 1,6.
 *
 * Eram SVGs desenhados à mão em cada componente, cada um com uma
 * espessura e um tamanho; lado a lado no topo, a lupa, o menu e o sol
 * pareciam de três sistemas diferentes. Aqui eles dividem a grade de
 * 16 unidades, a ponta arredondada e a mesma espessura.
 */
const CAMINHOS = {
  busca: 'M7.2 12.4a5.2 5.2 0 1 0 0-10.4 5.2 5.2 0 0 0 0 10.4ZM11 11l3.5 3.5',
  menu: 'M2.5 4.5h11M2.5 8h11M2.5 11.5h11',
  fechar: 'M4 4l8 8M12 4l-8 8',
  chevron: 'M6 4l4 4-4 4',
  abaixo: 'M4 6l4 4 4-4',
  terminal: 'M2.5 3.5h11v9h-11zM5 6.5 7 8.25 5 10M8.5 10.5H11',
  marcador: 'M4 2.5h8v11L8 10.5l-4 3z',
  link: 'M6.8 9.2a2.6 2.6 0 0 0 3.7 0l2-2a2.6 2.6 0 0 0-3.7-3.7l-.8.8M9.2 6.8a2.6 2.6 0 0 0-3.7 0l-2 2a2.6 2.6 0 0 0 3.7 3.7l.8-.8',
  aviso: 'M8 2.5 14 13H2zM8 6.5v3M8 11.2v.1',
  topo: 'M8 13V3M4 7l4-4 4 4',
  voltar: 'M13 8H3M7 4 3 8l4 4',
  externo: 'M9 3h4v4M13 3 7.5 8.5M11.5 9.5V13h-9V4H6',
  filtro: 'M2.5 4h11M4.5 8h7M6.5 12h3',
  pessoas: 'M5.5 7.5a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM1.75 13c.3-2.2 1.8-3.5 3.75-3.5S8.95 10.8 9.25 13M10.75 7.25a2 2 0 1 0 0-4M11.5 9.6c1.5.3 2.5 1.5 2.75 3.4',
  verificado: 'M3 8.5l3 3 7-7',
  info: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 7.3V11M8 5v.1',
  lampada: 'M6 12.5h4M6.5 14h3M8 2a4 4 0 0 0-2.3 7.3c.4.3.6.7.6 1.2V11h3.4v-.5c0-.5.2-.9.6-1.2A4 4 0 0 0 8 2Z',
  perigo: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM5.9 5.9l4.2 4.2M10.1 5.9l-4.2 4.2',
} as const;

export type NomeDoIcone = keyof typeof CAMINHOS;

export function Icone({
  nome,
  tamanho = 16,
  className = '',
}: {
  nome: NomeDoIcone;
  tamanho?: number;
  className?: string;
}) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d={CAMINHOS[nome]} />
    </svg>
  );
}
