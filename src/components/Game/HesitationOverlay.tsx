import { useEffect, useState, useSyncExternalStore } from 'react'
import { gameStateStore } from '../../engine/gameState'

const DISPLAY_MS = 400

/**
 * Brief visual interruption on a real deletion (not Game Over, which has
 * its own overlay). Deliberately visual-only — it doesn't pause the timer
 * engine underneath, just flashes over it for a beat so the loss registers
 * as a moment rather than a silent number change.
 */
export function HesitationOverlay() {
  const lastDeletion = useSyncExternalStore(
    gameStateStore.subscribe,
    () => gameStateStore.getSnapshot().lastDeletion,
  )
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!lastDeletion) return
    setVisible(true)
    const timeout = setTimeout(() => setVisible(false), DISPLAY_MS)
    return () => clearTimeout(timeout)
  }, [lastDeletion])

  if (!visible || !lastDeletion) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center bg-black/85">
      <div className="h-0.5 w-48 bg-red-400/60" />
      <p className="mt-6 text-lg font-semibold tracking-[0.2em] text-red-400">
        YOU HESITATED
      </p>
      <p className="mt-3 font-mono text-5xl font-bold text-red-400">
        -{lastDeletion.linesRemoved} LINES
      </p>
      <div className="mt-6 h-0.5 w-48 bg-red-400/60" />
    </div>
  )
}
