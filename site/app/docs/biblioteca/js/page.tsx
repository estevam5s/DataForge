// GERADO por 'tools/gerar_paginas_biblioteca.py'. Nao edite aqui.
// O que e escrito a mao mora em
// 'site/scripts/conteudo_biblioteca/js.py'; as tabelas saem do
// proprio modulo, a cada geracao.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Arcane.JS",
  description: "O que acompanha a ponte para JavaScript e TypeScript: trazer um objeto do Node como dado (valor), construir com new (novo), soltar a referencia e a versao do Node.",
};

const blocos: Bloco[] = [
  {"h2": "Funções (6)"},
  {"table": {"head": ["Assinatura"], "rows": [["`carregar(caminho)`"], ["`disponivel()`"], ["`novo(classe, *args)`"], ["`soltar(objeto)`"], ["`valor(objeto)`"], ["`versao()`"]]}},
];

const headings = [{ id: 'funcoes-6', text: "Funções (6)", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Arcane.JS"}
      description={"O que acompanha a ponte para JavaScript e TypeScript: trazer um objeto do Node como dado (valor), construir com new (novo), soltar a referencia e a versao do Node."}
      href={"/docs/biblioteca/js"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
