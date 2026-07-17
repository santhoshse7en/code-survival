import { useSyncExternalStore } from 'react'
import { challengeStore } from '../../engine/challengeStore'
import { formatCountdown } from '../../utils/time'

export function ChallengeHeader() {
  const snapshot = useSyncExternalStore(
    challengeStore.subscribe,
    challengeStore.getSnapshot,
  )
  const challenge = challengeStore.getActiveChallenge()

  const phaseLabel =
    snapshot.phase === 'reading'
      ? 'Study the problem'
      : snapshot.phase === 'solving' || snapshot.phase === 'validating'
        ? 'Solve before time runs out'
        : snapshot.phase === 'passed'
          ? 'Mission complete'
          : snapshot.phase === 'failed'
            ? 'Mission failed'
            : 'Challenge mode'

  const timerMs =
    snapshot.phase === 'reading'
      ? snapshot.readRemainingMs
      : snapshot.phase === 'solving' || snapshot.phase === 'validating'
        ? snapshot.solveRemainingMs
        : 0

  return (
    <header className="flex flex-col items-center gap-1 px-4 pt-3 pb-1 text-center">
      <div className="flex items-center gap-3">
        <h1 className="text-xs font-semibold tracking-[0.3em] text-neutral-500">
          CHALLENGE MODE
        </h1>
        {challenge && (
          <span className="rounded-full border border-white/10 px-2 py-0.5 text-[0.6rem] uppercase tracking-wider text-neutral-400">
            {challenge.difficulty}
          </span>
        )}
      </div>

      {(snapshot.phase === 'reading' ||
        snapshot.phase === 'solving' ||
        snapshot.phase === 'validating') && (
        <p className="font-mono text-5xl font-bold tracking-tight text-neutral-100 tabular-nums">
          {formatCountdown(timerMs)}
        </p>
      )}

      <p className="text-accent -mt-1 text-sm font-light tracking-wide">
        {phaseLabel}
      </p>
    </header>
  )
}
