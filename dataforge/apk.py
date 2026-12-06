# -*- coding: utf-8 -*-
"""O APK de um app Brasa: a casca Android, montada com o SDK, sem Gradle.

    dataforge mobile apk --url=https://meu-app.exemplo.com --nome="Meu App"

O que é, com honestidade: um app Brasa é um programa DataForge que roda
num SERVIDOR (é uma aplicação Vitrine). O APK é a casca nativa — uma
Activity com uma WebView em tela cheia que abre esse endereço —, o mesmo
modelo das TWAs que a Play Store aceita. O interpretador não vai dentro
do celular: levar o CPython para o Android exigiria python-for-android ou
Chaquopy, e as duas trazem uma cadeia de dependências que a linguagem não
tem.

A montagem usa as ferramentas do próprio SDK, na ordem que o Gradle usa
por dentro:

    javac   a Activity (Java 8, contra o android.jar da plataforma)
    d8      .class → classes.dex
    aapt2   o manifesto e o ícone → o APK sem código
    zip     o classes.dex entra no APK
    zipalign  alinhamento de 4 bytes (exigido para instalar)
    apksigner assinatura v2/v3, com uma chave de desenvolvimento

A chave de desenvolvimento é gerada uma vez em ~/.dataforge/android/.
Para publicar na Play Store, passe a sua: --chave=… --senha-da-chave=…
(a senha vem pela variável de ambiente, nunca pela linha de comando que
fica no histórico — ver 'senha_de_ambiente').
"""

import glob
import os
import shutil
import subprocess
import tempfile
import zipfile

from .errors import RuntimeError_

MIN_SDK = 24      # Android 7.0: 97% dos aparelhos, e a WebView moderna


def _sdk():
    for var in ("ANDROID_HOME", "ANDROID_SDK_ROOT"):
        if os.environ.get(var) and os.path.isdir(os.environ[var]):
            return os.environ[var]
    for pasta in (os.path.expanduser("~/Library/Android/sdk"),
                  os.path.expanduser("~/Android/Sdk"),
                  os.path.expanduser("~/AppData/Local/Android/Sdk")):
        if os.path.isdir(pasta):
            return pasta
    return None


def _maior(padrao):
    achados = sorted(glob.glob(padrao), key=lambda p: [
        int(x) if x.isdigit() else 0
        for x in os.path.basename(p).replace("android-", "").split(".")])
    return achados[-1] if achados else None


def ferramentas():
    """O que a máquina tem para montar o APK — sem levantar.

    Devolve um vault com o caminho de cada ferramenta, ou void no que
    falta: é o que 'dataforge mobile doctor' mostra.
    """
    from .ponte_java import jdk
    sdk = _sdk()
    build = _maior(os.path.join(sdk, "build-tools", "*")) if sdk else None
    plataforma = _maior(os.path.join(sdk, "platforms", "android-*")) if sdk else None
    exe = ".bat" if os.name == "nt" else ""
    java = jdk()
    return {
        "sdk": sdk,
        "build_tools": build,
        "plataforma": plataforma,
        "android_jar": os.path.join(plataforma, "android.jar") if plataforma else None,
        "aapt2": os.path.join(build, "aapt2") if build else None,
        "d8": os.path.join(build, "d8" + exe) if build else None,
        "zipalign": os.path.join(build, "zipalign") if build else None,
        "apksigner": os.path.join(build, "apksigner" + exe) if build else None,
        "javac": java[0] if java else None,
        "keytool": os.path.join(os.path.dirname(java[0]), "keytool") if java else None,
    }


def _exigir(f):
    faltam = [k for k in ("sdk", "android_jar", "aapt2", "d8", "zipalign",
                          "apksigner", "javac", "keytool")
              if not f.get(k) or not os.path.exists(f[k])]
    if faltam:
        raise RuntimeError_(
            f"falta o que monta o APK: {', '.join(faltam)}",
            nota="o APK é montado com o SDK do Android (build-tools e uma "
                 "plataforma) e um JDK; o 'dataforge mobile doctor' mostra "
                 "o que há",
            dica="instale o Android Studio, ou só as command-line tools, e "
                 "rode: sdkmanager \"build-tools;35.0.0\" \"platforms;android-35\"",
            doc="mobile")


