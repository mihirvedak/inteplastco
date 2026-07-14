import { ASSUMPTIONS, CAPACITY, ENERGY, GIVEAWAY, SCRAP, TOTAL_ANNUAL_OPPORTUNITY } from '../lib/roi'
import { fmtNum, fmtUsd } from '../lib/format'

const A = ASSUMPTIONS

function CalcBlock({
  code,
  title,
  rows,
  result,
}: {
  code: string
  title: string
  rows: [string, string][]
  result: string
}) {
  return (
    <div className="border-line rounded-xl border p-3">
      <div className="text-[11.5px] font-bold">
        <span className="text-accent mr-1.5">{code}.</span>
        {title}
      </div>
      <dl className="mt-2 space-y-1">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 text-[11px]">
            <dt className="text-ink-2">{k}</dt>
            <dd className="tnum font-medium whitespace-nowrap">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="border-line mt-2 flex items-baseline justify-between border-t pt-1.5 text-[12px] font-bold">
        <span>Annual value</span>
        <span className="text-accent tnum">{result}</span>
      </div>
    </div>
  )
}

/** All demo assumptions — nothing hidden. */
export function AssumptionsPanel() {
  return (
    <div className="card mt-2 px-4 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[13px] font-bold">Demo assumptions — illustrative, not a quotation</h3>
        <span className="text-ink-3 text-[10.5px]">
          Representative scenario · all values simulated
        </span>
      </div>

      <div className="text-ink-2 mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-[11.5px] sm:grid-cols-3 lg:grid-cols-4">
        <div>
          Annual production <b className="text-ink tnum">{fmtNum(A.annualProductionLb)} lb</b>
        </div>
        <div>
          Scheduled hours <b className="text-ink tnum">{fmtNum(A.scheduledHoursPerYear)} h/yr</b>
        </div>
        <div>
          Nominal rate <b className="text-ink tnum">{fmtNum(A.nominalRateLbPerHour)} lb/h</b>
        </div>
        <div>
          Material value <b className="text-ink tnum">${A.materialValuePerLb}/lb</b>
        </div>
        <div>
          Electricity <b className="text-ink tnum">${A.electricityPerKwh}/kWh</b>
        </div>
        <div>
          Contribution margin <b className="text-ink tnum">${A.contributionMarginPerLb.toFixed(2)}/lb</b>
        </div>
        <div>
          Capacity realization <b className="text-ink tnum">{A.capacityRealizationFactor * 100}%</b>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <CalcBlock
          code="A"
          title="Process scrap reduction"
          rows={[
            ['Baseline → target', '5.0% → 3.8%'],
            ['Improvement', '1.2 pts'],
            ['Material avoided', `${fmtNum(SCRAP.materialAvoidedLb)} lb/yr`],
            ['× $0.85/lb', ''],
          ]}
          result={fmtUsd(SCRAP.annualValue)}
        />
        <CalcBlock
          code="B"
          title="Gauge giveaway reduction"
          rows={[
            ['Baseline → target', '+1.6% → +0.7%'],
            ['Improvement', '0.9 pts'],
            ['Material avoided', `${fmtNum(GIVEAWAY.materialAvoidedLb)} lb/yr`],
            ['× $0.85/lb', ''],
          ]}
          result={fmtUsd(GIVEAWAY.annualValue)}
        />
        <CalcBlock
          code="C"
          title="Specific energy improvement"
          rows={[
            ['Baseline → target', '0.270 → 0.255 kWh/lb'],
            ['Improvement', '0.015 kWh/lb'],
            ['Electricity avoided', `${fmtNum(ENERGY.kwhAvoided)} kWh/yr`],
            ['× $0.0886/kWh', ''],
          ]}
          result={fmtUsd(ENERGY.annualValue)}
        />
        <CalcBlock
          code="D"
          title="Recoverable capacity from downtime"
          rows={[
            ['Unplanned downtime', '7.1% → 5.0%'],
            ['Recovered time', `${fmtNum(CAPACITY.recoveredHours)} h/yr`],
            ['Gross capacity', `${fmtNum(CAPACITY.grossLb)} lb/yr`],
            ['Realized @ 75% × $0.20/lb', `${fmtNum(CAPACITY.realizedLb)} lb/yr`],
          ]}
          result={fmtUsd(CAPACITY.annualValue)}
        />
      </div>

      <div className="bg-accent-soft/60 border-accent/20 mt-3 flex items-baseline justify-between rounded-xl border px-4 py-2.5">
        <span className="text-[12px] font-semibold">Total potential annualized opportunity</span>
        <span className="text-accent tnum text-[16px] font-bold">
          {fmtUsd(TOTAL_ANNUAL_OPPORTUNITY)} / year → displayed as $670K
        </span>
      </div>
    </div>
  )
}
