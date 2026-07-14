import type { LossLeverId, NodeStatus, Scenario, TwinNodeId } from '../types'
import { CAPACITY, ENERGY, GIVEAWAY, SCRAP } from '../lib/roi'

export const PLANT = {
  company: 'INTEPLAST GROUP',
  plant: 'Inteplast | Stretch Films Operations',
  line: 'SF-02',
  lineName: 'High Performance Stretch Film',
  scale: '30,000,000 lb/year',
  disclaimer: 'Illustrative simulated operating scenario — not actual Inteplast performance data.',
}

export const KPI_TOOLTIPS: Record<string, string> = {
  oee: 'Availability × Performance × Quality.',
  scrap: 'Material that does not become first-pass saleable production.',
  giveaway:
    'Material consumed above the nominal product requirement due to operating above target thickness.',
  sec: 'Electrical energy consumed per pound of production.',
  gaugeCV: 'Coefficient of variation used here to indicate thickness-profile variability.',
  opportunity:
    'Modeled annual financial potential if the selected operational improvements are achieved and sustained.',
  goodOutput: 'First-pass saleable production rate at the winder.',
  payback:
    'A threshold, not FACLon pricing: the maximum total first-year investment that keeps a simple payback under 3 months at full opportunity realization.',
}

/* ------------------------------------------------------------------ */
/* Twin node metadata                                                  */
/* ------------------------------------------------------------------ */

export interface TwinNodeMeta {
  id: TwinNodeId
  label: string
  short: string
  status: Record<Scenario, NodeStatus>
  description: string
}

export const TWIN_NODES: TwinNodeMeta[] = [
  {
    id: 'resinFeed',
    label: 'Resin Storage & Feeding',
    short: 'Resin Feed',
    status: { normal: 'normal', drift: 'normal', corrected: 'normal' },
    description: 'Resin silo, material conveying and gravimetric dosing.',
  },
  {
    id: 'extruderA',
    label: 'Extruder A',
    short: 'Ext. A',
    status: { normal: 'normal', drift: 'normal', corrected: 'normal' },
    description: 'Primary extruder — barrel zones, motor load, melt pressure.',
  },
  {
    id: 'extruderB',
    label: 'Extruder B',
    short: 'Ext. B',
    status: { normal: 'normal', drift: 'drifting', corrected: 'normal' },
    description: 'Core-layer extruder — elevated melt-pressure variability.',
  },
  {
    id: 'extruderC',
    label: 'Extruder C',
    short: 'Ext. C',
    status: { normal: 'normal', drift: 'normal', corrected: 'normal' },
    description: 'Skin-layer extruder — barrel zones, motor load, melt pressure.',
  },
  {
    id: 'die',
    label: 'Feedblock & Flat Die · Zone 7',
    short: 'Die Zone 7',
    status: { normal: 'normal', drift: 'critical', corrected: 'normal' },
    description: 'Melt distribution and cross-web die temperature profile.',
  },
  {
    id: 'chillRoll',
    label: 'Primary Chill Roll',
    short: 'Chill Roll',
    status: { normal: 'normal', drift: 'normal', corrected: 'normal' },
    description: 'Casting and quench — cooling circuit and roll temperature.',
  },
  {
    id: 'gaugeScanner',
    label: 'Gauge Scanner',
    short: 'Gauge Scanner',
    status: { normal: 'normal', drift: 'critical', corrected: 'normal' },
    description: 'Traversing thickness-profile measurement across the web.',
  },
  {
    id: 'edgeTrim',
    label: 'Edge Trim & Reclaim',
    short: 'Edge Trim',
    status: { normal: 'normal', drift: 'drifting', corrected: 'normal' },
    description: 'Trim collection and reclaim loop back to extrusion.',
  },
  {
    id: 'winder',
    label: 'Winding Section',
    short: 'Winder',
    status: { normal: 'normal', drift: 'normal', corrected: 'normal' },
    description: 'Finished rolls, winding tension and roll completion.',
  },
]

/* ------------------------------------------------------------------ */
/* Loss levers (Page 2)                                                */
/* ------------------------------------------------------------------ */

export interface LossLever {
  id: LossLeverId
  label: string
  annualValue: number
  baseline: string
  target: string
  color: string
  detail: string
}

