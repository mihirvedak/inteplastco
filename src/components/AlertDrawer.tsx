import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, X } from 'lucide-react'
import { useDemo } from '../store'
import { TWIN_NODES } from '../data/inteplastDemo'
import { dieZoneProfile } from '../lib/simulation'
import { fmtNum, fmtUsd } from '../lib/format'
import { TrendSparkline } from './TrendSparkline'
import { StatusBadge, type Tone } from './StatusBadge'
import type { SimSignals } from '../types'
import type { Scenario, TwinNodeId } from '../types'

interface SignalLine {
  label: string
  value: string
  bad?: boolean
}

interface DrawerContent {
  health: number
  signals: SignalLine[]
  trendKey?: string
  trendLabel?: string
  impact?: string
  impactValue?: string
}

function contentFor(id: TwinNodeId, s: SimSignals, scenario: Scenario): DrawerContent {
  const drift = scenario === 'drift'
  switch (id) {
    case 'die':
      return {
        health: drift ? 72 : scenario === 'corrected' ? 90 : 94,
        signals: [
          ...dieZoneProfile(s.dieZone7).map((z) => ({
            label: `${z.zone} Temp`,
            value: `${fmtNum(z.temp, 1)} °C`,
            bad: Math.abs(z.temp - z.setpoint) > 2,
          })),
          { label: 'Melt Pressure', value: `${fmtNum(s.meltPressure)} psi` },
          { label: 'Melt Pressure CV', value: `${fmtNum(s.meltCV, 1)}%`, bad: s.meltCV > 2 },
          { label: 'Gauge CV (downstream)', value: `${fmtNum(s.gaugeCV, 1)}%`, bad: s.gaugeCV > 2.5 },
        ],
        trendKey: 'dieZone7',
        trendLabel: 'Die Zone 7 · last 30 min (simulated)',
        impact: 'Potential resin giveaway',
        impactValue: s.materialLossPerMonth > 900 ? `${fmtUsd(s.materialLossPerMonth, true)}/month` : 'Within normal range',
      }
    case 'gaugeScanner': {
      const nominal = 0.8
      const avg = nominal * (1 + s.giveawayInst / 100)
      return {
        health: drift ? 68 : scenario === 'corrected' ? 91 : 95,
        signals: [
          { label: 'Gauge CV (cross-web)', value: `${fmtNum(s.gaugeCV, 1)}%`, bad: s.gaugeCV > 2.5 },
          { label: 'Average Gauge', value: `${fmtNum(avg, 4)} mil`, bad: s.giveawayInst > 0.9 },
          { label: 'Nominal Gauge', value: `${fmtNum(nominal, 2)} mil` },
          { label: 'Instantaneous Giveaway', value: `+${fmtNum(s.giveawayInst, 1)}%`, bad: s.giveawayInst > 0.9 },
          { label: 'Scan Rate', value: '18 s / traverse' },
        ],
        trendKey: 'gaugeCV',
        trendLabel: 'Gauge CV · last 30 min (simulated)',
        impact: 'Material consumed above specification',
        impactValue: s.materialLossPerMonth > 900 ? `${fmtUsd(s.materialLossPerMonth, true)}/month` : 'Within normal range',
      }
    }
    case 'extruderB':
      return {
        health: drift ? 78 : 93,
        signals: [
          { label: 'Melt Pressure', value: `${fmtNum(s.meltPressure)} psi`, bad: s.meltPressure > 3180 },
          { label: 'Melt Pressure CV', value: `${fmtNum(s.meltCV, 1)}%`, bad: s.meltCV > 2 },
          { label: 'Motor Load', value: drift ? '82%' : '76%' },
          { label: 'Screen-pack ΔP', value: drift ? '412 psi · rising' : '286 psi', bad: drift },
          { label: 'Barrel Zone 4 Temp', value: '232.1 °C' },
        ],
        trendKey: 'meltCV',
        trendLabel: 'Melt pressure CV · last 30 min (simulated)',
        impact: 'Contributor to gauge instability',
        impactValue: drift ? 'Under investigation' : 'None attributed',
      }
    case 'extruderA':
    case 'extruderC':
      return {
        health: 95,
        signals: [
          { label: 'Melt Pressure', value: `${fmtNum(s.meltPressure - 160)} psi` },
          { label: 'Melt Pressure CV', value: '1.4%' },
          { label: 'Motor Load', value: '74%' },
          { label: 'Barrel Zone 4 Temp', value: '231.4 °C' },
        ],
      }
    case 'resinFeed':
      return {
        health: 97,
        signals: [
          { label: 'Silo Level', value: '68%' },
          { label: 'Gravimetric Dosing Accuracy', value: '±0.4%' },
          { label: 'Blend Ratio Deviation', value: '0.2%' },
          { label: 'Conveying Air Pressure', value: '6.4 psi' },
        ],
      }
    case 'chillRoll':
      return {
        health: 94,
        signals: [
          { label: 'Roll Surface Temp', value: `${fmtNum(s.chillTemp, 1)} °C` },
          { label: 'Coolant Supply Temp', value: '16.8 °C' },
          { label: 'Coolant ΔT', value: '2.3 °C' },
          { label: 'Roll Drive Load', value: '41%' },
        ],
      }
    case 'edgeTrim':
      return {
        health: drift ? 84 : 95,
        signals: [
          { label: 'Trim Width (per side)', value: '22 mm' },
          {
            label: 'Trim + Process Waste Rate',
            value: `${fmtNum((s.goodOutput * s.scrap) / (100 - s.scrap))} lb/h`,
            bad: s.scrap > 4.2,
          },
          { label: 'Reclaim Loop', value: 'Running' },
        ],
        impact: 'Waste above baseline',
        impactValue: drift ? 'Elevated with gauge event' : 'Normal',
      }
    case 'winder':
      return {
        health: 96,
        signals: [
          { label: 'Winding Tension Deviation', value: `±${fmtNum(s.winderTension, 1)}%` },
          { label: 'Line Speed', value: `${fmtNum(s.lineSpeedPct, 1)}% of recipe` },
          { label: 'Roll Build', value: '72% · 14 min to doff' },
          { label: 'Good Output', value: `${fmtNum(s.goodOutput)} lb/h` },
        ],
      }
  }
}

