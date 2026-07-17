import type { ChallengeDifficulty } from '../utils/constants'
import { CHALLENGE_TIMING } from '../utils/constants'
import { pickRandomChallenge, getChallengeById } from '../challenges/bank'

export type ChallengePhase =
  | 'idle'
  | 'reading'
  | 'solving'
  | 'validating'
  | 'passed'
  | 'failed'

export interface ChallengeSnapshot {
  phase: ChallengePhase
  challengeId: string | null
  difficulty: ChallengeDifficulty | null
  readRemainingMs: number
  readTotalMs: number
  solveRemainingMs: number
  solveTotalMs: number
  failureReason: string | null
  submitError: string | null
  solveStartedAt: number | null
}

const INITIAL_STATE: ChallengeSnapshot = {
  phase: 'idle',
  challengeId: null,
  difficulty: null,
  readRemainingMs: 0,
  readTotalMs: 0,
  solveRemainingMs: 0,
  solveTotalMs: 0,
  failureReason: null,
  submitError: null,
  solveStartedAt: null,
}

function createChallengeStore() {
  let snapshot: ChallengeSnapshot = { ...INITIAL_STATE }
  const listeners = new Set<() => void>()
  let rafId: number | null = null
  let lastTickTime: number | null = null

  function notify() {
    for (const listener of listeners) listener()
  }

  function setSnapshot(patch: Partial<ChallengeSnapshot>) {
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

    if (snapshot.phase === 'reading') {
      const readRemainingMs = Math.max(0, snapshot.readRemainingMs - elapsed)
      if (readRemainingMs <= 0) {
        beginSolving()
        return
      }
      setSnapshot({ readRemainingMs })
      rafId = requestAnimationFrame(tick)
      return
    }

    if (snapshot.phase === 'solving') {
      const solveRemainingMs = Math.max(0, snapshot.solveRemainingMs - elapsed)
      if (solveRemainingMs <= 0) {
        cancelLoop()
        setSnapshot({
          phase: 'failed',
          solveRemainingMs: 0,
          failureReason: "Time's up — mission failed.",
        })
        return
      }
      setSnapshot({ solveRemainingMs })
      rafId = requestAnimationFrame(tick)
      return
    }

    cancelLoop()
  }

  function scheduleLoop() {
    cancelLoop()
    rafId = requestAnimationFrame(tick)
  }

  function startRandom(difficulty: ChallengeDifficulty) {
    cancelLoop()
    const challenge = pickRandomChallenge(difficulty)
    const timing = CHALLENGE_TIMING[difficulty]
    snapshot = {
      phase: 'reading',
      challengeId: challenge.id,
      difficulty,
      readRemainingMs: timing.briefMs,
      readTotalMs: timing.briefMs,
      solveRemainingMs: timing.solveMs,
      solveTotalMs: timing.solveMs,
      failureReason: null,
      submitError: null,
      solveStartedAt: null,
    }
    notify()
    scheduleLoop()
  }

  function beginSolving() {
    cancelLoop()
    setSnapshot({
      phase: 'solving',
      readRemainingMs: 0,
      submitError: null,
      solveStartedAt: Date.now(),
    })
    scheduleLoop()
  }

  function setValidating() {
    cancelLoop()
    setSnapshot({ phase: 'validating' })
  }

  function setSubmitError(error: string) {
    setSnapshot({ phase: 'solving', submitError: error })
    scheduleLoop()
  }

  function setPassed() {
    cancelLoop()
    setSnapshot({ phase: 'passed', failureReason: null })
  }

  function setFailed(reason: string) {
    cancelLoop()
    setSnapshot({ phase: 'failed', failureReason: reason })
  }

  function retryCurrent() {
    if (!snapshot.challengeId || !snapshot.difficulty) {
      reset()
      return
    }
    const timing = CHALLENGE_TIMING[snapshot.difficulty]
    cancelLoop()
    snapshot = {
      phase: 'solving',
      challengeId: snapshot.challengeId,
      difficulty: snapshot.difficulty,
      readRemainingMs: 0,
      readTotalMs: timing.briefMs,
      solveRemainingMs: timing.solveMs,
      solveTotalMs: timing.solveMs,
      failureReason: null,
      submitError: null,
      solveStartedAt: Date.now(),
    }
    notify()
    scheduleLoop()
  }

  function reset() {
    cancelLoop()
    snapshot = { ...INITIAL_STATE }
    notify()
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  function getSnapshot() {
    return snapshot
  }

  function getActiveChallenge() {
    if (!snapshot.challengeId) return undefined
    return getChallengeById(snapshot.challengeId)
  }

  return {
    startRandom,
    beginSolving,
    setValidating,
    setSubmitError,
    setPassed,
    setFailed,
    retryCurrent,
    reset,
    subscribe,
    getSnapshot,
    getActiveChallenge,
  }
}

export const challengeStore = createChallengeStore()
