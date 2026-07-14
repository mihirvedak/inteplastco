import { useId } from 'react'

interface Props {
  data: number[]
  width?: number
  height?: number
  stroke?: string
  /** shade under the line */
  fill?: boolean
}

/** Minimal inline sparkline (pure SVG — cheap enough to re-render every tick). */
export function TrendSparkline({
  data,
  width = 96,
  height = 26,
  stroke = 'var(--color-ink-3)',
  fill = true,
}: Props) {
  const id = useId()
  if (data.length < 2) return <svg width={width} height={height} />
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const pad = 2
  const stepX = (width - pad * 2) / (data.length - 1)
  const pts = data.map((v, i) => [
    pad + i * stepX,
    pad + (1 - (v - min) / span) * (height - pad * 2),
  ])
  const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `${d} L${pts[pts.length - 1][0].toFixed(1)},${height - pad} L${pad},${height - pad} Z`
  const last = pts[pts.length - 1]
  return (
    <svg width={width} height={height} className="overflow-visible">
      {fill && (
        <>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.16" />
              <stop offset="100%" stopColor={stroke} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#${id})`} />
        </>
      )}
      <path d={d} fill="none" stroke={stroke} strokeWidth={1.75} strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={2.5} fill={stroke} stroke="var(--color-surface)" strokeWidth={1.5} />
    </svg>
  )
}
