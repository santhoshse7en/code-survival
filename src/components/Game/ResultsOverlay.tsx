import { useSyncExternalStore } from 'react'
import { gameStateStore } from '../../engine/gameState'
import { useStatsStore } from '../../stores/statsStore'
import { formatSurvivalTime } from '../../utils/time'
import { Card } from '../common/Card'
import { RunTimeline } from './RunTimeline'

interface ResultsOverlayProps {
  onRetry: () => void
}

interface StatBlockProps {
  value: string
  label: string
  hero?: boolean
}

/** Number first, big — humans notice the number before the label. */
function StatBlock({ value, label, hero = false }: StatBlockProps) {
  return (
    <div>
      <p
        className={`font-mono font-bold text-neutral-100 ${hero ? 'text-accent text-4xl' : 'text-xl'}`}
      >
        {value}
      </p>
      <p className="mt-1 text-xs uppercase tracking-widest text-neutral-500">
        {label}
      </p>
    </div>
  )
}

/**
 * Full-screen terminal-state overlay. Renders nothing while status is
 * 'playing' — subscribes to gameStateStore directly rather than taking the
 * status as a prop, since App would otherwise need to re-derive it from
 * the same store anyway.
 */
export function ResultsOverlay({ onRetry }: ResultsOverlayProps) {
  const state = useSyncExternalStore(
    gameStateStore.subscribe,
    gameStateStore.getSnapshot,
  )
  const bestMs = useStatsStore((s) => s.longestSurvivalMs)

  if (state.status !== 'gameOver' && state.status !== 'won') return null

  const isWin = state.status === 'won'

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <Card className="animate-fade-in-scale w-full max-w-sm text-center">
        <p className="text-4xl">{isWin ? '🏆' : '💀'}</p>
        <h2 className="mt-3 text-lg font-semibold tracking-wide text-neutral-100">
          {isWin ? 'MISSION COMPLETE' : 'SURVIVAL FAILED'}
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          {isWin ? 'You survived.' : 'You stopped typing.'}
        </p>

        {/* Best is the number people chase — it gets the visual weight. */}
        <div className="mt-6">
          <StatBlock value={formatSurvivalTime(bestMs)} label="Best" hero />
        </div>

        <div className="mt-5 grid grid-cols-3 gap-x-3 gap-y-4">
          <StatBlock
            value={formatSurvivalTime(state.totalSurvivedMs)}
            label="This Run"
          />
          <StatBlock value={String(state.destroyedCount)} label="Lines Lost" />
          <StatBlock
            value={String(state.escalationLevel)}
            label="Near Deaths"
          />
        </div>

        <RunTimeline />

        <button
          type="button"
          onClick={onRetry}
          className="border-accent text-accent hover:bg-accent/10 mt-6 w-full rounded-md border px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
        >
          {isWin ? 'Play Again' : 'Retry'}
        </button>
      </Card>
    </div>
  )
}
