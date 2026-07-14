import { useDemo } from '../store'
import { ROIBridge } from '../components/ROIBridge'
import { LossWaterfall } from '../components/LossWaterfall'
import { LossTree } from '../components/LossTree'
import { GoldenWindow } from '../components/GoldenWindow'
import { RootCauseTimeline } from '../components/RootCauseTimeline'
import { RootCausePanel } from '../components/RootCausePanel'
import { VerificationPanel } from '../components/VerificationPanel'
import { RealizationTracker } from '../components/RealizationTracker'
import { PLANT } from '../data/inteplastDemo'
import { Route } from 'lucide-react'

export function RoiToAction() {
  const { startTrace, selectedLever } = useDemo()

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-3 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <h1 className="text-[19px] leading-tight font-bold tracking-tight">
            From $670K Opportunity to the Operating Changes That Capture It
          </h1>
          <p className="text-ink-2 text-[12px]">
            Prioritize losses by value, identify controllable drivers and verify sustained
            improvement.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {selectedLever === 'giveaway' && (
            <button
              onClick={startTrace}
              className="border-accent/40 text-accent hover:bg-accent-soft flex items-center gap-1.5 rounded-lg border bg-white px-3 py-1.5 text-[11.5px] font-bold transition"
            >
              <Route size={13} strokeWidth={2.5} />
              Trace $229.5K to action
            </button>
          )}
          <span className="text-ink-3 text-[10.5px]">{PLANT.disclaimer}</span>
        </div>
      </div>

      <div className="mt-3 space-y-3">
        <ROIBridge />

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          <LossWaterfall />
          <LossTree />
        </div>

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          <GoldenWindow />
          <RootCauseTimeline />
        </div>

        <RootCausePanel />
        <VerificationPanel />
        <RealizationTracker />
      </div>
    </div>
  )
}
