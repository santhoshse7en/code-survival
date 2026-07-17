import { useCallback, useEffect, useRef } from 'react'
import type { OnMount } from '@monaco-editor/react'
import { timerEngine } from '../engine/timerEngine'
import { LastLinesPenalty } from '../engine/editorPenalty'
import {
  getQualityBandForContentChange,
  type QualityBand,
} from '../engine/codeQuality'
import { qualityBandStore } from '../engine/qualityBandStore'
import { gameStateStore, linesForEscalationLevel } from '../engine/gameState'
import { useStatsStore } from '../stores/statsStore'

interface UseEditorSurvivalOptions {
  countdownMs: number
  linesToDelete: number
  survivalGoalMs: number
}

interface UseEditorSurvivalResult {
  handleMount: OnMount
}

// ms of remaining-time change per ms elapsed, per band. inProgress (-1) is
// the plain real-time countdown — same as if no quality system existed.
const QUALITY_BAND_RATES: Record<QualityBand, number> = {
  healthy: 0.25,
  inProgress: -1,
  noise: -1.5,
}

// If nothing has been typed for this long, the rate falls back to
// inProgress regardless of the last classification — otherwise one good
// line typed once, then walking away, would bank time forever.
const IDLE_FALLBACK_MS = 1000

// The display freezes at 0.0 for this long before the penalty actually
// lands, so the loss reads as a deliberate beat instead of an instant,
// easy-to-miss number flip.
const EXPIRE_FREEZE_MS = 150

/** Personal best across all runs — checked once a run actually ends. */
function recordFinalResultIfNeeded() {
  const totalSurvivedMs = gameStateStore.getSnapshot().totalSurvivedMs
  if (totalSurvivedMs > useStatsStore.getState().longestSurvivalMs) {
    useStatsStore.getState().updateStats({ longestSurvivalMs: totalSurvivedMs })
  }
}

/**
 * Connects Monaco to the timer engine and the penalty strategy. This is
 * the only place those three things touch each other — the engine and the
 * penalty strategy know nothing about React or Monaco's event names, and
 * Monaco knows nothing about survival mechanics. It also records the two
 * pieces of statsStore data this mechanic produces (bestStreakMs, the
 * personal-best longestSurvivalMs) — full stats wiring (keystrokes,
 * sessions, play time) is its own later step.
 *
 * The countdown doesn't start at mount — gameState begins in 'ready' and
 * the first real keystroke transitions it to 'playing' and calls
 * timerEngine.start(). Every content change after that is classified into
 * a quality band, which sets the timer's current rate — the countdown
 * continuously integrates that rate rather than jumping to a fixed value
 * on each keystroke.
 *
 * Each consecutive expiry deletes more than the last (see
 * linesForEscalationLevel), after a brief EXPIRE_FREEZE_MS pause at 0.0 so
 * the loss reads as a moment rather than an instant flip. An expiry that
 * finds nothing left to delete ends the run; a cumulative survival time
 * across every life this run reaching survivalGoalMs wins it.
 * gameStateStore, not this hook, is the
 * source of truth for that outcome — App reads it to render results and
 * drive Retry.
 */
