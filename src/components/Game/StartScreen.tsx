import { useSyncExternalStore } from 'react'
import { gameStateStore } from '../../engine/gameState'

interface StartScreenProps {
  /** False while the instructions briefing is still up. */
  active?: boolean
}

/**
 * Shown over the editor before the run begins. Pointer-events-none so a
 * click lands on Monaco underneath rather than being swallowed by this —
 * there's nothing to dismiss, typing itself is what starts the run.
 */
export function StartScreen({ active = true }: StartScreenProps) {
  const status = useSyncExternalStore(
    gameStateStore.subscribe,
    () => gameStateStore.getSnapshot().status,
  )

  if (status !== 'ready' || !active) return null

  return (
    <div className="animate-fade-in pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-xl bg-black/40">
      <div className="text-center">
        <p className="text-accent text-lg font-semibold tracking-widest">
          PRESS ANY KEY TO SURVIVE
        </p>
      </div>
    </div>
  )
}
