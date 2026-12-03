/** Arredonda um passo de eixo para 1, 2, 2,5 ou 5 × 10ⁿ. */
export function niceStep(rough: number): number {
  if (!(rough > 0)) return 1
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const fraction = rough / magnitude
  const nice =
    fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return nice * magnitude
}

/** Marcas do eixo Y, de zero até um valor redondo que cobre `max`. */
export function yTicks(max: number, count = 5): number[] {
  if (!(max > 0)) return [0, 1]
  const step = niceStep(max / count)
  const ticks: number[] = []
  for (let i = 0; i * step < max + step * 0.999; i++) ticks.push(Number((i * step).toPrecision(12)))
  return ticks
}

/** Marcas do eixo X (meses), no máximo ~6, em passos que fazem sentido. */
export function xTicks(months: number): number[] {
  const step = [1, 3, 6, 12, 24, 60, 120].find((s) => months / s <= 6) ?? 120
  const ticks: number[] = []
  for (let month = 0; month <= months; month += step) ticks.push(month)
  return ticks
}
