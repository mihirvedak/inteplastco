export const fmtUsd = (n: number, compact = false): string => {
  if (compact) {
    if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
    if (Math.abs(n) >= 1_000) {
      const k = n / 1_000
      const oneDp = Math.round(k * 10) / 10
      return `$${oneDp % 1 ? oneDp.toFixed(1) : oneDp.toFixed(0)}K`
    }
  }
  return `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
}

export const fmtNum = (n: number, decimals = 0): string =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

export const fmtDuration = (minutes: number): string => {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m} min`
}

export const fmtClock = (d: Date): string =>
  d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })
