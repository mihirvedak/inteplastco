import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import type { Tone } from './StatusBadge'
import { StatusBadge } from './StatusBadge'
import { InfoTip } from './InfoTip'
import { TrendSparkline } from './TrendSparkline'

interface Props {
  label: string
  tooltip?: string
  value: number
  format: (v: number) => string
  unit?: string
  target?: string
  delta?: string
  deltaTone?: 'good' | 'bad' | 'neutral'
  tone: Tone
  trend?: number[]
  emphasized?: boolean
  /** hide the compact status badge at narrow widths (long labels) */
  slimBadge?: boolean
}

const TONE_STROKE: Record<Tone, string> = {
  good: 'var(--color-good)',
  warning: 'var(--color-warn-strong)',
  critical: 'var(--color-crit)',
  opportunity: 'var(--color-accent)',
}

/** Animated numeric value — springs smoothly between simulation ticks. */
function AnimatedValue({ value, format }: { value: number; format: (v: number) => string }) {
  const spring = useSpring(value, { stiffness: 60, damping: 20 })
  useEffect(() => {
    spring.set(value)
  }, [value, spring])
  const text = useTransform(spring, (v) => format(v))
  return <motion.span className="tnum">{text}</motion.span>
}

export function KpiCard({
  label,
  tooltip,
  value,
  format,
  unit,
  target,
  delta,
  deltaTone = 'neutral',
  tone,
  trend,
  emphasized,
  slimBadge,
}: Props) {
  return (
    <div
      className={`card flex min-w-0 flex-col gap-1.5 px-4 py-3 ${
        emphasized ? 'border-accent/40 bg-gradient-to-br from-white to-[#f5f7ff]' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-1.5">
        <span className="text-ink-3 flex min-w-0 items-center gap-1 text-[10.5px] font-semibold tracking-[0.04em] uppercase">
          <span className="truncate">{label}</span>
          {tooltip && <InfoTip text={tooltip} />}
        </span>
        <span className="hidden shrink-0 min-[1650px]:inline">
          <StatusBadge tone={tone} />
        </span>
        {!slimBadge && (
          <span className="shrink-0 min-[1650px]:hidden">
            <StatusBadge tone={tone} iconOnly />
          </span>
        )}
      </div>
      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div
            className={`text-[26px] leading-none font-semibold tracking-tight ${
              emphasized ? 'text-accent' : 'text-ink'
            }`}
          >
            <AnimatedValue value={value} format={format} />
            {unit && <span className="text-ink-3 ml-1 text-[13px] font-medium">{unit}</span>}
          </div>
          <div className="text-ink-3 mt-1.5 truncate text-[11px]">
            {target && <span>Target {target}</span>}
            {delta && (
              <span
                className={`ml-1.5 font-medium ${
                  deltaTone === 'bad'
                    ? 'text-crit'
                    : deltaTone === 'good'
                      ? 'text-good'
                      : 'text-ink-2'
                }`}
              >
                {delta}
              </span>
            )}
          </div>
        </div>
        {trend && (
          <div className="hidden shrink-0 xl:block">
            <TrendSparkline data={trend} stroke={TONE_STROKE[tone]} width={78} height={30} />
          </div>
        )}
      </div>
    </div>
  )
}
