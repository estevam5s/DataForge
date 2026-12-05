---
name: painel-senior
description: Faz e refaz interfaces com cara de produto feito por time sênior, sem "cara de IA" — dashboards e painéis, sites e landing pages, sistemas internos, SaaS completos (do cadastro à cobrança) e apps mobile (iOS/Android). Analisa a arquitetura do front (tokens, Tailwind/CSS, componentes, layouts, rotas), roda um auditor com ~40 sinais de interface gerada por IA (gradiente roxo, pílula "✨ AI-powered", três cards iguais, ícone em ladrilho, sombra e blur em tudo, "Bem-vindo de volta 👋", copy de agência, números inventados, placeholders, links mortos), captura telas em 375/768/1440 e corrige de baixo para cima (tokens → componentes → telas) com relatório antes/depois. Use quando pedirem "tira a cara de IA", "deixa com cara de profissional/sênior/Tech Lead", "faz um site/landing/SaaS completo", "melhora o design system", "/restyle", "/ux-audit", "/ux-review", "/ux-design", "/site", "/saas", "o site/dashboard parece feito por IA".
---

# Interface sênior: sem cara de IA, do painel ao SaaS completo

Origem: série *De-AI your UI* (5 sinais, 5 correções), estendida com o que um Tech Lead de produto e um
designer sênior cobram numa revisão. O objetivo é **clareza, hierarquia, consistência, honestidade e acabamento**,
não "deixar bonito". Funciona em React/Next, Vue, Svelte, HTML+CSS, React Native e Flutter (os exemplos usam Tailwind).

## Modos

| Comando | O que faz | Saída |
|---|---|---|
| `/ux-audit` | auditor + leitura das telas principais + capturas | relatório por sinal com arquivo:linha e gravidade |
| `/ux-review` | revisa uma tela, página ou PR contra o checklist | achados priorizados e o diff sugerido |
| `/restyle` | audita e **corrige**: tokens → componentes → telas, medindo antes/depois | diff aplicado + relatório |
| `/ux-design` | desenha uma tela nova já no padrão a partir de um briefing | componente pronto, sem sinais |
| `/site` | cria ou refaz um **site completo** (todas as páginas, SEO, legal, desempenho) | `references/site.md` |
| `/saas` | cria ou completa um **SaaS** (auth, onboarding, app, cobrança, admin, e-mails, estados) | `references/saas.md` |
| `/app` | telas de **app mobile** (iOS e Android) no padrão de cada plataforma | `references/mobile.md` |

Sem modo explícito: `/ux-audit`, depois `/restyle` no que tiver mais impacto.

## Passo 0 — entender antes de mexer (sempre)

1. **Produto e público**: o que o sistema faz, quem usa, em que contexto (balcão com pressa? escritório? celular na rua?).
   Isso define densidade, tamanho de alvo e tom. Leia README/CLAUDE.md/DESIGN.md do projeto: o guia do projeto manda.
2. **Fonte da verdade do visual**: `tailwind.config.*`, CSS de tokens (`--*`), tema claro/escuro, fontes, componentes
   base (`button`, `card`, `input`, `badge`, `table`, `dialog`, `page-header`, `kpi`, `empty-state`, `skeleton`).
3. **Mapa de rotas** e que componentes cada uma usa (grep de imports a partir das páginas).
4. **Marca**: cores e fontes que já são da empresa. Nunca troque a marca; mude *como* ela é usada.
5. **Linha de base**: `node <skill>/scripts/auditar.mjs <pastas…>` (nota, achados) e
   `node <skill>/scripts/capturar.mjs <url-base> <rotas…>` (capturas 375/768/1440, estouro horizontal, erros de JS).

## Os 5 sinais do vídeo (painéis)

1. **Gradiente sem nada a dizer** → um acento chapado (cor sólida da marca; gráfico com linha de 2 px e área lisa ≤ 12%).
2. **Quatro cores, quatro números** (ícone colorido em ladrilho em cada KPI) → **o número é o herói**: rótulo cinza,
   número grande, variação curta.
3. **Mesmo tamanho, mesmo peso** (4 cartões iguais) → **um primário, três secundários**, ou uma **faixa de métricas**
   (um cartão com divisórias, o 1º em destaque).
4. **Tudo flutua** (sombra e raio 16 em tudo) → **sombra só no que flutua** (menu, popover, modal, toast, gaveta);
   cartão com borda de 1 px; raios 12/8/6.
5. **"Bem-vindo de volta 👋"** e pílula "+12,5% em relação ao mês passado" → **título com contexto** ("Faturamento ·
   1 a 31 out") e **números com forma** (tabulares, alinhados à direita, "+12,5% vs set").

Detalhes, código antes/depois e os outros ~35 sinais (sites, SaaS, copy, mobile) em `references/sinais.md`.

## Como aplicar (`/restyle`)

1. **Meça antes** (auditor + capturas).
2. **Tokens** (maior alavanca, menor diff): cores semânticas, escala de tipo, raios, elevações 0–3, espaçamento,
   motion. Classes globais (`.card`, `.btn-*`, `.input`) no padrão. Ver `references/sistema-de-design.md`.
3. **Componentes base**: PageHeader (título com contexto + ações), KPI/StatStrip, Card, Table, EmptyState,
   Skeleton, Badge de status (ícone + texto), Dialog, Toast.
4. **Telas**: dashboard primeiro (é o que mais denuncia), depois listas, formulários, configurações e o resto.
   Codemods para padrões repetidos; ajuste fino tela a tela onde o padrão não cabe.
5. **Copy** de produto (`references/copy.md`): títulos com contexto, verbo no botão, erro que diz o que fazer.
6. **Meça depois** e **olhe** as capturas em 375 e 1440 (o auditor checa código, não layout).
7. Relatório: antes/depois por sinal, o que ficou de fora e por quê. Efeito intencional da marca leva `// marca:`
   (ou `{/* marca: */}`) na mesma linha para o auditor ignorar.

## Fazendo coisa nova (`/ux-design`, `/site`, `/saas`, `/app`)

- **Comece pelo conteúdo real**: o que o usuário precisa fazer/saber em cada tela. Sem lorem ipsum, sem números,
  logos ou depoimentos inventados: se não há prova, a seção não existe (ou usa dado real do produto).
- **Arquitetura de informação** antes de pixel: lista de páginas/rotas, navegação, hierarquia de cada tela.
- **Completo de verdade**: todos os estados (carregando, vazio, erro, sem permissão, sucesso), responsivo, teclado,
  tema escuro se o produto tiver, páginas legais e 404/500 em sites, e-mails transacionais em SaaS.
- **Um sistema, não telas soltas**: tokens e componentes primeiro; cada página é composição.
- Checklists completos: `references/site.md`, `references/saas.md`, `references/mobile.md`, `references/checklist.md`.

## Regras de segurança da mudança

- Mudança visual em massa vai **por camadas**, com build e capturas (375 e 1440) entre elas.
- Nada de mexer em lógica, rotas, permissões, textos legais ou dados junto com o visual.
- Não invente conteúdo nem troque a marca. Guia do projeto (CLAUDE.md, DESIGN.md) manda sobre esta skill.
