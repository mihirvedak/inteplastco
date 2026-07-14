import { ArrowRight, BadgeCheck, ShieldCheck } from 'lucide-react'
import { useDemo } from '../store'
import { VERIFICATION } from '../data/inteplastDemo'
import { fmtDuration, fmtUsd } from '../lib/format'

/** Closed-loop value verification — did the action actually work? */
export function VerificationPanel() {
  const { scenario, sim } = useDemo()
  const corrected = scenario === 'corrected'

  return (
    <div className="card px-4 py-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[13.5px] font-bold">Did the Action Actually Work?</h3>
        <span className="text-ink-3 text-[10.5px]">
          closed-loop verification over the simulated recovery period
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[1fr_auto_1fr_1.15fr]">
        {/* BEFORE */}
        <div className="border-line rounded-xl border p-3">
          <div className="section-label text-crit mb-2">Before</div>
          <div className="space-y-1.5">
            {VERIFICATION.before.map((r) => (
              <div key={r.label} className="flex items-baseline justify-between text-[12px]">
                <span className="text-ink-2">{r.label}</span>
                <span className="tnum text-crit font-bold">{r.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden items-center lg:flex">
          <ArrowRight size={20} className="text-ink-3" />
        </div>

        {/* AFTER */}
        <div className="border-good/30 bg-good-soft/40 rounded-xl border p-3">
          <div className="section-label text-good mb-2">After</div>
          <div className="space-y-1.5">
            {VERIFICATION.after.map((r) => (
              <div key={r.label} className="flex items-baseline justify-between text-[12px]">
                <span className="text-ink-2">{r.label}</span>
                <span className="tnum text-good font-bold">{r.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* OBSERVED BENEFIT */}
        <div className="bg-accent-soft/50 border-accent/25 rounded-xl border p-3">
          <div className="section-label mb-2 flex items-center gap-1.5">
            <BadgeCheck size={13} className="text-accent" />
            Observed benefit
          </div>
          <div className="space-y-1.5 text-[12px]">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-ink-2">Material loss avoided</span>
              <span className="tnum text-right font-bold">1,240 lb</span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-ink-2">Value protected</span>
              <span className="tnum text-accent font-bold">
                {corrected ? fmtUsd(sim.signals.valueProtected) : VERIFICATION.benefit.valueProtected}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-ink-2">Annualized if sustained</span>
              <span className="tnum font-bold">{VERIFICATION.benefit.annualized}</span>
            </div>
          </div>
          <div
            className={`mt-2.5 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
              corrected ? 'bg-good-soft text-good' : 'bg-warn-soft text-warn'
            }`}
          >
            <ShieldCheck size={13} />
            {corrected
              ? `Verified · Stable for ${fmtDuration(sim.signals.stableMinutes)}`
              : 'Awaiting corrected state — switch scenario to CORRECTED to verify'}
          </div>
        </div>
      </div>
    </div>
  )
}
