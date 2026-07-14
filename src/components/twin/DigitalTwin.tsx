import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Grid, Html, OrbitControls, QuadraticBezierLine } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import { Crosshair, RotateCcw } from 'lucide-react'
import { useDemo } from '../../store'
import { TWIN_NODES } from '../../data/inteplastDemo'
import type { TwinNodeId } from '../../types'
import { ProcessNode } from './ProcessNode'
import { ALERT_CAMERA, DEFAULT_CAMERA, nodeCamera } from './nodes'
import {
  ChillRollSection,
  DieAssembly,
  EdgeTrim,
  Extruder,
  FilmWeb,
  GaugeScanner,
  MeltPipes,
  ResinFeedSystem,
  Silo,
  Utilities,
  Winder,
} from './Machines'

/* ------------------------------------------------------------------ */
/* Camera rig — smooth focus / reset driven by store commands          */
/* ------------------------------------------------------------------ */

function CameraRig({ controls }: { controls: React.RefObject<OrbitControlsImpl | null> }) {
  const { cameraCmd } = useDemo()
  const camera = useThree((s) => s.camera)
  const goal = useRef<{ pos: THREE.Vector3; tgt: THREE.Vector3 } | null>(null)
  const lastSeq = useRef(-1)

  useEffect(() => {
    if (cameraCmd.seq === lastSeq.current) return
    lastSeq.current = cameraCmd.seq
    const pose =
      cameraCmd.type === 'reset'
        ? DEFAULT_CAMERA
        : cameraCmd.type === 'focusAlert'
          ? ALERT_CAMERA
          : nodeCamera(cameraCmd.node as TwinNodeId)
    goal.current = {
      pos: new THREE.Vector3(...pose.position),
      tgt: new THREE.Vector3(...pose.target),
    }
  }, [cameraCmd])

  // user interaction cancels any in-flight camera animation
  useEffect(() => {
    const el = document.getElementById('twin-canvas')
    const cancel = () => {
      goal.current = null
    }
    el?.addEventListener('pointerdown', cancel)
    el?.addEventListener('wheel', cancel)
    return () => {
      el?.removeEventListener('pointerdown', cancel)
      el?.removeEventListener('wheel', cancel)
    }
  }, [])

  useFrame((_, dt) => {
    const g = goal.current
    const ctl = controls.current
    if (!g || !ctl) return
    const k = 1 - Math.exp(-dt * 3.2)
    camera.position.lerp(g.pos, k)
    ctl.target.lerp(g.tgt, k)
    ctl.update()
    if (camera.position.distanceTo(g.pos) < 0.05 && ctl.target.distanceTo(g.tgt) < 0.05) {
      goal.current = null
    }
  })
  return null
}

/* ------------------------------------------------------------------ */
/* Animated causal / money-flow connectors                             */
/* ------------------------------------------------------------------ */

interface DashLineProps {
  start: [number, number, number]
  mid: [number, number, number]
  end: [number, number, number]
  color: string
}

