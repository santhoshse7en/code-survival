/**
 * Standalone countdown/survival clock. Not React, not Zustand — a plain
 * module-level external store driven by requestAnimationFrame, exposing
 * subscribe()/getSnapshot() so it can be read via useSyncExternalStore.
 *
 * The countdown is rate-based, not a discrete reset-on-keystroke: each tick
 * integrates remainingMs += rate * elapsed, where rate is ms of remaining
 * time gained (positive) or lost (negative) per ms of real time elapsed.
 * A caller can push remainingMs up (rate > -1, e.g. rewarding good input),
 * hold it steady at the normal countdown (-1), or drain it faster than
 * real time (< -1). The engine itself has no opinion on what a rate means
 * — that mapping lives in the caller.
 */

export interface TimerSnapshot {
  /** Configured duration for the current life, in ms. */
  durationMs: number
  /** Time left before expiry, in ms. Clamped to [0, durationMs]. */
  remainingMs: number
  /** True once start() has been called and the timer hasn't stopped/expired. */
  isRunning: boolean
  /** True when running but ticking is suspended. */
  isPaused: boolean
  /** Elapsed wall-clock time since the current life began, in ms. */
  survivalMs: number
  /** ms of remaining-time change per ms elapsed. -1 is real-time countdown. */
  rate: number
}

const NORMAL_RATE = -1

type Listener = () => void
type ExpireListener = () => void

function createTimerEngine() {
  let snapshot: TimerSnapshot = {
    durationMs: 0,
    remainingMs: 0,
    isRunning: false,
    isPaused: false,
    survivalMs: 0,
    rate: NORMAL_RATE,
  }

  const listeners = new Set<Listener>()
  const expireListeners = new Set<ExpireListener>()

  let rafId: number | null = null
  let lastTickTime: number | null = null

  function notify() {
    for (const listener of listeners) listener()
  }

  function notifyExpire() {
    for (const listener of expireListeners) listener()
  }

  function setSnapshot(patch: Partial<TimerSnapshot>) {
    snapshot = { ...snapshot, ...patch }
    notify()
  }

  function cancelLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    lastTickTime = null
  }

  function tick(now: number) {
    if (lastTickTime === null) {
      lastTickTime = now
    }
    const elapsed = now - lastTickTime
    lastTickTime = now

    const rawRemaining = snapshot.remainingMs + snapshot.rate * elapsed
    const remainingMs = Math.min(snapshot.durationMs, Math.max(0, rawRemaining))
    const survivalMs = snapshot.survivalMs + elapsed

    if (remainingMs <= 0) {
      rafId = null
      lastTickTime = null
      setSnapshot({ remainingMs: 0, survivalMs, isRunning: false })
      notifyExpire()
      return
    }

    setSnapshot({ remainingMs, survivalMs })
    rafId = requestAnimationFrame(tick)
  }

  function scheduleLoop() {
    cancelLoop()
    rafId = requestAnimationFrame(tick)
  }

  /** Begins a fresh life: full duration, survival clock reset, rate back to normal. */
  function start(durationMs: number) {
    cancelLoop()
    setSnapshot({
      durationMs,
      remainingMs: durationMs,
      survivalMs: 0,
      rate: NORMAL_RATE,
      isRunning: true,
      isPaused: false,
    })
    scheduleLoop()
  }

  /**
   * Sets the current integration rate. This is what a caller uses instead
   * of a discrete reset — the countdown keeps integrating whatever rate is
   * current until this is called again.
   */
  function setRate(rate: number) {
    if (!snapshot.isRunning) return
    setSnapshot({ rate })
  }

  function pause() {
    if (!snapshot.isRunning || snapshot.isPaused) return
    cancelLoop()
    setSnapshot({ isPaused: true })
  }

  function resume() {
    if (!snapshot.isRunning || !snapshot.isPaused) return
    setSnapshot({ isPaused: false })
    scheduleLoop()
  }

  function stop() {
    cancelLoop()
    setSnapshot({ isRunning: false, isPaused: false })
  }

  function subscribe(listener: Listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  function getSnapshot() {
    return snapshot
  }

  /** Fires once when remainingMs reaches zero. The engine stops itself; call start() to begin the next life. */
  function onExpire(callback: ExpireListener) {
    expireListeners.add(callback)
    return () => expireListeners.delete(callback)
  }

  return {
    start,
    setRate,
    pause,
    resume,
    stop,
    subscribe,
    getSnapshot,
    onExpire,
  }
}

export type TimerEngine = ReturnType<typeof createTimerEngine>

export const timerEngine = createTimerEngine()
