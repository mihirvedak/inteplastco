import { AnimatePresence, motion } from 'framer-motion'
import { DemoProvider, useDemo } from './store'
import { TopNav } from './components/TopNav'
import { LiveLine } from './pages/LiveLine'
import { RoiToAction } from './pages/RoiToAction'
import { PLANT } from './data/inteplastDemo'

function Shell() {
  const { page } = useDemo()
  return (
    <div className="flex h-full flex-col">
      <TopNav />
      <main className="min-h-0 flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="h-full"
          >
            {page === 'live' ? <LiveLine /> : <RoiToAction />}
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="border-line bg-surface/80 text-ink-3 flex items-center justify-between border-t px-5 py-1.5 text-[10px]">
        <span>FACLon Industrial Intelligence · demo environment</span>
        <span>{PLANT.disclaimer}</span>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <DemoProvider>
      <Shell />
    </DemoProvider>
  )
}
