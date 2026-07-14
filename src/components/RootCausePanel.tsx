import { ACTIONS } from '../data/inteplastDemo'
import { ActionCard } from './ActionCard'
import { TraceAnchor } from './TraceAnchor'

/** “Recommended Operating Response” — decision support, not remote control. */
export function RootCausePanel() {
  return (
    <div className="card px-4 py-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[13.5px] font-bold">Recommended Operating Response</h3>
        <span className="text-ink-3 text-[10.5px]">
          Decision support — verify and follow site SOP; changes require operator approval
        </span>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
        <TraceAnchor step={4}>
          <ActionCard action={ACTIONS[0]} />
        </TraceAnchor>
        <ActionCard action={ACTIONS[1]} />
        <ActionCard action={ACTIONS[2]} />
      </div>
    </div>
  )
}
