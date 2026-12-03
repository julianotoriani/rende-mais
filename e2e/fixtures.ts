import { type Page, expect, test as base } from '@playwright/test'

/** Respostas fixas do SGS, para os testes não dependerem do mercado do dia. */
const SGS: Record<string, { data: string; valor: string }> = {
  '432': { data: '10/12/2026', valor: '13.75' },
  '1178': { data: '02/12/2026', valor: '13.65' },
  '4389': { data: '01/12/2026', valor: '13.65' },
  '13522': { data: '01/10/2026', valor: '4.63' },
  '226': { data: '01/12/2026', valor: '0.1705' },
}

export async function mockBancoCentral(page: Page) {
  await page.route('https://api.bcb.gov.br/**', async (route) => {
    const code = /bcdata\.sgs\.(\d+)/.exec(route.request().url())?.[1] ?? ''
    const item = SGS[code]
    if (!item) return route.fulfill({ status: 404 })
    return route.fulfill({
      json: [item],
      headers: { 'Access-Control-Allow-Origin': '*' },
    })
  })
}

export async function blockBancoCentral(page: Page) {
  await page.route('https://api.bcb.gov.br/**', (route) => route.abort('internetdisconnected'))
}

/**
 * Falha o teste se a página registrar erros no console. Testes que derrubam a
 * rede de propósito ligam `expectNetworkErrors` para ignorar as falhas de
 * carregamento que o próprio navegador registra.
 */
export const test = base.extend<{ consoleErrors: string[]; expectNetworkErrors: boolean }>({
  expectNetworkErrors: [false, { option: true }],
  consoleErrors: [
    async ({ page, expectNetworkErrors }, use) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (message.type() !== 'error') return
        if (expectNetworkErrors && message.text().startsWith('Failed to load resource')) return
        errors.push(message.text())
      })
      await use(errors)
      expect(errors, 'erros no console do navegador').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
