// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/telegram.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Testar um bot sem rede",
  description: "A sonda injeta updates e devolve o que o bot teria enviado — sem token, sem celular.",
};

const blocos: Bloco[] = [
  {"p": "Um bot que só pode ser testado conversando com ele no celular **não tem teste**: não roda no CI, não repete, e não diz o que quebrou."},
  {"p": "Os exemplos desta página partem do contexto abaixo: o app do bot, com o token de exemplo, e o que os tratadores chamam. Nada sai para a rede antes de `app.rodar()`."},
  { code: `// O contexto dos exemplos desta página: o app do bot e o que os
// tratadores chamam. O token é o de exemplo — nada sai para a rede antes
// de 'app.rodar()', e 'Tg.testar(app)' conversa com ele sem token nenhum.
adopt Arcane.Telegram as Tg
adopt Arcane.Logging as Log

token := "123456:AAHexemplo"
app := Tg.app(token)

action salvar(nome, email):
    out $"salvo: {nome} <{email}>"

action assinante(_id):
    yield yes

action resultados_de(_texto):
    yield []

action consulta_demorada():
    yield [12, 7, 30]

action resumo(dados):
    yield $"{len(dados)} itens, total {sum(dados)}"`, lang: 'df', title: `contexto desta página` },
  { code: `adopt Arcane.Telegram as Tg
adopt Arcane.Test as T

action test_o_start_cumprimenta_pelo_nome():
    t := Tg.testar(meu_bot())
    t.comando("start")
    T.assert_true("Ana" in t.ultima())

action test_o_botao_edita_a_mensagem():
    t := Tg.testar(meu_bot())
    t.clicar("ajuda")
    T.assert_eq(t.quantas("answerCallbackQuery"), 1)`, lang: 'df' },
  {"h2": "O que a sonda faz"},
  {"table": {"head": ["Agir", "Perguntar"], "rows": [["`t.mandar(texto)`", "`t.ultima()` — a última mensagem enviada"], ["`t.comando(nome, ...)`", "`t.respostas()` — todas elas"], ["`t.clicar(dados)`", "`t.disse(trecho)` — se alguma contém o trecho"], ["`t.enviar_foto()` · `t.enviar_documento()`", "`t.ultimo_teclado()`"], ["`t.consultar(texto)`", "`t.chamadas(metodo)` · `t.quantas(metodo)`"], ["`t.entrar()`", "`t.estado(chave)` · `t.falhou()` · `t.falhas()`"]]}},
  {"p": "O dublê aceita **qualquer** método que ele não conheça, anotando a chamada em vez de estourar um erro: um dublê que precisa acompanhar cada método novo do cliente envelhece no primeiro recurso acrescentado."},
  {"h2": "Testar uma conversa inteira"},
  { code: `action test_o_cadastro_valida_o_email():
    t := Tg.testar(meu_bot())
    t.comando("cadastro")
    t.mandar("Ana")
    t.mandar("sem arroba")
    T.assert_true("invalido" in t.ultima())
    t.mandar("ana@exemplo.br")
    T.assert_true(t.disse("Pronto"))
    T.assert_eq(t.estado("__conversa__"), void)`, lang: 'df' },
];

const headings = [{ id: 'o-que-a-sonda-faz', text: "O que a sonda faz", level: 2 as const }, { id: 'testar-uma-conversa-inteira', text: "Testar uma conversa inteira", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Testar um bot sem rede"}
      description={"A sonda injeta updates e devolve o que o bot teria enviado — sem token, sem celular."}
      href={"/docs/telegram/testes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
