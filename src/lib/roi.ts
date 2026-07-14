/**
 * ROI model — demo assumptions for the representative SF-02 scenario.
 * All values are illustrative and shown to the user via the Assumptions panel.
 */

export const ASSUMPTIONS = {
  annualProductionLb: 30_000_000,
  scheduledHoursPerYear: 8_000,
  nominalRateLbPerHour: 3_750,
  materialValuePerLb: 0.85,
  electricityPerKwh: 0.0886,
  contributionMarginPerLb: 0.2,
  capacityRealizationFactor: 0.75,
} as const

/* A. Process scrap reduction: 5.0% → 3.8% */
export const SCRAP = (() => {
  const baselinePct = 5.0
  const targetPct = 3.8
  const improvementPts = +(baselinePct - targetPct).toFixed(2) // 1.2
  const materialAvoidedLb = ASSUMPTIONS.annualProductionLb * (improvementPts / 100) // 360,000
  const annualValue = materialAvoidedLb * ASSUMPTIONS.materialValuePerLb // $306,000
  return { baselinePct, targetPct, improvementPts, materialAvoidedLb, annualValue }
})()

/* B. Gauge giveaway reduction: +1.6% → +0.7% */
export const GIVEAWAY = (() => {
  const baselinePct = 1.6
  const targetPct = 0.7
  const improvementPts = +(baselinePct - targetPct).toFixed(2) // 0.9
  const materialAvoidedLb = ASSUMPTIONS.annualProductionLb * (improvementPts / 100) // 270,000
  const annualValue = materialAvoidedLb * ASSUMPTIONS.materialValuePerLb // $229,500
  return { baselinePct, targetPct, improvementPts, materialAvoidedLb, annualValue }
})()

/* C. Specific energy improvement: 0.270 → 0.255 kWh/lb */
export const ENERGY = (() => {
  const baseline = 0.27
  const target = 0.255
  const improvement = +(baseline - target).toFixed(3) // 0.015
  const kwhAvoided = ASSUMPTIONS.annualProductionLb * improvement // 450,000
  const annualValue = kwhAvoided * ASSUMPTIONS.electricityPerKwh // $39,870
  return { baseline, target, improvement, kwhAvoided, annualValue }
})()

/* D. Recoverable capacity from downtime: 7.1% → 5.0% */
export const CAPACITY = (() => {
  const baselinePct = 7.1
  const targetPct = 5.0
  const improvementPts = +(baselinePct - targetPct).toFixed(2) // 2.1
  const recoveredHours = ASSUMPTIONS.scheduledHoursPerYear * (improvementPts / 100) // 168
  const grossLb = recoveredHours * ASSUMPTIONS.nominalRateLbPerHour // 630,000
  const realizedLb = grossLb * ASSUMPTIONS.capacityRealizationFactor // 472,500
  const annualValue = realizedLb * ASSUMPTIONS.contributionMarginPerLb // $94,500
  return { baselinePct, targetPct, improvementPts, recoveredHours, grossLb, realizedLb, annualValue }
})()

export const TOTAL_ANNUAL_OPPORTUNITY =
  SCRAP.annualValue + GIVEAWAY.annualValue + ENERGY.annualValue + CAPACITY.annualValue // $669,870

export const MATERIAL_ANNUAL = SCRAP.annualValue + GIVEAWAY.annualValue // $535,500

export const THIRTY_DAY_OPPORTUNITY = (TOTAL_ANNUAL_OPPORTUNITY / 12) * 1 // ≈ $55.8K

/** Max first-year investment to stay below a 3-month simple payback at full realization */
export const PAYBACK_THRESHOLD_3MO = TOTAL_ANNUAL_OPPORTUNITY / 4 // ≈ $167K

/** Material $ per percentage point per day (used for live exposure math) */
export const DOLLARS_PER_PCT_POINT_PER_DAY =
  (ASSUMPTIONS.annualProductionLb / 365) * ASSUMPTIONS.materialValuePerLb * 0.01 // ≈ $698.6
