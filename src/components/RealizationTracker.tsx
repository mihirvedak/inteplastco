import { CheckCircle2, CircleDashed, Loader2 } from 'lucide-react'
import { PHASES } from '../data/inteplastDemo'

/** Compact 90-day value realization plan. */
export function RealizationTracker() {
  // representative demo state: phase 1–2 complete, phase 3 in progress
  const stateFor = (i: number): 'done' | 'active' | 'pending' =>
    i < 2 ? 'done' : i === 2 ? 'active' : 'pending'

  return (
    <div className="card px-4 py-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[13.5px] font-bold">Value Realization Plan</h3>
        <span className="text-ink-3 text-[10.5px]">90-day operating model · representative progress</span>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {PHASES.map((p, i) => {
          const st = stateFor(i)
          return (
            <div
              key={p.id}
              className={`relative rounded-xl border p-3 ${
                st === 'active'
                  ? 'border-accent/40 bg-accent-soft/30'
                  : st === 'done'
                    ? 'border-good/30 bg-good-soft/25'
                    : 'border-line bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="section-label">{p.phase}</span>
                <span className="text-ink-3 text-[10px] font-semibold">{p.days}</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                {st === 'done' ? (
                  <CheckCircle2 size={14} className="text-good shrink-0" />
                ) : st === 'active' ? (
                  <Loader2 size={14} className="text-accent shrink-0 animate-spin [animation-duration:3s]" />
                ) : (
                  <CircleDashed size={14} className="text-ink-3 shrink-0" />
                )}
                <h4 className="text-[13px] font-bold">{p.title}</h4>
              </div>
              <ul className="text-ink-2 mt-2 space-y-1 text-[11px] leading-snug">
                {p.items.map((it) => (
                  <li key={it} className="flex gap-1.5">
                    <span className="bg-ink-3 mt-1.5 h-1 w-1 shrink-0 rounded-full" />
                    {it}
                  </li>
                ))}
              </ul>
              <div
                className={`mt-2.5 rounded-lg px-2 py-1.5 text-[10.5px] font-semibold ${
                  st === 'done'
                    ? 'bg-good-soft text-good'
                    : st === 'active'
                      ? 'bg-accent-soft text-accent'
                      : 'bg-canvas text-ink-2'
                }`}
              >
                Success: {p.success}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
