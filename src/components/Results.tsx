import { formatBRL, formatMonths, formatPercent } from '../domain/format'
import { getProduct } from '../domain/products'
import type { SimulationResult } from '../domain/types'
import { PRODUCT_COLORS } from './productColors'

export function BestOption({ results, months }: { results: SimulationResult[]; months: number }) {
  const [best] = results
  if (!best) return null
  const poupanca = results.find((r) => r.productId === 'poupanca')
  const advantage =
    poupanca && best.productId !== 'poupanca' ? best.netBalance - poupanca.netBalance : 0

  return (
    <div className="best-option" data-testid="melhor-opcao">
      <p className="eyebrow">Melhor opção em {formatMonths(months)}</p>
      <p className="best-name">{getProduct(best.productId).name}</p>
      <p className="best-value">
        {formatBRL(best.netBalance)} <span>líquido no resgate</span>
      </p>
      {advantage > 0 && (
        <p className="best-advantage">{formatBRL(advantage)} a mais do que deixar na poupança.</p>
      )}
    </div>
  )
}

export function ResultsTable({ results }: { results: SimulationResult[] }) {
  return (
    <div className="table-wrapper">
      <table className="results-table">
        <caption>Comparação dos investimentos, do maior para o menor valor líquido</caption>
        <thead>
          <tr>
            <th scope="col">Investimento</th>
            <th scope="col" className="col-detail">
              Taxa bruta a.a.
            </th>
            <th scope="col" className="col-detail">
              Rendimento bruto
            </th>
            <th scope="col" className="col-detail">
              IR
            </th>
            <th scope="col">Valor líquido</th>
            <th scope="col">Rentab. líquida</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result, index) => {
            const product = getProduct(result.productId)
            return (
              <tr key={result.productId} className={index === 0 ? 'is-best' : undefined}>
                <th scope="row">
                  <span
                    className="swatch"
                    style={{ background: PRODUCT_COLORS[result.productId] }}
                    aria-hidden="true"
                  />
                  {product.name}
                  {!product.taxable && <span className="tag">isento de IR</span>}
                </th>
                <td className="col-detail">{formatPercent(result.annualRate)}</td>
                <td className="col-detail">{formatBRL(result.grossYield)}</td>
                <td className="col-detail">
                  {result.incomeTax > 0 ? `− ${formatBRL(result.incomeTax)}` : '—'}
                </td>
                <td className="net">{formatBRL(result.netBalance)}</td>
                <td>{formatPercent(result.netReturnPercent)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
