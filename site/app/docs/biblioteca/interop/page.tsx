// GERADO por 'tools/gerar_paginas_biblioteca.py'. Nao edite aqui.
// O que e escrito a mao mora em
// 'site/scripts/conteudo_biblioteca/interop.py'; as tabelas saem do
// proprio modulo, a cada geracao.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Arcane.Interop",
  description: "Usar outras linguagens: o 'adopt' de um .rs/.go/.c/.cpp compila com o compilador de verdade e chama pela ABI do C; o de um .js/.ts/.mjs conversa com o Node. Aqui: o que a maquina tem (linguagens), compilar sem importar, as assinaturas que a ponte leu da fonte.",
};

const blocos: Bloco[] = [
  {"h2": "Funções (5)"},
  {"table": {"head": ["Assinatura"], "rows": [["`assinaturas(caminho)`"], ["`carregar(caminho)`"], ["`compilar(caminho)`"], ["`extensoes()`"], ["`linguagens()`"]]}},
];

const headings = [{ id: 'funcoes-5', text: "Funções (5)", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Arcane.Interop"}
      description={"Usar outras linguagens: o 'adopt' de um .rs/.go/.c/.cpp compila com o compilador de verdade e chama pela ABI do C; o de um .js/.ts/.mjs conversa com o Node. Aqui: o que a maquina tem (linguagens), compilar sem importar, as assinaturas que a ponte leu da fonte."}
      href={"/docs/biblioteca/interop"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
