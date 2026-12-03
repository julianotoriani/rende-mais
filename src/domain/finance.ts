/** Convenção da simulação: todo mês tem 30 dias corridos. */
export const DAYS_PER_MONTH = 30

/** Dias úteis num ano, base usada pelo mercado para o CDI. */
export const BUSINESS_DAYS_PER_YEAR = 252

/** Acima desta meta Selic (% a.a.) a poupança rende 0,5% a.m. + TR (Lei 12.703/2012). */
export const POUPANCA_SELIC_THRESHOLD = 8.5

/** Converte uma taxa efetiva anual (%) na taxa mensal equivalente (fração). */
export function annualToMonthlyRate(annualPercent: number): number {
  return Math.pow(1 + annualPercent / 100, 1 / 12) - 1
}

/** Converte uma taxa mensal (fração) na taxa efetiva anual equivalente (%). */
export function monthlyToAnnualPercent(monthlyRate: number): number {
  return (Math.pow(1 + monthlyRate, 12) - 1) * 100
}

/**
 * Taxa efetiva anual (%) de um título que paga `percentOfCdi`% do CDI.
 * O percentual incide sobre a taxa DI diária, como no mercado.
 */
export function cdiPercentToAnnual(cdiAnnualPercent: number, percentOfCdi: number): number {
  const dailyCdi = Math.pow(1 + cdiAnnualPercent / 100, 1 / BUSINESS_DAYS_PER_YEAR) - 1
  const dailyRate = dailyCdi * (percentOfCdi / 100)
  return (Math.pow(1 + dailyRate, BUSINESS_DAYS_PER_YEAR) - 1) * 100
}

/** Taxa anual (%) de um título IPCA+: (1 + IPCA) × (1 + taxa real) − 1. */
export function ipcaPlusToAnnual(ipcaPercent: number, realRatePercent: number): number {
  return ((1 + ipcaPercent / 100) * (1 + realRatePercent / 100) - 1) * 100
}

/**
 * Rendimento mensal (fração) da poupança.
 * Meta Selic acima de 8,5% a.a.: 0,5% a.m. + TR.
 * Caso contrário: 70% da meta Selic (mensalizada) + TR.
 */
export function poupancaMonthlyRate(selicPercent: number, trMonthlyPercent: number): number {
  const tr = trMonthlyPercent / 100
  const base =
    selicPercent > POUPANCA_SELIC_THRESHOLD ? 0.005 : annualToMonthlyRate(selicPercent * 0.7)
  return (1 + base) * (1 + tr) - 1
}

/** Alíquota do Imposto de Renda regressivo da renda fixa, pelo prazo em dias. */
export function incomeTaxRate(days: number): number {
  if (days <= 180) return 0.225
  if (days <= 360) return 0.2
  if (days <= 720) return 0.175
  return 0.15
}

/** Arredonda para centavos. */
export function roundCents(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}
