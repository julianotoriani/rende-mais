// Orçamento de tamanho do bundle: falha o pipeline se o JavaScript ou o CSS
// enviados ao usuário (comprimidos com gzip) passarem do limite.
import { appendFileSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const BUDGETS_KB = { js: 90, css: 12 }
const ASSETS_DIR = 'dist/assets'

const totals = { js: 0, css: 0 }
for (const file of readdirSync(ASSETS_DIR)) {
  const kind = file.endsWith('.js') ? 'js' : file.endsWith('.css') ? 'css' : null
  if (kind) totals[kind] += gzipSync(readFileSync(join(ASSETS_DIR, file))).length
}

let failed = false
const rows = Object.entries(BUDGETS_KB).map(([kind, budget]) => {
  const sizeKb = totals[kind] / 1024
  const ok = sizeKb <= budget
  failed ||= !ok
  return `| ${kind.toUpperCase()} | ${sizeKb.toFixed(1)} kB | ${budget} kB | ${ok ? '✅' : '❌ acima do orçamento'} |`
})

const report = [
  '## Orçamento do bundle (gzip)',
  '',
  '| Tipo | Tamanho | Limite | Situação |',
  '|---|---|---|---|',
  ...rows,
].join('\n')

console.log(report)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`)
if (failed) {
  console.error('\nBundle acima do orçamento. Reduza dependências ou divida o código.')
  process.exit(1)
}
