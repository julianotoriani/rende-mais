import { describe, expect, it } from 'vitest'
import { formatBRL, formatBRLAxis, formatDate, formatMonths, formatPercent } from './format'

describe('formatação', () => {
  it('formata reais no padrão brasileiro', () => {
    expect(formatBRL(1234.5)).toBe('R$ 1.234,50')
    expect(formatBRL(0)).toBe('R$ 0,00')
  })

  it('formata percentuais com duas casas', () => {
    expect(formatPercent(13.65)).toBe('13,65%')
    expect(formatPercent(7)).toBe('7,00%')
  })

  it('converte datas ISO para dd/mm/aaaa', () => {
    expect(formatDate('2026-12-01')).toBe('01/12/2026')
  })

  it('devolve a data como veio quando não é ISO', () => {
    expect(formatDate('ontem')).toBe('ontem')
  })

  it.each([
    [1, '1 mês'],
    [6, '6 meses'],
    [18, '18 meses'],
    [12, '12 meses (1 ano)'],
    [24, '24 meses (2 anos)'],
  ])('%i → %s', (months, label) => {
    expect(formatMonths(months)).toBe(label)
  })
})

describe('rótulos de eixo', () => {
  it('abaixo de 10 mil mostra o valor cheio, sem centavos', () => {
    expect(formatBRLAxis(0)).toBe('R$ 0')
    expect(formatBRLAxis(2500)).toBe('R$ 2.500')
  })

  it('a partir de 10 mil usa notação compacta', () => {
    expect(formatBRLAxis(25_000)).toBe('R$ 25 mil')
    expect(formatBRLAxis(1_500_000)).toBe('R$ 1,5 mi')
  })
})
