// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_dados.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Aprendizado de máquina",
  description: "Classificação, regressão e agrupamento com o Cortex: baseline, escala, matriz de confusão, sobreajuste e validação.",
};

const blocos: Bloco[] = [
  {"p": "Um programa comum recebe regras e dados e produz respostas. Um modelo de **aprendizado de máquina** recebe dados **e as respostas**, e produz as regras. Em vez de alguém escrever \"um cliente com mais de três chamados abertos e uso em queda vai cancelar\", o algoritmo olha mil clientes que cancelaram ou não e descobre sozinho que combinação de sinais separa os dois grupos. Quando a regra é complicada demais para escrever à mão, ou muda com o tempo, aprender com os dados é a saída."},
  {"p": "Esta página usa o `Arcane.Cortex`, o módulo de aprendizado de máquina da biblioteca padrão, escrito em Python puro e sem dependências. Ele não pretende competir com as bibliotecas especializadas em velocidade: o que ele oferece é o **ciclo completo** com os padrões corretos já ligados (dividir antes de olhar, medir no que o modelo não viu, a mesma escala no treino e no teste) e modelos que se leem. Para volume grande, a ponte a página [Interoperabilidade](/docs/tecnicas/interoperabilidade) traz o scikit-learn com uma linha de `adopt`, e tudo o que se aprende aqui continua valendo."},
  {"h2": "O vocabulário"},
  {"table": {"head": ["Termo", "Significa"], "rows": [["**exemplo** (linha)", "um caso observado: um cliente, um imóvel, uma transação"], ["**atributo** (coluna)", "uma medida de cada exemplo: idade, renda, número de visitas"], ["**alvo**", "o que se quer prever: cancelou ou não, o preço de venda"], ["**classificação**", "prever uma categoria (sim ou não, qual espécie)"], ["**regressão**", "prever um número (o preço, a demanda de amanhã)"], ["**agrupamento**", "achar grupos sem alvo nenhum (segmentos de clientes)"], ["**treino**", "os exemplos com que o modelo aprende"], ["**teste**", "os exemplos guardados para medir, que o modelo nunca viu"]]}},
  {"h2": "Os dados da página"},
  {"p": "O exemplo principal é um problema clássico de negócio: prever quais clientes de um serviço por assinatura vão **cancelar** (o *churn*). Os dados são gerados por um programa com semente fixa, a partir de uma regra que o modelo não conhece: a chance de cancelar sobe com os chamados de suporte e com a queda de uso, e cai com o tempo de casa. Há ruído de propósito, como nos dados de verdade."},
  { code: `adopt Arcane.Math as M

action clientes(n: Integer, semente: Integer) -> Cluster:
    M.random.seed(semente)
    linhas := []
    cycle i from 1 to n:
        meses := randint(1, 48)
        chamados := randint(0, 6)
        uso := round(M.random.uniform(0.0, 1.0), 2)
        plano := choice(["basico", "pro", "familia"])
        risco := 0.15 * chamados - 0.03 * meses - 1.2 * uso + 0.25
        risco += 0.3 given plano is "basico" otherwise 0.0
        chance := 1 / (1 + M.exp(-4 * risco))
        cancelou := "sim" given random() smaller chance otherwise "nao"
        linhas.append({"meses": meses, "chamados": chamados, "uso": uso,
                       "plano": plano, "cancelou": cancelou})
    yield linhas

relay clientes`, lang: 'df', title: `dados.df` },
  { code: `adopt ./dados as D
adopt Arcane.Quadro as Q

linhas := D.clientes(600, 7)
q := Q.de_vaults(linhas)
out q.topo(5)
out q.contar_valores("cancelou")
out q >> agrupar cancelou
    >> resumir {"chamados": "media", "uso": "media", "meses": "media"}`, lang: 'df' },
  {"p": "Mesmo antes de qualquer modelo, a tabela agrupada já conta a história: quem cancela abre mais chamados, usa menos e tem menos tempo de casa. O modelo vai transformar essa intuição em previsão para cada cliente, e medir quanto ela acerta."},
  {"h2": "A regra de ouro: separar antes de olhar"},
  {"p": "Um modelo medido nos mesmos exemplos com que aprendeu parece ótimo, e pode ser inútil: ele pode ter **decorado** os exemplos em vez de aprender o padrão. A defesa é guardar uma parte dos dados **antes de qualquer coisa**, treinar com o resto, e só no fim medir na parte guardada. `ML.dividir` embaralha (com semente) e separa; com `estratificar`, mantém a proporção de cada classe nos dois lados."},
  { code: `adopt ./dados as D
adopt Arcane.Cortex as ML

linhas := D.clientes(600, 7)
treino, teste := ML.dividir(linhas, 0.25, 42, "cancelou")
out $"treino: {len(treino)}   teste: {len(teste)}"

action taxa(xs: Cluster) -> Float:
    yield len([l cycle l in xs given l["cancelou"] is "sim"]) / len(xs)
out $"cancelamento no treino: {taxa(treino):.1%}"
out $"cancelamento no teste:  {taxa(teste):.1%}"`, lang: 'df' },
  {"h2": "Atributos de texto viram números"},
  {"p": "Os modelos fazem contas, e `\"basico\"` não entra numa conta. A forma padrão de transformar uma categoria em números é a **codificação one-hot**: uma coluna 0/1 por valor distinto."},
  { code: `adopt ./dados as D
adopt Arcane.Cortex as ML

linhas := D.clientes(5, 7)
r := ML.categorico(linhas, "plano")
out r["colunas"]
cycle l in r["linhas"]:
    out l`, lang: 'df' },
  {"p": "Por que não `basico = 1, pro = 2, familia = 3`? Porque isso inventaria uma ordem e uma distância que não existem: o modelo concluiria que \"família\" é \"pro\" mais um, e que a distância entre básico e família é o dobro da entre básico e pro."},
  {"h2": "Um primeiro modelo: a baseline"},
  {"p": "Antes de qualquer algoritmo, calcule a **baseline**: o acerto de quem sempre chuta a classe mais comum **do treino** (escolhê-la olhando o teste já seria espiar). Um modelo que não a supera não aprendeu nada, por mais sofisticado que seja."},
  { code: `adopt ./dados as D
adopt Arcane.Cortex as ML

linhas := D.clientes(600, 7)
treino, teste := ML.dividir(linhas, 0.25, 42, "cancelou")
reais := [l["cancelou"] cycle l in treino]
sim := len([r cycle r in reais given r is "sim"])
comum := "sim" given sim bigger len(reais) - sim otherwise "nao"

no_teste := [l["cancelou"] cycle l in teste]
chute := [comum] * len(no_teste)
out $"classe mais comum no treino: '{comum}'"
out $"baseline (sempre '{comum}'): {ML.acuracia(no_teste, chute):.3f}"`, lang: 'df' },
  {"h2": "Regressão logística"},
  {"p": "A **regressão logística** é o modelo de classificação mais usado em negócios, porque é rápido, raramente se ajusta demais e **se explica**: cada atributo ganha um peso, e o sinal do peso diz para que lado ele empurra a previsão."},
  { code: `adopt ./dados as D
adopt Arcane.Cortex as ML

base := ML.categorico(D.clientes(600, 7), "plano")
colunas := ["meses", "chamados", "uso"] + base["colunas"]
treino, teste := ML.dividir(base["linhas"], 0.25, 42, "cancelou")

escala := ML.escalonar(treino, ["meses", "chamados", "uso"])
treino := ML.aplicar_escala(treino, escala)
teste := ML.aplicar_escala(teste, escala)

modelo := ML.logistica(treino, "cancelou", colunas, 400, 0.1)
r := ML.avaliar(modelo, teste)
out $"acurácia: {r["acuracia"]}   F1: {r["f1"]}"
out ML.matriz(modelo, teste)
out ML.resumo(modelo)`, lang: 'df' },
  {"p": "O modelo acerta 80,7% contra 74,7% da baseline, e o `resumo` mostra o que ele aprendeu. Os **coeficientes** têm os sinais da regra que gerou os dados, sem que ninguém a tenha dito: mais meses de casa e mais uso **diminuem** a chance de cancelar (coeficientes negativos), mais chamados e o plano básico a **aumentam**. Como as colunas numéricas foram escalonadas, os tamanhos dos coeficientes são comparáveis entre si: tempo de casa e uso pesam mais que os chamados."},
  {"p": "Dois detalhes do código são obrigatórios, e é por isso que o `Cortex` os torna fáceis:"},
  {"list": ["**Escalonar.** `meses` vai de 1 a 48 e `uso` de 0 a 1. Sem escala, o atributo de números grandes domina a conta, e o treino demora mais ou não converge. `escalonar` calcula a média e o desvio **no treino**, e `aplicar_escala` usa **a mesma** escala no teste. Calcular a escala com o teste junto vazaria informação do teste para o treino, um erro chamado **vazamento de dados** (*data leakage*), que produz métricas lindas e modelos que falham em produção.", "**Medir no teste.** `avaliar` recebe o modelo e os exemplos que ele não viu."]},
  {"h3": "Ler a matriz de confusão"},
  {"p": "A acurácia sozinha engana quando as classes são desbalanceadas. A **matriz de confusão** mostra onde o modelo erra: quantos que cancelaram ele deixou escapar (falsos negativos) e quantos que ficariam ele marcou como risco (falsos positivos). Dela saem duas medidas:"},
  {"list": ["**Precisão**: dos que o modelo disse \"vai cancelar\", quantos cancelaram. Importa quando agir custa caro (um desconto dado a quem ficaria de qualquer jeito).", "**Revocação** (*recall*): dos que cancelaram, quantos o modelo pegou. Importa quando perder um caso custa caro (um cliente grande que sai sem ninguém tentar segurá-lo)."]},
  {"p": "O **F1** é a média harmônica das duas, e é a medida resumida mais útil quando as classes não são equilibradas."},
  {"p": "A matriz deste modelo mostra o seu ponto fraco. Dos 38 clientes do teste que cancelaram, ele pegou 18: menos da metade. A acurácia alta vem sobretudo de acertar os que ficam, que são a maioria. Se a empresa vai ligar para os clientes em risco, essa revocação de 47% significa deixar escapar metade deles, e a pergunta de negócio (quanto custa uma ligação a mais, quanto custa um cliente perdido) é que decide se vale a pena trocar precisão por revocação, por exemplo agindo a partir de uma probabilidade menor que 50%."},
  {"h2": "Árvores e florestas"},
  {"p": "Uma **árvore de decisão** aprende uma sequência de perguntas (\"chamados maior que 3? uso menor que 0,4?\") que leva cada exemplo a uma folha com a resposta. É o modelo mais fácil de explicar para quem não é técnico. Uma **floresta aleatória** treina muitas árvores, cada uma vendo uma amostra diferente dos dados e dos atributos, e decide por votação: perde em legibilidade e ganha muito em estabilidade."},
  { code: `adopt ./dados as D
adopt Arcane.Cortex as ML

base := ML.categorico(D.clientes(600, 7), "plano")
colunas := ["meses", "chamados", "uso"] + base["colunas"]
treino, teste := ML.dividir(base["linhas"], 0.25, 42, "cancelou")

arvore := ML.arvore(treino, "cancelou", colunas, 4)
floresta := ML.floresta(treino, "cancelou", colunas, 40, 6)
modelos := [["árvore (profundidade 4)", arvore],
            ["floresta (40 árvores)", floresta]]
cycle par in modelos:
    r := ML.avaliar(par[1], teste)
    out $"{par[0]:<25} acurácia {r["acuracia"]}   F1 {r["f1"]}"
out "o que a floresta mais usa para decidir:"
out ML.importancia(floresta)`, lang: 'df' },
  {"p": "A **importância** dos atributos é o que transforma o modelo em informação de negócio: ela diz que sinais pesam mais. Aqui, uso e tempo de casa vêm antes dos chamados, e o tipo de plano pesa pouco. É também a primeira coisa a conferir quando um modelo vai \"bem demais\": se o atributo mais importante for algo que só se conhece **depois** do cancelamento (como \"data de encerramento da conta\"), o modelo está trapaceando."},
  {"h2": "Sobreajuste: decorar não é aprender"},
  {"p": "Uma árvore sem limite de profundidade consegue separar perfeitamente o treino, decorando cada exemplo, ruído incluído. O sintoma do **sobreajuste** (*overfitting*) é a distância entre o acerto no treino e no teste:"},
  { code: `adopt ./dados as D
adopt Arcane.Cortex as ML

base := ML.categorico(D.clientes(600, 7), "plano")
colunas := ["meses", "chamados", "uso"] + base["colunas"]
treino, teste := ML.dividir(base["linhas"], 0.25, 42, "cancelou")

out "profundidade   treino   teste"
cycle p in [1, 2, 4, 8, 16]:
    m := ML.arvore(treino, "cancelou", colunas, p, 1)
    no_treino := ML.avaliar(m, treino)["acuracia"]
    no_teste := ML.avaliar(m, teste)["acuracia"]
    out $"{p:>11}   {no_treino:.3f}    {no_teste:.3f}"`, lang: 'df' },
  {"p": "Com profundidade 1 o modelo é simples demais (**subajuste**): acerta o mesmo que a baseline, nos dois conjuntos. Com profundidade 16 ele **decora** o treino (100% de acerto) e o teste piora. O ponto bom fica no meio, e ele não se descobre olhando o treino: só o teste (ou, melhor, a validação cruzada) o revela."},
  {"h2": "Validação cruzada"},
  {"p": "Um único corte treino/teste depende da sorte do sorteio: com outra semente, a acurácia muda alguns pontos. A **validação cruzada** divide os dados em `k` partes, treina `k` vezes, cada vez testando numa parte diferente, e devolve a média **e o desvio**:"},
  { code: `adopt ./dados as D
adopt Arcane.Cortex as ML

base := ML.categorico(D.clientes(600, 7), "plano")
colunas := ["meses", "chamados", "uso"] + base["colunas"]
cycle especie in ["arvore", "floresta", "vizinhos"]:
    linhas := base["linhas"]
    r := ML.validacao_cruzada(linhas, "cancelou", colunas, especie, 5)
    out $"{especie:<9} média {r["media"]:.3f} ± {r["desvio"]:.3f}"`, lang: 'df' },
  {"p": "O desvio é tão importante quanto a média: uma diferença entre dois modelos menor que o desvio não é diferença. Escolher o modelo pela validação cruzada, e só no fim medir uma única vez no teste guardado, é o protocolo correto."},
  {"h2": "Regressão: prever um número"},
  {"p": "Quando o alvo é um número, o problema é de **regressão**. A regressão linear múltipla do `Cortex` resolve os mínimos quadrados a página [Álgebra linear](/docs/matematica/algebra-linear) com quantos atributos houver, e `ML.erro` devolve as três medidas de erro usuais:"},
  {"list": ["**MAE** (erro absoluto médio): quanto o modelo erra, em média, na unidade do alvo. É a mais fácil de comunicar.", "**RMSE** (raiz do erro quadrático médio): pune mais os erros grandes.", "**R²**: a fração da variação do alvo que o modelo explica."]},
  { code: `adopt Arcane.Cortex as ML
adopt Arcane.Math as M

// imóveis: o preço (milhares) depende da área, dos quartos e da idade
M.random.seed(3)
imoveis := []
cycle i from 1 to 300:
    area := randint(35, 180)
    quartos := randint(1, 4)
    idade := randint(0, 40)
    ruido := M.random.gauss(0, 25)
    preco := 2.8 * area + 25 * quartos - 1.5 * idade + 60 + ruido
    imoveis.append({"area": area, "quartos": quartos, "idade": idade,
                    "preco": round(preco, 1)})

treino, teste := ML.dividir(imoveis, 0.25, 42)
modelo := ML.linear(treino, "preco", ["area", "quartos", "idade"])
out ML.resumo(modelo)["coeficientes"]
reais := [l["preco"] cycle l in teste]
previstos := ML.prever(modelo, teste)
out ML.erro(reais, previstos)
novo := {"area": 90, "quartos": 3, "idade": 10}
previsto := ML.prever_um(modelo, novo)
out $"um imóvel de 90 m², 3 quartos, 10 anos: R$ {previsto:.0f} mil"`, lang: 'df' },
  {"p": "Os coeficientes do modelo recuperam a regra que gerou os dados (2,8 por metro quadrado, 25 por quarto, -1,5 por ano), e o MAE fica perto do ruído que foi somado: o modelo aprendeu tudo o que havia para aprender, e o que sobra é o acaso, que nenhum modelo prevê."},
  {"h2": "Agrupamento: k-médias"},
  {"p": "Sem alvo, o aprendizado é **não supervisionado**: o algoritmo procura estrutura nos dados. O **k-médias** divide os exemplos em `k` grupos, cada um em torno de um centro, minimizando a distância de cada ponto ao seu centro. É a ferramenta usual de segmentação."},
  { code: `adopt Arcane.Cortex as ML
adopt Arcane.Math as M

// clientes descritos por gasto mensal e visitas por mês, com três perfis
M.random.seed(9)
pontos := []
cycle perfil in [[50.0, 2.0], [220.0, 4.0], [120.0, 12.0]]:
    cycle i from 1 to 40:
        pontos.append({"gasto": perfil[0] + M.random.gauss(0, 15),
                       "visitas": perfil[1] + M.random.gauss(0, 1.2)})

escala := ML.escalonar(pontos, ["gasto", "visitas"])
padronizados := ML.aplicar_escala(pontos, escala)
resultado := ML.kmedias(padronizados, ["gasto", "visitas"], 3)
grupos := resultado["grupos"]          // o grupo de cada ponto, na ordem

cycle g in sorted(unique(grupos)):
    membros := [p cycle p, gg in zip(pontos, grupos) given gg is g]
    gasto := sum([m["gasto"] cycle m in membros]) / len(membros)
    visitas := sum([m["visitas"] cycle m in membros]) / len(membros)
    out $"grupo {g}: {len(membros)} clientes, gasto R$ {gasto:.0f}, " +
        $"{visitas:.1f} visitas/mês"`, lang: 'df' },
  {"p": "O `kmedias` não devolve um modelo, e sim o resultado do agrupamento: o grupo de cada ponto (`\"grupos\"`), os centros, o tamanho de cada grupo e a **inércia** (a soma das distâncias ao quadrado de cada ponto ao seu centro, que mede o quanto os grupos são compactos). O algoritmo reencontrou os três perfis sem que ninguém dissesse quais eram: o que gasta pouco e vem pouco, o que gasta muito em poucas visitas e o frequentador de gasto médio. O trabalho humano começa aqui: dar nome aos grupos e decidir o que fazer com cada um. A escala é obrigatória também no agrupamento: sem ela, o gasto (na casa das centenas) dominaria a distância, e as visitas seriam ignoradas."},
  {"h2": "Classificar texto"},
  {"p": "O `Cortex` traz um classificador de **Naive Bayes** para texto, o modelo clássico de filtros de spam: ele conta que palavras aparecem em cada classe e usa essas frequências para decidir."},
  { code: `adopt Arcane.Cortex as ML

mensagens := [
    {"texto": "meu pedido não chegou e ninguém responde",
     "tipo": "reclamacao"},
    {"texto": "produto veio quebrado quero devolver", "tipo": "reclamacao"},
    {"texto": "atraso de novo na entrega péssimo", "tipo": "reclamacao"},
    {"texto": "cobrança em dobro no cartão quero estorno",
     "tipo": "reclamacao"},
    {"texto": "adorei o café chegou rápido parabéns", "tipo": "elogio"},
    {"texto": "atendimento excelente muito obrigado", "tipo": "elogio"},
    {"texto": "produto de ótima qualidade voltarei a comprar",
     "tipo": "elogio"},
    {"texto": "entrega rápida e embalagem caprichada", "tipo": "elogio"},
    {"texto": "qual o prazo de entrega para recife", "tipo": "duvida"},
    {"texto": "vocês aceitam pix ou só cartão", "tipo": "duvida"},
    {"texto": "como faço para trocar o endereço", "tipo": "duvida"},
    {"texto": "tem café sem cafeína disponível", "tipo": "duvida"},
]
frases := ["a entrega atrasou e o produto veio quebrado",
           "muito obrigado adorei a embalagem",
           "qual o prazo para olinda"]

modelo := ML.bayes_texto(mensagens, "tipo", "texto")
out "com todas as palavras:"
cycle f in frases:
    out $"  {f:<44} -> {ML.prever_um(modelo, {"texto": f})}"

// palavras vazias: aparecem em qualquer frase e não dizem nada do tipo
steady VAZIAS := {"a", "o", "e", "de", "do", "da", "no", "na", "em",
                  "ou", "para", "que", "meu", "só"}
action limpar(texto: String) -> String:
    palavras := texto.lower().split(" ")
    yield " ".join([p cycle p in palavras given p not in VAZIAS])

limpas := [m with {"texto": limpar(m["texto"])} cycle m in mensagens]
modelo := ML.bayes_texto(limpas, "tipo", "texto")
out "sem as palavras vazias:"
cycle f in frases:
    out $"  {f:<44} -> {ML.prever_um(modelo, {"texto": limpar(f)})}"`, lang: 'df' },
  {"p": "A primeira frase sai errada com todas as palavras, e a conta explica por quê. Ela tem cinco palavras em comum com as reclamações (\"entrega\", \"e\", \"produto\", \"veio\", \"quebrado\") e cinco com os elogios (\"a\", \"entrega\", \"e\", \"o\", \"produto\"): empate. Quem desempata é o tamanho de cada classe, e os elogios, com menos palavras no total, dão a cada palavra uma probabilidade um pouco maior. Os artigos \"a\" e \"o\", que nada dizem sobre o tipo da mensagem, decidiram a classificação."},
  {"p": "Tirar as **palavras vazias** (*stopwords*) antes de treinar e de prever resolve, e é o primeiro passo de qualquer trabalho com texto. Doze exemplos não fazem um classificador de produção, mas o mecanismo é o mesmo de um com doze mil: é assim que uma caixa de entrada de suporte pode ser triada automaticamente, mandando as reclamações para o topo."},
  {"h2": "Guardar e reusar o modelo"},
  {"p": "Treinar é caro; prever é barato. O modelo treinado se grava em JSON (um formato legível, que se versiona e se audita, ao contrário do *pickle* do Python, que pode executar código ao ser lido) e se carrega no programa que vai usá-lo:"},
  { code: `adopt ./dados as D
adopt Arcane.Cortex as ML
adopt Arcane.IO as IO

base := ML.categorico(D.clientes(600, 7), "plano")
colunas := ["meses", "chamados", "uso"] + base["colunas"]
modelo := ML.floresta(base["linhas"], "cancelou", colunas, 20, 6)
ML.salvar(modelo, "churn.json")
out $"modelo gravado: {IO.size("churn.json")} bytes"

recuperado := ML.carregar("churn.json")
cliente := {"meses": 3, "chamados": 5, "uso": 0.1,
            "plano_basico": 1, "plano_pro": 0, "plano_familia": 0}
out $"previsão: {ML.prever_um(recuperado, cliente)}"
out $"confiança: {ML.probabilidade(recuperado, cliente)}"`, lang: 'df' },
  {"h2": "Responsabilidade"},
  {"p": "Um modelo aprende os padrões dos dados, **inclusive os injustos**. Se os dados históricos de crédito refletem uma discriminação passada, o modelo a reproduz, agora com aparência de objetividade. Quatro práticas mínimas para quem coloca um modelo em uso:"},
  {"list": ["**Saiba o que entra.** Atributos como gênero, raça, CEP (que muitas vezes é um substituto de renda e raça) exigem justificativa e, na maioria dos usos, devem ficar de fora.", "**Meça por grupo.** A acurácia geral pode esconder um modelo que erra muito mais para um grupo do que para outro.", "**Explique.** Prefira modelos que se leem quando a decisão afeta pessoas; a LGPD dá ao titular o direito de pedir revisão de decisões automatizadas.", "**Monitore.** O mundo muda e o modelo envelhece. Compare as previsões com o que de fato aconteceu, mês a mês, e retreine quando a distância crescer."]},
  {"h2": "Resumo"},
  {"list": ["Classificação prevê categorias; regressão, números; agrupamento acha estrutura sem alvo.", "**Separe o teste antes de tudo**, e meça só nele; compare sempre com a **baseline**.", "Categorias viram colunas **one-hot**; números de escalas diferentes precisam da **mesma escala** no treino e no teste.", "A acurácia engana com classes desbalanceadas: leia a **matriz de confusão**, a precisão, a revocação e o F1.", "**Sobreajuste** é a distância entre treino e teste; a **validação cruzada** escolhe a complexidade.", "MAE, RMSE e R² medem regressão; **k-médias** segmenta; **Naive Bayes** classifica texto.", "Modelos se guardam em JSON e se **monitoram**; e reproduzem os vieses dos dados se ninguém medir."]},
  {"h2": "Exercícios"},
  {"list": ["Treine a regressão logística sem escalonar os atributos e compare o resultado com o desta página. O que muda, e por quê?", "Encontre, pela validação cruzada, a melhor profundidade de árvore para os dados de cancelamento entre 2 e 10.", "Acrescente ao gerador de dados um atributo inútil (um número aleatório) e confira que a importância dele na floresta fica perto de zero.", "No problema dos imóveis, retire o atributo `quartos` e meça quanto o MAE piora.", "Rode o k-médias com `k` de 2 a 6 e use `Arcane.Analytics.silhouette_score` para escolher o melhor número de grupos."]},
  {"callout": {"tipo": "dica", "titulo": "Esta página é um capítulo do livro", "texto": "O texto e os exemplos vêm do livro *DataForge: a linguagem de programação*, Parte V. Lá, cada programa foi executado durante a composição, e a saída impressa é a real."}},
];

