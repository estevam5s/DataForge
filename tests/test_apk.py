"""O APK de um app Brasa, montado com o SDK do Android.

Pula quando a máquina não tem o SDK e um JDK. O APK é conferido em tudo
o que dá para conferir sem um aparelho: a assinatura (apksigner), o que
o manifesto declara (aapt2) e o código Dalvik (dexdump).
"""
import os
import subprocess
import zipfile

import pytest

from dataforge import apk

F = apk.ferramentas()
PRONTO = all(F.get(k) and os.path.exists(F[k]) for k in
             ("android_jar", "aapt2", "d8", "zipalign", "apksigner", "javac"))

pytestmark = pytest.mark.skipif(not PRONTO, reason="sem SDK do Android e JDK")


def test_o_apk_sai_assinado_e_com_o_que_declara(tmp_path):
    destino = str(tmp_path / "caixa.apk")
    apk.construir("https://app.exemplo.com", "Caixa Forja", "com.exemplo.caixa",
                  destino, versao="2.1", codigo=7)
    info = apk.conferir(destino)
    assert info["assinado"]
    assert info["pacote"] == "com.exemplo.caixa"
    assert info["versao"] == "2.1" and info["nome"] == "Caixa Forja"
    assert info["sdk_minimo"] == apk.MIN_SDK and info["internet"]


def test_o_dex_tem_a_atividade(tmp_path):
    destino = str(tmp_path / "x.apk")
    apk.construir("https://app.exemplo.com", "X", "com.exemplo.x", destino)
    with zipfile.ZipFile(destino) as z:
        assert "classes.dex" in z.namelist() and "AndroidManifest.xml" in z.namelist()
        (tmp_path / "classes.dex").write_bytes(z.read("classes.dex"))
    dexdump = os.path.join(F["build_tools"], "dexdump")
    if not os.path.exists(dexdump):
        pytest.skip("sem dexdump")
    saida = subprocess.run([dexdump, str(tmp_path / "classes.dex")],
                           capture_output=True, text=True, encoding="utf-8",
                           errors="replace").stdout
    assert "Lcom/exemplo/x/Principal;" in saida
    assert "onCreate" in saida and "onKeyDown" in saida


def test_recusa_http_publico_e_pacote_invalido(tmp_path):
    from dataforge.errors import RuntimeError_
    with pytest.raises(RuntimeError_):
        apk.construir("http://exemplo.com", "X", "com.exemplo.x", str(tmp_path / "a.apk"))
    with pytest.raises(RuntimeError_):
        apk.construir("https://exemplo.com", "X", "SemPonto", str(tmp_path / "b.apk"))