def _rodar(comando, f, rotulo):
    env = dict(os.environ)
    # O d8 e o apksigner são programas Java: precisam de um JDK de verdade.
    env["JAVA_HOME"] = os.path.dirname(os.path.dirname(f["javac"]))
    r = subprocess.run(comando, capture_output=True, text=True,
                       encoding="utf-8", errors="replace", env=env)
    if r.returncode != 0:
        raise RuntimeError_(f"o passo '{rotulo}' falhou ao montar o APK",
                            nota=(r.stderr or r.stdout).strip()[-1200:],
                            doc="mobile")
    return r.stdout


ATIVIDADE = r'''package {pacote};

import android.app.Activity;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.Window;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class Principal extends Activity {
    private WebView tela;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        tela = new WebView(this);
        WebSettings s = tela.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        // Os links do próprio app abrem DENTRO dele, e não no navegador.
        tela.setWebViewClient(new WebViewClient());
        setContentView(tela);
        if (estado != null) tela.restoreState(estado);
        else tela.loadUrl("{url}");
    }

    @Override
    protected void onSaveInstanceState(Bundle estado) {
        super.onSaveInstanceState(estado);
        tela.saveState(estado);
    }

    @Override
    public boolean onKeyDown(int tecla, KeyEvent evento) {
        // O botão voltar do Android volta uma tela no app, como num
        // navegador — e só fecha o app quando não há para onde voltar.
        if (tecla == KeyEvent.KEYCODE_BACK && tela.canGoBack()) {
            tela.goBack();
            return true;
        }
        return super.onKeyDown(tecla, evento);
    }
}
'''

MANIFESTO = '''<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="{pacote}"
    android:versionCode="{codigo}"
    android:versionName="{versao}">
    <uses-permission android:name="android.permission.INTERNET" />
    <application
        android:label="{nome}"
        android:icon="@mipmap/icone"
        android:allowBackup="true"
        android:usesCleartextTraffic="{texto_claro}">
        <activity
            android:name=".Principal"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
'''


def _escapar_xml(texto):
    return (str(texto).replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace('"', "&quot;"))


def _conferir_pacote(pacote):
    import re
    if not re.fullmatch(r"[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+", pacote):
        raise RuntimeError_(
            f"'{pacote}' não é um nome de pacote Android válido",
            nota="o nome tem pelo menos dois segmentos separados por ponto, "
                 "em minúsculas, cada um começando por letra",
            dica="por exemplo: com.minhaempresa.meuapp",
            doc="mobile")


def _chave_de_desenvolvimento(f):
    pasta = os.path.join(os.path.expanduser("~"), ".dataforge", "android")
    os.makedirs(pasta, exist_ok=True)
    chave = os.path.join(pasta, "desenvolvimento.keystore")
    if not os.path.isfile(chave):
        _rodar([f["keytool"], "-genkeypair", "-keystore", chave, "-alias", "dataforge",
                "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000",
                "-storepass", "android", "-keypass", "android",
                "-dname", "CN=DataForge Desenvolvimento,O=DataForge,C=BR"],
               f, "keytool")
    return chave, "android"


