import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useMemo } from 'react'
import { useDemo } from '../store'
import { LOSS_LEVERS } from '../data/inteplastDemo'
import type { LossLeverId } from '../types'

interface Row {
  name: string
  id: LossLeverId | 'total'
  base: number
  value: number
  color: string
}

/** Elegant waterfall — where the $670K opportunity comes from. Click a bar to drive the page. */
export function LossWaterfall() {
  const { selectedLever, setSelectedLever, startTrace } = useDemo()

  const rows = useMemo<Row[]>(() => {
    const ordered = [...LOSS_LEVERS].sort((a, b) => b.annualValue - a.annualValue)
    let cum = 0
    const r: Row[] = ordered.map((l) => {
      const row = { name: l.label, id: l.id, base: cum, value: l.annualValue / 1000, color: l.color }
      cum += l.annualValue / 1000
      return { ...row }
    })
    r.push({ name: 'Total', id: 'total', base: 0, value: cum, color: 'var(--color-ink)' })
    return r
  }, [])

  const onClick = (row: Row) => {
    if (row.id === 'total') return
    setSelectedLever(row.id)
    if (row.id === 'giveaway') startTrace()
  }

  return (
    <div className="card flex h-full flex-col px-4 py-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-[13.5px] font-bold">Where the $670K Opportunity Comes From</h3>
        <span className="text-ink-3 text-[10.5px]">$K / year · click a bar to explore</span>
      </div>
      <div className="mt-2 min-h-[240px] flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 22, right: 8, left: 0, bottom: 0 }} barCategoryGap="28%">
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={{ stroke: 'var(--color-line)' }}
              tick={{ fontSize: 10.5, fill: 'var(--color-ink-2)' }}
              interval={0}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10.5, fill: 'var(--color-ink-3)' }}
              tickFormatter={(v: number) => `$${v}K`}
              width={46}
            />
            <Tooltip
              cursor={{ fill: 'rgba(47,84,235,0.05)' }}
              formatter={(v) => [`$${Number(v).toFixed(1)}K / year`, 'Opportunity']}
              labelStyle={{ fontWeight: 700, fontSize: 12 }}
              contentStyle={{
                borderRadius: 10,
                border: '1px solid var(--color-line)',
                boxShadow: 'var(--shadow-pop)',
                fontSize: 11.5,
              }}
            />
            <ReferenceLine y={0} stroke="var(--color-line)" />
            {/* invisible base for the waterfall steps */}
            <Bar dataKey="base" stackId="wf" fill="transparent" isAnimationActive={false} />
            <Bar
              dataKey="value"
              stackId="wf"
              radius={[4, 4, 0, 0]}
              maxBarSize={64}
              onClick={(_, index) => onClick(rows[index])}
              cursor="pointer"
              isAnimationActive={false}
            >
              {rows.map((r) => (
                <Cell
                  key={r.id}
                  fill={r.color}
                  opacity={r.id === 'total' || r.id === selectedLever ? 1 : 0.45}
                  stroke={r.id === selectedLever ? 'var(--color-ink)' : 'none'}
                  strokeWidth={r.id === selectedLever ? 1.5 : 0}
                />
              ))}
              <LabelList
                dataKey="value"
                position="top"
                formatter={(v: unknown) => `$${Number(v).toFixed(Number(v) % 1 ? 1 : 0)}K`}
                style={{ fontSize: 11, fontWeight: 700, fill: 'var(--color-ink)' }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="text-ink-3 mt-1 text-[10.5px]">
        Selected lever: <b className="text-ink">{LOSS_LEVERS.find((l) => l.id === selectedLever)?.label}</b>
        {' — '}the loss tree, operating window and actions below follow this selection.
      </div>
    </div>
  )
}
