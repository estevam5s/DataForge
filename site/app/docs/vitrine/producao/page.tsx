// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/vitrine.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Produção",
  description: "Subir, recarregar ao salvar, observar, estender com plugins e o que colocar na frente.",
};

const blocos: Bloco[] = [
  {"h2": "A linha de comando"},
  { code: `dataforge vitrine new meupainel   # cria o projeto
dataforge vitrine dev             # sobe recarregando ao salvar
dataforge vitrine run             # sobe, sem recarregar
dataforge vitrine doctor          # diz por que ela não sobe

dataforge vitrine dev --porta=8600 --host=0.0.0.0`, lang: 'bash' },
  {"p": "Sem argumento, ele procura `main.df`, `app.df`, `painel.df` e `src/main.df`, nessa ordem, e depois a entrada do `forge.toml`. A porta e o host da linha de comando **vencem** o que está escrito no arquivo — é o que permite trocar a porta sem editar o programa."},
  {"p": "Os exemplos desta página partem do contexto abaixo: dados de exemplo, um banco com a tabela de pedidos e o app. Cada bloco depois dele é o corpo de uma página."},
  { code: `// O contexto dos exemplos desta página: dados de exemplo, um banco com
// a tabela de pedidos e o app com duas páginas. Os blocos abaixo são o
// CORPO de uma página — num projeto, cada um mora numa 'action'.
adopt Arcane.Vitrine as V
adopt Arcane.Database as DB
adopt Arcane.IO as IO

linhas := [{"mes": "jan", "receita": 120.0}, {"mes": "fev", "receita": 98.5}]
movimento := [{"mes": "jan", "receitas": 120.0, "despesas": 80.0},
              {"mes": "fev", "receitas": 98.5, "despesas": 91.0}]
mes_a_mes := [{"mes": "jan", "receita": 120.0, "despesa": 80.0, "margem": 33.3},
              {"mes": "fev", "receita": 98.5, "despesa": 91.0, "margem": 7.6}]
pedidos := [{"cliente": "Ana", "total": 450.0, "margem": 22, "situacao": "pago"},
            {"cliente": "Rui", "total": 80.0, "margem": 6, "situacao": "aberto"}]
precos := [{"produto": "Café", "preco": 18.0}, {"produto": "Leite", "preco": 6.5}]
clientes := [{"id": 1, "nome": "Ana"}, {"id": 2, "nome": "Rui"}]
muitos := [$"item {n}" cycle n in range(1, 31)]
consulta_sql := "SELECT mes, SUM(total) FROM pedidos GROUP BY mes"
mes := "2026-09"

// o arquivo que 'V.conexao' abre
IO.mkdir("dados")
db := DB.connect("dados/vendas.db")
DB.execute(db, "CREATE TABLE IF NOT EXISTS pedidos (mes TEXT, total REAL)")
DB.execute(db, "INSERT INTO pedidos VALUES ('2026-09', 450.0)")

blueprint BancoDeExemplo:
    action executar(sql, parametros):
        yield 1
Banco := spawn BancoDeExemplo()

action inicio():
    V.titulo("Início")

action produto():
    V.titulo($"Produto {V.parametro("id")}")

app := V.app("Painel")
V.pagina("/", inicio, titulo := "Início")
V.pagina("/produto/:id", produto, oculta := yes)`, lang: 'df', title: `contexto desta página` },
  {"p": "O `doctor` responde as perguntas de quem está vendo uma tela em branco, da causa mais provável para a menos: o módulo carrega, o Kiln está lá, existe um arquivo que sobe, ele compila, ele adota a Vitrine, ele chama `V.subir`, a porta está livre."},
  {"callout": {"tipo": "nota", "titulo": "Não há `build` nem `deploy`", "texto": "Não existe etapa de build numa aplicação Vitrine: sem bundler, sem transpilação, sem `node_modules` — o que roda é o próprio `.df`. E `deploy` seria inventar uma opinião sobre Docker, systemd ou nuvem que o projeto não tem. Os dois comandos existem só para **explicar isso** a quem veio de outro framework, em vez de responder \"comando desconhecido\"."}},
  {"p": "Para distribuir o projeto, `dataforge pack`."},
  {"h2": "Subir"},
  { code: `V.rodar(painel, porta := 8501)                 // uma página
V.subir(porta := 8501, recarregar := yes)      // com hot reload
porta := V.servir(0)                            // em segundo plano
V.parar_servidor()`, lang: 'df' },
  {"p": "`V.servir(0)` deixa o sistema escolher a porta e devolve qual foi — é o que torna um teste de integração independente de porta ocupada."},
  {"h2": "Hot reload"},
  {"p": "Com `recarregar := yes`, salvar um `.df` do projeto **reinicia o processo**. Reiniciar, e não recarregar o módulo: o estado de um módulo recarregado pela metade produz erros que não existem no código, e depurar isso custa mais do que o segundo do reinício."},
  {"h2": "Configuração"},
  { code: `adopt Arcane.Vitrine as V

V.app("Painel",
      icone := "📊",
      descricao := "Vendas da Forja Ltda.",
      tema := "escuro",
      producao := yes,
      validade_sessao := 1800,
      limite_upload := 4194304)

V.configurar("atualizar_a_cada", 30)`, lang: 'df' },
  {"table": {"head": ["Chave", "Faz"], "rows": [["`titulo` · `icone` · `descricao`", "aba do navegador e metadados"], ["`tema`", "`\"claro\"`, `\"escuro\"` ou um vault de cores"], ["`modo_tema`", "`\"automatico\"` segue o sistema de quem abre"], ["`producao`", "esconde o detalhe do erro e o diagnóstico"], ["`validade_sessao`", "segundos até a sessão ociosa sair da memória"], ["`limite_upload`", "bytes por arquivo enviado"], ["`atualizar_a_cada`", "segundos entre recargas automáticas"], ["`css` · `javascript`", "o seu, injetado na página"], ["`manifesto`", "serve um manifesto PWA em `/__vitrine__/manifesto.json`"], ["`https`", "marca o cookie de sessão como `Secure`"]]}},
  {"h3": "Tema"},
  { code: `V.configurar("tema", {
    "primaria": "#0F62FE",
    "raio": "4px",
    "largura": "1400px"
})`, lang: 'df' },
  {"p": "Um tema é um vault de variáveis CSS. Mudar a cor primária muda o botão, o link, o foco, a borda do campo e a primeira série do gráfico ao mesmo tempo — e não em nove lugares. Um tema parcial completa o que falta a partir do claro **e** do escuro, para que quem trocou a primária não perca o modo escuro por isso."},
  {"h2": "Observabilidade"},
  { code: `V.registrar("consulta lenta", "aviso", {"ms": 1840})
V.logs(50, "erro")
V.metricas()      // execuções, erros, média em ms, sessões, cache
V.saude()         // o que um balanceador pergunta`, lang: 'df' },
  {"p": "Duas rotas vêm prontas: `GET /__vitrine__/saude` e `GET /__vitrine__/metricas`. O log em memória tem teto de 2 000 linhas — sem teto, ele é um vazamento que só aparece depois de semanas no ar."},
  {"h2": "Middleware"},
  { code: `adopt Arcane.Vitrine as V

action so_de_dia(ctx):
    given Time.hora() bigger 22:
        V.aviso("O painel está fechado à noite.")
        yield no                  // 'no' interrompe a página
    yield yes

V.antes(so_de_dia)`, lang: 'df' },
  {"p": "`V.antes` roda antes de toda página e pode interromper; `V.depois` recebe o contexto já montado. Para middleware de **HTTP** — CORS, limite de taxa, compressão —, use o do Kiln sobre `V.montar()`."},
  {"h2": "Trabalho fora do pedido"},
  { code: `V.tarefa(enviar_email, destinatario)    // roda numa thread, não espera
V.agendar(recalcular_totais, 3600)      // de hora em hora`, lang: 'df' },
  {"p": "`V.tarefa` é para o que a página não vai mostrar agora. Para um resultado que a página precisa, `Arcane.Async`, que tem `await`. O primeiro disparo de `V.agendar` é depois do primeiro intervalo — agendar algo \"a cada hora\" não deveria fazê-lo agora e de novo em uma hora."},
  {"h2": "Plugins"},
  { code: `adopt Arcane.Vitrine as V

action tema_da_empresa(app):
    app.configurar("tema", {"primaria": "#7B1FA2"})
    app.configurar("css", ".v-titulo { letter-spacing: -.03em }")

V.plugin("tema-empresa", tema_da_empresa)`, lang: 'df' },
  {"p": "Um plugin é uma ação que recebe a aplicação e acrescenta algo. Registrar duas vezes o mesmo nome é **erro**, e não substituição silenciosa: quase sempre é um `adopt` duplicado, e descobrir isso por um comportamento que sumiu é caro."},
  {"h2": "O que colocar na frente"},
  {"callout": {"tipo": "atencao", "titulo": "Em produção pública, ponha um nginx ou Caddy na frente", "texto": "A Vitrine roda sobre o Kiln, que fala HTTPS e HTTP/2 (`Kiln.https`). Num serviço público, o proxy faz o trabalho de borda — renovar o certificado, comprimir, servir estáticos e conter abuso —, e a Vitrine cuida da aplicação."}},
  {"h3": "Mais de um processo: a sessão num lugar comum"},
  {"p": "Por padrão a sessão vive **na memória do processo**. Com dois processos atrás de um balanceador, o segundo pedido da mesma pessoa cai numa memória que nunca a viu: o contador volta a 1 e o login \"cai\". Dê às sessões um lugar que todos os processos veem:"},
  { code: `adopt Arcane.Vitrine as V

V.app("Painel", sessoes_em := V.sessoes_em_banco("/dados/sessoes.db"))
// ou: V.sessoes_em_arquivos("/dados/sessoes")`, lang: 'df', title: `precisa do volume /dados do contêiner` },
  {"p": "A página continua falando com um dicionário: a sessão é aberta no começo do pedido e gravada **uma vez**, no fim, só com o que mudou — inclusive `itens.append(x)`, que não passa por `definir`. A gravação é **por chave**: duas abas mexendo em chaves diferentes não apagam uma à outra; na mesma chave, vence a última."},
  {"table": {"head": ["Armazém", "Quem vê"], "rows": [["o padrão", "este processo"], ["`V.sessoes_em_banco(caminho)`", "todo processo que abre o mesmo SQLite — aceita também a conexão do `Arcane.Database`"], ["`V.sessoes_em_arquivos(pasta)`", "todo processo que vê a mesma pasta"], ["um blueprint com `carregar`, `gravar` e `apagar`", "o que ele decidir: Redis, Postgres…"]]}},
  {"callout": {"tipo": "atencao", "titulo": "O que atravessa processo", "texto": "Número, texto, lógico, `void`, `Cluster`, `Vault`, `Set`, bytes e `Decimal`. Um record ou uma instância é recusado **na página**, com a chave e o tipo — guarde os campos num vault. E um id que o armazém não conhece vira uma sessão **nova**, com id sorteado: aceitar o id que o cliente inventou é fixação de sessão."}},
  {"h2": "Atualização automática"},
  { code: `action acompanhar():
    V.atualizar_a_cada(15)
    V.metrica("Fila", tamanho_da_fila())`, lang: 'df' },
  {"p": "A página se recarrega sozinha nesse intervalo — e **não** quando a aba está escondida, porque cobrar do servidor por uma página que ninguém está vendo é desperdício puro."},
  {"p": "É o \"tempo real\" do framework, e ele é por pergunta e não por empurrão. O Kiln **tem** WebSocket e SSE ([/docs/kiln/tempo-real](/docs/kiln/tempo-real)) — a Vitrine é que não os usa: o modelo dela é reexecutar o programa inteiro, e empurrar um pedaço de tela exigiria saber qual pedaço mudou, que é exatamente o que este framework existe para não precisar saber."},
  {"p": "Para um painel que muda a cada segundos, perguntar é suficiente e não quebra atrás de proxy nenhum. Para um fluxo de eventos contínuo — cotação, log ao vivo, progresso de um trabalho longo — é o Kiln direto que serve."},
];

const headings = [{ id: 'a-linha-de-comando', text: "A linha de comando", level: 2 as const }, { id: 'subir', text: "Subir", level: 2 as const }, { id: 'hot-reload', text: "Hot reload", level: 2 as const }, { id: 'configuracao', text: "Configuração", level: 2 as const }, { id: 'tema', text: "Tema", level: 3 as const }, { id: 'observabilidade', text: "Observabilidade", level: 2 as const }, { id: 'middleware', text: "Middleware", level: 2 as const }, { id: 'trabalho-fora-do-pedido', text: "Trabalho fora do pedido", level: 2 as const }, { id: 'plugins', text: "Plugins", level: 2 as const }, { id: 'o-que-colocar-na-frente', text: "O que colocar na frente", level: 2 as const }, { id: 'mais-de-um-processo-a-sessao-num-lugar-comum', text: "Mais de um processo: a sessão num lugar comum", level: 3 as const }, { id: 'atualizacao-automatica', text: "Atualização automática", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Produção"}
      description={"Subir, recarregar ao salvar, observar, estender com plugins e o que colocar na frente."}
      href={"/docs/vitrine/producao"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
