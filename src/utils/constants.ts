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

export const STORAGE_KEYS = {
  settings: 'code-survival:settings',
  stats: 'code-survival:stats',
} as const
