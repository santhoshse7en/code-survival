import { useSyncExternalStore } from 'react'
import { challengeStore } from '../../engine/challengeStore'
import { formatCountdown } from '../../utils/time'
import { Card } from '../common/Card'

export function ChallengeBriefOverlay() {
  const snapshot = useSyncExternalStore(
    challengeStore.subscribe,
    challengeStore.getSnapshot,
  )
  const challenge = challengeStore.getActiveChallenge()

  if (snapshot.phase !== 'reading' || !challenge) return null

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <Card className="animate-fade-in-scale max-h-[85vh] w-full max-w-[680px] overflow-y-auto">
        <p className="text-[0.65rem] font-semibold tracking-[0.3em] text-neutral-600 uppercase">
          Challenge Brief
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold text-neutral-100">{challenge.title}</h2>
          <span className="rounded-full border border-white/10 px-2 py-0.5 text-xs uppercase tracking-wider text-neutral-400">
            {challenge.difficulty}
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-neutral-300">
          {challenge.prompt}
        </p>

        {challenge.examples.length > 0 && (
          <div className="mt-4">
            <p className="text-[0.65rem] font-semibold tracking-[0.25em] text-neutral-500 uppercase">
              Examples
            </p>
            <ul className="mt-2 space-y-2 font-mono text-sm text-neutral-400">
              {challenge.examples.map((example) => (
                <li key={example.input} className="rounded-md bg-black/30 px-3 py-2">
                  <span className="text-neutral-300">{example.input}</span>
                  <span className="text-neutral-600"> → </span>
                  <span className="text-accent">{example.output}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 text-center">
          <p className="text-xs uppercase tracking-widest text-neutral-500">
            Coding starts in
          </p>
          <p className="text-accent mt-1 font-mono text-4xl font-bold tabular-nums">
            {formatCountdown(snapshot.readRemainingMs)}s
          </p>
        </div>
      </Card>
    </div>
  )
}
