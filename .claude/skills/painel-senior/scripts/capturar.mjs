#!/usr/bin/env node
// Capturas da skill painel-senior: abre cada rota em 375, 768 e 1440 px, salva PNG, mede estouro horizontal
// (e quem estoura) e erros de JS. Uso:
//   PW=<pasta com node_modules/playwright> node capturar.mjs <url-base> <rota1> <rota2> … [--saida pasta] [--larguras 375,1440]
//   [--sessao chave=valor] (grava no localStorage antes de abrir, ex.: token de login de teste)
import { mkdirSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"

const args = process.argv.slice(2)
const valor = (k, pad = "") => (args.includes(k) ? args[args.indexOf(k) + 1] : pad)
const base = args[0]
const rotas = args.slice(1).filter((a, i, l) => !a.startsWith("--") && !l[i - 1]?.startsWith("--"))
if (!base || !rotas.length) { console.error("Uso: PW=<pasta> node capturar.mjs <url-base> <rotas…> [--saida pasta] [--larguras 375,768,1440] [--sessao chave=valor]"); process.exit(1) }
const saida = valor("--saida", "capturas"); mkdirSync(saida, { recursive: true })
const larguras = valor("--larguras", "375,768,1440").split(",").map(Number)
const sessao = valor("--sessao")
const req = createRequire(join(process.env.PW || process.cwd(), "package.json"))
const { chromium } = req("playwright")

const b = await chromium.launch()
const res = []
for (const w of larguras) {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 500 ? 812 : 900 }, serviceWorkers: "block" })
  if (sessao) { const [k, ...v] = sessao.split("="); await ctx.addInitScript(([k2, v2]) => localStorage.setItem(k2, v2), [k, v.join("=")]) }
  const p = await ctx.newPage(); let erros = []
  p.on("pageerror", (e) => erros.push(e.message))
  for (const r of rotas) {
    erros = []
    await p.goto(base.replace(/\/$/, "") + r, { waitUntil: "networkidle", timeout: 30000 }).catch(() => {})
    await p.waitForTimeout(800)
    const nome = `${(r.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "inicio")}-${w}.png`
    await p.screenshot({ path: join(saida, nome), fullPage: true })
    const estouro = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth).catch(() => 0)
    // Culpado = quem passa da largura sem estar dentro de uma área que já rola ou corta (overflow auto/hidden).
    const culpados = estouro > 1 ? await p.evaluate(() => {
      const dentroDeRolagem = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (["auto", "scroll", "hidden", "clip"].includes(o)) return true } return false }
      return [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 && r.width > 0 && !dentroDeRolagem(e) }).slice(0, 4).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(" ").slice(0, 4).join(".")}`)
    }).catch(() => []) : []
    res.push({ rota: r, largura: w, arquivo: nome, estouro, culpados, erros })
    console.log(`${estouro > 1 || erros.length ? "ATENÇÃO" : "ok     "} ${w}px ${r}${estouro > 1 ? ` · estoura ${estouro}px (${culpados.join(", ")})` : ""}${erros.length ? ` · ${erros.length} erro(s) de JS` : ""}`)
  }
  await ctx.close()
}
await b.close()
writeFileSync(join(saida, "capturas.json"), JSON.stringify(res, null, 2))
console.log(`\n${res.filter((x) => x.estouro > 1).length} com estouro, ${res.filter((x) => x.erros.length).length} com erro de JS · capturas em ${saida}`)
