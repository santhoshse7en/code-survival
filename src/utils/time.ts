/** "4.2" style countdown display, one decimal place, floor at zero. */
export function formatCountdown(ms: number): string {
  return (Math.max(0, ms) / 1000).toFixed(1)
}

/** "32 seconds" / "1m 12s" style elapsed-time display. */
export function formatSurvivalTime(ms: number): string {
  const totalSeconds = Math.floor(Math.max(0, ms) / 1000)
  if (totalSeconds < 60) {
    return `${totalSeconds} second${totalSeconds === 1 ? '' : 's'}`
  }
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}m ${seconds}s`
}
