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

export const STORAGE_KEYS = {
  settings: 'code-survival:settings',
  stats: 'code-survival:stats',
} as const
