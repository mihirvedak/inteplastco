export type Scenario = 'normal' | 'drift' | 'corrected'

export type NodeStatus = 'normal' | 'drifting' | 'critical'

export type PageId = 'live' | 'roi'

export type LossLeverId = 'scrap' | 'giveaway' | 'capacity' | 'energy'

export type TwinNodeId =
  | 'resinFeed'
  | 'extruderA'
  | 'extruderB'
  | 'extruderC'
  | 'die'
  | 'chillRoll'
  | 'gaugeScanner'
  | 'edgeTrim'
  | 'winder'

export interface SimSignals {
  /** Availability × Performance × Quality, % */
  oee: number
  /** Good output, lb/h */
  goodOutput: number
  /** Process scrap, % */
  scrap: number
  /** Gauge giveaway — shift average, % above nominal */
  giveaway: number
  /** Gauge giveaway — instantaneous at the scanner, % */
  giveawayInst: number
  /** Specific energy, kWh/lb */
  sec: number
  /** Cross-web thickness coefficient of variation, % */
  gaugeCV: number
  /** Die zone 7 actual temperature, °C */
  dieZone7: number
  /** Extruder B melt pressure, psi */
  meltPressure: number
  /** Extruder B melt-pressure CV, % */
  meltCV: number
  /** Primary chill roll temperature, °C */
  chillTemp: number
  /** Line speed, % of recipe */
  lineSpeedPct: number
  /** Winder tension deviation, ±% */
  winderTension: number
  /** Current financial exposure, $/day */
  exposurePerDay: number
  /** Potential material loss at current persistence, $/month */
  materialLossPerMonth: number
  /** Minutes since the drift condition began (drift scenario) */
  driftMinutes: number
  /** Minutes the process has been back inside the window (corrected) */
  stableMinutes: number
  /** $ protected since stabilization (corrected scenario) */
  valueProtected: number
}

export type SignalKey = keyof SimSignals

export interface SimState {
  signals: SimSignals
  history: Record<string, number[]>
  tick: number
}
