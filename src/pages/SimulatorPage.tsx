import { useEffect, useMemo, useState } from 'react'
import {
  type Drafts,
  type FieldName,
  fromQueryString,
  parseDrafts,
  toDrafts,
  toQueryString,
  validate,
} from '../domain/form'
import { PRODUCTS, compareProducts } from '../domain/products'
import { investedAt } from '../domain/simulate'
import { AdSlot, Card, SponsoredCard } from '../components/Layout'
import { GrowthChart } from '../components/GrowthChart'
import { RatesPanel } from '../components/RatesPanel'
import { BestOption, ResultsTable } from '../components/Results'
import { ShareButton } from '../components/ShareButton'
import { SimulatorForm } from '../components/SimulatorForm'
import type { MarketRatesState } from '../hooks/useMarketRates'

interface Props {
  query: string
  onQueryChange: (query: string) => void
  rates: MarketRatesState
}

export function SimulatorPage({ query, onQueryChange, rates }: Props) {
  const [drafts, setDrafts] = useState<Drafts>(() => toDrafts(fromQueryString(query)))
  const values = useMemo(() => parseDrafts(drafts), [drafts])
  const errors = useMemo(() => validate(values), [values])
  const isValid = Object.keys(errors).length === 0

  // A URL sempre reflete a simulação válida mais recente (link compartilhável).
  useEffect(() => {
    if (isValid) onQueryChange(toQueryString(values))
  }, [isValid, values, onQueryChange])

  const results = useMemo(
    () =>
      isValid && rates.status === 'ready' ? compareProducts(values, rates.rates, values) : null,
    [isValid, values, rates],
  )

  const chart = useMemo(() => {
    if (!results) return null
    const invested = Array.from({ length: values.months + 1 }, (_, month) =>
      investedAt(values, month),
    )
    const series = PRODUCTS.map((product) => {
      const result = results.find((r) => r.productId === product.id)
      const points = (result?.netTimeline ?? []).map((net, month) => net - (invested[month] ?? 0))
      return { id: product.id, name: product.name, values: points }
    })
    return { series, invested }
  }, [results, values])

  const onChange = (field: FieldName, value: string) =>
    setDrafts((current) => ({ ...current, [field]: value }))

  return (
    <div className="simulator">
      <div className="intro">
        <h1>Onde seu dinheiro rende mais?</h1>
        <p>
          Compare Poupança, CDB, LCI/LCA e Tesouro Direto com as taxas de hoje do Banco Central, já
          descontando o Imposto de Renda.
        </p>
      </div>

      <div className="simulator-grid">
        <div className="column-inputs">
          <Card title="Sua aplicação">
            <SimulatorForm drafts={drafts} errors={errors} onChange={onChange} />
          </Card>
          <Card title="Taxas de hoje">
            <RatesPanel state={rates} />
          </Card>
          <AdSlot format="retangulo" slot="lateral" />
        </div>

        <div className="column-results" aria-live="polite">
          {!isValid && (
            <Card className="card-message">
              <p>Corrija os campos destacados para ver a comparação.</p>
            </Card>
          )}
          {isValid && !results && (
            <Card className="card-message">
              <p>Calculando com as taxas do Banco Central…</p>
            </Card>
          )}
          {results && chart && (
            <>
              <Card className="card-highlight">
                <BestOption results={results} months={values.months} />
                <ShareButton />
              </Card>
              <Card title="Comparação">
                <ResultsTable results={results} />
              </Card>
              <SponsoredCard />
              <Card>
                <GrowthChart series={chart.series} invested={chart.invested} />
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
