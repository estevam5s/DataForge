# 403 — Rótulo dentro de um `stream action`

Um `stream action` não roda pelo mesmo caminho de uma ação comum: o
corpo é dirigido item a item, e cada `emit` **suspende** a execução até
o próximo item ser pedido. Um recurso de laço que funcionasse só no
caminho comum faria o `emit` perder a suspensão — o gerador calcularia
tudo de uma vez, ou nem rodaria.

O exercício prova as duas coisas:

1. `skip linha` dentro do laço interno abandona a linha e o `emit` segue
   produzindo — o triângulo inferior sai sem bandeira nenhuma;
2. `take(2)` sobre uma grade de **um milhão** de células calcula menos
   de dez: o rótulo não desligou a preguiça.
