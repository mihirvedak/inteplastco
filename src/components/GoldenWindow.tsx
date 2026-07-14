import { useDemo } from '../store'
import { GOLDEN_WINDOW } from '../data/inteplastDemo'
import { fmtNum } from '../lib/format'
import { TraceAnchor } from './TraceAnchor'

/**
 * Golden Operating Window — range bars comparing the current drift against the
 * best-performing stable window. Only the parameters most associated with the
 * event are emphasized; correlation wording, not causation.
 */
export function GoldenWindow() {
  const { sim, scenario } = useDemo()
  const s = sim.signals

  const liveValue = (id: string, fallback: number): number => {
    switch (id) {
      case 'dieZone7':
        return s.dieZone7
      case 'meltCV':
        return s.meltCV
      case 'gaugeCV':
        return s.gaugeCV
      case 'chillTemp':
        return s.chillTemp
      case 'lineSpeed':
        return s.lineSpeedPct
      case 'winderTension':
        return s.winderTension
      default:
        return fallback
    }
  }

  return (
    <div className="card flex h-full flex-col px-4 py-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[13.5px] font-bold">Golden Operating Window</h3>
        <span className="text-ink-3 text-[10.5px]">
          current vs. best-performing stable window · highest associated deviations highlighted
        </span>
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-2.5">
        {GOLDEN_WINDOW.map((p) => {
          const v = liveValue(p.id, p.current)
          const clamp = (x: number) => Math.min(1, Math.max(0, x))
          const pos = clamp((v - p.min) / (p.max - p.min))
          const lo = clamp((p.goldenLo - p.min) / (p.max - p.min))
          const hi = clamp((p.goldenHi - p.min) / (p.max - p.min))
          const inWindow = v >= p.goldenLo && v <= p.goldenHi
          const emphasized = p.emphasized && scenario === 'drift'
          const row = (
            <div
              className={`rounded-xl border px-3 py-2 ${
                emphasized ? 'border-crit/30 bg-crit-soft/40' : 'border-line bg-white'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[12px] font-semibold">
                  {p.label}
                  {emphasized && (
                    <span className="bg-crit-soft text-crit rounded-full px-1.5 py-px text-[9px] font-bold tracking-wide uppercase">
                      Highest associated deviation
                    </span>
                  )}
                </span>
                <span className="text-[11px]">
                  <span className={`tnum font-bold ${inWindow ? 'text-good' : 'text-crit'}`}>
                    {p.id === 'winderTension' ? '±' : ''}
                    {fmtNum(v, 1)} {p.unit === '% of recipe' ? '%' : p.unit}
                  </span>
                  <span className="text-ink-3 ml-1.5">golden {p.goldenLabel}</span>
                </span>
              </div>
              {/* range bar */}
              <div className="relative mt-2 h-2.5 rounded-full bg-[#edf1f7]">
                <div
                  className="bg-good/20 border-good/40 absolute top-0 h-full rounded-full border"
                  style={{ left: `${lo * 100}%`, width: `${Math.max(2, (hi - lo) * 100)}%` }}
                />
                <div
                  className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md transition-[left] duration-700"
                  style={{
                    left: `${pos * 100}%`,
                    background: inWindow ? 'var(--color-good)' : 'var(--color-crit)',
                  }}
                />
              </div>
            </div>
          )
          if (p.id === 'gaugeCV') return <TraceAnchor key={p.id} step={2}>{row}</TraceAnchor>
          if (p.id === 'dieZone7') return <TraceAnchor key={p.id} step={3}>{row}</TraceAnchor>
          return <div key={p.id}>{row}</div>
        })}
      </div>

      <p className="text-ink-3 mt-2 text-[10.5px]">
        Not every parameter is abnormal — deviations shown are the most associated with this event,
        not a confirmed root cause.
      </p>
    </div>
  )
}
