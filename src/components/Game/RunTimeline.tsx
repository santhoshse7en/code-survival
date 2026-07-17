import { useSyncExternalStore } from 'react'
import { gameStateStore } from '../../engine/gameState'
import { tickPositions } from '../../utils/runTimeline'

// Below this many deletions, the strip is nearly empty and reads as a
// broken placeholder rather than a meaningful visualization.
const MIN_DELETIONS_TO_SHOW = 3

/** Simple horizontal strip with a tick per deletion — how the run unfolded. */
export function RunTimeline() {
  const state = useSyncExternalStore(
    gameStateStore.subscribe,
    gameStateStore.getSnapshot,
  )

  if (state.deletionHistory.length < MIN_DELETIONS_TO_SHOW) return null

  const runDurationMs =
    (state.runEndedAt ?? Date.now()) - (state.runStartedAt ?? Date.now())
  const positions = tickPositions(state.deletionHistory, runDurationMs)

  return (
    <div className="mt-6">
      <p className="text-xs uppercase tracking-widest text-neutral-500">
        Run Timeline
      </p>
      <div className="relative mt-2 h-2 w-full rounded-full bg-white/10">
        {positions.map((position, index) => (
          <span
            key={state.deletionHistory[index].id}
            className="absolute top-0 h-full w-0.5 bg-red-400"
            style={{ left: `${position}%` }}
          />
        ))}
      </div>
    </div>
  )
}
