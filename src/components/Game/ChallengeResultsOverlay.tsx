import { useSyncExternalStore } from 'react'
import { challengeStore } from '../../engine/challengeStore'
import { useChallengeStatsStore } from '../../stores/challengeStatsStore'
import { formatSurvivalTime } from '../../utils/time'
import { Card } from '../common/Card'

interface ChallengeResultsOverlayProps {
  onRetry: () => void
}

interface StatBlockProps {
  value: string
  label: string
}

function StatBlock({ value, label }: StatBlockProps) {
  return (
    <div>
      <p className="font-mono text-xl font-bold text-neutral-100">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-widest text-neutral-500">
        {label}
      </p>
    </div>
  )
}

export function ChallengeResultsOverlay({ onRetry }: ChallengeResultsOverlayProps) {
  const snapshot = useSyncExternalStore(
    challengeStore.subscribe,
    challengeStore.getSnapshot,
  )
  const stats = useChallengeStatsStore()
  const challenge = challengeStore.getActiveChallenge()

  if (snapshot.phase !== 'passed' && snapshot.phase !== 'failed') return null

  const passed = snapshot.phase === 'passed'
  const elapsedMs = snapshot.solveTotalMs - snapshot.solveRemainingMs
  const bestForDifficulty = snapshot.difficulty
    ? stats.bestSolveMs[snapshot.difficulty]
    : undefined
  const recentHistory = stats.history.slice(0, 5)

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <Card className="animate-fade-in-scale max-h-[85vh] w-full max-w-sm overflow-y-auto text-center">
        <p className="text-4xl">{passed ? '🏆' : '💀'}</p>
        <h2 className="mt-3 text-lg font-semibold tracking-wide text-neutral-100">
          {passed ? 'CHALLENGE PASSED' : 'CHALLENGE FAILED'}
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          {passed
            ? 'All tests passed.'
            : snapshot.failureReason ?? 'Tests did not pass.'}
        </p>

        {challenge && (
          <p className="mt-3 text-xs uppercase tracking-widest text-neutral-500">
            {challenge.title} · {challenge.difficulty}
          </p>
        )}

        {passed && (
          <div className="mt-4">
            <p className="text-accent font-mono text-2xl font-bold">
              {formatSurvivalTime(elapsedMs)}
            </p>
            <p className="mt-1 text-xs uppercase tracking-widest text-neutral-500">
              Solve time
            </p>
          </div>
        )}

        <div className="mt-5 grid grid-cols-3 gap-x-3 gap-y-4">
          <StatBlock value={String(stats.passed)} label="Passed" />
          <StatBlock value={String(stats.failed)} label="Failed" />
          <StatBlock
            value={
              bestForDifficulty !== undefined
                ? formatSurvivalTime(bestForDifficulty)
                : '—'
            }
            label={`Best (${snapshot.difficulty ?? '—'})`}
          />
        </div>

        {recentHistory.length > 0 && (
          <div className="mt-5 text-left">
            <p className="text-xs uppercase tracking-widest text-neutral-500">
              Recent
            </p>
            <ul className="mt-2 space-y-1.5">
              {recentHistory.map((entry) => (
                <li
                  key={entry.at}
                  className="flex items-center justify-between gap-2 rounded-md bg-black/30 px-3 py-1.5 text-xs"
                >
                  <span className="truncate text-neutral-300">
                    {entry.result === 'passed' ? '✅' : '❌'} {entry.title}
                  </span>
                  <span className="shrink-0 font-mono text-neutral-500">
                    {formatSurvivalTime(entry.solveMs)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={onRetry}
          className="border-accent text-accent hover:bg-accent/10 mt-6 w-full rounded-md border px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
        >
          {passed ? 'Next Challenge' : 'Retry'}
        </button>
      </Card>
    </div>
  )
}
