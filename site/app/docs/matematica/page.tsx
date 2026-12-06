// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_dados.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Matemática e ciência",
  description: "Números no computador, cálculo numérico, álgebra linear e estatística — com o que cada conta erra e por quê.",
};

const blocos: Bloco[] = [
  {"p": "Toda análise de dados é, no fim, uma conta. Esta seção mostra como o DataForge representa números e faz contas, e principalmente **onde o computador e a matemática do caderno discordam**: o `Float` que não guarda 0,1, a média que mente, a matriz que amplifica erros. Cada página traz os métodos escritos em DataForge puro, ao lado das funções prontas da biblioteca."},
  {"cards": [{"title": "Números no computador", "desc": "Integer, Float, Decimal, frações, complexos, arredondamento e juros.", "href": "/docs/matematica/numeros"}, {"title": "Cálculo numérico", "desc": "raízes, derivadas, integrais, Monte Carlo, equações diferenciais e séries.", "href": "/docs/matematica/calculo-numerico"}, {"title": "Álgebra linear", "desc": "vetores, matrizes, eliminação de Gauss, mínimos quadrados e Markov.", "href": "/docs/matematica/algebra-linear"}, {"title": "Estatística e probabilidade", "desc": "dispersão, correlação, simulação, intervalos e testes de hipótese.", "href": "/docs/matematica/estatistica"}]},
  {"h2": "E depois da matemática"},
  {"p": "As técnicas desta seção são usadas, na prática, nas páginas de dados:"},
  {"cards": [{"title": "Um estudo de caso de análise", "desc": "da planilha com defeitos ao relatório com recomendações.", "href": "/docs/dados/estudo-de-caso"}, {"title": "Um pipeline completo", "desc": "contrato, qualidade, idempotência, carga incremental, lago e orquestração.", "href": "/docs/dados/pipeline-completo"}, {"title": "Aprendizado de máquina", "desc": "classificação, regressão, agrupamento e validação, com o Cortex.", "href": "/docs/dados/aprendizado-de-maquina"}]},
  {"h2": "As funções prontas"},
  {"table": {"head": ["Módulo", "Para"], "rows": [["`Arcane.Math`", "potência, raiz, logaritmo, trigonometria, frações, complexos, matrizes, MDC, primos"], ["`Arcane.Decimal`", "dinheiro exato: arredondar com modo, repartir sem perder centavo"], ["`Arcane.Analytics`", "estatística descritiva, correlação, regressão, bootstrap, histogramas em texto"], ["`Arcane.Cortex`", "aprendizado de máquina: regressão, árvores, florestas, k-médias, validação cruzada"], ["`Arcane.Quadro`", "a tabela de dados, com agrupar, resumir, janelas e junções"]]}},
];

const headings = [{ id: 'e-depois-da-matematica', text: "E depois da matemática", level: 2 as const }, { id: 'as-funcoes-prontas', text: "As funções prontas", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Matemática e ciência"}
      description={"Números no computador, cálculo numérico, álgebra linear e estatística — com o que cada conta erra e por quê."}
      href={"/docs/matematica"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
