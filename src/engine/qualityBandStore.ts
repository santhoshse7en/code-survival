import type { QualityBand } from './codeQuality'

/**
 * Standalone external store (same subscribe/getSnapshot shape as
 * timerEngine) tracking only the current quality band, for the HUD badge.
 * Kept separate from timerEngine on purpose — timerEngine stays a generic
 * rate-based countdown with no knowledge of what a "quality band" is; this
 * store is explicitly the game-specific piece.
 */
function createQualityBandStore() {
  let band: QualityBand = 'inProgress'
  const listeners = new Set<() => void>()

  function setBand(next: QualityBand) {
    if (next === band) return
    band = next
    for (const listener of listeners) listener()
  }

  function getBand() {
    return band
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  return { setBand, getBand, subscribe }
}

export const qualityBandStore = createQualityBandStore()
