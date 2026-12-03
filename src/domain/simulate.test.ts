import { describe, expect, it } from 'vitest'
import { investedAt, simulate } from './simulate'

const ONE_PERCENT = 0.01

/** Rendimento de um lote a 1% a.m. depois de `months` meses. */
const gainOf = (amount: number, months: number) => amount * (1.01 ** months - 1)

describe('simulate', () => {
  it('sem rendimento, o líquido é exatamente o que foi investido', () => {
    const result = simulate({ initialAmount: 1000, monthlyContribution: 100, months: 12 }, 0, true)
    expect(result.totalInvested).toBe(2200)
    expect(result.grossBalance).toBe(2200)
    expect(result.incomeTax).toBe(0)
    expect(result.netBalance).toBe(2200)
    expect(result.netReturnPercent).toBe(0)
  })

  it('aporte único segue juros compostos', () => {
    const result = simulate(
      { initialAmount: 1000, monthlyContribution: 0, months: 12 },
      ONE_PERCENT,
      false,
    )
    expect(result.grossBalance).toBeCloseTo(1000 * 1.01 ** 12, 2)
    expect(result.netBalance).toBe(result.grossBalance)
  })

  it('aportes mensais batem com a fórmula do valor futuro de uma série', () => {
    const result = simulate(
      { initialAmount: 0, monthlyContribution: 100, months: 12 },
      ONE_PERCENT,
      false,
    )
    const expected = (100 * (1.01 ** 12 - 1)) / 0.01
    expect(result.totalInvested).toBe(1200)
    expect(result.grossBalance).toBeCloseTo(expected, 2)
  })

  it.each([
    [6, 0.225],
    [12, 0.2],
    [24, 0.175],
    [25, 0.15],
  ])('aporte único por %i meses paga IR de %f sobre o rendimento', (months, rate) => {
    const result = simulate(
      { initialAmount: 1000, monthlyContribution: 0, months },
      ONE_PERCENT,
      true,
    )
    const gain = 1000 * 1.01 ** months - 1000
    expect(result.incomeTax).toBeCloseTo(gain * rate, 2)
    expect(result.netBalance).toBeCloseTo(1000 + gain * (1 - rate), 2)
  })

  it('cada aporte paga IR pela própria idade', () => {
    // 8 meses: o aporte inicial fica 240 dias (20%), o do mês 1 fica 210 dias
    // (20%) e os dos meses 2 a 8 ficam 180 dias ou menos (22,5%).
    const result = simulate(
      { initialAmount: 1000, monthlyContribution: 100, months: 8 },
      ONE_PERCENT,
      true,
    )
    let expectedTax = gainOf(1000, 8) * 0.2 + gainOf(100, 7) * 0.2
    for (let age = 6; age >= 0; age--) expectedTax += gainOf(100, age) * 0.225
    expect(result.incomeTax).toBeCloseTo(expectedTax, 2)
  })

  it('produto isento não paga IR', () => {
    const result = simulate(
      { initialAmount: 5000, monthlyContribution: 200, months: 36 },
      ONE_PERCENT,
      false,
    )
    expect(result.incomeTax).toBe(0)
    expect(result.netYield).toBe(result.grossYield)
  })

  it('rendimento bruto é saldo bruto menos o investido', () => {
    const result = simulate(
      { initialAmount: 2500, monthlyContribution: 300, months: 30 },
      0.009,
      true,
    )
    expect(result.grossYield).toBeCloseTo(result.grossBalance - result.totalInvested, 2)
    expect(result.netYield).toBeCloseTo(result.grossYield - result.incomeTax, 2)
  })

  it('linha do tempo começa no aporte inicial e termina no líquido final', () => {
    const result = simulate(
      { initialAmount: 1000, monthlyContribution: 100, months: 24 },
      ONE_PERCENT,
      true,
    )
    expect(result.netTimeline).toHaveLength(25)
    expect(result.netTimeline[0]).toBe(1000)
    expect(result.netTimeline.at(-1)).toBe(result.netBalance)
  })

  it('com taxa positiva o saldo líquido nunca diminui', () => {
    const { netTimeline } = simulate(
      { initialAmount: 1000, monthlyContribution: 50, months: 60 },
      ONE_PERCENT,
      true,
    )
    for (let month = 1; month < netTimeline.length; month++) {
      expect(netTimeline[month]).toBeGreaterThanOrEqual(netTimeline[month - 1] ?? 0)
    }
  })

  it('sem nenhum aporte, tudo é zero', () => {
    const result = simulate(
      { initialAmount: 0, monthlyContribution: 0, months: 12 },
      ONE_PERCENT,
      true,
    )
    expect(result.totalInvested).toBe(0)
    expect(result.netBalance).toBe(0)
    expect(result.netReturnPercent).toBe(0)
  })

  it('rentabilidade líquida é o rendimento líquido sobre o investido', () => {
    const result = simulate(
      { initialAmount: 1000, monthlyContribution: 0, months: 12 },
      ONE_PERCENT,
      false,
    )
    expect(result.netReturnPercent).toBeCloseTo((1.01 ** 12 - 1) * 100, 2)
  })
})

describe('investedAt', () => {
  const input = { initialAmount: 1000, monthlyContribution: 100, months: 12 }

  it('no mês 0 só existe o aporte inicial', () => {
    expect(investedAt(input, 0)).toBe(1000)
  })

  it('soma um aporte por mês', () => {
    expect(investedAt(input, 5)).toBe(1500)
  })

  it('não passa do prazo da simulação', () => {
    expect(investedAt(input, 99)).toBe(2200)
  })
})
