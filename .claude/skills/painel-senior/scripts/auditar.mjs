#!/usr/bin/env node
// Auditor da skill painel-senior (v2): procura sinais de interface "feita por IA" e de pressa em painéis, sites,
// SaaS e apps. Uso: node auditar.mjs <pastas ou arquivos…> [--json] [--max 25] [--ignorar a,b] [--so painel,site,copy,a11y,codigo]
// Linhas com o comentário `marca:` (efeito intencional da marca) são ignoradas.
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, extname, relative } from "node:path"

const args = process.argv.slice(2)
const valor = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : "")
const json = args.includes("--json")
const max = Number(valor("--max")) || 25
const ignorar = valor("--ignorar").split(",").filter(Boolean)
const so = valor("--so").split(",").filter(Boolean)
const alvos = args.filter((a, i) => !a.startsWith("--") && !["--max", "--ignorar", "--so"].includes(args[i - 1]))
if (!alvos.length) { console.error("Uso: node auditar.mjs <pastas…> [--json] [--max 25] [--so painel,site,copy,a11y,codigo]"); process.exit(1) }

// grupo, id, nome, gravidade, regex por linha, exceção (opcional) e a correção curta.
const SINAIS = [
  // ── os 5 do vídeo (painel) ──
  ["painel", "gradiente", "Gradiente decorativo", "alta", /\bbg-gradient-to-|linear-gradient\(|radial-gradient\(/, null, "Um acento chapado (cor sólida da marca)."],
  ["painel", "grafico-degrade", "Área de gráfico com degradê", "media", /<linearGradient\b|stopOpacity=\{?["']?0?\.[3-9]/, null, "Linha de 2 px; área lisa até 12% ou nenhuma."],
  ["painel", "icone-ladrilho", "Ícone colorido em ladrilho", "alta", /place-items-center[^"'`]*\brounded-(lg|xl|2xl|full)\b[^"'`]*\bbg-(brand-light|primary\/1\d|[a-z]+-(50|100|500\/1[05]|500\/20))\b[^"'`]*["'`]>\s*<[A-Z][\w.]* className=["'`]size-[3-6]/, /<button|<a /, "Tirar o ladrilho: rótulo cinza, número/título herói."],
  ["painel", "kpi-iguais", "Fileira de cartões iguais", "media", /\b(md|lg|xl):grid-cols-[45]\b/, /faixa-ind|marca:|^(?!.*\[\[).*\b\w+\.map\(|<(label|select|input)\b/, "Um primário + secundários, ou faixa de métricas."],
  ["painel", "sombra", "Sombra em superfície que não flutua", "media", /\bshadow-(md|lg|xl|2xl)\b/, /\b(fixed|absolute|popover|dropdown|menu|toast|tooltip|modal|mf-pop|sticky|z-\[?[4-9]\d)/, "Borda 1 px; sombra só no que flutua."],
  ["painel", "raio-grande", "Raio grande demais", "baixa", /\brounded-(3xl|\[(2[4-9]|[3-9]\d)px\])\b/, null, "Cartão 12, controle 8, badge 6."],
  ["painel", "saudacao", "Saudação genérica no título", "alta", /(Bem-vind[oa] de volta|Welcome back|\b(Bom dia|Boa tarde|Boa noite), \{|Hello, \{|Olá, \{)/i, /useState\(|wa\(|mensagem|texto:/i, "Título com contexto (o que mede e o período)."],
  ["painel", "pilula-delta", "Variação em pílula verbosa", "baixa", /(em relação a(o)? m[eê]s passado|from last month|vs\.? m[eê]s anterior)/i, null, "Variação curta: \"+12,5% vs set\"."],
  ["painel", "spinner-so", "Carregando só com spinner central", "baixa", /place-items-center py-(16|20|24)[^"']*["']><Loader2/, null, "Esqueleto com a forma da tela."],
  // ── sites ──
  ["site", "texto-gradiente", "Título em gradiente", "alta", /bg-clip-text[^"'`]*text-transparent|text-transparent[^"'`]*bg-clip-text/, null, "Título sólido; acento no CTA."],
  ["site", "pilula-hero", "Pílula 'AI/Novo' acima do título", "alta", /(AI[- ]powered|Powered by AI|Movido a IA|✨|New:|Novo!|Beta\b)/, null, "Tire; novidade real em link com data."],
  ["site", "blob", "Bolha/brilho desfocado decorativo", "media", /\bblur-(2xl|3xl)\b|shadow-[a-z]+-500\/[3-9]0/, null, "Superfícies sólidas."],
  ["site", "vidro", "Vidro fosco decorativo", "baixa", /backdrop-blur(-[a-z]+)?\b[^"'`]*bg-white\/(5|10|20)\b/, /fixed|sticky|header|nav/, "Fundo sólido; vidro só em barra fixa."],
  ["site", "prova-falsa", "Prova social genérica", "alta", /(Trusted by|Confiad[oa] por|\b\d{1,3}(\.|,)?\d{3}\+ (clientes|empresas|usuários|users|customers))/i, null, "Só prova real e verificável."],
  ["site", "cta-generico", "CTA genérico", "media", />\s*(Get [Ss]tarted|Learn [Mm]ore|Saiba mais|Comece agora|Clique aqui)\s*</, null, "Verbo específico: 'Testar 7 dias grátis'."],
  ["site", "animacao", "Animação decorativa", "baixa", /\bhover:scale-1(05|10)\b|\banimate-(bounce|spin-slow|ping)\b/, /Loader|carregando/i, "Movimento só com função, 120–200 ms."],
  ["site", "link-morto", "Link que não leva a lugar nenhum", "media", /href=["']#["']/, null, "Só páginas que existem."],
  // ── copy ──
  ["copy", "jargao", "Jargão de agência", "media", /\b(revolucion\w+|potencializ\w+|alavanc\w+|solução completa|experiência incrível|de ponta(?! a ponta)|seamless(ly)?|unlock|supercharge|leverage|cutting-edge|game[- ]changer|next-level|turbin\w+)\b/i, null, "Diga o que faz e para quem."],
  ["copy", "exclamacao", "Entusiasmo/exclamação no sistema", "baixa", /["'>](Ops!|Oops|Uau!|Incrível!|Tudo pronto!|Bem-vindo!|Parabéns!)/, null, "Tom calmo e direto."],
  ["copy", "placeholder", "Placeholder esquecido", "alta", /(lorem ipsum|[Ss]eu texto aqui|[Yy]our text here|\bTODO\b|\bFIXME\b|Em breve!)/, null, "Conteúdo real ou nada."],
  ["copy", "emoji", "Emoji na interface", "media", /[\u{1F300}-\u{1FAFF}\u{2600}-\u{2604}\u{2607}-\u{26FF}\u{2700}-\u{2712}\u{2714}-\u{27BF}]/u, /EMOJIS|emoji|<text /i, "Ícone da família do projeto ou nada."],
  ["copy", "ingles", "Texto em inglês num produto pt-BR", "baixa", />\s*(Loading\.\.\.|Loading…|Submit|Cancel|Save changes|Delete|Settings|Dashboard)\s*</, null, "Traduza (Carregando…, Salvar, Cancelar)."],
  // ── acessibilidade ──
  ["a11y", "botao-icone", "Botão só com ícone sem aria-label", "media", /<button(?![^>]*aria-label)[^>]*>\s*<[A-Z]\w* className=["'][^"']*size-[3-6][^"']*["'] \/>\s*<\/button>/, null, "aria-label descrevendo a ação."],
  ["a11y", "img-alt", "Imagem sem alt", "media", /<img(?![^>]*\balt=)[^>]*>/, null, "alt real (ou alt=\"\" se decorativa)."],
  ["a11y", "outline", "Foco removido", "media", /\boutline-none\b(?![^"'`]*focus)/, /inp|input|textarea|focus-visible/, "Foco visível (ring) em todo controle."],
  // ── código ──
  ["codigo", "cor-crua", "Cor hex solta na tela", "baixa", /(className|style)=.*#[0-9a-fA-F]{6}\b/, /marca:|tema|cores|svg|stroke|fill=/i, "Usar token (var/Tailwind do tema)."],
  ["codigo", "console", "console.log / alert esquecido", "baixa", /\bconsole\.log\(|\balert\(/, null, "Tirar; usar toast/registro."],
  ["codigo", "zindex", "z-index de pânico / !important", "baixa", /z-\[9999\]|z-index:\s*9999|!important/, /globals\.css|faixa-ind/, "Escala de camadas definida."],
].map(([grupo, id, nome, grav, re, exceto, fix]) => ({ grupo, id, nome, grav, re, exceto, fix })).filter((s) => !so.length || so.includes(s.grupo))

const EXT = new Set([".tsx", ".jsx", ".ts", ".css", ".vue", ".svelte", ".html", ".astro"])
const PULAR = /node_modules|\.next|dist\/|build\/|\.git\/|coverage|historico-claude|\.claude\/skills|android\/|ios\/|\.test\.|\.spec\./
const arquivos = []
const varrer = (p) => { if (PULAR.test(p) || ignorar.some((x) => p.includes(x))) return; const s = statSync(p); if (s.isDirectory()) for (const f of readdirSync(p)) varrer(join(p, f)); else if (EXT.has(extname(p))) arquivos.push(p) }
for (const a of alvos) { try { varrer(a) } catch { console.error(`Não achei: ${a}`) } }

const achados = []
let centralizados = 0, linhasUI = 0
for (const f of arquivos) {
  const linhas = readFileSync(f, "utf8").split("\n")
  linhas.forEach((l, i) => {
    if (/marca:/.test(l) || /^\s*(\/\/|\*|\/\*)/.test(l)) return
    if (/className=/.test(l)) { linhasUI++; if (/\btext-center\b/.test(l)) centralizados++ }
    for (const s of SINAIS) if (s.re.test(l) && !(s.exceto && s.exceto.test(l))) achados.push({ grupo: s.grupo, sinal: s.id, nome: s.nome, grav: s.grav, arquivo: relative(process.cwd(), f), linha: i + 1, trecho: l.trim().slice(0, 150) })
  })
}
// Sinal de conjunto: centralização excessiva (site).
if (linhasUI > 200 && centralizados / linhasUI > 0.12 && (!so.length || so.includes("site"))) achados.push({ grupo: "site", sinal: "centralizado", nome: "Tudo centralizado", grav: "media", arquivo: "(conjunto)", linha: 0, trecho: `${centralizados} de ${linhasUI} linhas com text-center` })

const peso = { alta: 3, media: 2, baixa: 1 }
const porSinal = [...new Map(achados.map((a) => [a.sinal, a])).values()].map((a) => ({ id: a.sinal, nome: a.nome, grupo: a.grupo, grav: a.grav, fix: SINAIS.find((s) => s.id === a.sinal)?.fix || "Alinhar à esquerda; ritmo variado.", total: achados.filter((x) => x.sinal === a.sinal).length, arquivos: new Set(achados.filter((x) => x.sinal === a.sinal).map((x) => x.arquivo)).size }))
const pontos = achados.reduce((t, a) => t + peso[a.grav], 0)
const nota = Math.max(0, Math.round(100 - (pontos / Math.max(1, arquivos.length)) * 12))
const porGrupo = Object.fromEntries(["painel", "site", "copy", "a11y", "codigo"].map((g) => [g, achados.filter((a) => a.grupo === g).length]))

if (json) { console.log(JSON.stringify({ arquivos: arquivos.length, achados: achados.length, nota, porGrupo, porSinal, itens: achados }, null, 2)); process.exit(0) }
console.log(`\nInterface sênior · auditoria de ${arquivos.length} arquivo(s)\nNota: ${nota}/100 · ${achados.length} achado(s) · ${Object.entries(porGrupo).map(([g, n]) => `${g} ${n}`).join(" · ")}\n`)
for (const s of porSinal.sort((a, b) => peso[b.grav] - peso[a.grav] || b.total - a.total)) {
  console.log(`■ ${s.nome} [${s.grupo} · ${s.grav}] · ${s.total} em ${s.arquivos} arquivo(s)\n  Correção: ${s.fix}`)
  for (const a of achados.filter((x) => x.sinal === s.id).slice(0, max)) console.log(`   ${a.arquivo}:${a.linha}  ${a.trecho}`)
  console.log("")
}
