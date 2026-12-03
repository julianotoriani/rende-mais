import { useEffect, useState } from 'react'
import { type RatesResult, loadMarketRates } from '../services/bcb'

export type MarketRatesState = { status: 'loading' } | ({ status: 'ready' } & RatesResult)

/** Carrega as taxas uma vez, ao montar o componente. */
export function useMarketRates(): MarketRatesState {
  const [state, setState] = useState<MarketRatesState>({ status: 'loading' })

  useEffect(() => {
    let active = true
    async function load() {
      const result = await loadMarketRates()
      if (active) setState({ status: 'ready', ...result })
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  return state
}
