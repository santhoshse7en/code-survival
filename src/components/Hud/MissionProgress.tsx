import { useSyncExternalStore } from 'react'
import { timerEngine } from '../../engine/timerEngine'
import { gameStateStore } from '../../engine/gameState'
import { useSettingsStore } from '../../stores/settingsStore'
import { formatSurvivalTime } from '../../utils/time'

/**
 * Progress toward the survival-goal win condition, not the per-life
 * countdown — those are two different signals ("how close am I to
 * winning" vs "how much time is left before the next penalty"), and
 * showing the countdown fraction under the label "Progress" reads as
 * mission progress when it isn't, especially right after a deletion when
 * the countdown refills and the number climbs even though nothing was
 * actually accomplished. The countdown itself is already represented by
 * the timer number, the border color, and the survival-status badge, so
 * nothing is lost by dedicating this card to the goal instead.
 */
export function MissionProgress() {
  const timerSnapshot = useSyncExternalStore(
    timerEngine.subscribe,
    timerEngine.getSnapshot,
  )
  const gameSnapshot = useSyncExternalStore(
    gameStateStore.subscribe,
    gameStateStore.getSnapshot,
  )
  const goalMs = useSettingsStore((state) => state.survivalGoalMs)

  const liveTotalMs = gameSnapshot.totalSurvivedMs + timerSnapshot.survivalMs
  const progress = goalMs > 0 ? Math.min(100, (liveTotalMs / goalMs) * 100) : 0

  return (
    <div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="bg-accent h-full rounded-full transition-[width] duration-150 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-2 font-mono text-sm font-bold text-neutral-100">
        {formatSurvivalTime(liveTotalMs)} / {formatSurvivalTime(goalMs)}
      </p>
    </div>
  )
}