export function AlertDrawer() {
  const { selectedNode, setSelectedNode, sim, scenario, viewRoiImpact } = useDemo()
  const meta = TWIN_NODES.find((n) => n.id === selectedNode)

  return (
    <AnimatePresence>
      {selectedNode && meta && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-40 bg-black/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedNode(null)}
          />
          <motion.aside
            key="drawer"
            initial={{ x: 420 }}
            animate={{ x: 0 }}
            exit={{ x: 420 }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            className="bg-surface border-line fixed top-0 right-0 z-50 flex h-full w-[400px] max-w-[92vw] flex-col border-l shadow-2xl"
          >
            {(() => {
              const c = contentFor(meta.id, sim.signals, scenario)
              const status = meta.status[scenario]
              const tone: Tone =
                status === 'critical' ? 'critical' : status === 'drifting' ? 'warning' : 'good'
              const healthTone =
                c.health >= 90 ? 'text-good' : c.health >= 80 ? 'text-warn' : 'text-crit'
              const trend = c.trendKey ? sim.history[c.trendKey] : undefined
              return (
                <>
                  <div className="border-line flex items-start justify-between gap-3 border-b px-5 py-4">
                    <div>
                      <div className="section-label">{meta.short}</div>
                      <h3 className="mt-0.5 text-[16px] leading-tight font-bold">{meta.label}</h3>
                      <p className="text-ink-2 mt-1 text-[11.5px]">{meta.description}</p>
                    </div>
                    <button
                      onClick={() => setSelectedNode(null)}
                      className="text-ink-3 hover:bg-canvas hover:text-ink rounded-lg p-1.5 transition"
                      aria-label="Close"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="thin-scroll flex-1 overflow-y-auto px-5 py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="section-label">Asset health</div>
                        <div className={`tnum mt-1 text-[30px] leading-none font-bold ${healthTone}`}>
                          {c.health}
                          <span className="text-ink-3 text-[14px] font-medium"> / 100</span>
                        </div>
                      </div>
                      <StatusBadge tone={tone} label={status === 'normal' ? 'Normal' : status === 'drifting' ? 'Drifting' : 'Critical'} />
                    </div>

                    <div className="section-label mt-5 mb-1">Signals</div>
                    <div className="divide-line border-line divide-y rounded-xl border">
                      {c.signals.map((sig) => (
                        <div key={sig.label} className="flex items-baseline justify-between px-3 py-2">
                          <span className="text-ink-2 text-[12px]">{sig.label}</span>
                          <span className={`tnum text-[12.5px] font-semibold ${sig.bad ? 'text-crit' : 'text-ink'}`}>
                            {sig.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    {trend && (
                      <>
                        <div className="section-label mt-5 mb-2">{c.trendLabel}</div>
                        <div className="border-line rounded-xl border p-3">
                          <TrendSparkline
                            data={trend}
                            width={330}
                            height={64}
                            stroke={
                              scenario === 'drift' ? 'var(--color-crit)' : 'var(--color-accent)'
                            }
                          />
                        </div>
                      </>
                    )}

                    {c.impact && (
                      <>
                        <div className="section-label mt-5 mb-2">Related financial impact</div>
                        <div className="bg-accent-soft/70 border-accent/20 rounded-xl border px-3 py-2.5">
                          <div className="text-ink-2 text-[11.5px]">{c.impact}</div>
                          <div className="text-accent tnum mt-0.5 text-[17px] font-bold">
                            {c.impactValue}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="border-line border-t px-5 py-3.5">
                    <button
                      onClick={viewRoiImpact}
                      className="bg-accent hover:bg-accent-deep flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-bold text-white transition"
                    >
                      View ROI Impact
                      <ArrowRight size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                </>
              )
            })()}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
