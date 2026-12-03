import { vi } from 'vitest'
import { SGS_SERIES } from '../services/bcb'

/** Respostas do SGS usadas nos testes (formato real da API). */
export const SGS_RESPONSES: Record<number, { data: string; valor: string }> = {
  [SGS_SERIES.selic]: { data: '10/12/2026', valor: '13.75' },
  [SGS_SERIES.selicOver]: { data: '02/12/2026', valor: '13.65' },
  [SGS_SERIES.cdi]: { data: '01/12/2026', valor: '13.65' },
  [SGS_SERIES.ipca12m]: { data: '01/10/2026', valor: '4.63' },
  [SGS_SERIES.tr]: { data: '01/12/2026', valor: '0.1705' },
}

export function seriesCode(url: string): number {
  return Number(/bcdata\.sgs\.(\d+)/.exec(url)?.[1])
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(status === 304 ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

/** fetch falso que responde como a API do Banco Central. */
export function fakeBcbFetch() {
  return vi.fn(async (input: string | URL | Request) => {
    const code = seriesCode(String(input))
    return jsonResponse([SGS_RESPONSES[code]])
  })
}
