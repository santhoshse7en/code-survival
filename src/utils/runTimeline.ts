import type { DeletionEvent } from '../engine/gameState'

/** Position of each deletion along a 0–100 strip representing the whole run. */
export function tickPositions(
  history: DeletionEvent[],
  runDurationMs: number,
): number[] {
  const safeDuration = Math.max(runDurationMs, 1)
  return history.map((event) =>
    Math.min(100, Math.max(0, (event.atMs / safeDuration) * 100)),
  )
}