export const LOSS_LEVERS: LossLever[] = [
  {
    id: 'scrap',
    label: 'Process Scrap',
    annualValue: SCRAP.annualValue,
    baseline: '5.0%',
    target: '3.8%',
    color: 'var(--color-accent)',
    detail: `${(SCRAP.materialAvoidedLb / 1000).toFixed(0)}K lb/yr avoided × $0.85/lb`,
  },
  {
    id: 'giveaway',
    label: 'Gauge Giveaway',
    annualValue: GIVEAWAY.annualValue,
    baseline: '+1.6%',
    target: '≤ +0.7%',
    color: 'var(--color-cyan)',
    detail: `${(GIVEAWAY.materialAvoidedLb / 1000).toFixed(0)}K lb/yr avoided × $0.85/lb`,
  },
  {
    id: 'capacity',
    label: 'Recoverable Capacity',
    annualValue: CAPACITY.annualValue,
    baseline: '7.1% unplanned DT',
    target: '5.0%',
    color: 'var(--color-violet)',
    detail: `${(CAPACITY.realizedLb / 1000).toFixed(0)}K lb/yr realized × $0.20/lb margin`,
  },
  {
    id: 'energy',
    label: 'Energy Intensity',
    annualValue: ENERGY.annualValue,
    baseline: '0.270 kWh/lb',
    target: '0.255 kWh/lb',
    color: 'var(--color-aqua)',
    detail: `${(ENERGY.kwhAvoided / 1000).toFixed(0)}K kWh/yr × $0.0886/kWh`,
  },
]

/* ------------------------------------------------------------------ */
/* Golden operating window (Page 2)                                    */
/* ------------------------------------------------------------------ */

export interface WindowParam {
  id: string
  label: string
  unit: string
  goldenLabel: string
  /** normalized position helpers */
  min: number
  max: number
  goldenLo: number
  goldenHi: number
  current: number
  emphasized: boolean
}

export const GOLDEN_WINDOW: WindowParam[] = [
  {
    id: 'dieZone7',
    label: 'Die Zone 7 Temperature',
    unit: '°C',
    goldenLabel: '219–223 °C',
    min: 216,
    max: 230,
    goldenLo: 219,
    goldenHi: 223,
    current: 226.8,
    emphasized: true,
  },
  {
    id: 'meltCV',
    label: 'Melt Pressure CV',
    unit: '%',
    goldenLabel: '≤ 2.0%',
    min: 0,
    max: 6,
    goldenLo: 0,
    goldenHi: 2.0,
    current: 4.6,
    emphasized: true,
  },
  {
    id: 'gaugeCV',
    label: 'Gauge CV',
    unit: '%',
    goldenLabel: '≤ 2.5%',
    min: 0,
    max: 6,
    goldenLo: 0,
    goldenHi: 2.5,
    current: 4.8,
    emphasized: false,
  },
  {
    id: 'chillTemp',
    label: 'Chill Roll Temperature',
    unit: '°C',
    goldenLabel: '17–20 °C',
    min: 14,
    max: 24,
    goldenLo: 17,
    goldenHi: 20,
    current: 19.1,
    emphasized: false,
  },
  {
    id: 'lineSpeed',
    label: 'Line Speed',
    unit: '% of recipe',
    goldenLabel: '96–100%',
    min: 90,
    max: 104,
    goldenLo: 96,
    goldenHi: 100,
    current: 96.8,
    emphasized: false,
  },
  {
    id: 'winderTension',
    label: 'Winder Tension Deviation',
    unit: '±%',
    goldenLabel: '± 2.0%',
    min: 0,
    max: 4,
    goldenLo: 0,
    goldenHi: 2.0,
    current: 1.6,
    emphasized: false,
  },
]

/* ------------------------------------------------------------------ */
/* Recommended operating response (Page 2)                             */
/* ------------------------------------------------------------------ */

export interface OperatingAction {
  id: string
  index: string
  title: string
  priority: 'Immediate' | 'After stabilization'
  action: string
  facts: { label: string; value: string; tone?: 'crit' | 'good' | 'neutral' }[]
  owner: string
  impact: string
}