function DashLine({ start, mid, end, color }: DashLineProps) {
  const ref = useRef<React.ComponentRef<typeof QuadraticBezierLine>>(null)
  useFrame((_, dt) => {
    const line = ref.current
    if (line?.material) {
      const m = line.material as unknown as { dashOffset: number }
      m.dashOffset -= dt * 1.6
    }
  })
  return (
    <QuadraticBezierLine
      ref={ref}
      start={start}
      mid={mid}
      end={end}
      color={color}
      lineWidth={1.6}
      dashed
      dashScale={2.4}
      gapSize={0.6}
      transparent
      opacity={0.85}
    />
  )
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

function Scene() {
  const { scenario, selectedNode, setSelectedNode, focusNode, moneyFlow, sim } = useDemo()
  const speed = Math.min(1, Math.max(0.3, sim.signals.goodOutput / 3850))
  const driftActive = scenario === 'drift'
  const controls = useRef<OrbitControlsImpl | null>(null)

  const statuses = useMemo(
    () => Object.fromEntries(TWIN_NODES.map((n) => [n.id, n.status[scenario]])),
    [scenario],
  )

  const select = (id: TwinNodeId) => {
    setSelectedNode(id)
    focusNode(id)
  }

  const node = (id: TwinNodeId, children: React.ReactNode) => {
    const meta = TWIN_NODES.find((n) => n.id === id)!
    return (
      <ProcessNode
        id={id}
        label={meta.label}
        status={statuses[id]}
        selected={selectedNode === id}
        onSelect={select}
      >
        {children}
      </ProcessNode>
    )
  }

  return (
    <>
      <color attach="background" args={['#eef2f7']} />
      <fog attach="fog" args={['#eef2f7', 38, 70]} />
      <ambientLight intensity={0.75} />
      <hemisphereLight args={['#ffffff', '#d8e0ea', 0.5]} />
      <directionalLight position={[8, 14, 10]} intensity={1.1} />
      <directionalLight position={[-10, 8, -6]} intensity={0.35} />

      {/* factory floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#e9edf3" roughness={0.95} />
      </mesh>
      <Grid
        position={[0, 0, 0]}
        args={[120, 120]}
        cellSize={1}
        cellColor="#d7dee8"
        cellThickness={0.6}
        sectionSize={5}
        sectionColor="#c3cddb"
        sectionThickness={1}
        fadeDistance={55}
        fadeStrength={1.5}
        infiniteGrid
      />
      <ContactShadows position={[0, 0, 0]} opacity={0.28} scale={42} blur={2.4} far={6} resolution={512} />

      {/* line equipment, left → right */}
      {node('resinFeed', (
        <group>
          <Silo />
          <ResinFeedSystem speed={speed} />
        </group>
      ))}
      {node('extruderA', <Extruder z={-2} />)}
      {node('extruderB', <Extruder z={0} />)}
      {node('extruderC', <Extruder z={2} />)}
      <MeltPipes />
      {node('die', <DieAssembly pulse={driftActive} />)}
      {node('chillRoll', <ChillRollSection />)}
      <FilmWeb speed={speed} />
      {node('gaugeScanner', <GaugeScanner pulse={driftActive} speed={speed} />)}
      {node('edgeTrim', <EdgeTrim />)}
      {node('winder', <Winder speed={speed} />)}
      <Utilities />

      {/* causal relationship: Die Zone 7 → Gauge Scanner (drift) */}
      {driftActive && (
        <DashLine
          start={[-1.2, 3.4, 1.35]}
          mid={[0.6, 4.6, 0.7]}
          end={[2.5, 2.3, 0]}
          color="#e5484d"
        />
      )}

      {/* money flow: Die → Scanner → Winder → $229.5K (gauge giveaway selected) */}
      {moneyFlow && (
        <>
          {!driftActive && (
            <DashLine
              start={[-1.2, 3.4, 1.35]}
              mid={[0.6, 4.4, 0.5]}
              end={[2.5, 2.3, 0]}
              color="#0891b2"
            />
          )}
          <DashLine
            start={[2.5, 2.3, 0]}
            mid={[5.4, 4.0, 0.4]}
            end={[8.3, 2.3, 0]}
            color="#0891b2"
          />
          <Html position={[5.4, 4.35, 0.4]} center zIndexRange={[20, 0]}>
            <div className="border-cyan/40 text-cyan pointer-events-none rounded-full border bg-white/95 px-2.5 py-1 text-[10.5px] font-bold whitespace-nowrap shadow-md">
              Material giveaway → $229.5K/yr
            </div>
          </Html>
        </>
      )}

      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={5}
        maxDistance={34}
        maxPolarAngle={Math.PI / 2.05}
        target={DEFAULT_CAMERA.target}
      />
      <CameraRig controls={controls} />
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Public component: canvas + overlay controls + legend                */
/* ------------------------------------------------------------------ */

export function DigitalTwin() {
  const { scenario, resetCamera, focusAlert } = useDemo()
  const [autoFocused, setAutoFocused] = useState(false)

  /* WOW 1 — auto-focus the camera on the active alert when drift appears */
  useEffect(() => {
    if (scenario === 'drift' && !autoFocused) {
      const t = setTimeout(() => focusAlert(), 900)
      setAutoFocused(true)
      return () => clearTimeout(t)
    }
    if (scenario !== 'drift') setAutoFocused(false)
  }, [scenario, autoFocused, focusAlert])

  return (
    <div id="twin-canvas" className="relative h-full w-full overflow-hidden rounded-[14px]">
      <Canvas
        camera={{ position: DEFAULT_CAMERA.position, fov: 42, near: 0.1, far: 200 }}
        dpr={[1, 1.75]}
        shadows={false}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>

      {/* overlay controls */}
      <div className="absolute top-3 right-3 flex gap-1.5">
        {scenario === 'drift' && (
          <button
            onClick={focusAlert}
            className="border-crit/30 text-crit flex items-center gap-1.5 rounded-lg border bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold shadow-sm transition hover:bg-white"
          >
            <Crosshair size={12} strokeWidth={2.5} />
            Focus active alert
          </button>
        )}
        <button
          onClick={resetCamera}
          className="border-line text-ink-2 hover:text-ink flex items-center gap-1.5 rounded-lg border bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold shadow-sm transition hover:bg-white"
        >
          <RotateCcw size={12} strokeWidth={2.5} />
          Reset view
        </button>
      </div>

      {/* legend + hint */}
      <div className="absolute bottom-3 left-3 flex items-center gap-3 rounded-lg border border-white/60 bg-white/85 px-3 py-1.5 text-[10.5px] shadow-sm backdrop-blur">
        <span className="flex items-center gap-1.5">
          <span className="bg-good h-2 w-2 rounded-full" /> Normal
        </span>
        <span className="flex items-center gap-1.5">
          <span className="bg-warn-strong h-2 w-2 rounded-full" /> Drifting
        </span>
        <span className="flex items-center gap-1.5">
          <span className="bg-crit h-2 w-2 rounded-full" /> Critical
        </span>
        <span className="text-ink-3 border-line hidden border-l pl-3 lg:inline">
          Drag to rotate · Scroll to zoom · Click equipment for detail
        </span>
      </div>
    </div>
  )
}
