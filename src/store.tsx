/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { Simulation } from './lib/simulation'
import type { LossLeverId, PageId, Scenario, SimState, TwinNodeId } from './types'

interface DemoStore {
  page: PageId
  setPage: (p: PageId) => void
  scenario: Scenario
  setScenario: (s: Scenario) => void
  selectedNode: TwinNodeId | null
  setSelectedNode: (n: TwinNodeId | null) => void
  selectedLever: LossLeverId
  setSelectedLever: (l: LossLeverId) => void
  /** one-click traceability: index of currently highlighted trace step, -1 = off */
  traceStep: number
  startTrace: () => void
  stopTrace: () => void
  /** twin camera command channel */
  cameraCmd: { type: 'reset' | 'focusAlert' | 'focusNode'; node?: TwinNodeId; seq: number }
  resetCamera: () => void
  focusAlert: () => void
  focusNode: (n: TwinNodeId) => void
  /** money-flow overlay on the twin (Gauge Giveaway selected) */
  moneyFlow: boolean
  /** navigate to ROI page with gauge giveaway selected + trace animation */
  viewRoiImpact: () => void
  sim: SimState
}

const Ctx = createContext<DemoStore | null>(null)

const simulation = new Simulation('drift')

export function DemoProvider({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<PageId>('live')
  const [scenario, setScenarioState] = useState<Scenario>('drift')
  const [selectedNode, setSelectedNode] = useState<TwinNodeId | null>(null)
  const [selectedLever, setSelectedLever] = useState<LossLeverId>('giveaway')
  const [traceStep, setTraceStep] = useState(-1)
  const [cameraCmd, setCameraCmd] = useState<DemoStore['cameraCmd']>({ type: 'reset', seq: 0 })
  const traceTimers = useRef<ReturnType<typeof setTimeout>[]>([])

  const sim = useSyncExternalStore(simulation.subscribe, simulation.getSnapshot)

  useEffect(() => {
    simulation.start()
    return () => simulation.stop()
  }, [])

  const setScenario = useCallback((s: Scenario) => {
    setScenarioState(s)
    simulation.setScenario(s)
  }, [])

  const stopTrace = useCallback(() => {
    traceTimers.current.forEach(clearTimeout)
    traceTimers.current = []
    setTraceStep(-1)
  }, [])

  const startTrace = useCallback(() => {
    stopTrace()
    for (let i = 0; i < 5; i++) {
      traceTimers.current.push(setTimeout(() => setTraceStep(i), i * 850))
    }
    traceTimers.current.push(setTimeout(() => setTraceStep(-1), 5 * 850 + 2600))
  }, [stopTrace])

  const viewRoiImpact = useCallback(() => {
    setSelectedLever('giveaway')
    setPage('roi')
    setSelectedNode(null)
    const t = setTimeout(() => startTrace(), 450)
    traceTimers.current.push(t)
  }, [startTrace])

  const resetCamera = useCallback(
    () => setCameraCmd((c) => ({ type: 'reset', seq: c.seq + 1 })),
    [],
  )
  const focusAlert = useCallback(
    () => setCameraCmd((c) => ({ type: 'focusAlert', seq: c.seq + 1 })),
    [],
  )
  const focusNode = useCallback(
    (n: TwinNodeId) => setCameraCmd((c) => ({ type: 'focusNode', node: n, seq: c.seq + 1 })),
    [],
  )

  const value = useMemo<DemoStore>(
    () => ({
      page,
      setPage,
      scenario,
      setScenario,
      selectedNode,
      setSelectedNode,
      selectedLever,
      setSelectedLever,
      traceStep,
      startTrace,
      stopTrace,
      cameraCmd,
      resetCamera,
      focusAlert,
      focusNode,
      moneyFlow: selectedLever === 'giveaway' && scenario !== 'normal',
      viewRoiImpact,
      sim,
    }),
    [
      page,
      scenario,
      setScenario,
      selectedNode,
      selectedLever,
      traceStep,
      startTrace,
      stopTrace,
      cameraCmd,
      resetCamera,
      focusAlert,
      focusNode,
      viewRoiImpact,
      sim,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useDemo(): DemoStore {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useDemo must be used inside DemoProvider')
  return ctx
}
