import type { Metadata } from 'next';
import { NavSite } from '@/components/landing/NavSite';
import { Heroi } from '@/components/landing/Heroi';
import { Sintaxe } from '@/components/landing/Sintaxe';
import { Ferramentas } from '@/components/landing/Ferramentas';
import { Arcane } from '@/components/landing/Arcane';
import { Aprender } from '@/components/landing/Aprender';
import { Extensao } from '@/components/landing/Extensao';
import { Autor } from '@/components/landing/Autor';
import { Instalar } from '@/components/landing/Instalar';
import { RodapeSite } from '@/components/landing/RodapeSite';

export const metadata: Metadata = {
  title: 'DataForge — uma linguagem de programação com vocabulário próprio',
  description:
    'Linguagem interpretada de propósito geral: lexer, parser, analisador estático e interpretador próprios, em Python, sem dependências no runtime. 92 módulos de biblioteca padrão e 460 exercícios verificados.',
  alternates: { canonical: '/' },
};

export default function Landing() {
  return (
    <div className="lp">
      {/* Filha DIRETA de '.lp': o sticky de um elemento so gruda dentro
          da caixa do pai, e dentro do <Heroi> ele parava no fim do
          hero. Aqui o pai e a pagina inteira. */}
      <NavSite />
      {/* A ordem é a de quem chega: o que é e como fica o código; o
          vocabulário; as ferramentas; a biblioteca; por onde aprender;
          o editor; quem fez; e o comando que instala, logo acima do
          rodapé — quem rolou até aqui decidiu. */}
      <Heroi />
      <Sintaxe />
      <Ferramentas />
      <Arcane />
      <Aprender />
      <Extensao />
      <Autor />
      <Instalar />
      <RodapeSite />
    </div>
  );
}
