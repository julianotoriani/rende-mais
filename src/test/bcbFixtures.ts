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

type FetchInput = string | URL | Request

export function urlOf(input: FetchInput): string {
  if (typeof input === 'string') return input
  return input instanceof URL ? input.href : input.url
}

export function seriesCode(input: FetchInput): number {
  return Number(/bcdata\.sgs\.(\d+)/.exec(urlOf(input))?.[1])
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(status === 304 ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

/** fetch falso que responde como a API do Banco Central. */
export function fakeBcbFetch() {
  return vi.fn<typeof fetch>(async (input) => jsonResponse([SGS_RESPONSES[seriesCode(input)]]))
}
