import { describe, expect, it } from 'vitest'
import { niceStep, xTicks, yTicks } from './chartScale'

describe('niceStep', () => {
  it.each([
    [0.7, 1],
    [1, 1],
    [1.4, 2],
    [2.2, 2.5],
    [3, 5],
    [7, 10],
    [823, 1000],
    [0, 1],
  ])('%f → %f', (rough, nice) => {
    expect(niceStep(rough)).toBe(nice)
  })
})

describe('yTicks', () => {
  it('cobre o máximo com passos redondos', () => {
    expect(yTicks(4118)).toEqual([0, 1000, 2000, 3000, 4000, 5000])
  })

  it('termina exatamente no máximo quando ele já é redondo', () => {
    expect(yTicks(5000)).toEqual([0, 1000, 2000, 3000, 4000, 5000])
  })

  it('sem valores positivos, ainda desenha um eixo', () => {
    expect(yTicks(0)).toEqual([0, 1])
  })
})

describe('xTicks', () => {
  it.each([
    [6, [0, 1, 2, 3, 4, 5, 6]],
    [24, [0, 6, 12, 18, 24]],
    [60, [0, 12, 24, 36, 48, 60]],
    [600, [0, 120, 240, 360, 480, 600]],
  ])('%i meses', (months, ticks) => {
    expect(xTicks(months)).toEqual(ticks)
  })
})
