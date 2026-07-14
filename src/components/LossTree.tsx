import { ChevronLeft } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useDemo } from '../store'
import { fmtUsd } from '../lib/format'
import { CAPACITY, ENERGY, GIVEAWAY, MATERIAL_ANNUAL, SCRAP, TOTAL_ANNUAL_OPPORTUNITY } from '../lib/roi'
import { TraceAnchor } from './TraceAnchor'
import type { LossLeverId } from '../types'

function TreeNode({
  title,
  value,
  share,
  color,
  active,
  onClick,
  small,
}: {
  title: string
  value: string
  share?: string
  color?: string
  active?: boolean
  onClick?: () => void
  small?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`border-line w-full rounded-xl border bg-white text-left transition ${
        onClick ? 'hover:border-accent/50 cursor-pointer' : 'cursor-default'
      } ${active ? 'border-accent ring-accent/15 ring-2' : ''} ${small ? 'px-3 py-2' : 'px-3.5 py-2.5'}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`truncate font-semibold ${small ? 'text-[11.5px]' : 'text-[12.5px]'}`}>
          {color && (
            <span
              className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
              style={{ background: color }}
            />
          )}
          {title}
        </span>
        {share && <span className="text-ink-3 text-[10.5px] font-semibold">{share}</span>}
      </div>
      <div className={`tnum mt-0.5 font-bold ${small ? 'text-[13px]' : 'text-[15px]'}`}>{value}</div>
    </button>
  )
}

const CAUSAL_CHAIN = [
  'Gauge profile instability',
  'Melt pressure variability',
  'Die temperature deviation',
  'Process operating window deviation',
]

/** Business-to-process loss tree: $670K → categories → levers → physical causes. */
export function LossTree() {
  const { selectedLever, setSelectedLever } = useDemo()
  const pick = (id: LossLeverId) => () => setSelectedLever(id)

  return (
    <div className="card flex h-full flex-col px-4 py-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-[13.5px] font-bold">Loss Tree — Financial KPI to Process Cause</h3>
        <span className="text-ink-3 text-[10.5px]">business → process</span>
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-2">
        {/* root */}
        <div className="bg-accent-soft/50 border-accent/25 rounded-xl border px-3.5 py-2.5">
          <div className="text-[11px] font-semibold tracking-wide uppercase">
            Total opportunity
          </div>
          <div className="text-accent tnum text-[18px] leading-tight font-bold">
            {fmtUsd(TOTAL_ANNUAL_OPPORTUNITY, true)}/yr
          </div>
        </div>

        {/* level 1 */}
        <div className="grid grid-cols-3 gap-2">
          <TreeNode
            title="Material"
            value={fmtUsd(MATERIAL_ANNUAL, true)}
            share="80%"
            color="var(--color-cyan)"
          />
          <TreeNode
            title="Capacity"
            value={fmtUsd(CAPACITY.annualValue, true)}
            share="14%"
            color="var(--color-violet)"
            active={selectedLever === 'capacity'}
            onClick={pick('capacity')}
          />
          <TreeNode
            title="Energy"
            value={fmtUsd(ENERGY.annualValue, true)}
            share="6%"
            color="var(--color-aqua)"
            active={selectedLever === 'energy'}
            onClick={pick('energy')}
          />
        </div>

        {/* level 2 — material split */}
        <div className="grid grid-cols-2 gap-2 pl-4">
          <TreeNode
            title="Process Scrap"
            value={fmtUsd(SCRAP.annualValue, true)}
            color="var(--color-accent)"
            active={selectedLever === 'scrap'}
            onClick={pick('scrap')}
            small
          />
          <TraceAnchor step={0}>
            <TreeNode
              title="Gauge Giveaway"
              value={fmtUsd(GIVEAWAY.annualValue, true)}
              color="var(--color-cyan)"
              active={selectedLever === 'giveaway'}
              onClick={pick('giveaway')}
              small
            />
          </TraceAnchor>
        </div>

        {/* level 3 — physical causal chain for gauge giveaway */}
        <AnimatePresence>
          {selectedLever === 'giveaway' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden pl-8"
            >
              <div className="border-line bg-canvas/60 rounded-xl border p-2.5">
                <div className="section-label mb-1.5">Physical drivers (highest associated)</div>
                <TraceAnchor step={1}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="bg-cyan-soft text-cyan rounded-md px-2 py-1 text-[11px] font-bold">
                      Gauge Giveaway +1.6%
                    </span>
                    {CAUSAL_CHAIN.map((c) => (
                      <span key={c} className="flex items-center gap-1.5">
                        <ChevronLeft size={11} className="text-ink-3" />
                        <span className="border-line rounded-md border bg-white px-2 py-1 text-[11px] font-medium">
                          {c}
                        </span>
                      </span>
                    ))}
                  </div>
                </TraceAnchor>
                <div className="text-ink-3 mt-1.5 text-[10.5px]">
                  The financial KPI is not disconnected from the production process — each layer is
                  observable in live signals below.
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
