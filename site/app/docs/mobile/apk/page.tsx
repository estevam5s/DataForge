// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/mobile.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "O APK",
  description: "dataforge mobile apk monta, com o SDK do Android e sem Gradle, um APK assinado que abre o app Brasa publicado.",
};

const blocos: Bloco[] = [
  {"p": "Um app Brasa roda no **servidor** — é uma aplicação Vitrine. O APK é a casca nativa: uma tela cheia com uma WebView que abre o endereço publicado, com ícone, nome, botão voltar do Android e assinatura. É o mesmo modelo das *Trusted Web Activities* que a Play Store aceita."},
  { code: `$ dataforge mobile apk --url=https://tarefas.exemplo.com --nome="Tarefas"
✓ tarefas.apk  (12 KB)
  pacote com.dataforge.tarefas · versão 1.0 · Android 24+ · assinado: sim
  instale com: adb install -r tarefas.apk`, lang: 'bash' },
  {"table": {"head": ["Opção", "Padrão", "O quê"], "rows": [["`--url`", "—", "o endereço do app publicado; **HTTPS** (HTTP só para endereço local de teste)"], ["`--nome`", "App DataForge", "o nome que aparece no celular"], ["`--pacote`", "`com.dataforge.<nome>`", "o identificador Android — dois segmentos ou mais, minúsculos"], ["`--versao` / `--codigo`", "1.0 / 1", "a versão exibida e a que a loja compara"], ["`--cor`", "#E8453C", "a cor do ícone (o mesmo PNG do PWA)"], ["`--chave`", "a de desenvolvimento", "o keystore de publicação; a senha vem de `DATAFORGE_SENHA_DA_CHAVE`"]]}},
  {"h2": "Como ele é montado"},
  {"p": "Com as ferramentas do próprio SDK, na ordem que o Gradle usa por dentro — e sem o Gradle, que baixaria centenas de megabytes na primeira vez:"},
  {"table": {"head": ["Passo", "Ferramenta", "Sai"], "rows": [["a Activity em Java 8", "`javac` contra o `android.jar`", "`.class`"], ["Dalvik", "`d8`", "`classes.dex`"], ["manifesto e ícone", "`aapt2 compile` + `aapt2 link`", "o APK sem código"], ["alinhamento de 4 bytes", "`zipalign`", "exigido para instalar"], ["assinatura v2/v3", "`apksigner`", "o APK final"]]}},
  {"p": "O resultado é conferido no fim: a assinatura pelo `apksigner verify`, e o pacote, a versão, o nome e o SDK mínimo pelo `aapt2 dump badging`. `dataforge mobile doctor` mostra onde achou o SDK, os build-tools, a plataforma e o JDK."},
  {"h2": "A chave"},
  {"p": "Sem `--chave`, o APK é assinado com uma chave de **desenvolvimento**, gerada uma vez em `~/.dataforge/android/`. Ela serve para instalar no seu aparelho; para a Play Store, use a sua, com a senha numa variável de ambiente — a linha de comando fica no histórico do terminal:"},
  { code: `$ export DATAFORGE_SENHA_DA_CHAVE='…'
$ dataforge mobile apk --url=https://tarefas.exemplo.com --nome=Tarefas \\
      --chave=publicacao.keystore --versao=1.2 --codigo=3`, lang: 'bash' },
  {"h2": "O que o APK não é"},
  {"list": ["**Não leva o interpretador.** O programa roda no servidor; sem rede, o app mostra o que o service worker do PWA guardou.", "**Não acessa câmera, GPS ou notificação nativa** pelo DataForge — a WebView alcança o que o navegador alcança.", "**Não recusa HTTP por capricho**: o Android bloqueia texto claro desde a versão 9, e um app que abre `http://` público exporia o tráfego. O comando recusa antes de montar."]},
];

const headings = [{ id: 'como-ele-e-montado', text: "Como ele é montado", level: 2 as const }, { id: 'a-chave', text: "A chave", level: 2 as const }, { id: 'o-que-o-apk-nao-e', text: "O que o APK não é", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"O APK"}
      description={"dataforge mobile apk monta, com o SDK do Android e sem Gradle, um APK assinado que abre o app Brasa publicado."}
      href={"/docs/mobile/apk"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
