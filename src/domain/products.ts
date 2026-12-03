import {
  annualToMonthlyRate,
  cdiPercentToAnnual,
  ipcaPlusToAnnual,
  monthlyToAnnualPercent,
  poupancaMonthlyRate,
} from './finance'
import { simulate } from './simulate'
import type {
  MarketRates,
  ProductId,
  ProductParams,
  SimulationInput,
  SimulationResult,
} from './types'

export interface ProductDefinition {
  id: ProductId
  name: string
  /** Rendimento sujeito ao IR regressivo? */
  taxable: boolean
  guarantee: string
  description: string
  /** Taxa bruta efetiva anual, %. */
  annualRate: (rates: MarketRates, params: ProductParams) => number
}

export const PRODUCTS: readonly ProductDefinition[] = [
  {
    id: 'poupanca',
    name: 'Poupança',
    taxable: false,
    guarantee: 'FGC',
    description: '0,5% a.m. + TR quando a Selic está acima de 8,5% a.a.; isenta de IR.',
    annualRate: (rates) => monthlyToAnnualPercent(poupancaMonthlyRate(rates.selic, rates.tr)),
  },
  {
    id: 'tesouro-selic',
    name: 'Tesouro Selic',
    taxable: true,
    guarantee: 'Tesouro Nacional',
    description: 'Acompanha a taxa Selic; liquidez diária; IR regressivo.',
    annualRate: (rates) => rates.selicOver,
  },
  {
    id: 'cdb',
    name: 'CDB',
    taxable: true,
    guarantee: 'FGC',
    description: 'Percentual do CDI definido pelo banco; IR regressivo.',
    annualRate: (rates, params) => cdiPercentToAnnual(rates.cdi, params.cdbPercentOfCdi),
  },
  {
    id: 'lci-lca',
    name: 'LCI/LCA',
    taxable: false,
    guarantee: 'FGC',
    description: 'Percentual do CDI; isenta de IR para pessoa física.',
    annualRate: (rates, params) => cdiPercentToAnnual(rates.cdi, params.lciPercentOfCdi),
  },
  {
    id: 'tesouro-ipca',
    name: 'Tesouro IPCA+',
    taxable: true,
    guarantee: 'Tesouro Nacional',
    description: 'Inflação (IPCA) + taxa real contratada; IR regressivo.',
    annualRate: (rates, params) => ipcaPlusToAnnual(rates.ipca12m, params.ipcaRealRate),
  },
]

export const DEFAULT_PARAMS: ProductParams = {
  cdbPercentOfCdi: 110,
  lciPercentOfCdi: 92,
  ipcaRealRate: 7,
}

export function getProduct(id: ProductId): ProductDefinition {
  const product = PRODUCTS.find((p) => p.id === id)
  if (!product) throw new Error(`Produto desconhecido: ${id}`)
  return product
}

/**
 * Simula a mesma aplicação em todos os produtos e devolve os resultados do
 * maior para o menor valor líquido de resgate.
 */
export function compareProducts(
  input: SimulationInput,
  rates: MarketRates,
  params: ProductParams,
): SimulationResult[] {
  const results = PRODUCTS.map((product): SimulationResult => {
    const annualRate = product.annualRate(rates, params)
    const outcome = simulate(input, annualToMonthlyRate(annualRate), product.taxable)
    return Object.assign(outcome, { productId: product.id, annualRate })
  })
  return results.toSorted((a, b) => b.netBalance - a.netBalance)
}
