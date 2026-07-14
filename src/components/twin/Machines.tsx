import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/* Shared industrial material palette (light equipment, subtle FACLon accents) */
export const M = {
  body: '#f4f7fb',
  panel: '#e8edf4',
  steel: '#d5dde7',
  dark: '#aeb9c8',
  frame: '#93a1b3',
  accent: '#2f54eb',
  cyan: '#0891b2',
  roll: '#dce3ec',
  film: '#c9e0f5',
}

const std = (color: string, extra: Record<string, unknown> = {}) => (
  <meshStandardMaterial color={color} roughness={0.55} metalness={0.15} {...extra} />
)

/* ------------------------------------------------------------------ */
/* 1. Resin silo + feed                                                */
/* ------------------------------------------------------------------ */

export function Silo() {
  return (
    <group position={[-12, 0, 0]}>
      {/* legs */}
      {[
        [-0.9, 0, -0.9],
        [0.9, 0, -0.9],
        [-0.9, 0, 0.9],
        [0.9, 0, 0.9],
      ].map((p, i) => (
        <mesh key={i} position={[p[0], 0.9, p[2]]} castShadow>
          <boxGeometry args={[0.14, 1.8, 0.14]} />
          {std(M.frame)}
        </mesh>
      ))}
      {/* cone bottom */}
      <mesh position={[0, 1.85, 0]} castShadow>
        <cylinderGeometry args={[1.15, 0.28, 1.1, 24]} />
        {std(M.steel)}
      </mesh>
      {/* shell */}
      <mesh position={[0, 3.6, 0]} castShadow>
        <cylinderGeometry args={[1.15, 1.15, 2.5, 24]} />
        {std(M.body)}
      </mesh>
      {/* dome */}
      <mesh position={[0, 4.85, 0]} castShadow>
        <sphereGeometry args={[1.15, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        {std(M.body)}
      </mesh>
      {/* accent band */}
      <mesh position={[0, 2.55, 0]}>
        <cylinderGeometry args={[1.17, 1.17, 0.14, 24]} />
        {std(M.accent)}
      </mesh>
      {/* level indicator */}
      <mesh position={[1.16, 3.6, 0]}>
        <boxGeometry args={[0.05, 2.2, 0.18]} />
        {std(M.cyan, { emissive: M.cyan, emissiveIntensity: 0.25 })}
      </mesh>
    </group>
  )
}

/* Resin conveying pipe + dosing hoppers + animated pellets */

const LANES = [-2, 0, 2]

function laneCurve(z: number) {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-12, 5.1, 0),
      new THREE.Vector3(-10.9, 5.7, 0),
      new THREE.Vector3(-9.7, 4.6, z * 0.55),
      new THREE.Vector3(-8.9, 3.2, z),
      new THREE.Vector3(-8.35, 2.35, z),
    ],
    false,
    'catmullrom',
    0.35,
  )
}

