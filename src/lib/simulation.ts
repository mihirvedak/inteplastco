import type { Scenario, SimSignals, SimState } from '../types'
import { DOLLARS_PER_PCT_POINT_PER_DAY } from './roi'

/* ------------------------------------------------------------------ */
/* Deterministic noise: mulberry32 seeded PRNG + per-signal sine drift */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface SignalSpec {
  /** steady-state target per scenario */
  targets: Record<Scenario, number>
  /** smoothing factor per tick toward target (lower = slower recovery) */
  ease: number
  /** amplitude of bounded noise */
  noise: number
  /** amplitude and period (ticks) of slow sine drift */
  sine: [number, number]
  min: number
  max: number
  decimals: number
}

const SPECS: Record<string, SignalSpec> = {
  oee: {
    targets: { normal: 87.7, drift: 83.6, corrected: 87.1 },
    ease: 0.105,
    noise: 0.1,
    sine: [0.15, 90],
    min: 78,
    max: 92,
    decimals: 1,
  },
  goodOutput: {
    targets: { normal: 3810, drift: 3720, corrected: 3820 },
    ease: 0.12,
    noise: 6,
    sine: [8, 70],
    min: 3500,
    max: 3900,
    decimals: 0,
  },
  scrap: {
    targets: { normal: 3.6, drift: 5.0, corrected: 3.9 },
    ease: 0.09,
    noise: 0.05,
    sine: [0.06, 80],
    min: 3.0,
    max: 6.0,
    decimals: 1,
  },
  giveaway: {
    targets: { normal: 0.6, drift: 1.6, corrected: 0.8 },
    ease: 0.09,
    noise: 0.03,
    sine: [0.04, 75],
    min: 0.3,
    max: 2.2,
    decimals: 1,
  },
  giveawayInst: {
    targets: { normal: 0.6, drift: 2.4, corrected: 0.8 },
    ease: 0.15,
    noise: 0.07,
    sine: [0.08, 40],
    min: 0.2,
    max: 3.0,
    decimals: 1,
  },
  sec: {
    targets: { normal: 0.254, drift: 0.27, corrected: 0.257 },
    ease: 0.09,
    noise: 0.0008,
    sine: [0.001, 95],
    min: 0.245,
    max: 0.285,
    decimals: 3,
  },
  gaugeCV: {
    targets: { normal: 2.1, drift: 4.8, corrected: 2.4 },
    ease: 0.135,
    noise: 0.08,
    sine: [0.1, 55],
    min: 1.5,
    max: 5.6,
    decimals: 1,
  },
  dieZone7: {
    targets: { normal: 221.0, drift: 226.8, corrected: 221.8 },
    ease: 0.15,
    noise: 0.12,
    sine: [0.18, 65],
    min: 218,
    max: 229,
    decimals: 1,
  },
  meltPressure: {
    targets: { normal: 3080, drift: 3240, corrected: 3110 },
    ease: 0.15,
    noise: 8,
    sine: [12, 45],
    min: 2950,
    max: 3400,
    decimals: 0,
  },
  meltCV: {
    targets: { normal: 1.6, drift: 4.6, corrected: 1.9 },
    ease: 0.15,
    noise: 0.09,
    sine: [0.12, 50],
    min: 1.0,
    max: 5.4,
    decimals: 1,
  },
  chillTemp: {
    targets: { normal: 18.4, drift: 19.1, corrected: 18.6 },
    ease: 0.12,
    noise: 0.05,
    sine: [0.08, 85],
    min: 16.5,
    max: 21,
    decimals: 1,
  },
  lineSpeedPct: {
    targets: { normal: 98.5, drift: 96.8, corrected: 98.0 },
    ease: 0.105,
    noise: 0.08,
    sine: [0.1, 78],
    min: 94,
    max: 100,
    decimals: 1,
  },
  winderTension: {
    targets: { normal: 1.2, drift: 1.6, corrected: 1.3 },
    ease: 0.12,
    noise: 0.04,
    sine: [0.05, 62],
    min: 0.8,
    max: 2.4,
    decimals: 1,
  },
}

const HISTORY_KEYS = [
  'oee',
  'goodOutput',
  'scrap',
  'giveaway',
  'gaugeCV',
  'dieZone7',
  'meltPressure',
  'meltCV',
  'sec',
  'exposurePerDay',
] as const

const HISTORY_LEN = 90

export const TICK_MS = 1500

type Listener = () => void

