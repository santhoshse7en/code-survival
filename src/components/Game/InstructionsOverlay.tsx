import { useState } from 'react'
import {
  CHALLENGE_TIMING,
  DIFFICULTY_PRESETS,
  type ChallengeDifficulty,
  type Difficulty,
  type GameMode,
} from '../../utils/constants'
import { useSettingsStore } from '../../stores/settingsStore'
import { formatSurvivalTime } from '../../utils/time'
import { Card } from '../common/Card'

interface InstructionsOverlayProps {
  visible: boolean
  onDismiss: () => void
}

const SURVIVAL_DIFFICULTY_OPTIONS: { id: Difficulty; label: string }[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'normal', label: 'Normal' },
  { id: 'hardcore', label: 'Hardcore' },
]

const CHALLENGE_DIFFICULTY_OPTIONS: {
  id: ChallengeDifficulty
  label: string
}[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
]

const MODE_OPTIONS: { id: GameMode; label: string; hint: string }[] = [
  {
    id: 'survival',
    label: 'Survival',
    hint: 'Keep typing — timer vs. your code',
  },
  {
    id: 'challenge',
    label: 'Challenge',
    hint: 'Solve a problem before time runs out',
  },
]

function Divider() {
  return <div className="my-5 border-t border-white/10" aria-hidden />
}

function SectionLabel({ children }: { children: string }) {
  return (
    <h3 className="text-[0.65rem] font-semibold tracking-[0.25em] text-neutral-500 uppercase">
      {children}
    </h3>
  )
}

/**
 * Pre-run mission brief. Blocks the editor until the player commits —
 * only then does the run begin (survival start screen or challenge brief).
 */
