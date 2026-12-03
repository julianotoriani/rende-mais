import { useCallback, useEffect, useState } from 'react'

export const ROUTES = ['simulador', 'como-calculamos', 'sobre'] as const
export type Route = (typeof ROUTES)[number] | 'nao-encontrada'

export interface HashLocation {
  route: Route
  /** Query string depois do "?", sem o "?". */
  query: string
}

function isKnownRoute(segment: string): segment is (typeof ROUTES)[number] {
  return ROUTES.some((route) => route === segment)
}

/**
 * Roteamento por hash ("#/sobre"): funciona em qualquer hospedagem estática,
 * inclusive no GitHub Pages, sem configurar rewrite de URLs no servidor.
 */
export function parseHash(hash: string): HashLocation {
  const withoutPrefix = hash.replace(/^#\/?/, '')
  const [path = '', query = ''] = withoutPrefix.split('?', 2)
  const segment = path.replace(/\/+$/, '')
  if (segment === '') return { route: 'simulador', query }
  return { route: isKnownRoute(segment) ? segment : 'nao-encontrada', query }
}

export function hrefFor(route: (typeof ROUTES)[number], query = ''): string {
  const path = route === 'simulador' ? '' : route
  return `#/${path}${query ? `?${query}` : ''}`
}

export function useHashRoute() {
  const [location, setLocation] = useState<HashLocation>(() => parseHash(window.location.hash))

  useEffect(() => {
    const onChange = () => setLocation(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  /** Atualiza a query da rota atual sem criar uma entrada no histórico. */
  const replaceQuery = useCallback((query: string) => {
    const current = parseHash(window.location.hash)
    if (current.route === 'nao-encontrada' || current.query === query) return
    window.history.replaceState(null, '', hrefFor(current.route, query))
    setLocation({ route: current.route, query })
  }, [])

  return { ...location, replaceQuery }
}
