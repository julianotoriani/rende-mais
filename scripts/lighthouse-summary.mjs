// Resume as notas do Lighthouse (execução representativa) para o
// $GITHUB_STEP_SUMMARY do job.
import { readFileSync } from 'node:fs'

const manifest = JSON.parse(readFileSync('.lighthouseci/reports/manifest.json', 'utf8'))
const run = manifest.find((entry) => entry.isRepresentativeRun) ?? manifest[0]
const names = {
  performance: 'Desempenho',
  accessibility: 'Acessibilidade',
  'best-practices': 'Boas práticas',
  seo: 'SEO',
}

const rows = Object.entries(names).map(([key, label]) => {
  const score = Math.round((run.summary[key] ?? 0) * 100)
  return `| ${label} | **${score}** |`
})

console.log(['## Lighthouse', '', '| Categoria | Nota |', '|---|---|', ...rows].join('\n'))