/**
 * Deterministic live-data engine.
 * Values ease toward per-scenario steady states with seeded bounded noise and
 * slow sine drift, so scenario transitions animate realistically (no snapping)
 * and derived financial values stay internally consistent.
 */
export class Simulation {
  private values: Record<string, number> = {}
  private rng = mulberry32(20260714)
  private tickCount = 0
  private scenario: Scenario
  private listeners = new Set<Listener>()
  private snapshot: SimState
  private driftMinutes = 18 // condition started 10:42, "18 min ago"
  private stableMinutes = 402 // 6h 42m
  private valueProtected = 1054
  private history: Record<string, number[]> = {}
  private timer: ReturnType<typeof setInterval> | null = null

  constructor(initial: Scenario) {
    this.scenario = initial
    for (const [k, s] of Object.entries(SPECS)) this.values[k] = s.targets[initial]
    for (const k of HISTORY_KEYS) this.history[k] = []
    // Pre-fill history so sparklines/trends are populated on first paint
    for (let i = 0; i < HISTORY_LEN; i++) this.step(true)
    this.snapshot = this.buildSnapshot()
  }

  setScenario(s: Scenario) {
    if (s === this.scenario) return
    this.scenario = s
    if (s === 'corrected') {
      this.stableMinutes = 402
      this.valueProtected = 1054
    }
    if (s === 'drift') this.driftMinutes = 18
    this.emit()
  }

  getScenario() {
    return this.scenario
  }

  start() {
    if (this.timer) return
    this.timer = setInterval(() => {
      this.step(false)
      this.emit()
    }, TICK_MS)
  }

  stop() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }

  subscribe = (fn: Listener) => {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }

  getSnapshot = (): SimState => this.snapshot

  private emit() {
    this.snapshot = this.buildSnapshot()
    this.listeners.forEach((l) => l())
  }

  private step(prefill: boolean) {
    this.tickCount++
    const t = this.tickCount

    for (const [k, spec] of Object.entries(SPECS)) {
      const target = spec.targets[this.scenario]
      let v = this.values[k]
      // ease toward scenario steady state
      v += (target - v) * spec.ease
      // seeded bounded noise + slow sine drift
      v += (this.rng() - 0.5) * 2 * spec.noise
      v += (Math.sin((t / spec.sine[1]) * Math.PI * 2) * spec.sine[0]) / 10
      this.values[k] = Math.min(spec.max, Math.max(spec.min, v))
    }

    /* Internal consistency: gauge variability drags giveaway/scrap/output.
       Kept small so scenario steady states stay on spec (ease pulls back). */
    const cvExcess = Math.max(0, this.values.gaugeCV - 2.5)
    this.values.giveaway = Math.min(SPECS.giveaway.max, this.values.giveaway + cvExcess * 0.0012)
    this.values.scrap = Math.min(SPECS.scrap.max, this.values.scrap + cvExcess * 0.0018)
    this.values.goodOutput = Math.max(
      SPECS.goodOutput.min,
      this.values.goodOutput - cvExcess * 0.35,
    )

    if (!prefill) {
      const minutesPerTick = TICK_MS / 1000 / 60
      if (this.scenario === 'drift') this.driftMinutes += minutesPerTick
      if (this.scenario === 'corrected') {
        this.stableMinutes += minutesPerTick
        // avoided material loss ≈ drift exposure (~$2.1K/day ≈ $1.49/min)
        this.valueProtected += 1.49 * minutesPerTick
      }
    }

    for (const k of HISTORY_KEYS) {
      const arr = this.history[k]
      arr.push(k === 'exposurePerDay' ? this.exposurePerDay() : this.values[k])
      if (arr.length > HISTORY_LEN) arr.shift()
    }
  }

  /** $/day exposure: material (scrap + giveaway vs normal) + energy + margin on lost output */
  private exposurePerDay(): number {
    const scrapDelta = Math.max(0, this.values.scrap - 3.6)
    const giveawayDelta = Math.max(0, this.values.giveaway - 0.6)
    const material = (scrapDelta + giveawayDelta) * DOLLARS_PER_PCT_POINT_PER_DAY
    const energy = Math.max(0, this.values.sec - 0.254) * (30_000_000 / 365) * 0.0886
    const margin = Math.max(0, 3810 - this.values.goodOutput) * 24 * 0.2 * 0.5
    return material + energy + margin
  }

  private buildSnapshot(): SimState {
    const v = this.values
    const giveawayDelta = Math.max(0, v.giveaway - 0.6)
    const signals: SimSignals = {
      oee: round(v.oee, 1),
      goodOutput: Math.round(v.goodOutput),
      scrap: round(v.scrap, 1),
      giveaway: round(v.giveaway, 1),
      giveawayInst: round(v.giveawayInst, 1),
      sec: round(v.sec, 3),
      gaugeCV: round(v.gaugeCV, 1),
      dieZone7: round(v.dieZone7, 1),
      meltPressure: Math.round(v.meltPressure),
      meltCV: round(v.meltCV, 1),
      chillTemp: round(v.chillTemp, 1),
      lineSpeedPct: round(v.lineSpeedPct, 1),
      winderTension: round(v.winderTension, 1),
      exposurePerDay: Math.round(this.exposurePerDay()),
      materialLossPerMonth: Math.round(giveawayDelta * DOLLARS_PER_PCT_POINT_PER_DAY * 30 * 0.85),
      driftMinutes: Math.floor(this.driftMinutes),
      stableMinutes: Math.floor(this.stableMinutes),
      valueProtected: Math.round(this.valueProtected),
    }
    return {
      signals,
      history: Object.fromEntries(Object.entries(this.history).map(([k, a]) => [k, [...a]])),
      tick: this.tickCount,
    }
  }
}