def construir(url, nome, pacote, saida, versao="1.0", codigo=1, cor="#E8453C",
              chave=None, senha=None):
    """Monta o APK e devolve o caminho dele.

    'url' é o endereço onde o app Brasa está publicado. Precisa ser HTTPS
    em produção; HTTP só é aceito para endereços locais de teste (o
    Android bloqueia texto claro por padrão desde o 9).
    """
    from .stdlib.arcane_brasa import icone_png

    url = str(url)
    if not url.startswith(("https://", "http://")):
        raise RuntimeError_(f"a URL precisa começar com https:// — veio '{url}'",
                            dica="publique o app Brasa e passe o endereço dele",
                            doc="mobile")
    locais = ("http://10.0.2.2", "http://127.0.0.1", "http://localhost",
              "http://192.168.")
    if url.startswith("http://") and not url.startswith(locais):
        raise RuntimeError_(
            "um APK que abre http:// fora da rede local seria recusado pelo "
            "Android e exporia o tráfego",
            dica="publique com HTTPS (o Kiln tem Kiln.https, ou use um proxy)",
            doc="mobile")
    _conferir_pacote(pacote)
    f = ferramentas()
    _exigir(f)

    with tempfile.TemporaryDirectory(prefix="df-apk-") as tmp:
        fonte = os.path.join(tmp, "src", *pacote.split("."))
        os.makedirs(fonte)
        with open(os.path.join(fonte, "Principal.java"), "w", encoding="utf-8") as h:
            h.write(ATIVIDADE.replace("{pacote}", pacote)
                    .replace("{url}", url.replace("\\", "\\\\").replace('"', '\\"')))
        manifesto = os.path.join(tmp, "AndroidManifest.xml")
        with open(manifesto, "w", encoding="utf-8") as h:
            h.write(MANIFESTO.format(
                pacote=pacote, nome=_escapar_xml(nome), versao=_escapar_xml(versao),
                codigo=int(codigo),
                texto_claro="true" if url.startswith("http://") else "false"))
        # O ícone: o mesmo PNG que a Brasa gera para o PWA, em 192 px.
        res = os.path.join(tmp, "res", "mipmap")
        os.makedirs(res)
        with open(os.path.join(res, "icone.png"), "wb") as h:
            h.write(icone_png(nome, cor, 192))

        classes = os.path.join(tmp, "classes")
        os.makedirs(classes)
        _rodar([f["javac"], "-source", "8", "-target", "8", "-nowarn",
                "-encoding", "UTF-8", "-bootclasspath", f["android_jar"],
                "-classpath", f["android_jar"], "-d", classes,
                os.path.join(fonte, "Principal.java")], f, "javac")
        arquivos_class = glob.glob(os.path.join(classes, "**", "*.class"), recursive=True)
        dex = os.path.join(tmp, "dex")
        os.makedirs(dex)
        _rodar([f["d8"], "--min-api", str(MIN_SDK), "--lib", f["android_jar"],
                "--output", dex, *arquivos_class], f, "d8")

        compilados = os.path.join(tmp, "res.zip")
        _rodar([f["aapt2"], "compile", "--dir", os.path.join(tmp, "res"),
                "-o", compilados], f, "aapt2 compile")
        sem_codigo = os.path.join(tmp, "sem-codigo.apk")
        _rodar([f["aapt2"], "link", "-o", sem_codigo, "-I", f["android_jar"],
                "--manifest", manifesto, "--min-sdk-version", str(MIN_SDK),
                "--target-sdk-version", os.path.basename(f["plataforma"]).split("-")[-1],
                compilados], f, "aapt2 link")
        with zipfile.ZipFile(sem_codigo, "a") as z:
            z.write(os.path.join(dex, "classes.dex"), "classes.dex")

        alinhado = os.path.join(tmp, "alinhado.apk")
        _rodar([f["zipalign"], "-f", "-p", "4", sem_codigo, alinhado], f, "zipalign")

        if chave is None:
            chave, senha = _chave_de_desenvolvimento(f)
        saida = os.path.abspath(str(saida))
        os.makedirs(os.path.dirname(saida) or ".", exist_ok=True)
        _rodar([f["apksigner"], "sign", "--ks", str(chave),
                "--ks-pass", f"pass:{senha}", "--out", saida, alinhado],
               f, "apksigner")
    return saida


def conferir(apk):
    """Confere a assinatura e lê o que o APK declara (pacote, versão, SDK)."""
    f = ferramentas()
    _exigir(f)
    assinatura = _rodar([f["apksigner"], "verify", "--verbose", apk], f, "apksigner verify")
    badging = _rodar([f["aapt2"], "dump", "badging", apk], f, "aapt2 dump")
    import re
    pacote = re.search(r"package: name='([^']+)'", badging)
    versao = re.search(r"versionName='([^']*)'", badging)
    rotulo = re.search(r"application-label:'([^']*)'", badging)
    minimo = re.search(r"minSdkVersion:'(\d+)'", badging)
    return {
        "assinado": "Verified using v2 scheme" in assinatura or "Verifies" in assinatura,
        "pacote": pacote.group(1) if pacote else None,
        "versao": versao.group(1) if versao else None,
        "nome": rotulo.group(1) if rotulo else None,
        "sdk_minimo": int(minimo.group(1)) if minimo else None,
        "internet": "android.permission.INTERNET" in badging,
        "bytes": os.path.getsize(apk),
    }
