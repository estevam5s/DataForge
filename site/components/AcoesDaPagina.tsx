'use client';

import { useState } from 'react';
import { REPO } from './Redes';
import { Icone } from './IconesDocs';

const SITE = 'https://dataforge-lang-phi.vercel.app';

/**
 * O que se faz COM a página, e não dentro dela: copiar o endereço e
 * avisar que algo está errado.
 *
 * O aviso abre uma issue já com o título e o endereço preenchidos.
 * Sem isso, quem achava um exemplo que não roda precisava descobrir o
 * repositório, abrir uma issue em branco e descrever de qual página
 * estava falando — e quase ninguém faz os três passos.
 */
export function AcoesDaPagina({
  titulo,
  href,
  compacto = false,
}: {
  titulo: string;
  href: string;
  compacto?: boolean;
}) {
  const [copiado, setCopiado] = useState(false);
  const endereco = `${SITE}${href}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(endereco);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1600);
    } catch {
      /* sem permissão de área de transferência: o botão não faz nada */
    }
  };

  const issue =
    `${REPO}/issues/new?title=${encodeURIComponent(`Docs: ${titulo}`)}` +
    `&body=${encodeURIComponent(`Página: ${endereco}\n\nO que está errado ou faltando:\n\n`)}`;

  const estilo = compacto
    ? 'flex items-center gap-2 py-1 text-[12.5px] text-muted transition-colors hover:text-strong'
    : 'inline-flex h-7 items-center gap-1.5 rounded-md border border-line px-2 text-[12px] font-medium text-muted transition-colors hover:border-muted/50 hover:text-strong';

  return (
    <div className={compacto ? 'space-y-0.5' : 'flex flex-wrap items-center gap-1.5'}>
      <button type="button" onClick={copiar} className={estilo} aria-live="polite">
        <Icone nome={copiado ? 'verificado' : 'link'} tamanho={13} className={copiado ? 'text-ok' : ''} />
        {copiado ? 'Link copiado' : 'Copiar link'}
      </button>
      <a href={issue} target="_blank" rel="noopener noreferrer" className={estilo}>
        <Icone nome="aviso" tamanho={13} />
        Reportar um problema
      </a>
      {compacto && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className={estilo}
        >
          <Icone nome="topo" tamanho={13} />
          Voltar ao topo
        </button>
      )}
    </div>
  );
}
