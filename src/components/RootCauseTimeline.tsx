import { useMemo } from 'react'
import {
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Zap } from 'lucide-react'
import { useDemo } from '../store'
import { buildTimeline } from '../lib/simulation'

interface Track {
  key: string
  label: string
  unit: string
  color: string
  domain: [number, number]
  band?: [number, number]
}

const TRACKS: Track[] = [
  { key: 'dieZone7', label: 'Die Zone 7 Temp', unit: '°C', color: 'var(--color-crit)', domain: [218, 229], band: [219, 223] },
  { key: 'meltCV', label: 'Melt Pressure CV', unit: '%', color: 'var(--color-violet)', domain: [0, 6], band: [0, 2] },
  { key: 'gaugeCV', label: 'Gauge CV', unit: '%', color: 'var(--color-accent)', domain: [0, 6], band: [0, 2.5] },
  { key: 'giveaway', label: 'Gauge Giveaway', unit: '%', color: 'var(--color-cyan)', domain: [0, 3], band: [0.4, 0.9] },
  { key: 'scrap', label: 'Scrap Rate', unit: '%', color: 'var(--color-warn)', domain: [3, 6], band: [0, 3.8] },
]

/** Synchronized 8-hour trends: what changed before the loss increased? */
export function RootCauseTimeline() {
  const { scenario } = useDemo()
  const data = useMemo(() => buildTimeline(scenario), [scenario])

  return (
    <div className="card flex h-full flex-col px-4 py-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[13.5px] font-bold">What Changed Before the Loss Increased?</h3>
        <span className="text-ink-3 text-[10.5px]">last 8 hours · approved band shaded</span>
      </div>

      <div className="bg-accent-soft/60 border-accent/20 mt-2 flex items-center gap-2 rounded-lg border px-2.5 py-1.5">
        <Zap size={13} className="text-accent shrink-0" />
        <span className="text-[11px] leading-snug font-medium">
          FACLon detected process drift <b>24 minutes</b> before the quality-loss threshold was
          crossed. <span className="text-ink-3">Simulated demo event.</span>
        </span>
      </div>

      {/* event marker legend (labels kept off the plots to avoid collisions) */}
      <div className="mt-1.5 flex items-center gap-4 pl-1 text-[10.5px]">
        <span className="flex items-center gap-1.5">
          <span className="border-crit inline-block h-0 w-4 border-t-2 border-dashed" />
          <b className="tnum">10:42</b>
          <span className="text-ink-2">Process drift begins</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="border-warn-strong inline-block h-0 w-4 border-t-2 border-dashed" />
          <b className="tnum">11:06</b>
          <span className="text-ink-2">Quality loss threshold crossed</span>
        </span>
      </div>

      <div className="mt-1 flex flex-1 flex-col">
        {TRACKS.map((tr, i) => {
          const last = i === TRACKS.length - 1
          return (
            <div key={tr.key} className={last ? 'h-[104px]' : 'h-[84px]'}>
              <div className="flex items-center justify-between pr-2">
                <span className="text-ink-2 text-[10.5px] font-semibold">
                  {tr.label} <span className="text-ink-3 font-normal">({tr.unit})</span>
                </span>
              </div>
              <ResponsiveContainer width="100%" height={last ? 84 : 64}>
                <ComposedChart data={data} syncId="rc" margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  {tr.band && (
                    <ReferenceArea
                      y1={tr.band[0]}
                      y2={tr.band[1]}
                      fill="var(--color-good)"
                      fillOpacity={0.07}
                      stroke="var(--color-good)"
                      strokeOpacity={0.18}
                    />
                  )}
                  <XAxis
                    dataKey="t"
                    hide={!last}
                    tickLine={false}
                    axisLine={{ stroke: 'var(--color-line)' }}
                    tick={{ fontSize: 9.5, fill: 'var(--color-ink-3)' }}
                    ticks={['06:00', '08:00', '10:00', '10:42', '11:06', '12:00']}
                    interval={0}
                  />
                  <YAxis
                    domain={tr.domain}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 9.5, fill: 'var(--color-ink-3)' }}
                    width={34}
                    tickCount={3}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 10,
                      border: '1px solid var(--color-line)',
                      boxShadow: 'var(--shadow-pop)',
                      fontSize: 11,
                      padding: '6px 10px',
                    }}
                    formatter={(v) => [`${Number(v).toFixed(2)} ${tr.unit}`, tr.label]}
                    labelFormatter={(l) => `Time ${l}`}
                  />
                  <ReferenceLine x="10:42" stroke="var(--color-crit)" strokeDasharray="4 3" />
                  <ReferenceLine x="11:06" stroke="var(--color-warn)" strokeDasharray="4 3" />
                  <Line
                    type="monotone"
                    dataKey={tr.key}
                    stroke={tr.color}
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )
        })}
      </div>
    </div>
  )
}
