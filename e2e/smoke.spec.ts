import { expect, test } from './fixtures.ts'

/**
 * Testes de fumaça (@smoke): rodam contra o build local no CI e contra a URL
 * pública depois do deploy e no monitoramento. Não simulam a API do Banco
 * Central: verificam o produto como o usuário o vê.
 */
test.describe('@smoke', () => {
  test('a página carrega e calcula uma simulação', async ({ page }) => {
    await page.goto('./')
    await expect(page).toHaveTitle('Rende Mais — Simulador de Renda Fixa')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Onde seu dinheiro rende mais?',
    )
    await expect(page.getByTestId('melhor-opcao')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByRole('table', { name: /Comparação/ }).locator('tbody tr')).toHaveCount(5)
    await expect(page.getByTestId('app-version')).toHaveText(/^v\d+\.\d+\.\d+ · \S+$/)
  })

  test('as páginas de conteúdo abrem pela navegação', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('link', { name: 'Como calculamos' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Como calculamos')
    await page.getByRole('link', { name: 'Sobre' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sobre o Rende Mais')
  })
})
