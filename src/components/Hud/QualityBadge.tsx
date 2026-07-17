import { useSyncExternalStore } from 'react'
import { qualityBandStore } from '../../engine/qualityBandStore'
import type { QualityBand } from '../../engine/codeQuality'

// Only the band is ever shown — never the hidden 0-100 score. A number
// invites "why 63 and not 67?"; a band is immediately legible: you're
// either writing real code, mid-thought, or not.
const QUALITY_BAND_LABELS: Record<QualityBand, string> = {
  healthy: '🟢 Healthy',
  inProgress: '🟡 In Progress',
  noise: '🔴 Noise',
}

/** Isolated subscriber — only this node re-renders when the band changes. */
export function QualityBadge() {
  const band = useSyncExternalStore(
    qualityBandStore.subscribe,
    qualityBandStore.getBand,
  )

  return (
    <span className="rounded-md bg-black/50 px-2 py-1 text-xs font-medium tracking-wide text-neutral-300 backdrop-blur-sm">
      {QUALITY_BAND_LABELS[band]}
    </span>
  )
}
