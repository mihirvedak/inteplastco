import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowRight, CheckCircle2, ShieldCheck, Siren } from 'lucide-react'
import { useDemo } from '../store'
import { LOSS_MECHANISM } from '../data/inteplastDemo'
import { fmtDuration, fmtNum, fmtUsd } from '../lib/format'
import { StatusBadge } from './StatusBadge'

function SignalRow({
  label,
  current,
  reference,
  refLabel,
  bad,
}: {
  label: string
  current: string
  reference: string
  refLabel: string
  bad: boolean
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 py-1.5">
      <div className="min-w-0">
        <div className="text-ink truncate text-[12px] font-medium">{label}</div>
        <div className="text-ink-3 text-[10.5px]">
          {refLabel} {reference}
        </div>
      </div>
      <div className={`tnum text-[14px] font-semibold ${bad ? 'text-crit' : 'text-ink'}`}>
        {current}
      </div>
    </div>
  )
}

export function LivePanel() {
  const { scenario, sim, viewRoiImpact } = useDemo()
  const s = sim.signals
  const drift = scenario === 'drift'

  return (
    <div className="card flex h-full min-h-0 flex-col">
      <div className="border-line flex items-center justify-between border-b px-4 py-3">
        <h2 className="text-[13px] font-bold tracking-tight">Live Process Intelligence</h2>
        <span className="live-dot bg-good h-1.5 w-1.5 rounded-full" />
      </div>

      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {/* Section 1 — active condition */}
        <div className="section-label mb-2">Active condition</div>
        <AnimatePresence mode="wait">
          {drift ? (
            <motion.div
              key="drift"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="border-crit/25 bg-crit-soft/60 rounded-xl border p-3"
            >
              <div className="flex items-center gap-2">
                <Siren size={15} className="text-crit" />
                <StatusBadge tone="critical" label="Critical · High priority" />
              </div>
              <div className="mt-2 text-[13.5px] leading-snug font-semibold">
                Gauge profile instability detected
              </div>
              <div className="text-ink-2 mt-2 grid grid-cols-3 gap-2 text-[11px]">
                <div>
                  <div className="text-ink-3">Started</div>
                  <div className="tnum font-semibold">10:42 AM</div>
                </div>
                <div>
                  <div className="text-ink-3">Duration</div>
                  <div className="tnum font-semibold">{Math.round(s.driftMinutes)} min</div>
                </div>
                <div>
                  <div className="text-ink-3">Confidence</div>
                  <div className="tnum font-semibold">87%</div>
                </div>
              </div>
              <div className="border-crit/20 mt-2.5 flex items-baseline justify-between border-t pt-2">
                <span className="text-ink-2 text-[11px]">Current financial exposure</span>
                <span className="text-crit tnum text-[16px] font-bold">
                  {fmtUsd(s.exposurePerDay)} / day
                </span>
              </div>
            </motion.div>
          ) : scenario === 'corrected' ? (
            <motion.div
              key="corrected"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="border-good/25 bg-good-soft/70 rounded-xl border p-3"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-good" />
                <StatusBadge tone="good" label="Recovered" />
              </div>
              <div className="mt-2 text-[13.5px] leading-snug font-semibold">
                Process returned to approved operating window
              </div>
              <div className="text-ink-2 mt-2 flex items-center justify-between text-[11px]">
                <span>Verification status</span>
                <span className="text-good tnum font-bold">
                  Stable for {fmtDuration(s.stableMinutes)}
                </span>
              </div>
              <div className="border-good/20 mt-2.5 flex items-baseline justify-between border-t pt-2">
                <span className="text-ink-2 text-[11px]">Value protected since stabilization</span>
                <span className="text-good tnum text-[16px] font-bold">
                  {fmtUsd(s.valueProtected)}
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="normal"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="border-good/25 bg-good-soft/70 rounded-xl border p-3"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-good" />
                <StatusBadge tone="good" label="No critical alerts" />
              </div>
              <div className="mt-2 text-[13px] leading-snug font-medium">
                All monitored process signals are inside their approved operating windows.
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Section 2 — signal correlation */}
        <div className="section-label mt-4 mb-1">Signal correlation</div>
        <div className="divide-line divide-y">
          <SignalRow
            label="Die Zone 7 Temperature"
            current={`${fmtNum(s.dieZone7, 1)} °C`}
            reference={`221.0 °C · Dev ${s.dieZone7 - 221 >= 0 ? '+' : ''}${fmtNum(s.dieZone7 - 221, 1)} °C`}
            refLabel="Recipe"
            bad={s.dieZone7 > 223}
          />
          <SignalRow
            label="Extruder B Melt Pressure Variability"
            current={`CV ${fmtNum(s.meltCV, 1)}%`}
            reference="< 2.0%"
            refLabel="Normal"
            bad={s.meltCV > 2}
          />
          <SignalRow
            label="Gauge CV"
            current={`${fmtNum(s.gaugeCV, 1)}%`}
            reference="< 2.5%"
            refLabel="Target"
            bad={s.gaugeCV > 2.5}
          />
          <SignalRow
            label="Gauge Giveaway"
            current={`+${fmtNum(s.giveawayInst, 1)}%`}
            reference="+0.4% to +0.9%"
            refLabel="Normal range"
            bad={s.giveawayInst > 0.9}
          />
        </div>

        {/* Section 3 — likely loss mechanism */}
        <div className="section-label mt-4 mb-2">Likely loss mechanism</div>
        <div className="border-line bg-canvas/60 rounded-xl border p-3">
          <ol className="space-y-0.5">
            {LOSS_MECHANISM.map((step, i) => (
              <li key={step} className="text-[11.5px]">
                <div className="flex items-start gap-2">
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                      i === 0 ? 'bg-crit-soft text-crit' : 'bg-accent-soft text-accent'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="text-ink-2 leading-tight">{step}</span>
                </div>
                {i < LOSS_MECHANISM.length - 1 && (
                  <ArrowDown size={10} className="text-ink-3 my-0.5 ml-1.5" />
                )}
              </li>
            ))}
          </ol>
          <div
            className={`mt-2.5 rounded-lg px-2.5 py-2 text-[11.5px] font-semibold ${
              drift ? 'bg-warn-soft text-warn' : 'bg-good-soft text-good'
            }`}
          >
            {drift
              ? `+${fmtUsd(s.materialLossPerMonth, true)}/month potential material loss at current persistence`
              : 'Material loss mechanism inactive — giveaway inside normal range'}
          </div>
        </div>
      </div>

      <div className="border-line border-t px-4 py-3">
        <button
          onClick={viewRoiImpact}
          className="bg-accent hover:bg-accent-deep flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-bold text-white transition"
        >
          View ROI Impact
          <ArrowRight size={14} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  )
}
