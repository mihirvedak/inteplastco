import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { InfoTip } from './InfoTip'
import { AssumptionsPanel } from './AssumptionsPanel'
import { KPI_TOOLTIPS } from '../data/inteplastDemo'
import {
  MATERIAL_ANNUAL,
  PAYBACK_THRESHOLD_3MO,
  THIRTY_DAY_OPPORTUNITY,
  TOTAL_ANNUAL_OPPORTUNITY,
} from '../lib/roi'
import { fmtUsd } from '../lib/format'

/** Page 2 top executive ROI strip — four summary cards + expandable assumptions. */
export function ROIBridge() {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card border-accent/35 bg-gradient-to-br from-white to-[#f4f7ff] px-4 py-3.5">
          <div className="section-label flex items-center gap-1.5">
            Annualized opportunity
            <InfoTip text={KPI_TOOLTIPS.opportunity} />
          </div>
          <div className="text-accent mt-1.5 text-[30px] leading-none font-bold tracking-tight">
            {fmtUsd(Math.round(TOTAL_ANNUAL_OPPORTUNITY / 10_000) * 10_000, true)}
          </div>
          <div className="text-ink-2 mt-1.5 text-[11.5px]">
            Across material, energy and recoverable capacity
          </div>
        </div>

        <div className="card px-4 py-3.5">
          <div className="section-label">30-day opportunity</div>
          <div className="mt-1.5 text-[30px] leading-none font-bold tracking-tight">
            {fmtUsd(THIRTY_DAY_OPPORTUNITY, true)}
          </div>
          <div className="text-ink-2 mt-1.5 text-[11.5px]">Modeled at full realization pace</div>
        </div>

        <div className="card px-4 py-3.5">
          <div className="section-label">Primary value lever</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[19px] leading-none font-bold">Material Yield</span>
            <span className="text-cyan tnum text-[16px] font-bold">
              {fmtUsd(MATERIAL_ANNUAL, true)}/yr
            </span>
          </div>
          <div className="text-ink-2 mt-1.5 text-[11.5px]">
            Scrap reduction $306K + gauge giveaway reduction $229.5K
          </div>
        </div>

        <div className="card px-4 py-3.5">
          <div className="section-label flex items-center gap-1.5">
            3-month payback threshold
            <InfoTip text={KPI_TOOLTIPS.payback} wide />
          </div>
          <div className="mt-1.5 text-[30px] leading-none font-bold tracking-tight">
            {fmtUsd(Math.round(PAYBACK_THRESHOLD_3MO / 1_000) * 1_000, true)}
          </div>
          <div className="text-ink-2 mt-1.5 text-[11.5px] leading-snug">
            Max first-year investment for &lt; 3-month simple payback at full realization
          </div>
        </div>
      </div>

      <button
        onClick={() => setOpen((v) => !v)}
        className="text-accent mt-2 flex items-center gap-1 text-[11.5px] font-semibold hover:underline"
      >
        <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        {open ? 'Hide' : 'Show'} demo assumptions & calculation detail
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <AssumptionsPanel />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
