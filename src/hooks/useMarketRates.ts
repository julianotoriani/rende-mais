import { useEffect, useState } from 'react'
import { type RatesResult, loadMarketRates } from '../services/bcb'

export type MarketRatesState = { status: 'loading' } | ({ status: 'ready' } & RatesResult)

/** Carrega as taxas uma vez, ao montar o componente. */
export function useMarketRates(): MarketRatesState {
  const [state, setState] = useState<MarketRatesState>({ status: 'loading' })

  useEffect(() => {
    let active = true
    void loadMarketRates().then((result) => {
      if (active) setState({ status: 'ready', ...result })
    })
    return () => {
      active = false
    }
  }, [])

  return state
}