export function InstructionsOverlay({
  visible,
  onDismiss,
}: InstructionsOverlayProps) {
  const storedDifficulty = useSettingsStore((state) => state.difficulty)
  const storedGameMode = useSettingsStore((state) => state.gameMode)
  const storedChallengeDifficulty = useSettingsStore(
    (state) => state.challengeDifficulty,
  )
  const updateSettings = useSettingsStore((state) => state.updateSettings)

  const [gameMode, setGameMode] = useState<GameMode>(storedGameMode)
  const [difficulty, setDifficulty] = useState<Difficulty>(storedDifficulty)
  const [challengeDifficulty, setChallengeDifficulty] =
    useState<ChallengeDifficulty>(storedChallengeDifficulty)

  if (!visible) return null

  const isSurvival = gameMode === 'survival'
  const missionGoal = formatSurvivalTime(
    DIFFICULTY_PRESETS[difficulty].survivalGoalMs,
  )
  const challengeTiming = CHALLENGE_TIMING[challengeDifficulty]

  const handleStart = () => {
    if (isSurvival) {
      const preset = DIFFICULTY_PRESETS[difficulty]
      updateSettings({
        gameMode,
        difficulty,
        countdownMs: preset.countdownMs,
        linesToDelete: preset.linesToDelete,
        survivalGoalMs: preset.survivalGoalMs,
      })
    } else {
      updateSettings({
        gameMode,
        challengeDifficulty,
      })
    }
    onDismiss()
  }

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <Card className="animate-fade-in-scale w-full max-w-[680px]">
        <p className="text-[0.65rem] font-semibold tracking-[0.3em] text-neutral-600 uppercase">
          Mission Brief
        </p>

        <h2 className="mt-3 text-2xl font-bold tracking-wide text-neutral-100">
          CODE SURVIVAL
        </h2>
        <p className="mt-2 text-base leading-snug text-neutral-300">
          Write real code.
          <br />
          Lose fake code.
        </p>

        <Divider />

        <SectionLabel>Mode</SectionLabel>
        <fieldset className="mt-3">
          <legend className="sr-only">Game mode</legend>
          <div className="space-y-2">
            {MODE_OPTIONS.map(({ id, label, hint }) => (
              <label
                key={id}
                className="flex cursor-pointer items-start gap-2 rounded-md px-1 py-1 text-sm"
              >
                <input
                  type="radio"
                  name="gameMode"
                  value={id}
                  checked={gameMode === id}
                  onChange={() => setGameMode(id)}
                  className="border-neutral-600 text-accent focus:ring-accent mt-0.5 h-3.5 w-3.5 bg-neutral-900 focus:ring-offset-0"
                />
                <span>
                  <span className="font-medium text-neutral-200">{label}</span>
                  <span className="mt-0.5 block text-xs text-neutral-500">
                    {hint}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Divider />

        {isSurvival ? (
          <>
            <SectionLabel>Mission</SectionLabel>
            <p className="mt-2 text-sm text-neutral-400">
              Survive a cumulative{' '}
              <span className="text-accent font-semibold">{missionGoal}</span>{' '}
              across the run — deaths count toward the total.
            </p>

            <Divider />

            <SectionLabel>Rules</SectionLabel>
            <ul className="mt-3 space-y-2 text-sm text-neutral-300">
              <li>🟢 Real code gives you time.</li>
              <li>🟡 Think too long — timer drains normally.</li>
              <li>🔴 Spam typing drains faster.</li>
              <li>
                ☠ Timer hits zero — lose lines forever.{' '}
                <span className="text-red-400">Game Over</span> when nothing is
                left to delete.
              </li>
            </ul>
          </>
        ) : (
          <>
            <SectionLabel>Mission</SectionLabel>
            <p className="mt-2 text-sm text-neutral-400">
              Read a random programming challenge, then solve it in{' '}
              <span className="text-accent font-semibold">
                {formatSurvivalTime(challengeTiming.solveMs)}
              </span>
              . Pass all hidden tests to win.
            </p>

            <Divider />

            <SectionLabel>Rules</SectionLabel>
            <ul className="mt-3 space-y-2 text-sm text-neutral-300">
              <li>
                📖{' '}
                {formatSurvivalTime(challengeTiming.briefMs)} to read the
                problem before coding starts.
              </li>
              <li>✅ Submit when ready — tests run in your browser.</li>
              <li>
                ☠ Time runs out or tests fail →{' '}
                <span className="text-red-400">Challenge Failed</span>.
              </li>
            </ul>
          </>
        )}

        <Divider />

        <SectionLabel>Restrictions</SectionLabel>
        <ul className="mt-3 space-y-1 text-sm text-neutral-400">
          <li>• No copy</li>
          <li>• No paste</li>
          <li>• No undo</li>
        </ul>

        <Divider />

        <SectionLabel>Difficulty</SectionLabel>
        <fieldset className="mt-3">
          <legend className="sr-only">Difficulty</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {isSurvival
              ? SURVIVAL_DIFFICULTY_OPTIONS.map(({ id, label }) => (
                  <label
                    key={id}
                    className="flex cursor-pointer items-center gap-2 text-sm text-neutral-300"
                  >
                    <input
                      type="radio"
                      name="difficulty"
                      value={id}
                      checked={difficulty === id}
                      onChange={() => setDifficulty(id)}
                      className="border-neutral-600 text-accent focus:ring-accent h-3.5 w-3.5 bg-neutral-900 focus:ring-offset-0"
                    />
                    {label}
                  </label>
                ))
              : CHALLENGE_DIFFICULTY_OPTIONS.map(({ id, label }) => (
                  <label
                    key={id}
                    className="flex cursor-pointer items-center gap-2 text-sm text-neutral-300"
                  >
                    <input
                      type="radio"
                      name="challengeDifficulty"
                      value={id}
                      checked={challengeDifficulty === id}
                      onChange={() => setChallengeDifficulty(id)}
                      className="border-neutral-600 text-accent focus:ring-accent h-3.5 w-3.5 bg-neutral-900 focus:ring-offset-0"
                    />
                    {label}
                  </label>
                ))}
          </div>
        </fieldset>

        <button
          type="button"
          onClick={handleStart}
          className="bg-accent hover:bg-accent/90 mt-6 w-full rounded-md px-4 py-3 text-sm font-semibold tracking-wide text-neutral-950 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
        >
          ▶ START MISSION
        </button>
      </Card>
    </div>
  )
}
