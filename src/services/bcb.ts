import fallbackRates from '../data/fallback-rates.json'
import type { MarketRates } from '../domain/types'

/**
 * Séries do Sistema Gerenciador de Séries Temporais (SGS) do Banco Central.
 * https://www3.bcb.gov.br/sgspub
 */
export const SGS_SERIES = {
  selic: 432, // Meta Selic definida pelo Copom (% a.a.)
  selicOver: 1178, // Taxa Selic anualizada base 252 (% a.a.)
  cdi: 4389, // Taxa DI anualizada base 252 (% a.a.)
  ipca12m: 13522, // IPCA acumulado em 12 meses (%)
  tr: 226, // Taxa Referencial (% a.m.)
} as const satisfies Record<Exclude<keyof MarketRates, 'referenceDate'>, number>

export const DEFAULT_BCB_API_URL = 'https://api.bcb.gov.br/dados/serie'

/** Taxas de referência embutidas no build, usadas quando a API não responde. */
export const FALLBACK_RATES: MarketRates = fallbackRates

export type RatesSource = 'bcb' | 'fallback'

export interface RatesResult {
  rates: MarketRates
  source: RatesSource
}

interface Observation {
  date: string
  value: number
}

interface FetchOptions {
  fetchImpl?: typeof fetch
  baseUrl?: string
  timeoutMs?: number
}

/** "01/12/2026" → "2026-12-01" */
export function parseBrDate(date: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(date)
  if (!match) throw new Error(`Data inválida: ${date}`)
  const [, day, month, year] = match
  return `${year}-${month}-${day}`
}

/** Valida e converte um item `{ data, valor }` devolvido pelo SGS. */
export function parseObservation(item: unknown): Observation {
  if (
    typeof item !== 'object' ||
    item === null ||
    !('data' in item) ||
    !('valor' in item) ||
    typeof item.data !== 'string' ||
    typeof item.valor !== 'string'
  ) {
    throw new Error('Resposta inesperada do SGS')
  }
  const { data, valor } = item
  const value = Number(valor.replace(',', '.'))
  // Uma taxa fora de 0–100% indica dado corrompido, não um juro real.
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new Error(`Valor inválido: ${valor}`)
  }
  return { date: parseBrDate(data), value }
}

/** Tentativas por série: a API às vezes responde 304 sem corpo, sem motivo. */
export const ATTEMPTS_PER_SERIES = 2

async function fetchLatest(
  code: number,
  fetchImpl: typeof fetch,
  baseUrl: string,
  signal: AbortSignal,
): Promise<Observation> {
  let lastError: unknown
  for (let attempt = 1; attempt <= ATTEMPTS_PER_SERIES; attempt++) {
    // A partir da 2ª tentativa, um parâmetro extra fura o cache da CDN do BCB.
    // (Um cabeçalho como Cache-Control dispararia preflight CORS, que a API recusa.)
    const bust = attempt > 1 ? `&_=${Date.now()}` : ''
    const url = `${baseUrl}/bcdata.sgs.${code}/dados/ultimos/1?formato=json${bust}`
    try {
      // Tentativas em sequência de propósito: só tenta de novo se a anterior falhar.
      // oxlint-disable-next-line no-await-in-loop
      const response = await fetchImpl(url, { signal, cache: 'no-store' })
      if (!response.ok) throw new Error(`SGS ${code}: HTTP ${response.status}`)
      // oxlint-disable-next-line no-await-in-loop
      const body: unknown = await response.json()
      if (!Array.isArray(body) || body.length === 0) throw new Error(`SGS ${code}: sem dados`)
      return parseObservation(body[body.length - 1])
    } catch (error) {
      if (signal.aborted) throw error
      lastError = error
    }
  }
  throw lastError
}

/** Busca o valor mais recente de cada série no Banco Central. */
export async function fetchMarketRates({
  fetchImpl = globalThis.fetch.bind(globalThis),
  baseUrl = import.meta.env.VITE_BCB_API_URL || DEFAULT_BCB_API_URL,
  timeoutMs = 8000,
}: FetchOptions = {}): Promise<MarketRates> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const get = (code: number) => fetchLatest(code, fetchImpl, baseUrl, controller.signal)
    const [selic, selicOver, cdi, ipca12m, tr] = await Promise.all([
      get(SGS_SERIES.selic),
      get(SGS_SERIES.selicOver),
      get(SGS_SERIES.cdi),
      get(SGS_SERIES.ipca12m),
      get(SGS_SERIES.tr),
    ])
    return {
      selic: selic.value,
      selicOver: selicOver.value,
      cdi: cdi.value,
      ipca12m: ipca12m.value,
      tr: tr.value,
      referenceDate: cdi.date,
    }
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Taxas atuais do Banco Central; se a API falhar (rede, timeout, resposta
 * inválida), devolve as taxas de referência para o app continuar útil.
 */
export async function loadMarketRates(options?: FetchOptions): Promise<RatesResult> {
  try {
    return { rates: await fetchMarketRates(options), source: 'bcb' }
  } catch (error) {
    console.warn(
      '[rende-mais] API do Banco Central indisponível, usando taxas de referência.',
      error,
    )
    return { rates: FALLBACK_RATES, source: 'fallback' }
  }
}
