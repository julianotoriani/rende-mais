import { useEffect } from 'react'
import { AdSlot, Footer, Header } from './components/Layout'
import { type Route, useHashRoute } from './hooks/useHashRoute'
import { useMarketRates } from './hooks/useMarketRates'
import { AboutPage, MethodologyPage, NotFoundPage } from './pages/InfoPages'
import { SimulatorPage } from './pages/SimulatorPage'
import './App.css'

const TITLES: Record<Route, string> = {
  simulador: 'Rende Mais — Simulador de Renda Fixa',
  'como-calculamos': 'Como calculamos — Rende Mais',
  sobre: 'Sobre — Rende Mais',
  'nao-encontrada': 'Página não encontrada — Rende Mais',
}

export default function App() {
  const { route, query, replaceQuery } = useHashRoute()
  const rates = useMarketRates()

  useEffect(() => {
    document.title = TITLES[route]
  }, [route])

  return (
    <>
      <Header current={route} />
      <div className="container">
        <AdSlot format="banner" slot="topo" />
      </div>
      <main className="container">
        {route === 'simulador' && (
          <SimulatorPage query={query} onQueryChange={replaceQuery} rates={rates} />
        )}
        {route === 'como-calculamos' && <MethodologyPage />}
        {route === 'sobre' && <AboutPage />}
        {route === 'nao-encontrada' && <NotFoundPage />}
      </main>
      <Footer />
    </>
  )
}
