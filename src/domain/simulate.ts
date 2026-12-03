import { DAYS_PER_MONTH, incomeTaxRate, roundCents } from './finance'
import type { SimulationInput } from './types'

export interface SimulationOutcome {
  totalInvested: number
  grossBalance: number
  grossYield: number
  incomeTax: number
  netBalance: number
  netYield: number
  netReturnPercent: number
  netTimeline: number[]
}

interface Lot {
  /** Mês em que o dinheiro entrou (0 = aporte inicial). */
  month: number
  amount: number
}

/**
 * Aportes da simulação: o inicial no mês 0 e um aporte mensal ao fim de
 * cada mês, do mês 1 ao último.
 */
function buildLots({ initialAmount, monthlyContribution, months }: SimulationInput): Lot[] {
  const lots: Lot[] = []
  if (initialAmount > 0) lots.push({ month: 0, amount: initialAmount })
  if (monthlyContribution > 0) {
    for (let month = 1; month <= months; month++) {
      lots.push({ month, amount: monthlyContribution })
    }
  }
  return lots
}

/**
 * Valor de resgate no mês `atMonth`. Cada aporte é um lote com seu próprio
 * prazo, então o IR regressivo usa a alíquota do tempo que aquele lote ficou
 * aplicado — é assim que bancos e corretoras calculam.
 */
function redeemAt(lots: Lot[], atMonth: number, monthlyRate: number, taxable: boolean) {
  let invested = 0
  let gross = 0
  let tax = 0
  for (const lot of lots) {
    if (lot.month > atMonth) break
    const heldMonths = atMonth - lot.month
    const value = lot.amount * Math.pow(1 + monthlyRate, heldMonths)
    const gain = value - lot.amount
    invested += lot.amount
    gross += value
    if (taxable && gain > 0) tax += gain * incomeTaxRate(heldMonths * DAYS_PER_MONTH)
  }
  return { invested, gross, tax }
}

/** Total aportado até o fim do mês `month` (inclusive). */
export function investedAt(input: SimulationInput, month: number): number {
  return input.initialAmount + input.monthlyContribution * Math.min(month, input.months)
}

/** Simula uma aplicação a uma taxa mensal constante. */
export function simulate(
  input: SimulationInput,
  monthlyRate: number,
  taxable: boolean,
): SimulationOutcome {
  const lots = buildLots(input)

  const netTimeline: number[] = []
  for (let month = 0; month <= input.months; month++) {
    const { gross, tax } = redeemAt(lots, month, monthlyRate, taxable)
    netTimeline.push(roundCents(gross - tax))
  }

  const { invested, gross, tax } = redeemAt(lots, input.months, monthlyRate, taxable)
  const netBalance = gross - tax
  const netYield = netBalance - invested

  return {
    totalInvested: roundCents(invested),
    grossBalance: roundCents(gross),
    grossYield: roundCents(gross - invested),
    incomeTax: roundCents(tax),
    netBalance: roundCents(netBalance),
    netYield: roundCents(netYield),
    netReturnPercent: invested > 0 ? (netYield / invested) * 100 : 0,
    netTimeline,
  }
}
