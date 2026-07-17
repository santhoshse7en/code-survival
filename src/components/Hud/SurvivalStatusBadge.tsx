import { useSyncExternalStore } from 'react'
import { timerEngine } from '../../engine/timerEngine'
import { getDangerLevel, DANGER_LEVEL_LABELS } from '../../utils/dangerLevel'

/** Isolated subscriber, same reasoning as TimerReadout. */
export function SurvivalStatusBadge() {
  const snapshot = useSyncExternalStore(
    timerEngine.subscribe,
    timerEngine.getSnapshot,
  )
  const level = getDangerLevel(snapshot.remainingMs, snapshot.durationMs)

  return (
    <span className="text-sm font-semibold tracking-wide text-neutral-300">
      {DANGER_LEVEL_LABELS[level]}
    </span>
  )
}