export function useEditorSurvival({
  countdownMs,
  linesToDelete,
  survivalGoalMs,
}: UseEditorSurvivalOptions): UseEditorSurvivalResult {
  // Refs, not state: handleMount and the onExpire listener are wired up
  // once and must always read the *latest* settings without re-subscribing.
  const countdownMsRef = useRef(countdownMs)
  const linesToDeleteRef = useRef(linesToDelete)
  const survivalGoalMsRef = useRef(survivalGoalMs)
  countdownMsRef.current = countdownMs
  linesToDeleteRef.current = linesToDelete
  survivalGoalMsRef.current = survivalGoalMs

  const editorRef = useRef<Parameters<OnMount>[0] | null>(null)
  const contentChangeDisposableRef = useRef<{ dispose(): void } | null>(null)
  // Guards against the penalty's own edit re-triggering a rate change from
  // the deletion it just earned by expiring — set true for the duration of
  // penalty.apply().
  const isApplyingPenaltyRef = useRef(false)
  const idleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const freezeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const scheduleIdleFallback = useCallback(() => {
    if (idleTimeoutRef.current !== null) {
      clearTimeout(idleTimeoutRef.current)
    }
    idleTimeoutRef.current = setTimeout(() => {
      timerEngine.setRate(QUALITY_BAND_RATES.inProgress)
      qualityBandStore.setBand('inProgress')
    }, IDLE_FALLBACK_MS)
  }, [])

  const applyBand = useCallback(
    (band: QualityBand) => {
      timerEngine.setRate(QUALITY_BAND_RATES[band])
      qualityBandStore.setBand(band)
      scheduleIdleFallback()
    },
    [scheduleIdleFallback],
  )

  const handleMount: OnMount = useCallback(
    (editorInstance) => {
      // Retry remounts CodeEditor with a fresh key; without this, the
      // previous mount's disposable would leak (its listener is inert once
      // the old model is disposed, but never actually cleaned up).
      contentChangeDisposableRef.current?.dispose()

      editorRef.current = editorInstance
      editorInstance.focus()

      contentChangeDisposableRef.current =
        editorInstance.onDidChangeModelContent((event) => {
          if (isApplyingPenaltyRef.current) return

          // The first real keystroke is what starts the run — the
          // countdown doesn't begin the instant Monaco mounts, so a
          // player isn't punished for the moment it takes to read the
          // screen and click in.
          if (gameStateStore.getSnapshot().status === 'ready') {
            gameStateStore.startRun()
            timerEngine.start(countdownMsRef.current)
            scheduleIdleFallback()
          }

          if (gameStateStore.getSnapshot().status !== 'playing') return

          const position = editorInstance.getPosition()
          const model = editorInstance.getModel()
          const currentLineText =
            position && model ? model.getLineContent(position.lineNumber) : ''

          applyBand(getQualityBandForContentChange(event, currentLineText))
        })
    },
    [applyBand, scheduleIdleFallback],
  )

  useEffect(() => {
    const unsubscribeExpire = timerEngine.onExpire(() => {
      const editorInstance = editorRef.current
      if (!editorInstance) return

      const survivedMs = timerEngine.getSnapshot().survivalMs
      gameStateStore.recordLifeEnded(survivedMs)

      if (survivedMs > useStatsStore.getState().bestStreakMs) {
        useStatsStore.getState().updateStats({ bestStreakMs: survivedMs })
      }

      // Guard the whole freeze+penalty window, not just the synchronous
      // apply() call — the display sits frozen at 0.0 (timerEngine is
      // already stopped from its own expiry) until this fires.
      isApplyingPenaltyRef.current = true
      freezeTimeoutRef.current = setTimeout(() => {
        const nextLevel = gameStateStore.getSnapshot().escalationLevel + 1
        const escalatedLines = linesForEscalationLevel(
          linesToDeleteRef.current,
          nextLevel,
        )

        const penalty = new LastLinesPenalty(escalatedLines)
        const result = penalty.apply(editorInstance)
        isApplyingPenaltyRef.current = false

        const nothingLeftToDelete =
          result.linesRemoved === 0 && result.documentIsEmpty
        if (nothingLeftToDelete) {
          gameStateStore.setStatus('gameOver')
          timerEngine.stop()
          recordFinalResultIfNeeded()
          return
        }

        if (result.linesRemoved > 0) {
          gameStateStore.recordDeletion(result.linesRemoved)
        }

        timerEngine.start(countdownMsRef.current)
        qualityBandStore.setBand('inProgress')
        scheduleIdleFallback()
      }, EXPIRE_FREEZE_MS)
    })

    // Checked on every timer tick via a raw subscription (not a React
    // hook) — this must not cause a re-render on every frame, only the
    // rare moment the win condition is actually crossed.
    const unsubscribeWinCheck = timerEngine.subscribe(() => {
      if (gameStateStore.getSnapshot().status !== 'playing') return
      const liveSurvivalMs = timerEngine.getSnapshot().survivalMs
      const liveTotal =
        gameStateStore.getSnapshot().totalSurvivedMs + liveSurvivalMs
      if (liveTotal >= survivalGoalMsRef.current) {
        // Winning doesn't require an expiry, so the in-progress life's
        // time is folded into the permanent total here — otherwise it
        // would be missing from what the results screen displays.
        gameStateStore.recordLifeEnded(liveSurvivalMs)
        gameStateStore.setStatus('won')
        timerEngine.stop()
        recordFinalResultIfNeeded()
      }
    })

    return () => {
      unsubscribeExpire()
      unsubscribeWinCheck()
      contentChangeDisposableRef.current?.dispose()
      if (idleTimeoutRef.current !== null) {
        clearTimeout(idleTimeoutRef.current)
      }
      if (freezeTimeoutRef.current !== null) {
        clearTimeout(freezeTimeoutRef.current)
      }
      timerEngine.stop()
    }
  }, [scheduleIdleFallback])

  return { handleMount }
}
