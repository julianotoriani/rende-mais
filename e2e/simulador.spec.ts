import { blockBancoCentral, expect, mockBancoCentral, test } from './fixtures.ts'

test.describe('simulador (API do Banco Central simulada)', () => {
  test.beforeEach(async ({ page }) => {
    await mockBancoCentral(page)
  })

  test('compara os cinco produtos com os valores padrão', async ({ page }) => {
    await page.goto('./')
    await expect(page.getByText('Banco Central · atualizado em 01/12/2026')).toBeVisible()
    const rows = page
      .getByRole('table', { name: /Comparação dos investimentos/ })
      .locator('tbody tr')
    await expect(rows).toHaveCount(5)
    await expect(page.getByTestId('melhor-opcao')).toContainText('CDB')
    await expect(page.getByTestId('melhor-opcao')).toContainText('R$ 26.133,87')
  })

  test('a tabela de resultados cabe na tela, sem rolagem horizontal', async ({ page }) => {
    await page.goto('./')
    const wrapper = page.locator('.table-wrapper')
    await expect(wrapper.locator('tbody tr')).toHaveCount(5)
    const [scrollWidth, clientWidth] = await wrapper.evaluate((el) => [
      el.scrollWidth,
      el.clientWidth,
    ])
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
    await expect(page.getByRole('columnheader', { name: 'Valor líquido' })).toBeVisible()
  })

  test('recalcula quando o usuário muda os valores', async ({ page }) => {
    await page.goto('./')
    await page.getByLabel('Valor inicial').fill('50000')
    await page.getByLabel('Aporte mensal').fill('0')
    await page.getByRole('button', { name: '1 ano' }).click()
    await expect(page.getByTestId('melhor-opcao')).toContainText('Melhor opção em 12 meses (1 ano)')
    await expect(page).toHaveURL(/v=50000&a=0&m=12/)
  })

  test('link compartilhado reabre a mesma simulação', async ({ page }) => {
    await page.goto('./#/?v=5000&a=0&m=12&cdb=100&lci=100&ipca=6')
    await expect(page.getByLabel('Valor inicial')).toHaveValue('5000')
    await expect(page.getByTestId('melhor-opcao')).toContainText('LCI/LCA')
  })

  test('mostra erro de validação em vez de resultado', async ({ page }) => {
    await page.goto('./')
    await page.getByLabel('Prazo', { exact: true }).fill('0')
    await expect(page.getByText('O prazo não pode ser menor que 1.')).toBeVisible()
    await expect(page.getByTestId('melhor-opcao')).toHaveCount(0)
  })

  test('mostra os valores do mês ao passar o mouse no gráfico', async ({ page, isMobile }) => {
    test.skip(isMobile, 'hover não existe em tela de toque')
    await page.goto('./')
    const chart = page.getByTestId('grafico')
    await chart.scrollIntoViewIfNeeded()
    const box = await chart.boundingBox()
    if (!box) throw new Error('gráfico sem dimensões')
    await page.mouse.move(box.x + box.width - 20, box.y + box.height / 2)
    await expect(page.getByText(/^Mês 24 · investido R\$ 22\.000,00$/)).toBeVisible()
  })
})

test.describe('sem a API do Banco Central', () => {
  test.use({ expectNetworkErrors: true })

  test('continua funcionando com as taxas de referência', async ({ page }) => {
    await blockBancoCentral(page)
    await page.goto('./')
    await expect(
      page.getByText(/Banco Central indisponível · usando taxas de referência/),
    ).toBeVisible()
    await expect(page.getByTestId('melhor-opcao')).toBeVisible()
  })
})
