/**
 * O que o build viu ao rodar cada bloco da documentação.
 *
 * `site/scripts/gerar_execucao_docs.py` grava `public/execucao/<rota>.json`
 * com o estado, a saída e o programa que passou. Cada bloco é achado pelo
 * FNV-1a do próprio código — a mesma conta do lado do Python.
 */

export type Execucao = {
  /** 'ok', 'ok-com-contexto', 'ok-como-pagina', 'falhou', 'pulado'… */
  e: string;
  /** a saída que o `dataforge run` imprimiu no build */
  s?: string;
  /** o programa inteiro, quando o bloco precisou do contexto da página */
  p?: string;
  /** roda no navegador (não depende de arquivo ao lado) */
  v?: boolean;
  /** por que não rodou */
  m?: string;
};

export function chaveDoBloco(codigo: string): string {
  const texto = codigo.replace(/\s+$/, '');
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

const cache = new Map<string, Promise<Record<string, Execucao>>>();

/** O arquivo da rota, buscado uma vez por página. */
export function execucoesDaRota(rota: string): Promise<Record<string, Execucao>> {
  const limpa = rota.replace(/\/+$/, '').replace(/^\/+/, '') || 'docs';
  if (!cache.has(limpa)) {
    cache.set(limpa, fetch(`/execucao/${limpa.replace(/\//g, '__')}.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({})));
  }
  return cache.get(limpa)!;
}

export const MOTIVOS: Record<string, string> = {
  'sobe-e-espera': 'sobe um servidor e fica esperando',
  'precisa-de-fora': 'precisa de algo externo (placa, rede, credencial)',
  'declarado-externo': 'a página diz do que ele precisa',
  'trecho-de-arquivo': 'é um trecho de outro arquivo',
  'outro-arquivo': 'adota um arquivo vizinho',
  'arquivo-da-pagina': 'é um módulo usado por outro bloco',
  'misto-kiln': 'trecho de rota do Kiln',
  outro: 'não é um programa DataForge completo',
};
