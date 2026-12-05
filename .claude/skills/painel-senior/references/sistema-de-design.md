# Sistema de design mínimo de um produto sênior

## Tokens (CSS variables; Tailwind lê delas)
- **Cor**: escala neutra de 10 tons (fundo, superfície, borda, texto 3 níveis), cor da marca em 10 tons, semânticas
  `sucesso / atenção / erro / informação` (cada uma com fundo suave, borda e texto). Dark mode = outro conjunto de
  valores, não `invert()`. Contraste AA (4,5:1 texto, 3:1 componentes).
- **Tipo**: 1 família de texto + (opcional) 1 de título. Escala curta: 12 / 13 / 14 / 16 / 20 / 24 / 32 / 40.
  Peso 400/500/600 (700 só em número herói ou marca). `tabular-nums` em todo número. Altura de linha 1,45 texto,
  1,15 títulos. Largura de leitura 60–75 caracteres.
- **Espaço**: grade de 4 px (4, 8, 12, 16, 20, 24, 32, 40, 48, 64). Mesmo espaço entre seções em todas as telas.
- **Raio**: 6 (badge, chip), 8 (input, botão), 12 (cartão), 16 (modal/sheet). Nada de 24+ em painel.
- **Elevação**: 0 (página), 1 (cartão = borda, sem sombra), 2 (menu/popover: sombra curta), 3 (modal/toast).
- **Movimento**: 120 ms (hover/press), 200 ms (entrada), 300 ms (painéis); `ease-out`; desligado com
  `prefers-reduced-motion`.

## Componentes base (todos com estados: padrão, hover, foco visível, ativo, desabilitado, carregando, erro)
Button (primário, secundário, fantasma, destrutivo, ícone com aria-label) · Input/Select/Textarea com rótulo, ajuda e
erro · Checkbox/Radio/Switch · Card · PageHeader (título com contexto, descrição, ações, abas) · StatStrip / KPI ·
Table (densa, ordenação, seleção, paginação, vazio) · Badge de status · Tabs · Dialog / Sheet / Drawer · Toast ·
Tooltip · EmptyState · Skeleton · Avatar · Breadcrumb · Pagination · Command palette (⌘K) em sistemas grandes.

## Layout de painel
Barra lateral recolhível com grupos (máx. ~8 itens por grupo) · topo com contexto (unidade, período) e ações
globais · conteúdo com largura máxima e gutter consistente · no celular: navegação em gaveta, tabelas viram lista.
