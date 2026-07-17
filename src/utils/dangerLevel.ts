export type DangerLevel = 'safe' | 'warning' | 'danger'

const SAFE_RATIO = 0.6
const WARNING_RATIO = 0.3

/**
 * Proportional to the current life's duration, not an absolute ms
 * threshold — an absolute cutoff (e.g. "danger under 3s") would mean a 3s
 * countdown setting starts in danger, while a 15s one is barely ever
 * anything but safe. Ratio-based tiers behave the same regardless of the
 * configured countdown length.
 */
export function getDangerLevel(
  remainingMs: number,
  durationMs: number,
): DangerLevel {
  if (durationMs <= 0) return 'danger'
  const ratio = remainingMs / durationMs
  if (ratio > SAFE_RATIO) return 'safe'
  if (ratio > WARNING_RATIO) return 'warning'
  return 'danger'
}

export const DANGER_LEVEL_LABELS: Record<DangerLevel, string> = {
  safe: '🟢 SAFE',
  warning: '🟡 WARNING',
  danger: '🔴 DANGER',
}
