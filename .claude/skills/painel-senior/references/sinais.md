# Os 5 sinais do painel "feito por IA" e a correção

Tudo abaixo vem da série *De-AI your UI*, com exemplos em Tailwind. Troque as classes pelos tokens do projeto.

## 1. Gradiente sem nada a dizer → um acento chapado

Sinais: `bg-gradient-to-*`, `from-violet-* to-blue-*`, `linear-gradient(` em cabeçalho, botão, cartão ou área do
gráfico (`<linearGradient>` com `stopOpacity` alto em recharts).

```tsx
// antes
<header className="bg-gradient-to-r from-violet-600 to-blue-600 text-white">…<button className="bg-gradient-to-r from-pink-500 to-violet-500">Upgrade</button>
// depois
<header className="border-b border-line bg-surface">…<button className="bg-brand text-white hover:bg-brand-600">Fazer upgrade</button>
```
Gráfico: linha de 2 px na cor da marca; área com cor lisa a 8–12% ou nenhuma. Um único acento por tela.

## 2. Quatro cores, quatro números → o número é o herói

Sinais: KPI com `<div className="rounded-lg bg-{cor}-500/15 p-2"><Icon className="text-{cor}-500"/></div>` acima do
número; cada cartão com uma cor diferente.

```tsx
// depois
<div><p className="text-[13px] text-muted">Conversão</p><p className="mt-1 text-2xl font-semibold tabular-nums">3,8%</p><p className="text-xs text-muted">+0,4 pt vs set</p></div>
```

## 3. Mesmo tamanho, mesmo peso → um primário, três secundários

Sinais: `grid-cols-4` (ou 2×2) de cartões idênticos no topo do dashboard.

```tsx
<div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
  <Card className="p-6">{/* faturamento: número 40px, comparação, composição (assinatura/avulso), sparkline */}</Card>
  <div className="grid gap-3">{/* 3 KPIs compactos: rótulo à esquerda, número à direita, delta abaixo */}</div>
</div>
```

## 4. Tudo flutua → sombra só no que flutua

Sinais: `shadow-md|lg|xl|2xl` em cartão, input, badge, tabela; `rounded-2xl|3xl` em tudo.

Regra: sombra apenas em camadas acima da página (menu suspenso, popover, modal, toast, gaveta). Cartão = borda
1px + fundo de superfície. Raios: cartão 10–12, input/botão 8, badge 6, avatar redondo.

## 5. "Bem-vindo de volta 👋" → números com forma

Sinais: saudação genérica no título da página, emoji no texto, pílula verde com "+12,5% em relação ao mês
passado", números alinhados à esquerda em coluna de valores, dinheiro sem formato local.

```tsx
<h1 className="text-lg font-semibold">Faturamento <span className="font-normal text-muted">· 1 a 31 out 2026</span></h1>
<p className="text-4xl font-semibold tabular-nums">R$ 48.250</p><p className="text-sm text-muted"><span className="text-success">+12,5%</span> vs set</p>
<td className="text-right tabular-nums">R$ 1.240,00</td>
```

---

# Os outros sinais (sites, SaaS, copy, mobile)

Cada um com a correção. Os marcados com (A) o auditor acha sozinho.

## Sites e landing pages

6. **Hero centralizado com gradiente roxo→azul e título em gradiente** (A: `bg-clip-text text-transparent`).
   → Título sólido na cor do texto, alinhado à esquerda em telas largas, com imagem/produto real ao lado; o acento
   aparece no CTA e em um detalhe.
7. **Pílula acima do título** "✨ Novo: IA", "v2.0", "AI-powered" (A). → Tire. Novidade real vai num link discreto
   com data ("Novo: estoque com ficha técnica · out 2026 →").
8. **Três cards de feature iguais com ícone em círculo** (A: ícone em ladrilho + `grid-cols-3`). → Mostre o produto:
   captura real com legenda, alternando lado; ou uma lista densa de recursos agrupada por tarefa.
9. **"Trusted by" com logos genéricos / números inventados** ("10.000+ clientes") (A: `Trusted by|Confiado por`, números
   redondos com `+`). → Só prova real: clientes com autorização, números do banco, caso com nome. Sem prova, sem seção.