export function ResinFeedSystem({ speed }: { speed: number }) {
  const curves = useMemo(() => LANES.map(laneCurve), [])
  const tubes = useMemo(
    () => curves.map((c) => new THREE.TubeGeometry(c, 40, 0.085, 10, false)),
    [curves],
  )
  const inst = useRef<THREE.InstancedMesh>(null)
  const COUNT = 36
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((state) => {
    const mesh = inst.current
    if (!mesh) return
    const t = state.clock.elapsedTime
    for (let i = 0; i < COUNT; i++) {
      const lane = i % 3
      const u = (t * 0.055 * (0.7 + speed * 0.5) + i / COUNT) % 1
      const p = curves[lane].getPointAt(u)
      dummy.position.copy(p)
      const s = 0.055
      dummy.scale.setScalar(s)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      {tubes.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color={M.steel} roughness={0.4} metalness={0.3} transparent opacity={0.55} />
        </mesh>
      ))}
      <instancedMesh ref={inst} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshStandardMaterial color={M.accent} emissive={M.accent} emissiveIntensity={0.35} />
      </instancedMesh>
      {/* dosing skid platform */}
      <mesh position={[-8.9, 0.55, 0]} castShadow>
        <boxGeometry args={[1.5, 0.12, 5.2]} />
        {std(M.frame)}
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Extruder (A/B/C)                                                 */
/* ------------------------------------------------------------------ */

export function Extruder({ z }: { z: number }) {
  return (
    <group position={[0, 0, z]}>
      {/* base stand */}
      <mesh position={[-6.7, 0.45, 0]} castShadow>
        <boxGeometry args={[4.6, 0.9, 1.05]} />
        {std(M.panel)}
      </mesh>
      {/* motor + gearbox */}
      <mesh position={[-8.75, 1.15, 0]} castShadow>
        <boxGeometry args={[0.85, 0.85, 0.85]} />
        {std(M.dark)}
      </mesh>
      {/* gravimetric doser + hopper */}
      <mesh position={[-8.15, 2.05, 0]} castShadow>
        <cylinderGeometry args={[0.34, 0.12, 0.6, 12]} />
        {std(M.steel)}
      </mesh>
      <mesh position={[-8.15, 2.5, 0]} castShadow>
        <boxGeometry args={[0.55, 0.35, 0.55]} />
        {std(M.body)}
      </mesh>
      {/* barrel */}
      <group position={[-6.35, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.34, 0.34, 3.9, 18]} />
          {std(M.body)}
        </mesh>
      </group>
      {/* heater zone rings */}
      {[-7.5, -6.9, -6.3, -5.7, -5.1].map((x, i) => (
        <group key={i} position={[x, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.36, 0.36, 0.16, 18]} />
            {std(M.dark)}
          </mesh>
        </group>
      ))}
      {/* head flange */}
      <group position={[-4.35, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.3, 18]} />
          {std(M.steel)}
        </mesh>
      </group>
    </group>
  )
}

/* Melt pipes from the three extruder heads into the feedblock + die riser */
export function MeltPipes() {
  const geoms = useMemo(() => {
    const mk = (z: number) =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          [
            new THREE.Vector3(-4.2, 1.25, z),
            new THREE.Vector3(-3.8, 1.2, z * 0.6),
            new THREE.Vector3(-3.45, 1.15, 0),
          ],
          false,
          'catmullrom',
          0.4,
        ),
        24,
        0.12,
        10,
        false,
      )
    const riser = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-3.1, 1.4, 0),
          new THREE.Vector3(-2.4, 2.1, 0),
          new THREE.Vector3(-1.5, 2.62, 0),
        ],
        false,
        'catmullrom',
        0.4,
      ),
      24,
      0.15,
      10,
      false,
    )
    return [...LANES.map(mk), riser]
  }, [])
  return (
    <group>
      {geoms.map((g, i) => (
        <mesh key={i} geometry={g} castShadow>
          {std(M.steel)}
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Feedblock + flat die (with Zone 7 pulse block)                   */
/* ------------------------------------------------------------------ */

export function DieAssembly({ pulse }: { pulse: boolean }) {
  const zoneMat = useRef<THREE.MeshStandardMaterial>(null)
  useFrame((state) => {
    if (!zoneMat.current) return
    const k = pulse ? (Math.sin(state.clock.elapsedTime * 5) + 1) / 2 : 0
    zoneMat.current.emissiveIntensity = pulse ? 0.45 + k * 0.9 : 0.05
    zoneMat.current.color.set(pulse ? '#f2b8bb' : M.panel)
    zoneMat.current.emissive.set(pulse ? '#e5484d' : '#000000')
  })
  return (
    <group>
      {/* feedblock */}
      <mesh position={[-3.2, 1.15, 0]} castShadow>
        <boxGeometry args={[0.95, 0.85, 0.95]} />
        {std(M.dark)}
      </mesh>
      {/* die support gantry */}
      {[-1.5, 1.5].map((z) => (
        <mesh key={z} position={[-1.2, 1.6, z * 1.25]} castShadow>
          <boxGeometry args={[0.3, 2.5, 0.3]} />
          {std(M.frame)}
        </mesh>
      ))}
      {/* die body across the web */}
      <mesh position={[-1.2, 2.92, 0]} castShadow>
        <boxGeometry args={[0.78, 0.6, 3.5]} />
        {std(M.body)}
      </mesh>
      {/* die lip wedge */}
      <mesh position={[-1.2, 2.5, 0]} castShadow>
        <boxGeometry args={[0.4, 0.28, 3.3]} />
        {std(M.steel)}
      </mesh>
      {/* zone heater blocks 1–7 across the die; zone 7 pulses when critical */}
      {[-1.35, -0.9, -0.45, 0, 0.45, 0.9].map((z, i) => (
        <mesh key={i} position={[-1.2, 3.28, z]}>
          <boxGeometry args={[0.5, 0.14, 0.32]} />
          {std(M.panel)}
        </mesh>
      ))}
      <mesh position={[-1.2, 3.28, 1.35]}>
        <boxGeometry args={[0.5, 0.14, 0.32]} />
        <meshStandardMaterial ref={zoneMat} color={M.panel} roughness={0.5} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Chill roll section                                               */
/* ------------------------------------------------------------------ */

function Roll({
  position,
  radius,
  length,
  color = M.roll,
}: {
  position: [number, number, number]
  radius: number
  length: number
  color?: string
}) {
  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[radius, radius, length, 28]} />
        <meshStandardMaterial color={color} roughness={0.25} metalness={0.55} />
      </mesh>
      {/* stub shafts */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, (length / 2 + 0.15) * s, 0]}>
          <cylinderGeometry args={[radius * 0.18, radius * 0.18, 0.3, 10]} />
          {std(M.dark)}
        </mesh>
      ))}
    </group>
  )
}

