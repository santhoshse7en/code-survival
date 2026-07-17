import { useSyncExternalStore } from 'react'
import { timerEngine } from '../../engine/timerEngine'
import { useStatsStore } from '../../stores/statsStore'
import { formatSurvivalTime } from '../../utils/time'

/** Isolated subscriber, same reasoning as TimerReadout. */
export function StreakReadout() {
  const snapshot = useSyncExternalStore(
    timerEngine.subscribe,
    timerEngine.getSnapshot,
  )
  const bestStreakMs = useStatsStore((state) => state.bestStreakMs)

  return (
    <div>
      <p className="font-mono text-2xl font-bold text-neutral-100">
        {formatSurvivalTime(snapshot.survivalMs)}
      </p>
      {bestStreakMs > 0 && (
        <p className="mt-1 text-xs text-neutral-500">
          Best: {formatSurvivalTime(bestStreakMs)}
        </p>
      )}
    </div>
  )
}
