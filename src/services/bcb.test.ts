import { describe, expect, it, vi } from 'vitest'
import { fakeBcbFetch, jsonResponse, seriesCode, SGS_RESPONSES, urlOf } from '../test/bcbFixtures'
import {
  DEFAULT_BCB_API_URL,
  FALLBACK_RATES,
  SGS_SERIES,
  fetchMarketRates,
  loadMarketRates,
  parseBrDate,
  parseObservation,
} from './bcb'

describe('parseBrDate', () => {
  it('converte dd/mm/aaaa em ISO', () => {
    expect(parseBrDate('01/12/2026')).toBe('2026-12-01')
  })

  it('recusa outros formatos', () => {
    expect(() => parseBrDate('2026-12-01')).toThrow('Data inválida')
  })
})

describe('parseObservation', () => {
  it('lê data e valor', () => {
    expect(parseObservation({ data: '01/12/2026', valor: '13.65' })).toEqual({
      date: '2026-12-01',
      value: 13.65,
    })
  })

  it('aceita vírgula decimal', () => {
    expect(parseObservation({ data: '01/12/2026', valor: '0,17' }).value).toBe(0.17)
  })

  it.each([null, 'texto', { data: '01/12/2026' }, { data: 1, valor: '1' }])(
    'recusa item malformado: %j',
    (item) => {
      expect(() => parseObservation(item)).toThrow('Resposta inesperada')
    },
  )

  it.each(['abc', '-1', '150'])('recusa valor fora de 0–100%%: %s', (valor) => {
    expect(() => parseObservation({ data: '01/12/2026', valor })).toThrow('Valor inválido')
  })
})

describe('fetchMarketRates', () => {
  it('busca a última observação de cada série', async () => {
    const fetchImpl = fakeBcbFetch()
    const rates = await fetchMarketRates({ fetchImpl })
    expect(rates).toEqual({
      selic: 13.75,
      selicOver: 13.65,
      cdi: 13.65,
      ipca12m: 4.63,
      tr: 0.1705,
      referenceDate: '2026-12-01',
    })
    expect(fetchImpl).toHaveBeenCalledTimes(Object.keys(SGS_SERIES).length)
    expect(urlOf(fetchImpl.mock.calls[0]?.[0] ?? '')).toBe(
      `${DEFAULT_BCB_API_URL}/bcdata.sgs.432/dados/ultimos/1?formato=json`,
    )
  })

  it('usa a URL base configurada', async () => {
    const fetchImpl = fakeBcbFetch()
    await fetchMarketRates({ fetchImpl, baseUrl: 'https://proxy.example/sgs' })
    expect(urlOf(fetchImpl.mock.calls[0]?.[0] ?? '')).toMatch(
      /^https:\/\/proxy\.example\/sgs\/bcdata\.sgs\./,
    )
  })

  it('tenta de novo, furando o cache, quando a API responde 304 sem corpo', async () => {
    const seen = new Set<number>()
    const fetchImpl = vi.fn<typeof fetch>(async (input) => {
      const code = seriesCode(input)
      if (!seen.has(code)) {
        seen.add(code)
        return jsonResponse(null, 304)
      }
      return jsonResponse([SGS_RESPONSES[code]])
    })
    const rates = await fetchMarketRates({ fetchImpl })
    expect(rates.cdi).toBe(13.65)
    expect(fetchImpl).toHaveBeenCalledTimes(10)
    expect(urlOf(fetchImpl.mock.calls[9]?.[0] ?? '')).toMatch(/&_=\d+$/)
  })

  it('desiste depois da segunda falha', async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => jsonResponse({}, 500))
    await expect(fetchMarketRates({ fetchImpl })).rejects.toThrow('HTTP 500')
  })

  it('falha quando a série vem vazia', async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => jsonResponse([]))
    await expect(fetchMarketRates({ fetchImpl })).rejects.toThrow('sem dados')
  })

  it('aborta quando a API demora demais', async () => {
    const fetchImpl = vi.fn<typeof fetch>(
      (_input, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          )
        }),
    )
    await expect(fetchMarketRates({ fetchImpl, timeoutMs: 10 })).rejects.toThrow('Aborted')
    // Abortado não gera segunda tentativa.
    expect(fetchImpl).toHaveBeenCalledTimes(Object.keys(SGS_SERIES).length)
  })
})

describe('loadMarketRates', () => {
  it('marca a origem como Banco Central quando a API responde', async () => {
    const result = await loadMarketRates({ fetchImpl: fakeBcbFetch() })
    expect(result.source).toBe('bcb')
  })

  it('cai para as taxas de referência quando a API falha', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const fetchImpl = vi.fn<typeof fetch>(async () => Promise.reject(new TypeError('offline')))
    const result = await loadMarketRates({ fetchImpl })
    expect(result).toEqual({ rates: FALLBACK_RATES, source: 'fallback' })
    expect(warn).toHaveBeenCalledOnce()
  })
})
