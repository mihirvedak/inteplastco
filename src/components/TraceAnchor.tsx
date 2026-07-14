import { useEffect, useRef, type ReactNode } from 'react'
import { useDemo } from '../store'

/**
 * One-click traceability anchor. When the active trace reaches `step`,
 * the wrapped element pulses and scrolls into view — visually walking
 * $229.5K → giveaway → gauge CV → Die Zone 7 → recommended action.
 */
export function TraceAnchor({
  step,
  children,
  className = '',
}: {
  step: number
  children: ReactNode
  className?: string
}) {
  const { traceStep } = useDemo()
  const ref = useRef<HTMLDivElement>(null)
  const active = traceStep === step

  useEffect(() => {
    if (active && ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [active])

  return (
    <div ref={ref} className={`${className} ${active ? 'trace-active rounded-[14px]' : ''}`}>
      {children}
    </div>
  )
}
