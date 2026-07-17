import { useSyncExternalStore } from 'react'
import { gameStateStore } from '../../engine/gameState'

/** Isolated subscriber, same reasoning as TimerReadout. */
export function DestroyedCount() {
  const destroyedCount = useSyncExternalStore(
    gameStateStore.subscribe,
    () => gameStateStore.getSnapshot().destroyedCount,
  )

  return (
    <>
      <p className="mt-2 font-mono text-2xl font-bold text-neutral-100">
        {destroyedCount}
      </p>
      <p className="text-xs text-neutral-500">
        {destroyedCount === 1 ? 'line lost' : 'lines lost'}
      </p>
    </>
  )
}
