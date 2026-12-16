# -*- coding: utf-8 -*-
"""HTTPS no Kiln: o contexto TLS e um certificado para desenvolvimento.

    adopt Kiln

    server loja on 8443:
        route GET "/":
            respond text "olá, com cadeado"

    Kiln.https(loja, "cert.pem", "chave.pem")
    ignite loja

O TLS é o do próprio Python (o módulo 'ssl', sobre o OpenSSL do sistema):
nenhuma dependência nova. Três decisões:

- **TLS 1.2 no mínimo.** O 1.0 e o 1.1 foram descontinuados (RFC 8996), e
  aceitar os dois só serve a quem quer atacar a conexão.
- **ALPN oferece "h2" e "http/1.1".** É assim que o navegador e o servidor
  combinam o HTTP/2 — no mesmo aperto de mão, sem viagem a mais.
- **O certificado de desenvolvimento é autoassinado**, e o navegador vai
  desconfiar dele, como deve: ele só prova que a conexão é cifrada, e não
  QUEM está do outro lado. Em produção, o certificado vem de uma
  autoridade (Let's Encrypt é gratuita), ou o TLS fica num proxy na frente.
"""

import os
import shutil
import ssl
import subprocess

from ..errors import ValueError_


def contexto(certificado, chave):
    """O contexto TLS do servidor, a partir de dois arquivos PEM."""
    for nome, caminho in (("certificado", certificado), ("chave", chave)):
        if not os.path.isfile(str(caminho)):
            raise ValueError_(
                f"o arquivo do {nome} não existe: '{caminho}'",
                dica="para desenvolvimento, gere um par com "
                     "Kiln.certificado_local(\"certs\")",
                doc="kiln/https")
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.minimum_version = ssl.TLSVersion.TLSv1_2
    try:
        ctx.load_cert_chain(str(certificado), str(chave))
    except ssl.SSLError as erro:
        raise ValueError_(
            f"o certificado ou a chave não puderam ser lidos: {erro.reason or erro}",
            nota="os dois arquivos precisam estar em PEM, e a chave precisa "
                 "ser a do certificado",
            doc="kiln/https") from None
    ctx.set_alpn_protocols(["h2", "http/1.1"])
    return ctx


def ligar(app, certificado, chave):
    """Marca o app para subir com HTTPS. Confere os arquivos agora: um
    caminho errado descoberto no 'ignite' viraria um servidor que não sobe,
    longe da linha que causou."""
    contexto(certificado, chave)
    app.config["tls"] = {"certificado": str(certificado), "chave": str(chave)}
    return app


def ligar_http3(app):
    """Marca o app para servir também HTTP/3, na mesma porta, por UDP.

    Exige o HTTPS ligado antes: o navegador só tenta o HTTP/3 depois de
    ler o 'Alt-Svc' numa resposta HTTPS, e o certificado é o mesmo. A
    chave é lida AGORA, porque o QUIC precisa dela aberta (sem senha) e
    só RSA ou EC P-256 — descobrir isso no 'ignite' seria longe da linha.
    """
    tls = app.config.get("tls")
    if not tls:
        raise ValueError_(
            "o HTTP/3 precisa do HTTPS ligado antes",
            nota="o navegador só tenta o HTTP/3 depois de ver o anúncio "
                 "'Alt-Svc' numa resposta HTTPS, e o certificado é o mesmo",
            dica="chame Kiln.https(app, certificado, chave) e depois "
                 "Kiln.http3(app)",
            doc="kiln/https")
    from . import quic_cripto
    try:
        with open(tls["chave"], encoding="utf-8") as f:
            quic_cripto.chave_privada(f.read())
    except ValueError as erro:
        raise ValueError_(f"a chave não serve para o HTTP/3: {erro}",
                          dica="use uma chave RSA ou EC P-256 sem senha",
                          doc="kiln/https") from None
    app.config["http3"] = True
    return app


def certificado_local(pasta="certs", nome="localhost", dias=365):
    """Gera um certificado autoassinado para desenvolvimento.

    Usa o 'openssl' da máquina: o Python não traz um gerador de
    certificados, e escrever ASN.1 e RSA à mão aqui seria criptografia
    caseira — o pior tipo de código para se ter num framework web.
    Devolve {"certificado": …, "chave": …}.
    """
    openssl = shutil.which("openssl")
    if not openssl:
        raise ValueError_(
            "o 'openssl' não está instalado nesta máquina",
            nota="ele gera o certificado de desenvolvimento; o servidor em "
                 "si não precisa dele",
            dica="instale o OpenSSL (brew install openssl, apt install "
                 "openssl) ou gere o par em outra máquina",
            doc="kiln/https")
    os.makedirs(str(pasta), exist_ok=True)
    cert = os.path.join(str(pasta), f"{nome}.pem")
    chave = os.path.join(str(pasta), f"{nome}-chave.pem")
    if os.path.isfile(cert) and os.path.isfile(chave):
        return {"certificado": cert, "chave": chave}
    comando = [openssl, "req", "-x509", "-newkey", "rsa:2048", "-nodes",
               "-keyout", chave, "-out", cert, "-days", str(int(dias)),
               "-subj", f"/CN={nome}"]
    # O nome alternativo é o que os navegadores conferem hoje, e não o CN.
    comando += ["-addext", f"subjectAltName=DNS:{nome},IP:127.0.0.1"]
    r = subprocess.run(comando, capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    if r.returncode != 0:
        # O LibreSSL antigo do macOS não conhece '-addext': tenta sem.
        sem_alt = [c for c in comando if not c.startswith("subjectAltName")
                   and c != "-addext"]
        r = subprocess.run(sem_alt, capture_output=True, text=True,
                           encoding="utf-8", errors="replace")
    if r.returncode != 0:
        raise ValueError_("o openssl não gerou o certificado",
                          nota=(r.stderr or "").strip()[-300:], doc="kiln/https")
    os.chmod(chave, 0o600)
    return {"certificado": cert, "chave": chave}
