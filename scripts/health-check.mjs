// Health check da aplicação publicada. Usado em dois momentos:
//   - logo depois do deploy, esperando a nova versão entrar no ar;
//   - pelo monitoramento agendado, para saber se a versão no ar continua de pé.
//
// Uso: node scripts/health-check.mjs <url> [--expect-commit <sha>]
//        [--attempts 3] [--delay 10] [--timeout 10] [--json resultado.json]
//
// Sai com código 1 se alguma verificação crítica falhar em todas as tentativas.
import { appendFileSync, writeFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'
import { parseArgs } from 'node:util'

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'expect-commit': { type: 'string' },
    attempts: { type: 'string', default: '3' },
    delay: { type: 'string', default: '10' },
    timeout: { type: 'string', default: '10' },
    json: { type: 'string' },
  },
})

const rawUrl = positionals[0] ?? process.env.APP_URL
if (!rawUrl) {
  console.error('Informe a URL: node scripts/health-check.mjs <url>')
  process.exit(2)
}
const baseUrl = new URL(rawUrl.endsWith('/') ? rawUrl : `${rawUrl}/`)
const expectedCommit = options['expect-commit']?.slice(0, 7)
const attempts = Number(options.attempts)
const delaySeconds = Number(options.delay)
const timeoutMs = Number(options.timeout) * 1000
const BCB_PROBE = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.4389/dados/ultimos/1?formato=json'

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?$/
const COMMIT = /^(?:[0-9a-f]{7}|local|docker)$/

/**
 * O version.json vem da rede: só aceitamos campos no formato esperado. Sem
 * isso, um valor com quebra de linha poderia injetar saídas falsas no
 * $GITHUB_OUTPUT ou conteúdo no resumo do job (achado do CodeQL).
 */
function parseManifest(body) {
  const data = JSON.parse(body)
  const version =
    typeof data?.version === 'string' && SEMVER.test(data.version) ? data.version : null
  const commit = typeof data?.commit === 'string' && COMMIT.test(data.commit) ? data.commit : null
  return version && commit ? { version, commit } : null
}

async function timedFetch(url) {
  const started = performance.now()
  const response = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'Cache-Control': 'no-cache', 'User-Agent': 'rende-mais-health-check' },
  })
  const body = await response.text()
  return { response, body, ms: Math.round(performance.now() - started) }
}

function describeError(error) {
  if (error?.name === 'TimeoutError') return `sem resposta em ${timeoutMs / 1000} s`
  return error?.cause?.code ?? error?.message ?? String(error)
}

async function runChecks() {
  const checks = []
  const add = (name, ok, detail, critical = true) => checks.push({ name, ok, detail, critical })

  // 1. A página responde?
  let html = ''
  try {
    const { response, body, ms } = await timedFetch(baseUrl)
    html = body
    add('Página responde', response.status === 200, `HTTP ${response.status} em ${ms} ms`)
    const hasContent = body.includes('<title>Rende Mais') && body.includes('id="root"')
    add(
      'Conteúdo esperado',
      hasContent,
      hasContent ? 'título e raiz da SPA presentes' : 'HTML inesperado',
    )
  } catch (error) {
    add('Página responde', false, describeError(error))
  }

  // 2. O JavaScript da SPA carrega? Sem ele a página fica em branco.
  const scriptSrc = /<script[^>]+src="([^"]+\.js)"/.exec(html)?.[1]
  if (scriptSrc) {
    try {
      const { response, ms } = await timedFetch(new URL(scriptSrc, baseUrl))
      const isJs = (response.headers.get('content-type') ?? '').includes('javascript')
      add('Bundle JavaScript', response.ok && isJs, `HTTP ${response.status} em ${ms} ms`)
    } catch (error) {
      add('Bundle JavaScript', false, describeError(error))
    }
  } else {
    add('Bundle JavaScript', false, 'script não encontrado no HTML')
  }

  // 3. Qual versão está no ar? (gerada no build: dist/version.json)
  let version = null
  try {
    const { response, body } = await timedFetch(new URL(`version.json?t=${Date.now()}`, baseUrl))
    version = response.ok ? parseManifest(body) : null
    const matches = !expectedCommit || version?.commit === expectedCommit
    const detail = version
      ? `v${version.version} · ${version.commit}${matches ? '' : ` (esperado ${expectedCommit})`}`
      : `HTTP ${response.status}${response.ok ? ' (conteúdo inválido)' : ''}`
    add(
      expectedCommit ? 'Versão nova no ar' : 'Versão publicada',
      Boolean(version) && matches,
      detail,
    )
  } catch (error) {
    add('Versão publicada', false, describeError(error))
  }

  // 4. Dependência externa (não crítica: o app tem taxas de referência).
  try {
    const { response, ms } = await timedFetch(BCB_PROBE)
    add('API do Banco Central', response.ok, `HTTP ${response.status} em ${ms} ms`, false)
  } catch (error) {
    add('API do Banco Central', false, describeError(error), false)
  }

  return { checks, version }
}

let result
for (let attempt = 1; attempt <= attempts; attempt++) {
  result = await runChecks()
  result.attempt = attempt
  const failing = result.checks.filter((c) => c.critical && !c.ok)
  console.log(
    `Tentativa ${attempt}/${attempts}: ${failing.length === 0 ? 'OK' : `falhou (${failing.map((c) => c.name).join(', ')})`}`,
  )
  if (failing.length === 0 || attempt === attempts) break
  await sleep(delaySeconds * 1000)
}

const healthy = result.checks.every((c) => c.ok || !c.critical)
const icon = (c) => (c.ok ? '✅' : c.critical ? '❌' : '⚠️')
const summary = [
  `## ${healthy ? '🟢 Aplicação disponível' : '🔴 Aplicação indisponível'}`,
  '',
  `- URL: ${baseUrl.href}`,
  `- Verificado em: ${new Date().toISOString()}`,
  `- Tentativas: ${result.attempt} de ${attempts}`,
  '',
  '| | Verificação | Detalhe |',
  '|---|---|---|',
  ...result.checks.map(
    (c) => `| ${icon(c)} | ${c.name}${c.critical ? '' : ' (não crítica)'} | ${c.detail} |`,
  ),
  '',
].join('\n')

console.log(`\n${summary}`)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary)
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `healthy=${healthy}\n`)
if (options.json) {
  writeFileSync(
    options.json,
    `${JSON.stringify({ url: baseUrl.href, healthy, checkedAt: new Date().toISOString(), ...result }, null, 2)}\n`,
  )
}
process.exit(healthy ? 0 : 1)
