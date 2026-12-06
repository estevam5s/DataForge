# 450 — Cofre e arquivos

Cifrar um arquivo com senha (ChaCha20-Poly1305), compactar
uma pasta e extrair um zip sem cair nas duas armadilhas
classicas: Zip Slip e zip bomb.

Ele cria arquivos, entao trabalha dentro de uma pasta nova
no diretorio temporario do sistema — nunca na sua.

## Do que ele trata

Este é um dos programas completos do repositório: maior que os outros
exercícios, ele junta vários recursos num problema só. Os assuntos que
aparecem nele (lidos do próprio código):

- laços
- módulos
- tratamento de erros

Os módulos que ele adota: `Arcane.Archive`, `Arcane.Crypto`, `Arcane.IO`, `Arcane.OS`.

## O que ele confere

O programa termina conferindo os próprios resultados. Se alguma conta
mudar, ele para na linha do `assert` e mostra o valor de cada lado:

```dataforge trecho de 450_cofre_e_arquivos.df
assert Cofre.e_cifrado("contrato.dfv")
assert no  // nao chega aqui
assert IO.read_file("de-volta.txt") is "clausula 7: o pagamento vence em 30 dias"
assert contains(Zip.ler_de("backup.zip", "relatorios/fev.csv"), "1800")
assert Zip.conferir("backup.zip")["integro"]
assert len(IO.list_dir("restaurado/relatorios")) is 2
assert Cofre.e_cifrado(feito["arquivo"])
```

## Como rodar

```bash
cd exercicios/62-programas-completos
dataforge run 450_cofre_e_arquivos.df
```