export function ChillRollSection() {
  return (
    <group>
      {/* frame cheeks */}
      {[-1.85, 1.85].map((z) => (
        <mesh key={z} position={[-0.6, 0.85, z]} castShadow>
          <boxGeometry args={[2.4, 1.7, 0.18]} />
          {std(M.panel)}
        </mesh>
      ))}
      <Roll position={[-1.2, 1.5, 0]} radius={0.9} length={3.4} />
      <Roll position={[0.2, 1.02, 0]} radius={0.42} length={3.4} />
      {/* cooling circuit manifold */}
      <mesh position={[-1.2, 0.35, -2.15]} castShadow>
        <boxGeometry args={[1.0, 0.7, 0.5]} />
        {std(M.cyan)}
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* 5. Film web ribbon + moving flow pulses                             */
/* ------------------------------------------------------------------ */

const WEB_HALF = 1.55

function webPath(): [number, number][] {
  const pts: [number, number][] = [
    [-1.2, 3.0],
    [-1.2, 2.44],
  ]
  // quarter wrap over the chill roll (r ≈ 0.93 around center [-1.2, 1.5])
  for (let a = 90; a >= 0; a -= 15) {
    const r = 0.93
    const rad = (a * Math.PI) / 180
    pts.push([-1.2 + Math.cos(rad) * r, 1.5 + Math.sin(rad) * r])
  }
  pts.push([0.2, 1.47], [1.2, 1.6], [7.3, 1.6], [8.3, 1.92])
  return pts
}

export function FilmWeb({ speed }: { speed: number }) {
  const geom = useMemo(() => {
    const path = webPath()
    const pos: number[] = []
    const idx: number[] = []
    path.forEach(([x, y], i) => {
      pos.push(x, y, -WEB_HALF, x, y, WEB_HALF)
      if (i < path.length - 1) {
        const a = i * 2
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
      }
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }, [])

  const pulses = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!pulses.current) return
    const t = state.clock.elapsedTime
    pulses.current.children.forEach((c, i) => {
      const u = (t * 0.16 * (0.6 + speed * 0.6) + i / 3) % 1
      c.position.x = 0.4 + u * 7.4
      c.position.y = 1.63 + (c.position.x > 7.3 ? (c.position.x - 7.3) * 0.3 : 0)
    })
  })

  return (
    <group>
      <mesh geometry={geom}>
        <meshPhysicalMaterial
          color={M.film}
          transparent
          opacity={0.42}
          roughness={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>
      <group ref={pulses}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[1 + i * 2, 1.63, 0]}>
            <boxGeometry args={[0.5, 0.012, 2.9]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
          </mesh>
        ))}
      </group>
      {/* idler rolls under the web */}
      {[1.2, 3.6, 6.0].map((x) => (
        <Roll key={x} position={[x, 1.44, 0]} radius={0.13} length={3.4} color={M.dark} />
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* 6. Gauge scanner (O-frame, traversing head)                         */
/* ------------------------------------------------------------------ */

export function GaugeScanner({ pulse, speed }: { pulse: boolean; speed: number }) {
  const head = useRef<THREE.Mesh>(null)
  const headMat = useRef<THREE.MeshStandardMaterial>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (head.current) head.current.position.z = Math.sin(t * (0.5 + speed * 0.3)) * 1.35
    if (headMat.current) {
      const k = pulse ? (Math.sin(t * 5) + 1) / 2 : 0
      headMat.current.emissiveIntensity = pulse ? 0.4 + k * 0.9 : 0.3
      headMat.current.emissive.set(pulse ? '#e5484d' : M.cyan)
      headMat.current.color.set(pulse ? '#f2b8bb' : M.body)
    }
  })
  return (
    <group position={[2.5, 0, 0]}>
      {/* O-frame */}
      {[-1.95, 1.95].map((z) => (
        <mesh key={z} position={[0, 1.3, z]} castShadow>
          <boxGeometry args={[0.35, 2.6, 0.28]} />
          {std(M.body)}
        </mesh>
      ))}
      <mesh position={[0, 2.5, 0]} castShadow>
        <boxGeometry args={[0.35, 0.3, 4.2]} />
        {std(M.body)}
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[0.3, 0.16, 3.9]} />
        {std(M.frame)}
      </mesh>
      {/* traversing sensor head */}
      <mesh ref={head} position={[0, 1.86, 0]} castShadow>
        <boxGeometry args={[0.34, 0.34, 0.5]} />
        <meshStandardMaterial ref={headMat} color={M.body} roughness={0.4} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* 7. Edge trim + reclaim                                              */
/* ------------------------------------------------------------------ */

export function EdgeTrim() {
  const duct = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          [
            new THREE.Vector3(4.5, 1.5, -1.75),
            new THREE.Vector3(4.7, 1.1, -2.4),
            new THREE.Vector3(5.1, 0.75, -3.0),
          ],
          false,
          'catmullrom',
          0.4,
        ),
        20,
        0.11,
        10,
        false,
      ),
    [],
  )
  return (
    <group>
      {/* trim knives at web edges */}
      {[-1.7, 1.7].map((z) => (
        <mesh key={z} position={[4.5, 1.5, z]} castShadow>
          <boxGeometry args={[0.35, 0.5, 0.22]} />
          {std(M.dark)}
        </mesh>
      ))}
      <mesh geometry={duct}>{std(M.steel)}</mesh>
      {/* reclaim unit */}
      <group position={[5.4, 0, -3.2]}>
        <mesh position={[0, 0.6, 0]} castShadow>
          <boxGeometry args={[1.1, 1.2, 0.9]} />
          {std(M.panel)}
        </mesh>
        <mesh position={[0, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.5, 14]} />
          {std(M.steel)}
        </mesh>
        <mesh position={[0, 0.62, 0.46]}>
          <boxGeometry args={[0.7, 0.5, 0.03]} />
          {std(M.cyan)}
        </mesh>
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* 8. Winder                                                           */
/* ------------------------------------------------------------------ */

export function Winder({ speed }: { speed: number }) {
  const spin = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.z -= dt * (0.8 + speed * 1.4)
  })
  return (
    <group>
      {/* A-frames */}
      {[-1.85, 1.85].map((z) => (
        <group key={z} position={[8.3, 0, z]}>
          <mesh position={[0, 0.95, 0]} castShadow>
            <boxGeometry args={[1.9, 1.9, 0.2]} />
            {std(M.panel)}
          </mesh>
        </group>
      ))}
      {/* winding roll (rotating, with a stripe so motion reads) */}
      <group position={[8.3, 1.25, 0]} ref={spin}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.68, 0.68, 3.2, 28]} />
            <meshStandardMaterial color="#eef3f9" roughness={0.35} metalness={0.1} />
          </mesh>
        </group>
        <mesh position={[0.69, 0, 0]}>
          <boxGeometry args={[0.015, 0.06, 3.15]} />
          {std(M.accent)}
        </mesh>
      </group>
      {/* finished roll staged on the floor */}
      <group position={[10.9, 0.62, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.6, 0.6, 3.0, 24]} />
          {std('#ffffff')}
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.1, 0.1, 3.3, 10]} />
          {std(M.dark)}
        </mesh>
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Utilities along the back wall                                       */
/* ------------------------------------------------------------------ */

export function Utilities() {
  return (
    <group position={[0, 0, -5.6]}>
      {/* process chiller */}
      <group position={[-1.4, 0, 0]}>
        <mesh position={[0, 0.95, 0]} castShadow>
          <boxGeometry args={[2.0, 1.9, 1.1]} />
          {std(M.body)}
        </mesh>
        <mesh position={[0, 1.6, 0.56]}>
          <boxGeometry args={[1.5, 0.5, 0.03]} />
          {std(M.dark)}
        </mesh>
        <mesh position={[0, 0.6, 0.56]}>
          <boxGeometry args={[1.5, 0.7, 0.03]} />
          {std(M.cyan)}
        </mesh>
      </group>
      {/* compressed air */}
      <group position={[2.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh position={[-0.75, 0, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.5, 1.9, 18]} />
          {std(M.steel)}
        </mesh>
      </group>
      {/* electrical panel */}
      <group position={[5.4, 0, 0]}>
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[1.6, 2.1, 0.5]} />
          {std(M.panel)}
        </mesh>
        <mesh position={[0, 1.35, 0.26]}>
          <boxGeometry args={[1.2, 0.8, 0.03]} />
          {std(M.accent)}
        </mesh>
      </group>
    </group>
  )
}
