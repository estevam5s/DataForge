# O livro do DataForge

*DataForge: a linguagem de programação, do primeiro programa ao
interpretador* — 38 capítulos em seis partes, oito apêndices, e as páginas
de abertura (agradecimentos, prefácio, introdução, para quem é, estrutura,
sobre o livro) e de encerramento (sobre o autor, contato).

A Parte V, "Dados, matemática e ciência" (capítulos 30 a 36), também vira sete páginas do site:
`site/scripts/conteudo/livro_dados.py` as converte do Markdown daqui.

O PDF pronto fica em `saida/dataforge-o-livro.pdf`.

## O livro no site

`/docs/livro` mostra o livro: o PDF para baixar, a versão para ler no
navegador e uma página por capítulo, com os exemplos executáveis. Tudo
sai daqui:

| O quê | De onde |
|---|---|
| as páginas dos capítulos | `site/scripts/conteudo/livro_site.py`, convertendo `capitulos/*.md` |
| a ordem, as páginas do PDF e quantos programas rodaram | `saida/resumo.json`, gravado pela construção completa |
| o PDF e a versão web em `site/public/livro/` | `site/scripts/gerar_livro.py` |

Depois de mudar o livro:

```bash
python3 livro/construir.py              # executa tudo e grava o resumo.json
python3 site/scripts/gerar_livro.py     # publica o PDF e o HTML no site
cd site/scripts && python3 gerar_conteudo.py
```

O `gerar_livro.py` **recusa** publicar um PDF mais velho que os
capítulos. Os sete capítulos da Parte V já eram páginas do site (em
`/docs/matematica` e `/docs/dados`) e não são repetidos: o sumário aponta
para elas.

Cada bloco das páginas é executado de novo pelo `tools/executar_docs.py`,
que segue as regras do livro: um bloco `arquivo=` passado a um comando
(`dataforge check conta.df`) é **gravado e não executado** — ele está ali
para o comando acusar os erros dele.

## Como o livro é feito

Nenhuma saída de programa foi escrita à mão. `construir.py`:

1. lê os capítulos de `capitulos/`, na ordem de `PARTES`;
2. grava cada bloco ` ```dataforge ` num arquivo e o executa com o
   interpretador **deste repositório**; a saída real entra no livro logo
   abaixo do código. Um bloco que falha (ou que termina com um código
   diferente do declarado) **para a construção**;
3. roda as linhas `$ dataforge …` dos blocos ` ```console executa `;
4. fotografa, com o Chrome sem janela, as páginas que os exemplos da
   Vitrine desenham (`captura=arquivo.html`);
5. monta um HTML com a capa, o sumário e os capítulos, imprime em PDF
   (17 × 24 cm) e numera o sumário lendo o próprio PDF.

```bash
python3 livro/gerar_apendices.py     # apêndices A, B, D, E e F, a partir do código
python3 livro/construir.py           # executa os exemplos e gera o PDF
python3 livro/construir.py --so-html # sem o PDF
python3 livro/construir.py --parcial --so=09-acoes --mostrar   # um capítulo, com as saídas
```

Precisa de `pandoc`, `pdftotext`/`pdfinfo` (poppler) e do Google Chrome.
O capítulo 28 compila Rust, Go, C e C++ e usa o Node: sem essas
ferramentas, aqueles blocos falham e dizem qual falta.

## Atributos dos blocos de código

| Cerca | Faz |
|---|---|
| ` ```dataforge ` | roda e mostra a saída |
| ` ```dataforge titulo=main.df ` | roda com esse nome de arquivo (e o mantém na pasta do capítulo) |
| ` ```dataforge arquivo=util.df ` | só grava (um módulo, um CSV, um template) |
| ` ```dataforge encerra=1 ` | exige esse código de saída e mostra o erro |
| ` ```dataforge trecho ` | não roda (fragmento de sintaxe) |
| ` ```dataforge captura=pagina.html ` | depois de rodar, fotografa a página gravada |
| ` ```console executa ` | roda cada linha `$ dataforge …` |

Os arquivos gravados valem para o resto do capítulo: cada capítulo roda
numa pasta temporária própria, na ordem em que os blocos aparecem.

## Referências a capítulos

Nunca escreva o número de um capítulo à mão: `capítulo {{cap:24-quadro}}`
vira o número que o capítulo tem na ordem de `PARTES`. Mudar a ordem das
partes não deixa uma referência velha para trás, e um nome que não existe
**para a construção**. Os números da capa e da contracapa (`{{CAPITULOS}}`,
`{{APENDICES}}`, `{{PROGRAMAS}}`) também saem da construção.

## Os links das mensagens de erro

A construção roda os exemplos com `DF_DOCS_URL` apontando para o site que
responde, porque o `doc:` de cada mensagem de erro sai impresso no livro.
