export type GameStatus = 'ready' | 'playing' | 'gameOver' | 'won'

export interface DeletionEvent {
  linesRemoved: number
  /** Incrementing id, not just linesRemoved, so two consecutive deletions
   * of the same size still retrigger UI that keys off this changing. */
  id: number
  /** ms since the run started, for positioning on the run timeline. */
  atMs: number
}

export interface GameStateSnapshot {
  status: GameStatus
  /** 0 = no deletion has happened yet. Never decreases within a run. */
  escalationLevel: number
  destroyedCount: number
  /** Cumulative survival time across every life this run, deaths included. */
  totalSurvivedMs: number
  lastDeletion: DeletionEvent | null
  /** Every deletion this run, in order — for the post-run timeline. */
  deletionHistory: DeletionEvent[]
  runStartedAt: number | null
  runEndedAt: number | null
}

const INITIAL_STATE: GameStateSnapshot = {
  status: 'ready',
  escalationLevel: 0,
  destroyedCount: 0,
  totalSurvivedMs: 0,
  lastDeletion: null,
  deletionHistory: [],
  runStartedAt: null,
  runEndedAt: null,
}

// Doubling past this point stops meaning anything — once a penalty is
// several times the size of a typical file, deleting 512 lines and
// deleting 64 lines are the same outcome in practice.
const MAX_ESCALATION_MULTIPLIER = 8

/**
 * Each consecutive deletion is worse than the last: level 1 is the plain
 * configured amount, level 2 doubles it, level 3 quadruples it, capping at
 * MAX_ESCALATION_MULTIPLIER×. Escalation never resets within a run — only
 * reset() (Retry) clears it.
 */
export function linesForEscalationLevel(
  baseLines: number,
  level: number,
): number {
  if (level <= 0) return 0
  const multiplier = Math.min(2 ** (level - 1), MAX_ESCALATION_MULTIPLIER)
  return baseLines * multiplier
}

/**
 * Standalone external store (same subscribe/getSnapshot shape as
 * timerEngine) for the current run's outcome-relevant state — status,
 * escalation, destroyed lines, and cumulative survival time. Not React, not
 * Zustand: this is session-scoped (reset on Retry), not something to
 * persist to localStorage.
 */
function createGameStateStore() {
  let snapshot: GameStateSnapshot = { ...INITIAL_STATE }
  let deletionIdCounter = 0
  const listeners = new Set<() => void>()

  function notify() {
    for (const listener of listeners) listener()
  }

  function setSnapshot(patch: Partial<GameStateSnapshot>) {
    snapshot = { ...snapshot, ...patch }
    notify()
  }

  /** Transitions 'ready' -> 'playing' on the first real keystroke. */
  function startRun() {
    if (snapshot.status !== 'ready') return
    setSnapshot({ status: 'playing', runStartedAt: Date.now() })
  }

  function recordLifeEnded(survivedMs: number) {
    setSnapshot({ totalSurvivedMs: snapshot.totalSurvivedMs + survivedMs })
  }

  function recordDeletion(linesRemoved: number) {
    deletionIdCounter += 1
    const atMs =
      snapshot.runStartedAt !== null ? Date.now() - snapshot.runStartedAt : 0
    const event: DeletionEvent = { linesRemoved, id: deletionIdCounter, atMs }
    setSnapshot({
      escalationLevel: snapshot.escalationLevel + 1,
      destroyedCount: snapshot.destroyedCount + linesRemoved,
      lastDeletion: event,
      deletionHistory: [...snapshot.deletionHistory, event],
    })
  }

  function setStatus(status: 'gameOver' | 'won') {
    if (snapshot.status !== 'playing') return
    setSnapshot({ status, runEndedAt: Date.now() })
  }

  function reset() {
    snapshot = { ...INITIAL_STATE }
    notify()
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  function getSnapshot() {
    return snapshot
  }

  return {
    startRun,
    recordLifeEnded,
    recordDeletion,
    setStatus,
    reset,
    subscribe,
    getSnapshot,
  }
}

export const gameStateStore = createGameStateStore()