function round(n: number, d: number) {
  const f = 10 ** d
  return Math.round(n * f) / f
}

/* ------------------------------------------------------------------ */
/* Die-zone profile for the asset drawer (zones 1–7)                   */
/* ------------------------------------------------------------------ */

export function dieZoneProfile(zone7: number): { zone: string; temp: number; setpoint: number }[] {
  const base = [220.8, 221.3, 220.9, 221.4, 221.1, 221.6]
  return [
    ...base.map((t, i) => ({ zone: `Die Zone ${i + 1}`, temp: t, setpoint: 221.0 })),
    { zone: 'Die Zone 7', temp: zone7, setpoint: 221.0 },
  ]
}

/* ------------------------------------------------------------------ */
/* Precomputed 8-hour root-cause timeline (Page 2)                     */
/* ------------------------------------------------------------------ */

export interface TimelinePoint {
  t: string // HH:MM
  minutes: number // minutes since window start (04:30)
  dieZone7: number
  meltCV: number
  gaugeCV: number
  giveaway: number
  scrap: number
}

/** Window 04:30 → 12:30. Drift begins 10:42 (min 372); threshold crossed 11:06 (min 396). */
export function buildTimeline(scenario: Scenario): TimelinePoint[] {
  const rng = mulberry32(987654)
  const pts: TimelinePoint[] = []
  const startMin = 4 * 60 + 30
  const DRIFT_AT = 372 // minutes since window start → 10:42
  const RECOVER_AT = 430 // minutes since window start → ~11:40 (corrected)

  for (let m = 0; m <= 480; m += 6) {
    const clock = startMin + m
    const hh = Math.floor(clock / 60)
    const mm = clock % 60
    const label = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
    const n = () => (rng() - 0.5) * 2

    // ramp helpers: 0 before drift, saturating after; lagged per signal
    const ramp = (lagMin: number, riseMin: number) => {
      if (scenario === 'normal') return 0
      const since = m - DRIFT_AT - lagMin
      if (since <= 0) return 0
      let r = Math.min(1, since / riseMin)
      if (scenario === 'corrected') {
        const sinceRec = m - RECOVER_AT - lagMin * 0.6
        if (sinceRec > 0) r *= Math.max(0.12, 1 - sinceRec / 55)
      }
      return r
    }

    pts.push({
      t: label,
      minutes: m,
      dieZone7: round(221.0 + n() * 0.35 + ramp(0, 26) * 5.8, 1),
      meltCV: round(1.6 + n() * 0.18 + ramp(6, 30) * 3.0, 2),
      gaugeCV: round(2.1 + n() * 0.16 + ramp(13, 30) * 2.7, 2),
      giveaway: round(0.6 + n() * 0.06 + ramp(19, 32) * 1.8, 2),
      scrap: round(3.6 + n() * 0.1 + ramp(24, 34) * 1.7, 2),
    })
  }
  return pts
}

export const TIMELINE_EVENTS = [
  { t: '10:42', label: 'Process drift begins' },
  { t: '11:06', label: 'Quality loss threshold crossed' },
]
