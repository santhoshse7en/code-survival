export const DEFAULT_LANGUAGE = 'python'

export const DEFAULT_CODE = `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        diff = target - num
        if diff in seen:
            return [seen[diff], i]
        seen[num] = i
`

export const DEFAULT_COUNTDOWN_MS = 5000
export const DEFAULT_LINES_TO_DELETE = 8
export const DEFAULT_SURVIVAL_GOAL_MS = 10 * 60 * 1000

export type Difficulty = 'easy' | 'normal' | 'hardcore'

export interface DifficultyPreset {
  countdownMs: number
  linesToDelete: number
  survivalGoalMs: number
}

export const DIFFICULTY_PRESETS: Record<Difficulty, DifficultyPreset> = {
  easy: {
    countdownMs: 8_000,
    linesToDelete: 5,
    survivalGoalMs: 5 * 60 * 1000,
  },
  normal: {
    countdownMs: DEFAULT_COUNTDOWN_MS,
    linesToDelete: DEFAULT_LINES_TO_DELETE,
    survivalGoalMs: DEFAULT_SURVIVAL_GOAL_MS,
  },
  hardcore: {
    countdownMs: 3_000,
    linesToDelete: 12,
    survivalGoalMs: 15 * 60 * 1000,
  },
}

export const DEFAULT_DIFFICULTY: Difficulty = 'normal'

export type GameMode = 'survival' | 'challenge'

export type ChallengeDifficulty = 'easy' | 'medium' | 'hard'

export const DEFAULT_GAME_MODE: GameMode = 'survival'

export const DEFAULT_CHALLENGE_DIFFICULTY: ChallengeDifficulty = 'medium'

/** Read time before the editor unlocks; solve time before auto-fail. */
export const CHALLENGE_TIMING: Record<
  ChallengeDifficulty,
  { briefMs: number; solveMs: number }
> = {
  easy: { briefMs: 10_000, solveMs: 3 * 60 * 1000 },
  medium: { briefMs: 15_000, solveMs: 6 * 60 * 1000 },
  hard: { briefMs: 20_000, solveMs: 10 * 60 * 1000 },
}

export const STORAGE_KEYS = {
  settings: 'code-survival:settings',
  stats: 'code-survival:stats',
  challengeStats: 'code-survival:challenge-stats',
} as const
