import { type PointerEvent, type RefObject, useLayoutEffect, useRef, useState } from 'react'
import { formatBRL, formatBRLAxis } from '../domain/format'
import type { ProductId } from '../domain/types'
import { xTicks, yTicks } from './chartScale'
import { PRODUCT_COLORS } from './productColors'

export interface ChartSeries {
  id: ProductId
  name: string
  /** Valor por mês, do mês 0 ao último. */
  values: number[]
}

const DEFAULT_WIDTH = 640
const MIN_WIDTH = 280
const HEIGHT = 280
const PAD = { top: 12, right: 16, bottom: 32, left: 76 }
const INNER_H = HEIGHT - PAD.top - PAD.bottom

/**
 * Largura real do contêiner, para o SVG desenhar em pixels de verdade:
 * escalar um viewBox fixo deixaria os textos ilegíveis no celular.
 */
function useContainerWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(DEFAULT_WIDTH)
  useLayoutEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return () => {}
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.max(MIN_WIDTH, Math.round(entry.contentRect.width)))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return width
}

interface Props {
  series: ChartSeries[]
  /** Total investido por mês, mostrado no tooltip. */
  invested: number[]
}

/** Linhas do rendimento líquido acumulado de cada produto, mês a mês. */
export function GrowthChart({ series, invested }: Props) {
  const areaRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const WIDTH = useContainerWidth(areaRef)
  const INNER_W = WIDTH - PAD.left - PAD.right

  const months = Math.max(0, (series[0]?.values.length ?? 1) - 1)
  const ticks = yTicks(Math.max(0, ...series.flatMap((s) => s.values)))
  const top = ticks[ticks.length - 1] ?? 1

  const x = (month: number) => PAD.left + (months === 0 ? 0 : (month / months) * INNER_W)
  const y = (value: number) => PAD.top + INNER_H - (Math.max(0, value) / top) * INNER_H
  const path = (values: number[]) =>
    values.map((v, m) => `${m === 0 ? 'M' : 'L'}${x(m).toFixed(1)},${y(v).toFixed(1)}`).join('')

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || months === 0) return
    const px = ((event.clientX - rect.left) / rect.width) * WIDTH
    const month = Math.round(((px - PAD.left) / INNER_W) * months)
    setHover(Math.min(months, Math.max(0, month)))
  }

  const best = series.toSorted((a, b) => (b.values.at(-1) ?? 0) - (a.values.at(-1) ?? 0))[0]
  const description = best
    ? `Gráfico de linhas do rendimento líquido acumulado em ${months} meses. ${best.name} termina na frente, com ${formatBRL(best.values.at(-1) ?? 0)}. Os valores exatos estão na tabela.`
    : 'Gráfico sem dados.'

  const hovered =
    hover === null
      ? []
      : series
          .map((s) => ({ id: s.id, name: s.name, value: s.values[hover] ?? 0 }))
          .toSorted((a, b) => b.value - a.value)

  return (
    <figure className="chart">
      <figcaption>
        <span className="chart-title">Rendimento líquido acumulado</span>
        <span className="chart-subtitle">
          Quanto você ganharia, já descontado o IR, se resgatasse em cada mês
        </span>
      </figcaption>

      <ul className="legend" aria-label="Legenda">
        {series.map((s) => (
          <li key={s.id}>
            <span
              className="legend-key"
              style={{ background: PRODUCT_COLORS[s.id] }}
              aria-hidden="true"
            />
            {s.name}
          </li>
        ))}
      </ul>

      <div className="chart-area" ref={areaRef}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          height={HEIGHT}
          role="img"
          aria-label={description}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setHover(null)}
          data-testid="grafico"
        >
          <g className="grid">
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(tick)} y2={y(tick)} />
                <text x={PAD.left - 8} y={y(tick)} dy="0.32em" textAnchor="end">
                  {formatBRLAxis(tick)}
                </text>
              </g>
            ))}
            {xTicks(months).map((month) => (
              <text key={month} x={x(month)} y={HEIGHT - 8} textAnchor="middle">
                {month === 0 ? 'mês 0' : month}
              </text>
            ))}
          </g>

          {series.map((s) => (
            <path
              key={s.id}
              className="series-line"
              d={path(s.values)}
              stroke={PRODUCT_COLORS[s.id]}
            />
          ))}

          {series.map((s) => (
            <circle
              key={s.id}
              className="series-dot"
              cx={x(months)}
              cy={y(s.values.at(-1) ?? 0)}
              r={4}
              fill={PRODUCT_COLORS[s.id]}
            />
          ))}

          {hover !== null && (
            <g className="crosshair">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + INNER_H} />
              {series.map((s) => (
                <circle
                  key={s.id}
                  className="series-dot"
                  cx={x(hover)}
                  cy={y(s.values[hover] ?? 0)}
                  r={4}
                  fill={PRODUCT_COLORS[s.id]}
                />
              ))}
            </g>
          )}
        </svg>

        {hover !== null && (
          <output
            className={`chart-tooltip ${x(hover) > WIDTH / 2 ? 'flip' : ''}`}
            style={{ left: `${(x(hover) / WIDTH) * 100}%` }}
          >
            <p className="tooltip-title">
              Mês {hover} · investido {formatBRL(invested[hover] ?? 0)}
            </p>
            <ul>
              {hovered.map((item) => (
                <li key={item.id}>
                  <span
                    className="legend-key"
                    style={{ background: PRODUCT_COLORS[item.id] }}
                    aria-hidden="true"
                  />
                  <span>{item.name}</span>
                  <strong>{formatBRL(item.value)}</strong>
                </li>
              ))}
            </ul>
          </output>
        )}
      </div>
    </figure>
  )
}
