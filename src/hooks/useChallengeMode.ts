import { useCallback, useEffect, useRef } from 'react'
import type { OnMount } from '@monaco-editor/react'
import { challengeStore } from '../engine/challengeStore'
import { validateChallengeSolution } from '../engine/challengeRunner'
import { useChallengeStatsStore } from '../stores/challengeStatsStore'

interface UseChallengeModeResult {
  handleMount: OnMount
  submitSolution: () => Promise<void>
}

export function useChallengeMode(): UseChallengeModeResult {
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null)
  const isSubmittingRef = useRef(false)
  const lastPhaseRef = useRef(challengeStore.getSnapshot().phase)

  // Records one history entry per terminal phase transition — retries of
  // the same challenge count as separate attempts.
  useEffect(() => {
    return challengeStore.subscribe(() => {
      const snapshot = challengeStore.getSnapshot()
      const previousPhase = lastPhaseRef.current
      lastPhaseRef.current = snapshot.phase

      const isTerminal =
        snapshot.phase === 'passed' || snapshot.phase === 'failed'
      if (!isTerminal || previousPhase === snapshot.phase) return

      const challenge = challengeStore.getActiveChallenge()
      if (!challenge || !snapshot.difficulty) return

      useChallengeStatsStore.getState().recordResult({
        challengeId: challenge.id,
        title: challenge.title,
        difficulty: snapshot.difficulty,
        result: snapshot.phase === 'passed' ? 'passed' : 'failed',
        solveMs: snapshot.solveTotalMs - snapshot.solveRemainingMs,
        at: new Date().toISOString(),
      })
    })
  }, [])

  const handleMount: OnMount = useCallback((editorInstance) => {
    editorRef.current = editorInstance
    editorInstance.focus()
  }, [])

  const submitSolution = useCallback(async () => {
    if (isSubmittingRef.current) return
    const { phase } = challengeStore.getSnapshot()
    if (phase !== 'solving') return

    const challenge = challengeStore.getActiveChallenge()
    if (!challenge) return

    const model = editorRef.current?.getModel()
    const sourceCode = model?.getValue() ?? ''
    if (!sourceCode.trim()) {
      challengeStore.setSubmitError('Write a solution before submitting.')
      return
    }

    isSubmittingRef.current = true
    challengeStore.setValidating()

    try {
      const result = await validateChallengeSolution(challenge, sourceCode)
      if (result.passed) {
        challengeStore.setPassed()
      } else {
        challengeStore.setSubmitError(result.error ?? 'Tests failed.')
      }
    } finally {
      isSubmittingRef.current = false
    }
  }, [])

  return { handleMount, submitSolution }
}
