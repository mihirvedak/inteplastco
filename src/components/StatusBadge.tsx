import { AlertTriangle, CheckCircle2, CircleDollarSign, OctagonAlert } from 'lucide-react'

export type Tone = 'good' | 'warning' | 'critical' | 'opportunity'

const TONES: Record<Tone, { bg: string; fg: string; label: string; Icon: typeof AlertTriangle }> = {
  good: { bg: 'bg-good-soft', fg: 'text-good', label: 'Normal', Icon: CheckCircle2 },
  warning: { bg: 'bg-warn-soft', fg: 'text-warn', label: 'Warning', Icon: AlertTriangle },
  critical: { bg: 'bg-crit-soft', fg: 'text-crit', label: 'Critical', Icon: OctagonAlert },
  opportunity: {
    bg: 'bg-accent-soft',
    fg: 'text-accent',
    label: 'Opportunity',
    Icon: CircleDollarSign,
  },
}

export function StatusBadge({
  tone,
  label,
  iconOnly = false,
}: {
  tone: Tone
  label?: string
  iconOnly?: boolean
}) {
  const t = TONES[tone]
  const { Icon } = t
  if (iconOnly) {
    return (
      <span
        title={label ?? t.label}
        className={`inline-flex items-center justify-center rounded-full p-1 ${t.bg} ${t.fg}`}
      >
        <Icon size={12} strokeWidth={2.5} />
      </span>
    )
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold tracking-wide uppercase ${t.bg} ${t.fg}`}
    >
      <Icon size={11} strokeWidth={2.5} />
      {label ?? t.label}
    </span>
  )
}