const headings = [{ id: 'o-vocabulario', text: "O vocabulário", level: 2 as const }, { id: 'os-dados-da-pagina', text: "Os dados da página", level: 2 as const }, { id: 'a-regra-de-ouro-separar-antes-de-olhar', text: "A regra de ouro: separar antes de olhar", level: 2 as const }, { id: 'atributos-de-texto-viram-numeros', text: "Atributos de texto viram números", level: 2 as const }, { id: 'um-primeiro-modelo-a-baseline', text: "Um primeiro modelo: a baseline", level: 2 as const }, { id: 'regressao-logistica', text: "Regressão logística", level: 2 as const }, { id: 'ler-a-matriz-de-confusao', text: "Ler a matriz de confusão", level: 3 as const }, { id: 'arvores-e-florestas', text: "Árvores e florestas", level: 2 as const }, { id: 'sobreajuste-decorar-nao-e-aprender', text: "Sobreajuste: decorar não é aprender", level: 2 as const }, { id: 'validacao-cruzada', text: "Validação cruzada", level: 2 as const }, { id: 'regressao-prever-um-numero', text: "Regressão: prever um número", level: 2 as const }, { id: 'agrupamento-k-medias', text: "Agrupamento: k-médias", level: 2 as const }, { id: 'classificar-texto', text: "Classificar texto", level: 2 as const }, { id: 'guardar-e-reusar-o-modelo', text: "Guardar e reusar o modelo", level: 2 as const }, { id: 'responsabilidade', text: "Responsabilidade", level: 2 as const }, { id: 'resumo', text: "Resumo", level: 2 as const }, { id: 'exercicios', text: "Exercícios", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Aprendizado de máquina"}
      description={"Classificação, regressão e agrupamento com o Cortex: baseline, escala, matriz de confusão, sobreajuste e validação."}
      href={"/docs/dados/aprendizado-de-maquina"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
