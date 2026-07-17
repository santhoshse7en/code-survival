import { useSyncExternalStore } from 'react'
import { timerEngine } from '../../engine/timerEngine'
import { formatCountdown } from '../../utils/time'
import { getDangerLevel, type DangerLevel } from '../../utils/dangerLevel'

const TIMER_COLOR_CLASSES: Record<DangerLevel, string> = {
  safe: 'text-accent',
  warning: 'text-[#eab308]',
  danger: 'text-[#ef4444]',
}

/**
 * Subscribes directly to timerEngine so only this small node re-renders on
 * every animation frame — not GameHeader, App, or the editor.
 *
 * Two nested elements, deliberately: the outer one carries the continuous
 * danger-zone pulse (stable across renders), the inner one is remounted via
 * `key` whenever the displayed value changes, retriggering a brief scale
 * settle. Putting both animations on one element would restart the
 * continuous pulse every ~100ms alongside the scale settle, making it look
 * broken instead of alive.
 */
export function TimerReadout() {
  const snapshot = useSyncExternalStore(
    timerEngine.subscribe,
    timerEngine.getSnapshot,
  )
  const level = getDangerLevel(snapshot.remainingMs, snapshot.durationMs)
  const display = formatCountdown(snapshot.remainingMs)

  return (
    <div className={level === 'danger' ? 'animate-danger-pulse' : ''}>
      <p
        key={display}
        className={`animate-pulse-scale inline-block font-mono text-7xl font-bold tabular-nums transition-colors duration-300 ${TIMER_COLOR_CLASSES[level]}`}
      >
        {display}
      </p>
    </div>
  )
}