export const ACTIONS: OperatingAction[] = [
  {
    id: 'a1',
    index: 'Action 01',
    title: 'Verify process condition',
    priority: 'Immediate',
    action:
      'Verify Die Zone 7 controller output and actual temperature against the approved recipe window.',
    facts: [
      { label: 'Current', value: '226.8 °C', tone: 'crit' },
      { label: 'Approved window', value: '219–223 °C', tone: 'neutral' },
    ],
    owner: 'Line Operator / Process Technician',
    impact: 'Reduce gauge profile instability',
  },
  {
    id: 'a2',
    index: 'Action 02',
    title: 'Check pressure instability',
    priority: 'Immediate',
    action:
      'Inspect Extruder B melt-pressure variability and screen-pack differential-pressure trend before increasing line speed.',
    facts: [
      { label: 'Current melt-pressure CV', value: '4.6%', tone: 'crit' },
      { label: 'Stable range', value: '< 2.0%', tone: 'neutral' },
    ],
    owner: 'Process Engineer / Maintenance',
    impact: 'Stabilize melt delivery',
  },
  {
    id: 'a3',
    index: 'Action 03',
    title: 'Controlled recovery',
    priority: 'After stabilization',
    action:
      'Return average gauge target toward the approved operating window only after Gauge CV remains below 2.5% for 30 continuous minutes.',
    facts: [
      { label: 'Gate', value: 'Gauge CV < 2.5% · 30 min', tone: 'neutral' },
      { label: 'Per site SOP', value: 'Supervisor approval', tone: 'neutral' },
    ],
    owner: 'Line Supervisor',
    impact: 'Recover resin giveaway without creating off-spec product risk',
  },
]

/* ------------------------------------------------------------------ */
/* Closed-loop verification (Page 2)                                   */
/* ------------------------------------------------------------------ */

export const VERIFICATION = {
  before: [
    { label: 'Gauge CV', value: '4.8%' },
    { label: 'Gauge Giveaway', value: '+2.4%' },
    { label: 'Scrap', value: '5.3%' },
    { label: 'Good Output', value: '3,610 lb/h' },
  ],
  after: [
    { label: 'Gauge CV', value: '2.4%' },
    { label: 'Gauge Giveaway', value: '+0.8%' },
    { label: 'Scrap', value: '3.9%' },
    { label: 'Good Output', value: '3,820 lb/h' },
  ],
  benefit: {
    materialAvoided: '1,240 lb over the simulated verification period',
    valueProtected: '$1,054',
    annualized: '$229K',
    status: 'Stable for 6h 42m',
  },
}

/* ------------------------------------------------------------------ */
/* 90-day value realization plan (Page 2)                              */
/* ------------------------------------------------------------------ */

export interface Phase {
  id: string
  phase: string
  days: string
  title: string
  items: string[]
  success: string
}

export const PHASES: Phase[] = [
  {
    id: 'p1',
    phase: 'Phase 1',
    days: 'Days 0–14',
    title: 'Connect & Baseline',
    items: [
      'Ingest PLC and meter signals',
      'Establish line states',
      'Validate production counts',
      'Validate scrap attribution',
      'Establish baseline process windows',
    ],
    success: '> 95% data availability',
  },
  {
    id: 'p2',
    phase: 'Phase 2',
    days: 'Days 15–30',
    title: 'Detect & Prioritize',
    items: [
      'Identify top loss modes',
      'Quantify material giveaway',
      'Correlate process drift with quality loss',
      'Implement real-time alerts',
    ],
    success: 'Top 3 loss modes monetized',
  },
  {
    id: 'p3',
    phase: 'Phase 3',
    days: 'Days 31–60',
    title: 'Act & Standardize',
    items: [
      'Define approved process windows',
      'Create response workflows',
      'Compare shifts and product recipes',
      'Track action closure',
    ],
    success: 'Scrap below 4.3%',
  },
  {
    id: 'p4',
    phase: 'Phase 4',
    days: 'Days 61–90',
    title: 'Verify & Scale',
    items: [
      'Confirm sustained improvement',
      'Quantify verified savings',
      'Standardize best-performing recipes',
      'Prepare replication to next line',
    ],
    success: 'Scrap ≤ 3.8% · Giveaway ≤ +0.7%',
  },
]

/* ------------------------------------------------------------------ */
/* Loss-mechanism causal chain (Page 1 right panel)                    */
/* ------------------------------------------------------------------ */

export const LOSS_MECHANISM = [
  'Thermal / pressure instability',
  'Cross-web gauge variation',
  'Operator compensates with higher average gauge',
  'More resin consumed per saleable pound',
  'Higher trim / process waste',
]

export const GIVEAWAY_TRACE_CHAIN = [
  { label: 'Annual opportunity', value: '$229.5K' },
  { label: 'Current giveaway', value: '+1.6%' },
  { label: 'Gauge CV', value: '4.8%' },
  { label: 'Die Zone 7', value: '+5.8 °C' },
  { label: 'Recommended action', value: 'Verify Zone 7 vs recipe' },
]
