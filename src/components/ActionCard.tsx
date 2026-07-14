import { ClipboardCheck, UserRound } from 'lucide-react'
import type { OperatingAction } from '../data/inteplastDemo'

export function ActionCard({ action }: { action: OperatingAction }) {
  const immediate = action.priority === 'Immediate'
  return (
    <div className="border-line flex h-full flex-col rounded-xl border bg-white p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="section-label">{action.index}</span>
        <span
          className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold tracking-wide uppercase ${
            immediate ? 'bg-crit-soft text-crit' : 'bg-warn-soft text-warn'
          }`}
        >
          {action.priority}
        </span>
      </div>
      <h4 className="mt-1.5 text-[13.5px] leading-tight font-bold">{action.title}</h4>
      <p className="text-ink-2 mt-1.5 flex-1 text-[12px] leading-snug">“{action.action}”</p>

      <div className="border-line mt-3 space-y-1 border-t pt-2.5">
        {action.facts.map((f) => (
          <div key={f.label} className="flex items-baseline justify-between text-[11px]">
            <span className="text-ink-3">{f.label}</span>
            <span className={`tnum font-semibold ${f.tone === 'crit' ? 'text-crit' : 'text-ink'}`}>
              {f.value}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-2.5 space-y-1 text-[11px]">
        <div className="text-ink-2 flex items-center gap-1.5">
          <UserRound size={12} className="text-ink-3 shrink-0" />
          <span>
            <span className="text-ink-3">Owner:</span> <b>{action.owner}</b>
          </span>
        </div>
        <div className="text-ink-2 flex items-center gap-1.5">
          <ClipboardCheck size={12} className="text-ink-3 shrink-0" />
          <span>
            <span className="text-ink-3">Expected impact:</span> {action.impact}
          </span>
        </div>
      </div>
    </div>
  )
}