10. **Depoimentos com avatar de banco de imagem e nome inventado.** → Depoimento real com nome, empresa e foto
    autorizada, ou nada.
11. **"Como funciona" 1-2-3 genérico.** → Passos do produto de verdade, com a tela de cada um.
12. **Glassmorphism, blobs e brilho** (A: `backdrop-blur` decorativo, `blur-3xl`, `shadow-[color]/50`). → Superfícies
    sólidas; profundidade só para camadas reais.
13. **Tudo centralizado e com o mesmo respiro** (A: excesso de `text-center`). → Grade com alinhamento à esquerda,
    ritmo vertical variado (seção densa, seção arejada), largura de leitura 60–75 caracteres.
14. **Animação em tudo** (A: `hover:scale-105`, `animate-bounce`, `animate-pulse` decorativo). → Movimento só com
    função (entrada de conteúdo, mudança de estado), 120–200 ms, respeitando `prefers-reduced-motion`.
15. **Rodapé com 4 colunas de links que não levam a lugar nenhum** (A: `href="#"`). → Só páginas que existem.
16. **CTA duplicado "Get started / Learn more"** (A). → Um CTA primário com verbo específico ("Testar 7 dias grátis") e,
    se preciso, um secundário que leva a uma página real ("Ver preços").
17. **Fonte Inter em tudo + emoji como ícone** (A: emoji). → Tipografia com personalidade da marca (título e texto),
    ícones de uma família só.

## SaaS e sistemas

18. **Tela vazia sem próxima ação** ("Nenhum dado"). → Diga o que é a tela, por que está vazia e o botão que resolve.
19. **Spinner no meio da página** (A). → Esqueleto com a forma do conteúdo.
20. **Erro genérico** "Algo deu errado" / "Ops!" (A). → O que aconteceu, o que fazer, e "tentar de novo".
21. **Modal para tudo.** → Edição curta inline, fluxo longo em página/gaveta; modal só para confirmação e foco.
22. **Configurações num formulário gigante.** → Seções com título, descrição do efeito e salvar por seção.
23. **Tabela sem densidade** (linhas de 64 px, números à esquerda, ações espalhadas). → 40–44 px, números à direita e
    tabulares, ações no fim da linha, cabeçalho fixo, seleção em lote.
24. **Badge colorido para tudo.** → Badge só para status, com ponto/ícone + texto; o resto é texto.
25. **Botões todos primários.** → Um primário por área; secundário/fantasma para o resto; destrutivo vermelho com
    confirmação que diz o efeito.
26. **Dashboard que não responde "o que eu faço agora?".** → Alertas e pendências no topo, depois indicadores.

## Copy (pt-BR e en)

27. **Jargão de agência** (A): "revolucione", "potencialize", "alavanque", "solução completa", "experiência
    incrível", "seamless", "unlock", "supercharge", "leverage", "cutting-edge", "game-changer", "next-level".
    → Diga o que o produto faz e para quem, com um número real se houver.
28. **Exclamação e entusiasmo** (A: "Incrível!", "Uau!", "Tudo pronto!"). → Tom calmo e direto.
29. **Placeholder esquecido** (A: lorem ipsum, "TODO", "Em breve" sem data, "Seu texto aqui", "example.com" visível).
30. **Título genérico** ("Dashboard", "Visão geral" sem período). → Título com contexto.

## Mobile

31. **Tela de app que é site espremido.** → Navegação nativa (tab bar com 3–5 itens, voltar no topo), ações com o
    polegar embaixo, alvos ≥ 44 pt (iOS) / 48 dp (Android), safe areas.
32. **Modal web dentro do app.** → Sheet nativo (iOS) / bottom sheet (Android).
33. **Fonte e ícones da web.** → San Francisco/Roboto ou a fonte da marca com o peso certo; SF Symbols/Material Symbols.

## Código que denuncia pressa

34. **Botão só com ícone sem `aria-label`** (A). 35. **Imagem sem `alt`** (A). 36. **`console.log` e `alert(`** (A).
37. **Cor hex solta** (A). 38. **`!important` e z-index 9999** (A). 39. **Mesmo componente copiado com variações em
    várias telas** → extraia para o design system. 40. **Texto em inglês num produto pt-BR** (A: "Loading…", "Submit").
