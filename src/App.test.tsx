import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { fakeBcbFetch } from './test/bcbFixtures'

async function renderApp() {
  const user = userEvent.setup()
  render(<App />)
  return { user }
}

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fakeBcbFetch())
  })

  it('mostra as taxas do Banco Central e o ranking dos cinco produtos', async () => {
    await renderApp()
    expect(await screen.findByText('Banco Central · atualizado em 01/12/2026')).toBeInTheDocument()
    const table = screen.getByRole('table', { name: /Comparação dos investimentos/ })
    expect(within(table).getAllByRole('row')).toHaveLength(6)
    expect(screen.getByTestId('melhor-opcao')).toHaveTextContent(
      'Melhor opção em 24 meses (2 anos)',
    )
    expect(screen.getByTestId('melhor-opcao')).toHaveTextContent('CDB')
  })

  it('usa as taxas de referência e avisa quando a API falha', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new TypeError('offline'))),
    )
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    await renderApp()
    expect(await screen.findByText(/Banco Central indisponível/)).toBeInTheDocument()
    expect(screen.getByRole('table', { name: /Comparação/ })).toBeInTheDocument()
  })

  it('recalcula ao escolher um prazo sugerido e atualiza o link', async () => {
    const { user } = await renderApp()
    await screen.findByTestId('melhor-opcao')
    await user.click(screen.getByRole('button', { name: '5 anos' }))
    expect(screen.getByLabelText('Prazo')).toHaveValue(60)
    expect(screen.getByTestId('melhor-opcao')).toHaveTextContent(
      'Melhor opção em 60 meses (5 anos)',
    )
    expect(window.location.hash).toContain('m=60')
  })

  it('aponta o erro e esconde o resultado quando um campo é inválido', async () => {
    const { user } = await renderApp()
    await screen.findByTestId('melhor-opcao')
    await user.clear(screen.getByLabelText('Prazo'))
    expect(screen.getByText('Informe o prazo.')).toBeInTheDocument()
    expect(screen.getByLabelText('Prazo')).toHaveAttribute('aria-invalid', 'true')
    expect(
      screen.getByText('Corrija os campos destacados para ver a comparação.'),
    ).toBeInTheDocument()
    expect(screen.queryByTestId('melhor-opcao')).not.toBeInTheDocument()
  })

  it('abre uma simulação compartilhada a partir do link', async () => {
    window.location.hash = '#/?v=5000&a=0&m=12&cdb=100&lci=100&ipca=6'
    await renderApp()
    expect(screen.getByLabelText('Valor inicial')).toHaveValue(5000)
    expect(screen.getByLabelText('Aporte mensal')).toHaveValue(0)
    // Mesma taxa e LCI isenta: LCI/LCA vence.
    expect(await screen.findByTestId('melhor-opcao')).toHaveTextContent('LCI/LCA')
  })

  it('navega entre as páginas e atualiza o título', async () => {
    const { user } = await renderApp()
    await user.click(screen.getByRole('link', { name: 'Como calculamos' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Como calculamos' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('Como calculamos — Rende Mais')
    expect(screen.getByRole('link', { name: 'Como calculamos' })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await user.click(screen.getByRole('link', { name: 'Sobre' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Sobre o Rende Mais' }),
    ).toBeInTheDocument()
  })

  it('mostra uma página de erro para rotas desconhecidas', async () => {
    window.location.hash = '#/nao-existe'
    await renderApp()
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
  })

  it('reserva os espaços de publicidade e exibe a versão', async () => {
    await renderApp()
    await screen.findByTestId('melhor-opcao')
    expect(screen.getAllByRole('complementary', { name: 'Publicidade' })).toHaveLength(2)
    expect(screen.getByRole('complementary', { name: 'Conteúdo patrocinado' })).toBeInTheDocument()
    expect(screen.getByTestId('app-version')).toHaveTextContent(/^v\d+\.\d+\.\d+ · \S+$/)
  })
})

describe('compartilhar', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fakeBcbFetch())
  })

  it('copia o link para a área de transferência', async () => {
    const { user } = await renderApp()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    await user.click(await screen.findByRole('button', { name: 'Copiar link da simulação' }))
    expect(writeText).toHaveBeenCalledWith(window.location.href)
    expect(screen.getByText(/Link copiado!/)).toBeInTheDocument()
  })

  it('explica o que fazer quando não consegue copiar', async () => {
    const { user } = await renderApp()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('negado'))
    await user.click(await screen.findByRole('button', { name: 'Copiar link da simulação' }))
    expect(screen.getByText(/Não foi possível copiar/)).toBeInTheDocument()
  })
})

describe('gráfico', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fakeBcbFetch())
  })

  it('descreve o resultado para leitores de tela', async () => {
    await renderApp()
    const chart = await screen.findByRole('img', {
      name: /rendimento líquido acumulado em 24 meses/,
    })
    expect(chart).toHaveAccessibleName(/CDB termina na frente/)
  })

  it('mostra os valores do mês sob o cursor e some ao sair', async () => {
    await renderApp()
    const chart = await screen.findByTestId('grafico')
    vi.spyOn(chart, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 640,
      height: 280,
      right: 640,
      bottom: 280,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    })
    // Ponta direita da área de plotagem = último mês.
    act(() => {
      fireEvent.pointerMove(chart, { clientX: 630, clientY: 100 })
    })
    const tooltip = screen.getByText(/^Mês 24 · investido/)
    expect(tooltip).toHaveTextContent('investido R$ 22.000,00')

    act(() => {
      fireEvent.pointerLeave(chart)
    })
    expect(screen.queryByText(/^Mês 24/)).not.toBeInTheDocument()
  })
})
