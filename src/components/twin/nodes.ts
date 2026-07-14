import type { TwinNodeId } from '../../types'

export interface NodeAnchor {
  /** floating status-marker position */
  marker: [number, number, number]
  /** camera focus target */
  focus: [number, number, number]
}

export const NODE_ANCHORS: Record<TwinNodeId, NodeAnchor> = {
  resinFeed: { marker: [-12, 6.6, 0], focus: [-12, 2.4, 0] },
  extruderA: { marker: [-6.6, 2.9, -2], focus: [-6.6, 1.1, -2] },
  extruderB: { marker: [-6.6, 2.9, 0], focus: [-6.6, 1.1, 0] },
  extruderC: { marker: [-6.6, 2.9, 2], focus: [-6.6, 1.1, 2] },
  die: { marker: [-1.6, 4.6, 0], focus: [-1.4, 2.6, 0] },
  chillRoll: { marker: [-0.4, 3.1, 1.9], focus: [-0.8, 1.5, 0] },
  gaugeScanner: { marker: [2.5, 3.5, 0], focus: [2.5, 1.7, 0] },
  edgeTrim: { marker: [4.6, 2.6, 1.9], focus: [4.8, 1.2, 0] },
  winder: { marker: [8.3, 3.4, 0], focus: [8.3, 1.4, 0] },
}

export const DEFAULT_CAMERA = {
  position: [3.2, 9.5, 15.5] as [number, number, number],
  target: [-1.2, 1.2, 0] as [number, number, number],
}

export const ALERT_CAMERA = {
  position: [-1.6, 5.6, 10.8] as [number, number, number],
  target: [0.5, 1.7, 0] as [number, number, number],
}

export function nodeCamera(id: TwinNodeId): { position: [number, number, number]; target: [number, number, number] } {
  const f = NODE_ANCHORS[id].focus
  return { position: [f[0] + 3.8, f[1] + 3.4, f[2] + 7.0], target: f }
}
