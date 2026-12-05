# Checklist do Tech Lead (revisão de interface)

## Fundamentos
- [ ] Cores, raios, sombras, espaçamento e tipos vêm de tokens (sem hex/valores soltos nas telas)
- [ ] Um acento por tela; cor de status só com significado (sucesso/atenção/erro/info) e sempre com texto/ícone
- [ ] Escala tipográfica curta; título de página 20–24; números com `tabular-nums`
- [ ] Grade de 4/8 px; mesmo espaço entre seções em todas as telas
- [ ] Ícones de uma família, 16/20 px; nenhum emoji como ícone/marcador

## Hierarquia
- [ ] A tela responde em 3 s "o que importa aqui?" (um elemento primário)
- [ ] KPIs: um primário + secundários; número herói; variação curta sem pílula
- [ ] Ações: um botão primário por área; o resto secundário/fantasma

## Superfícies
- [ ] Cartões planos (borda 1px); sombra só em menus, popovers, modais, toasts, gavetas
- [ ] Raio consistente (cartão 10–12, controle 8, badge 6)
- [ ] Sem gradiente decorativo; sem vidro fosco sem motivo

## Dados
- [ ] Tabelas: cabeçalho fixo, números à direita, ações no fim, linha 40–44 px, zebra opcional e sutil
- [ ] Datas/dinheiro no formato local (pt-BR: "R$ 1.240,00", "04/10/2026", "4 out")
- [ ] Gráficos: título com o que mede e o período, eixo com unidade, legenda só se houver mais de uma série

## Estados
- [ ] Carregando com esqueleto do layout; vazio com próxima ação; erro com causa e "tentar de novo"; sem permissão claro
- [ ] Feedback de ação em até 100 ms (otimista ou indicador no botão)

## Texto
- [ ] Título com contexto (não saudação); botões com verbo; sem "Ops!", sem exclamação, sem jargão
- [ ] Mensagens de erro dizem o que fazer

## Acesso e responsivo
- [ ] Contraste AA; foco visível; `aria-label` em botão de ícone; alvo ≥ 40 px no toque
- [ ] 375 px sem rolagem horizontal; tabela rola dentro do cartão ou vira lista
- [ ] `prefers-reduced-motion` respeitado; animações de 120–200 ms
