# Introdução

Um computador faz uma única coisa: segue instruções, uma depois da outra,
muito depressa e sem nunca se perguntar se elas fazem sentido. Programar
é escrever essas instruções. Uma **linguagem de programação** é o acordo
entre quem escreve e a máquina sobre o que cada palavra quer dizer: o
programador escreve um texto que uma pessoa consegue ler, e um outro
programa (o interpretador ou o compilador) o transforma em algo que a
máquina executa.

Este livro ensina uma linguagem chamada **DataForge** do primeiro
programa até o funcionamento interno do interpretador que a executa. No
caminho, ensina também as ideias que todas as linguagens compartilham:
valores e tipos, decisões e repetições, funções, objetos, módulos, erros,
testes. Quem terminar o livro saberá programar em DataForge e terá a base
para aprender qualquer outra linguagem em pouco tempo, porque saberá o
que procurar nela.

## Um primeiro contato

Antes de qualquer explicação, um programa de verdade. Ele lê uma pequena
tabela de vendas, filtra, transforma, soma e imprime um resumo:

```dataforge
vendas := [
    {"produto": "café", "qtd": 3, "preco": 18.90},
    {"produto": "pão", "qtd": 12, "preco": 0.75},
    {"produto": "café", "qtd": 1, "preco": 18.90},
    {"produto": "bolo", "qtd": 2, "preco": 32.00},
]

total := vendas
    >> morph v: v["qtd"] * v["preco"]
    >> distill acc, valor: acc + valor 0.0

so_cafe := vendas >> sift v: v["produto"] is "café"

out $"faturamento: R$ {total:.2f}"
out $"pedidos de café: {len(so_cafe)}"
given total bigger 100:
    out "dia bom!"
otherwise:
    out "dia fraco."
```

Mesmo sem conhecer a linguagem, dá para adivinhar quase tudo. `:=` dá um
nome a um valor. A lista entre colchetes guarda quatro registros, cada um
com chaves e valores entre chaves. A seta dupla `>>` passa os dados por
uma sequência de etapas: `morph` transforma cada venda no seu valor,
`distill` soma tudo começando do zero, `sift` filtra. `out` escreve na
tela, e `$"..."` monta um texto com valores dentro. `given` e
`otherwise` decidem entre dois caminhos. O quadro **Saída**, logo abaixo
do código, é o que o interpretador imprimiu ao executar o programa
durante a composição deste livro.

Esse jeito de escrever, com os dados descendo por um encanamento de
transformações, é a marca do DataForge, e o motivo do nome: uma forja de
dados.

## O que é o DataForge

O DataForge é uma linguagem **interpretada**, de **propósito geral**,
com tipagem **dinâmica e opcionalmente verificada**:

- **Interpretada**: o programa é executado diretamente a partir do texto,
  sem uma etapa de compilação para código de máquina. Escrever e rodar é
  imediato.
- **De propósito geral**: serve para scripts de automação, análise de
  dados, servidores web, painéis, aplicativos de mesa e ferramentas de
  linha de comando.
- **Tipagem dinâmica e opcionalmente verificada**: um nome pode receber
  qualquer valor, mas quem quiser pode anotar o tipo
  (`idade: Integer := 30`), e a linguagem passa a cobrá-lo, tanto ao
  executar quanto no analisador estático, antes de rodar.

Ela é escrita em Python e não depende de nenhuma biblioteca externa no
seu núcleo. Tudo o que vem com ela (o analisador estático, o formatador,
o depurador, o gerenciador de pacotes, o framework web, a tabela de
dados, o leitor de Excel e de Parquet, o aprendizado de máquina) roda com
a instalação padrão do Python. E quando uma biblioteca do Python faz
falta, uma linha (`adopt Python.numpy as np`) a traz para dentro do
programa.

## O caminho do livro

O livro tem seis partes, e cada uma se apoia nas anteriores:

1. **Fundamentos**: o que é uma linguagem, e as peças com que todo
   programa é feito.
2. **Estruturando programas**: como dar forma a um programa que cresce.
3. **Ferramentas do ofício**: testar, depurar, medir e analisar.
4. **A biblioteca e as aplicações**: arquivos, bancos, web, painéis,
   concorrência e segurança.
5. **Dados, matemática e ciência**: o trabalho para o qual a linguagem
   foi pensada, do cálculo numérico ao aprendizado de máquina.
6. **Por dentro da linguagem**: como o interpretador funciona, e um
   sistema completo do zero.

As próximas páginas dizem a quem cada parte se destina e como o livro
está organizado em detalhe. Se você está com pressa para começar, o
capítulo {{cap:02-instalacao}} instala a linguagem, e o capítulo
{{cap:03-valores-e-variaveis}} escreve o primeiro programa linha por
linha.
