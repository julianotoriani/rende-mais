// Converte coverage/coverage-summary.json numa tabela Markdown para o
// resumo do job no GitHub Actions ($GITHUB_STEP_SUMMARY).
import { readFileSync } from 'node:fs'

const summary = JSON.parse(readFileSync('coverage/coverage-summary.json', 'utf8'))
const { total } = summary
const metrics = ['lines', 'statements', 'functions', 'branches']
const names = { lines: 'Linhas', statements: 'Instruções', functions: 'Funções', branches: 'Ramos' }

const rows = metrics.map((m) => {
  const { covered, total: all, pct } = total[m]
  return `| ${names[m]} | ${covered}/${all} | **${pct.toFixed(2)}%** |`
})

console.log(
  ['## Cobertura de testes', '', '| Métrica | Cobertos | % |', '|---|---|---|', ...rows].join('\n'),
)
