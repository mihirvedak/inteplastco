import { useState, type ReactNode } from 'react'
import { Html } from '@react-three/drei'
import type { NodeStatus, TwinNodeId } from '../../types'
import { NODE_ANCHORS } from './nodes'

const STATUS_COLOR: Record<NodeStatus, string> = {
  normal: 'var(--color-good)',
  drifting: 'var(--color-warn-strong)',
  critical: 'var(--color-crit)',
}

interface Props {
  id: TwinNodeId
  label: string
  status: NodeStatus
  selected: boolean
  onSelect: (id: TwinNodeId) => void
  children: ReactNode
}

/**
 * Wraps a machine's meshes: hover highlight + cursor, click-to-select,
 * and a floating status marker (green / amber / red) with hover label.
 */
export function ProcessNode({ id, label, status, selected, onSelect, children }: Props) {
  const [hovered, setHovered] = useState(false)
  const anchor = NODE_ANCHORS[id]
  const color = STATUS_COLOR[status]
  const alert = status !== 'normal'

  return (
    <group
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'auto'
      }}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(id)
      }}
    >
      {children}
      <Html position={anchor.marker} center zIndexRange={[30, 0]}>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onSelect(id)
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="group relative block cursor-pointer"
          aria-label={label}
        >
          <span
            className="block h-3 w-3 rounded-full border-2 border-white shadow-md"
            style={{
              background: color,
              animation: alert ? 'live-pulse 1.6s infinite' : undefined,
              boxShadow: alert ? `0 0 0 4px ${color}22` : undefined,
            }}
          />
          {(hovered || selected) && (
            <span
              className="text-ink border-line pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded-md border bg-white/95 px-2 py-1 text-[10.5px] font-semibold whitespace-nowrap shadow-md"
              style={selected ? { borderColor: 'var(--color-accent)' } : undefined}
            >
              {label}
            </span>
          )}
        </button>
      </Html>
    </group>
  )
}
