// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/ml.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Aprendizado de máquina",
  description: "Treinar é a parte fácil. O que separa um modelo útil de um número bonito é a avaliação.",
};

const blocos: Bloco[] = [
  {"p": "`Arcane.Cortex` traz os algoritmos clássicos, implementados em DataForge puro. Eles cobrem a maioria esmagadora dos problemas de **dado tabular** — que é onde a maior parte do trabalho real acontece."},
  {"p": "Os exemplos desta página usam os dados abaixo — 120 clientes de exemplo e um arquivo de casas."},
  { code: `adopt Arcane.Cortex as ML
adopt Arcane.IO as IO

// 120 clientes de exemplo: quem visita mais e ganha mais tende a comprar,
// e um em cada cinquenta é fraude
clientes := [{"idade": 20 + i % 45, "renda": 1500.0 + (i * 137) % 6000,
              "visitas": i % 9, "cidade": ["sp", "rj", "bh"][i % 3],
              "comprou": "sim" given i % 9 bigger 4 otherwise "nao",
              "fraude": "sim" given i % 50 is 0 otherwise "nao"}
             cycle i in range(0, 120)]
dados := clientes
linhas := clientes
colunas := ["idade", "renda", "visitas"]

treino, teste := ML.dividir(clientes, 0.2, 42, "comprou")
modelo := ML.floresta(treino, "comprou", colunas, 10)

IO.mkdir("modelos")
IO.write_csv("casas.csv", [{"area": 50 + i * 3, "quartos": 1 + i % 4, "idade": i % 30,
                            "vendeu": "sim" given i % 3 is 0 otherwise "nao"}
                           cycle i in range(0, 40)])
novos := [{"area": 80, "quartos": 2, "idade": 5}]`, lang: 'df', title: `contexto desta página` },
  {"h2": "O caminho inteiro"},
  { code: `adopt Arcane.Cortex as ML

// 1. dividir ANTES de olhar
treino, teste := ML.dividir(clientes, 0.2, 42, "comprou")

// 2. treinar
modelo := ML.floresta(treino, "comprou", ["idade", "renda", "visitas"], 30)

// 3. medir no que ele NÃO viu
r := ML.avaliar(modelo, teste)
out $"acurácia {r["acuracia"]}  F1 {r["f1"]}"
out ML.matriz(modelo, teste)

// 4. entender
out ML.importancia(modelo)

// 5. guardar
ML.salvar(modelo, "modelos/compra.json")`, lang: 'df' },
  {"h2": "Dividir antes de olhar"},
  {"p": "`dividir` **embaralha sempre**, e isso não é detalhe. Dado quase nunca chega em ordem aleatória: vem ordenado por data, por id, por categoria. Cortar sem embaralhar põe todo um tipo de exemplo de um lado só, e a avaliação passa a medir outra coisa."},
  { code: `adopt Arcane.Cortex as ML

// num problema com 2% de fraude, o corte cego pode
// deixar o teste sem fraude nenhuma
treino, teste := ML.dividir(dados, 0.2, 42, "fraude")`, lang: 'df' },
  {"p": "O quarto argumento **estratifica**: mantém a proporção das classes nos dois lados."},
  {"callout": {"tipo": "nota", "titulo": "A semente é fixa de propósito", "texto": "Sem ela, treinar duas vezes dá modelos diferentes — e comparar duas ideias vira comparar dois sorteios. Quem quer variar passa a semente."}},
  {"h2": "A acurácia mente"},
  {"p": "Num problema com 99% de uma classe, um modelo que **responde sempre a mesma coisa** acerta 99%. É o caso que faz alguém publicar um modelo inútil achando que ele é bom."},
  { code: `{
  "acuracia": 0.95,
  "precisao": 0.90, "revocacao": 0.95, "f1": 0.92,
  "por_classe": {
    "comum": {"precisao": 0.95, "revocacao": 1.00, "f1": 0.97, "quantos": 190},
    "raro":  {"precisao": 0.00, "revocacao": 0.00, "f1": 0.00, "quantos": 10}
  }
}`, lang: 'json' },
  {"p": "95% de acurácia, e a classe que interessa nunca é encontrada. Por isso `avaliar` devolve **precisão, revocação e F1** por classe, e a média é ponderada pelo tamanho — a simples trataria 10 exemplos como iguais a 190."},
  {"p": "E `matriz` mostra **onde** ele erra:"},
  { code: `real \\ previsto      comum     raro
------------------------------------
comum                  190        0
raro                    10        0`, lang: 'text' },
  {"h2": "Uma divisão mede um sorteio"},
  { code: `adopt Arcane.Cortex as ML

r := ML.validacao_cruzada(dados, "comprou", colunas, "floresta", 5)
// {"media": 0.9533, "desvio": 0.0163,
//  "por_dobra": [0.9833, 0.95, 0.95, 0.95, 0.9333]}`, lang: 'df' },
  {"callout": {"tipo": "dica", "titulo": "O desvio diz mais que a média", "texto": "Um modelo que varia muito entre as dobras não é confiável, por melhor que seja a média. Com 200 linhas, a diferença entre duas sementes chega a dez pontos — e escolher um modelo por causa disso é escolher pelo sorteio."}},
  {"h2": "Qual algoritmo"},
  {"table": {"head": ["Situação", "Use", "Por quê"], "rows": [["prever um número", "`linear`", "solução exata, sem taxa de aprendizado para errar"], ["duas classes, fronteira reta", "`logistica`", "rápida, e dá probabilidade"], ["quer entender a decisão", "`arvore`", "as regras são legíveis"], ["quer o melhor resultado", "`floresta`", "corrige o que a árvore decora"], ["fronteira estranha, poucos dados", "`vizinhos`", "não supõe forma nenhuma"], ["classificar texto", "`bayes_texto`", "difícil de bater em texto curto"], ["não há rótulo", "`kmedias`", "acha os grupos sozinho"], ["muitas colunas", "`pca`", "reduz preservando a variância"]]}},
  {"h2": "Por que a floresta bate a árvore"},
  {"p": "Uma árvore sozinha **decora** o treino. A floresta corrige isso por duas fontes de variação: cada árvore vê uma amostra **com reposição** das linhas, e cada corte olha só um subconjunto das colunas."},
  {"p": "Sem as duas, as árvores sairiam quase idênticas e a votação não acrescentaria nada. Num problema onde uma classe está *dentro* da outra — que nenhuma reta separa — a diferença medida foi de 90% para 97%."},
  {"h2": "Escala importa (para alguns)"},
  { code: `adopt Arcane.Cortex as ML

escala := ML.escalonar(treino, ["idade", "renda"])
treino := ML.aplicar_escala(treino, escala)
teste  := ML.aplicar_escala(teste, escala)     // a MESMA escala`, lang: 'df' },
  {"p": "Sem escala, uma coluna em milhares domina uma em unidades no k-NN e na logística — a distância vira a da coluna grande, e as outras deixam de existir. **Árvore e floresta não precisam**: elas cortam por coluna, e a grandeza não muda a ordem."},
  {"callout": {"tipo": "atencao", "titulo": "A escala vem do TREINO", "texto": "Calcular a escala com o teste junto é vazamento: o modelo passa a saber algo sobre os dados que deveria não conhecer, e a avaliação fica otimista sem ninguém notar."}},
  {"h2": "Texto vira número por one-hot"},
  { code: `adopt Arcane.Cortex as ML

r := ML.categorico(linhas, "cidade")
// cria 'cidade_sp', 'cidade_rj', 'cidade_bh' — 0 ou 1`, lang: 'df' },
  {"p": "Uma coluna por valor, e não um número por categoria: numerar `azul=0, verde=1, vermelho=2` faria o modelo achar que vermelho é *maior* que azul, e que verde está no meio dos dois."},
  {"h2": "Guardar"},
  { code: `adopt Arcane.Cortex as ML

ML.salvar(modelo, "modelos/compra.json")
modelo := ML.carregar("modelos/compra.json")`, lang: 'df' },
  {"p": "É **JSON**, e não pickle. Pickle executaria código ao carregar: um modelo baixado de qualquer lugar viraria execução arbitrária. E o JSON ainda dá para abrir e entender o que o modelo é."},
  {"h2": "As três palavras da linguagem"},
  {"p": "`frame`, `train` e `predict` são **palavras reservadas** — e por muito tempo devolviam um vault com `__type__` e nada acontecia. Pareciam implementadas, que é o pior tipo de lacuna."},
  {"p": "Hoje elas são **açúcar fino** sobre o que já existia aqui: `frame` devolve o mesmo `Frame` do `Arcane.Analytics`, e `train`/`predict` chamam o Cortex."},
  { code: `adopt Arcane.IO as IO

registros := IO.read_csv("casas.csv", cabecalho := yes)

t := frame registros                  // uma tabela de verdade
out t.describe()

modelo := train "floresta" using {
    "linhas": t,
    "alvo": "vendeu",
    "colunas": ["area", "quartos", "idade"],
    "arvores": 50
}

out predict modelo using novos`, lang: 'df' },
  {"table": {"head": ["A palavra", "Chama"], "rows": [["`frame <dados>`", "`Analytics.from_records` / `from_dict` / `create_frame`, pela forma do dado"], ["`train <nome> using <vault>`", "o treinador do Cortex, com o vault como argumentos nomeados"], ["`predict <modelo> using <dados>`", "`Cortex.prever` — ou a **sua** ação, se você escreveu o modelo"]]}},
  {"callout": {"tipo": "nota", "titulo": "Por que continuam finas", "texto": "O vault de `train` é de argumentos nomeados, então `\"arvores\": 50` chega ao algoritmo sem sair da sintaxe. E quem precisa de controle total chama `ML.floresta(…)` direto, onde todos os parâmetros estão à vista. A palavra nomeia; ela não esconde."}},
  {"p": "Os nomes que `train` aceita vivem numa lista dentro do próprio Cortex, e não numa dedução sobre assinaturas — `validacao_cruzada` também recebe `(linhas, alvo, colunas)` e devolve uma **nota**, não um modelo. Errar o nome lista os oito e sugere o mais próximo."},
  {"h2": "Os limites, ditos"},
  {"list": ["**Não há rede neural.** Sem GPU e sem retropropagação, uma rede profunda em interpretador de árvore não terminaria.", "**A escala é de milhares de linhas**, não milhões. Para além disso, exporte em [Parquet](/docs/tecnicas/parquet) e use uma ferramenta dedicada.", "**Não há ajuste automático de hiperparâmetro.** `validacao_cruzada` mede; escolher é seu.", "**Nada disso substitui olhar os dados.** `Qualidade.perfil()` antes de treinar acha mais problema que qualquer modelo."]},
];

const headings = [{ id: 'o-caminho-inteiro', text: "O caminho inteiro", level: 2 as const }, { id: 'dividir-antes-de-olhar', text: "Dividir antes de olhar", level: 2 as const }, { id: 'a-acuracia-mente', text: "A acurácia mente", level: 2 as const }, { id: 'uma-divisao-mede-um-sorteio', text: "Uma divisão mede um sorteio", level: 2 as const }, { id: 'qual-algoritmo', text: "Qual algoritmo", level: 2 as const }, { id: 'por-que-a-floresta-bate-a-arvore', text: "Por que a floresta bate a árvore", level: 2 as const }, { id: 'escala-importa-para-alguns', text: "Escala importa (para alguns)", level: 2 as const }, { id: 'texto-vira-numero-por-one-hot', text: "Texto vira número por one-hot", level: 2 as const }, { id: 'guardar', text: "Guardar", level: 2 as const }, { id: 'as-tres-palavras-da-linguagem', text: "As três palavras da linguagem", level: 2 as const }, { id: 'os-limites-ditos', text: "Os limites, ditos", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Aprendizado de máquina"}
      description={"Treinar é a parte fácil. O que separa um modelo útil de um número bonito é a avaliação."}
      href={"/docs/tecnicas/ml"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
