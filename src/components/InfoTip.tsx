import { useState } from 'react'
import { Info } from 'lucide-react'

/** Small info-icon tooltip. Hover/focus to reveal a short definition. */
export function InfoTip({ text, wide = false }: { text: string; wide?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label="Definition"
        className="text-ink-3 hover:text-accent inline-flex cursor-help items-center transition-colors"
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        <Info size={13} strokeWidth={2} />
      </button>
      {open && (
        <span
          role="tooltip"
          className={`bg-ink text-surface absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 rounded-lg px-3 py-2 text-[11.5px] leading-snug font-normal normal-case shadow-lg ${
            wide ? 'w-72' : 'w-56'
          }`}
        >
          {text}
          <span className="bg-ink absolute top-full left-1/2 -mt-1 h-2 w-2 -translate-x-1/2 rotate-45" />
        </span>
      )}
    </span>
  )
}
