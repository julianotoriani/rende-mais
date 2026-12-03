import { describe, expect, it } from 'vitest'
import { hrefFor, parseHash } from './useHashRoute'

describe('parseHash', () => {
  it.each([
    ['', { route: 'simulador', query: '' }],
    ['#', { route: 'simulador', query: '' }],
    ['#/', { route: 'simulador', query: '' }],
    ['#/?v=100&m=12', { route: 'simulador', query: 'v=100&m=12' }],
    ['#/sobre', { route: 'sobre', query: '' }],
    ['#/como-calculamos/', { route: 'como-calculamos', query: '' }],
    ['#/xyz', { route: 'nao-encontrada', query: '' }],
  ])('%s', (hash, expected) => {
    expect(parseHash(hash)).toEqual(expected)
  })
})

describe('hrefFor', () => {
  it('monta o link de cada rota', () => {
    expect(hrefFor('simulador')).toBe('#/')
    expect(hrefFor('sobre')).toBe('#/sobre')
    expect(hrefFor('simulador', 'v=1')).toBe('#/?v=1')
  })
})
