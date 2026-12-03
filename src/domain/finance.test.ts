import { describe, expect, it } from 'vitest'
import {
  annualToMonthlyRate,
  cdiPercentToAnnual,
  incomeTaxRate,
  ipcaPlusToAnnual,
  monthlyToAnnualPercent,
  poupancaMonthlyRate,
  roundCents,
} from './finance'

describe('conversão de taxas', () => {
  it('converte 12,6825% a.a. em 1% a.m.', () => {
    expect(annualToMonthlyRate((1.01 ** 12 - 1) * 100)).toBeCloseTo(0.01, 12)
  })

  it('converte 1% a.m. em 12,6825% a.a.', () => {
    expect(monthlyToAnnualPercent(0.01)).toBeCloseTo(12.6825, 4)
  })

  it('ida e volta entre anual e mensal preserva a taxa', () => {
    expect(monthlyToAnnualPercent(annualToMonthlyRate(13.65))).toBeCloseTo(13.65, 10)
  })

  it('taxa zero continua zero', () => {
    expect(annualToMonthlyRate(0)).toBe(0)
  })
})

describe('percentual do CDI', () => {
  it('100% do CDI é o próprio CDI', () => {
    expect(cdiPercentToAnnual(13.65, 100)).toBeCloseTo(13.65, 10)
  })

  it('aplica o percentual sobre a taxa diária (110% de 10% ≈ 11,05%)', () => {
    expect(cdiPercentToAnnual(10, 110)).toBeCloseTo(11.0532, 4)
  })

  it('0% do CDI não rende nada', () => {
    expect(cdiPercentToAnnual(13.65, 0)).toBe(0)
  })
})

describe('Tesouro IPCA+', () => {
  it('compõe inflação e taxa real: (1,04 × 1,06) − 1 = 10,24%', () => {
    expect(ipcaPlusToAnnual(4, 6)).toBeCloseTo(10.24, 10)
  })
})

describe('poupança', () => {
  it('Selic acima de 8,5%: 0,5% a.m. quando a TR é zero', () => {
    expect(poupancaMonthlyRate(13.75, 0)).toBeCloseTo(0.005, 12)
  })

  it('Selic acima de 8,5%: compõe 0,5% com a TR', () => {
    expect(poupancaMonthlyRate(13.75, 0.17)).toBeCloseTo(1.005 * 1.0017 - 1, 12)
  })

  it('Selic igual a 8,5% já usa a regra dos 70%', () => {
    expect(poupancaMonthlyRate(8.5, 0)).toBeCloseTo(annualToMonthlyRate(8.5 * 0.7), 12)
  })

  it('Selic abaixo de 8,5%: 70% da Selic mensalizada', () => {
    expect(poupancaMonthlyRate(6, 0)).toBeCloseTo(0.0034343793, 9)
  })
})

describe('IR regressivo', () => {
  it.each([
    [0, 0.225],
    [180, 0.225],
    [181, 0.2],
    [360, 0.2],
    [361, 0.175],
    [720, 0.175],
    [721, 0.15],
    [3650, 0.15],
  ])('%i dias → alíquota %f', (days, rate) => {
    expect(incomeTaxRate(days)).toBe(rate)
  })
})

describe('arredondamento', () => {
  it('arredonda para centavos', () => {
    expect(roundCents(10.004)).toBe(10)
    expect(roundCents(10.006)).toBe(10.01)
  })

  it('não sofre com o erro de ponto flutuante de 1,005', () => {
    expect(roundCents(1.005)).toBe(1.01)
  })
})
