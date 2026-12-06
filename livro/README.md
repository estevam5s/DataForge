# O livro do DataForge

*DataForge: a linguagem de programação, do primeiro programa ao
interpretador* — 31 capítulos em cinco partes, mais seis apêndices.

O PDF pronto fica em `saida/dataforge-o-livro.pdf`.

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
