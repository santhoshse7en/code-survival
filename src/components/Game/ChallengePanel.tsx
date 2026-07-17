import { useSyncExternalStore } from 'react'
import { challengeStore } from '../../engine/challengeStore'
import { formatCountdown } from '../../utils/time'

interface ChallengePanelProps {
  onSubmit: () => void
  submitting: boolean
}

export function ChallengePanel({ onSubmit, submitting }: ChallengePanelProps) {
  const snapshot = useSyncExternalStore(
    challengeStore.subscribe,
    challengeStore.getSnapshot,
  )
  const challenge = challengeStore.getActiveChallenge()

  if (
    (snapshot.phase !== 'solving' && snapshot.phase !== 'validating') ||
    !challenge
  ) {
    return null
  }

  const isValidating = snapshot.phase === 'validating'

  return (
    <div className="absolute inset-x-0 top-0 z-30 border-b border-white/10 bg-black/70 px-3 py-2 backdrop-blur-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-neutral-100">
              {challenge.title}
            </p>
            <span className="text-[0.65rem] uppercase tracking-wider text-neutral-500">
              {challenge.difficulty}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-neutral-400">
            {challenge.prompt}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="text-right">
            <p className="text-[0.6rem] uppercase tracking-widest text-neutral-500">
              Time left
            </p>
            <p className="font-mono text-lg font-bold text-neutral-100 tabular-nums">
              {formatCountdown(snapshot.solveRemainingMs)}s
            </p>
          </div>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isValidating || submitting}
            className="bg-accent hover:bg-accent/90 disabled:bg-accent/40 rounded-md px-4 py-2 text-sm font-semibold text-neutral-950 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed"
          >
            {isValidating ? 'Running tests…' : 'Submit'}
          </button>
        </div>
      </div>
      {snapshot.submitError && (
        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-red-400">
          {snapshot.submitError}
        </p>
      )}
    </div>
  )
}
