const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const compactCurrency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
})

const percent = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** 1234.5 → "R$ 1.234,50" */
export function formatBRL(value: number): string {
  // Intl usa espaço não separável entre "R$" e o número; normalizamos para
  // facilitar leitura de testes e de leitores de tela.
  return currency.format(value).replace(/ /g, ' ')
}

/** Para eixos de gráfico: 25000 → "R$ 25 mil"; abaixo de 10 mil, valor cheio sem centavos. */
export function formatBRLAxis(value: number): string {
  if (Math.abs(value) < 10_000) {
    return formatBRL(value).replace(/,00$/, '')
  }
  return compactCurrency.format(value).replace(/\u00a0/g, ' ')
}

/** 13.65 → "13,65%" */
export function formatPercent(value: number): string {
  return `${percent.format(value)}%`
}

/** "2026-12-01" → "01/12/2026" */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-')
  if (!year || !month || !day) return isoDate
  return `${day}/${month}/${year}`
}

/** 1 → "1 mês", 24 → "24 meses (2 anos)" */
export function formatMonths(months: number): string {
  const label = months === 1 ? '1 mês' : `${months} meses`
  if (months < 12 || months % 12 !== 0) return label
  const years = months / 12
  return `${label} (${years === 1 ? '1 ano' : `${years} anos`})`
}
