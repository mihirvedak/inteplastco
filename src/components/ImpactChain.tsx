import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { useDemo } from '../store'
import { fmtNum } from '../lib/format'

interface Stage {
  label: string
  title: string
  value: string
  bad: boolean
}

/** Horizontal LIVE SIGNAL → PROCESS DEVIATION → QUALITY IMPACT → BUSINESS IMPACT strip */
export function ImpactChain() {
  const { sim, scenario } = useDemo()
  const s = sim.signals
  const drift = scenario === 'drift'
  const dev = s.dieZone7 - 221

  const stages: Stage[] = [
    {
      label: 'Live signal',
      title: 'Die Zone 7',
      value: `${dev >= 0 ? '+' : ''}${fmtNum(dev, 1)} °C`,
      bad: dev > 2,
    },
    {
      label: 'Process deviation',
      title: 'Gauge CV',
      value: `${fmtNum(s.gaugeCV, 1)}%`,
      bad: s.gaugeCV > 2.5,
    },
    {
      label: 'Quality impact',
      title: 'Material Giveaway',
      value: `+${fmtNum(s.giveawayInst, 1)}%`,
      bad: s.giveawayInst > 0.9,
    },
    {
      label: 'Business impact',
      title: 'Exposure',
      value: `$${fmtNum(s.exposurePerDay / 1000, 2)}K/day`,
      bad: s.exposurePerDay > 500,
    },
  ]

  return (
    <div className="card flex items-stretch gap-1 px-4 py-2.5">
      {stages.map((st, i) => (
        <div key={st.label} className="flex min-w-0 flex-1 items-center gap-1">
          <div className="min-w-0 flex-1">
            <div className="section-label truncate">{st.label}</div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-ink truncate text-[12.5px] font-semibold">{st.title}</span>
              <motion.span
                key={st.value}
                initial={drift ? { opacity: 0.5 } : false}
                animate={{ opacity: 1 }}
                className={`tnum text-[15px] font-bold whitespace-nowrap ${
                  st.bad ? 'text-crit' : 'text-good'
                }`}
              >
                {st.value}
              </motion.span>
            </div>
          </div>
          {i < stages.length - 1 && (
            <motion.div
              animate={drift ? { x: [0, 3, 0], opacity: [0.5, 1, 0.5] } : { opacity: 0.4 }}
              transition={drift ? { duration: 1.6, repeat: Infinity, delay: i * 0.35 } : undefined}
              className="shrink-0"
            >
              <ChevronRight size={18} className={drift ? 'text-crit' : 'text-ink-3'} />
            </motion.div>
          )}
        </div>
      ))}
    </div>
  )
}
