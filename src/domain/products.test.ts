import { describe, expect, it } from 'vitest'
import { monthlyToAnnualPercent } from './finance'
import { DEFAULT_PARAMS, PRODUCTS, compareProducts, getProduct } from './products'
import type { MarketRates, ProductParams } from './types'

const RATES: MarketRates = {
  selic: 13.75,
  selicOver: 13.65,
  cdi: 13.65,
  ipca12m: 4.63,
  tr: 0.17,
  referenceDate: '2026-12-01',
}

const AT_PAR: ProductParams = { cdbPercentOfCdi: 100, lciPercentOfCdi: 100, ipcaRealRate: 6 }

describe('catálogo de produtos', () => {
  it('tem cinco produtos com ids únicos', () => {
    const ids = PRODUCTS.map((p) => p.id)
    expect(ids).toHaveLength(5)
    expect(new Set(ids).size).toBe(5)
  })

  it('encontra um produto pelo id', () => {
    expect(getProduct('cdb').name).toBe('CDB')
  })

  it('recusa um id desconhecido', () => {
    // @ts-expect-error id inválido de propósito
    expect(() => getProduct('bitcoin')).toThrow('Produto desconhecido')
  })

  it('só Poupança e LCI/LCA são isentas de IR', () => {
    const exempt = PRODUCTS.filter((p) => !p.taxable).map((p) => p.id)
    expect(exempt).toEqual(['poupanca', 'lci-lca'])
  })
})

describe('taxa anual de cada produto', () => {
  it('Tesouro Selic usa a Selic over', () => {
    expect(getProduct('tesouro-selic').annualRate(RATES, AT_PAR)).toBe(13.65)
  })

  it('CDB e LCI a 100% do CDI rendem o CDI', () => {
    expect(getProduct('cdb').annualRate(RATES, AT_PAR)).toBeCloseTo(13.65, 8)
    expect(getProduct('lci-lca').annualRate(RATES, AT_PAR)).toBeCloseTo(13.65, 8)
  })

  it('Tesouro IPCA+ compõe IPCA e taxa real', () => {
    expect(getProduct('tesouro-ipca').annualRate(RATES, AT_PAR)).toBeCloseTo(
      (1.0463 * 1.06 - 1) * 100,
      8,
    )
  })

  it('Poupança anualiza 0,5% a.m. + TR', () => {
    const expected = monthlyToAnnualPercent(1.005 * 1.0017 - 1)
    expect(getProduct('poupanca').annualRate(RATES, AT_PAR)).toBeCloseTo(expected, 8)
  })
})

describe('compareProducts', () => {
  const input = { initialAmount: 10_000, monthlyContribution: 500, months: 24 }

  it('devolve um resultado por produto, do maior para o menor líquido', () => {
    const results = compareProducts(input, RATES, DEFAULT_PARAMS)
    expect(results).toHaveLength(5)
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1]?.netBalance).toBeGreaterThanOrEqual(results[i]?.netBalance ?? 0)
    }
  })

  it('com a mesma taxa, a LCI isenta vence o CDB tributado', () => {
    const results = compareProducts(input, RATES, AT_PAR)
    const position = (id: string) => results.findIndex((r) => r.productId === id)
    expect(position('lci-lca')).toBeLessThan(position('cdb'))
  })

  it('todos os produtos recebem o mesmo total investido', () => {
    const results = compareProducts(input, RATES, DEFAULT_PARAMS)
    expect(new Set(results.map((r) => r.totalInvested))).toEqual(new Set([22_000]))
  })

  it('guarda a taxa anual usada em cada resultado', () => {
    const results = compareProducts(input, RATES, AT_PAR)
    expect(results.find((r) => r.productId === 'tesouro-selic')?.annualRate).toBe(13.65)
  })
})
