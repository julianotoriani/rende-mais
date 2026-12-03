import { formatDate, formatPercent } from '../domain/format'
import type { MarketRatesState } from '../hooks/useMarketRates'

export function RatesPanel({ state }: { state: MarketRatesState }) {
  if (state.status === 'loading') {
    return (
      <p className="rates-loading" role="status">
        Buscando taxas no Banco Central…
      </p>
    )
  }

  const { rates, source } = state
  const items = [
    { label: 'Selic (meta)', value: formatPercent(rates.selic), unit: 'a.a.' },
    { label: 'CDI', value: formatPercent(rates.cdi), unit: 'a.a.' },
    { label: 'IPCA 12 meses', value: formatPercent(rates.ipca12m), unit: '' },
    { label: 'TR', value: formatPercent(rates.tr), unit: 'a.m.' },
  ]

  return (
    <div className="rates" data-source={source}>
      <dl className="rates-grid">
        {items.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>
              {item.value} <small>{item.unit}</small>
            </dd>
          </div>
        ))}
      </dl>
      <p className={`rates-source ${source}`} role="status">
        {source === 'bcb'
          ? `Banco Central · atualizado em ${formatDate(rates.referenceDate)}`
          : `Banco Central indisponível · usando taxas de referência de ${formatDate(rates.referenceDate)}`}
      </p>
    </div>
  )
}
