import { useEffect, useState } from 'react'
import { Activity, ArrowRightLeft } from 'lucide-react'
import { useDemo } from '../store'
import { ScenarioController } from './ScenarioController'
import { InfoTip } from './InfoTip'
import { PLANT } from '../data/inteplastDemo'
import { fmtClock } from '../lib/format'
import type { PageId } from '../types'
import faclonMark from '../assets/faclon-mark.svg'

const TABS: { id: PageId; label: string; Icon: typeof Activity }[] = [
  { id: 'live', label: 'Live Line', Icon: Activity },
  { id: 'roi', label: 'ROI to Action', Icon: ArrowRightLeft },
]

export function TopNav() {
  const { page, setPage, sim } = useDemo()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  void sim.tick

  return (
    <header className="border-line bg-surface/95 sticky top-0 z-40 border-b backdrop-blur-sm">
      <div className="flex h-[54px] items-center gap-4 px-5">
        {/* FACLon wordmark */}
        <div className="flex items-center gap-2.5">
          <img src={faclonMark} alt="" className="h-7 w-7" />
          <div className="leading-none">
            <div className="text-[15px] font-bold tracking-tight">
              FAC<span className="text-accent">Lon</span>
            </div>
            <div className="text-ink-3 mt-0.5 text-[9px] font-medium tracking-[0.14em] uppercase">
              Industrial Intelligence
            </div>
          </div>
        </div>

        <div className="bg-line h-7 w-px" />

        {/* Customer context */}
        <div className="hidden leading-tight md:block">
          <div className="text-[12.5px] font-semibold">
            INTEPLAST GROUP
            <span className="text-ink-3 mx-1.5 font-normal">|</span>
            <span className="text-ink-2 font-medium">Stretch Film Operations</span>
          </div>
          <div className="text-ink-3 flex items-center gap-1 text-[10.5px]">
            Line SF-02 · High Performance Stretch Film
            <InfoTip text={PLANT.disclaimer} wide />
          </div>
        </div>

        <div className="bg-line hidden h-7 w-px lg:block" />

        {/* Page tabs */}
        <nav className="flex items-center gap-1">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setPage(id)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                page === id
                  ? 'bg-accent-soft text-accent'
                  : 'text-ink-2 hover:bg-canvas hover:text-ink'
              }`}
            >
              <Icon size={14} strokeWidth={2.25} />
              {label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {/* Live indicator + last update */}
          <div className="hidden items-center gap-2 lg:flex">
            <span className="live-dot bg-good h-2 w-2 rounded-full" />
            <div className="leading-tight">
              <div className="text-good text-[10.5px] font-bold tracking-wide uppercase">Live</div>
              <div className="text-ink-3 tnum text-[10.5px]">Updated {fmtClock(now)}</div>
            </div>
          </div>
          <ScenarioController />
        </div>
      </div>
    </header>
  )
}
