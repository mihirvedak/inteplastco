import { useDemo } from '../store'
import { KpiCard } from '../components/KpiCard'
import { DigitalTwin } from '../components/twin/DigitalTwin'
import { LivePanel } from '../components/LivePanel'
import { ImpactChain } from '../components/ImpactChain'
import { AlertDrawer } from '../components/AlertDrawer'
import { KPI_TOOLTIPS, PLANT } from '../data/inteplastDemo'
import { fmtNum } from '../lib/format'
import type { Tone } from '../components/StatusBadge'
import type { Scenario } from '../types'

const toneFor = (scenario: Scenario, drift: Tone, normal: Tone = 'good', corrected: Tone = 'good'): Tone =>
  scenario === 'drift' ? drift : scenario === 'corrected' ? corrected : normal

export function LiveLine() {
  const { sim, scenario } = useDemo()
  const s = sim.signals

  return (
    <div className="mx-auto flex h-full max-w-[1720px] flex-col gap-3 px-4 py-3">
      {/* Page title */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h1 className="text-[19px] leading-tight font-bold tracking-tight">
            SF-02 <span className="text-ink-3 font-normal">|</span> Live Production Intelligence
          </h1>
          <p className="text-ink-2 text-[12px]">
            High Performance Stretch Film · Real-time process, quality and value visibility
          </p>
        </div>
        <span className="text-ink-3 text-[10.5px]">{PLANT.disclaimer}</span>
      </div>

      {/* Six-KPI strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          label="OEE"
          tooltip={KPI_TOOLTIPS.oee}
          value={s.oee}
          format={(v) => `${fmtNum(v, 1)}%`}
          target="87.5%"
          delta={scenario === 'drift' ? '-1.1 pts' : scenario === 'corrected' ? 'recovering' : '+0.2 pts'}
          deltaTone={scenario === 'drift' ? 'bad' : 'good'}
          tone={toneFor(scenario, 'warning')}
          trend={sim.history.oee}
        />
        <KpiCard
          label="Good Output"
          tooltip={KPI_TOOLTIPS.goodOutput}
          value={s.goodOutput}
          format={(v) => fmtNum(v)}
          unit="lb/h"
          target="3,850"
          tone={toneFor(scenario, 'warning')}
          trend={sim.history.goodOutput}
        />
        <KpiCard
          label="Process Scrap"
          tooltip={KPI_TOOLTIPS.scrap}
          value={s.scrap}
          format={(v) => `${fmtNum(v, 1)}%`}
          target="≤ 3.8%"
          tone={toneFor(scenario, 'critical', 'good', 'warning')}
          trend={sim.history.scrap}
        />
        <KpiCard
          label="Gauge Giveaway"
          tooltip={KPI_TOOLTIPS.giveaway}
          value={s.giveaway}
          format={(v) => `+${fmtNum(v, 1)}%`}
          target="≤ +0.7%"
          tone={toneFor(scenario, 'critical', 'good', 'warning')}
          trend={sim.history.giveaway}
        />
        <KpiCard
          label="Specific Energy"
          tooltip={KPI_TOOLTIPS.sec}
          value={s.sec}
          format={(v) => fmtNum(v, 3)}
          unit="kWh/lb"
          target="0.255"
          tone={toneFor(scenario, 'warning')}
          trend={sim.history.sec}
        />
        <KpiCard
          label="Annualized Opportunity"
          tooltip={KPI_TOOLTIPS.opportunity}
          value={670}
          format={(v) => `$${fmtNum(v)}K`}
          unit="/yr"
          delta="Potential annualized opportunity"
          tone="opportunity"
          emphasized
          slimBadge
        />
      </div>

      {/* Twin + right intelligence panel */}
      <div className="grid min-h-[380px] flex-1 grid-cols-1 gap-3 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_380px]">
        <div className="card min-h-[340px] overflow-hidden p-0">
          <DigitalTwin />
        </div>
        <div className="min-h-[340px]">
          <LivePanel />
        </div>
      </div>

      {/* Bottom impact chain */}
      <ImpactChain />

      <AlertDrawer />
    </div>
  )
}
