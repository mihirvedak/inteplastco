import { motion } from 'framer-motion'
import type { Scenario } from '../types'
import { useDemo } from '../store'

const MODES: { id: Scenario; label: string; dot: string }[] = [
  { id: 'normal', label: 'Normal', dot: 'bg-good' },
  { id: 'drift', label: 'Process Drift', dot: 'bg-crit' },
  { id: 'corrected', label: 'Corrected', dot: 'bg-accent' },
]

/** Compact demo scenario switch — drives the entire simulated storyline. */
export function ScenarioController() {
  const { scenario, setScenario } = useDemo()
  return (
    <div className="border-line bg-canvas flex items-center rounded-full border p-0.5">
      {MODES.map((m) => {
        const active = scenario === m.id
        return (
          <button
            key={m.id}
            onClick={() => setScenario(m.id)}
            className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold whitespace-nowrap transition-colors ${
              active ? 'text-ink' : 'text-ink-3 hover:text-ink-2'
            }`}
          >
            {active && (
              <motion.span
                layoutId="scenario-pill"
                className="bg-surface border-line absolute inset-0 rounded-full border shadow-sm"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className={`relative h-1.5 w-1.5 rounded-full ${m.dot}`} />
            <span className="relative">{m.label}</span>
          </button>
        )
      })}
    </div>
  )
}
