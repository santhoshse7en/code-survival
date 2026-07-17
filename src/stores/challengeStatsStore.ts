import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { STORAGE_KEYS, type ChallengeDifficulty } from '../utils/constants'

export interface ChallengeHistoryEntry {
  challengeId: string
  title: string
  difficulty: ChallengeDifficulty
  result: 'passed' | 'failed'
  /** Time spent solving (ms). For timeouts this equals the full solve window. */
  solveMs: number
  at: string
}

export interface ChallengeStatsState {
  attempts: number
  passed: number
  failed: number
  /** Fastest passing solve per difficulty, in ms. */
  bestSolveMs: Partial<Record<ChallengeDifficulty, number>>
  /** Newest first, capped. */
  history: ChallengeHistoryEntry[]
}

interface ChallengeStatsActions {
  recordResult: (entry: ChallengeHistoryEntry) => void
  resetChallengeStats: () => void
}

export type ChallengeStatsStore = ChallengeStatsState & ChallengeStatsActions

const HISTORY_LIMIT = 20

const DEFAULT_STATE: ChallengeStatsState = {
  attempts: 0,
  passed: 0,
  failed: 0,
  bestSolveMs: {},
  history: [],
}

export const useChallengeStatsStore = create<ChallengeStatsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_STATE,
      recordResult: (entry) =>
        set((state) => {
          const isPass = entry.result === 'passed'
          const currentBest = state.bestSolveMs[entry.difficulty]
          const bestSolveMs =
            isPass && (currentBest === undefined || entry.solveMs < currentBest)
              ? { ...state.bestSolveMs, [entry.difficulty]: entry.solveMs }
              : state.bestSolveMs
          return {
            attempts: state.attempts + 1,
            passed: state.passed + (isPass ? 1 : 0),
            failed: state.failed + (isPass ? 0 : 1),
            bestSolveMs,
            history: [entry, ...state.history].slice(0, HISTORY_LIMIT),
          }
        }),
      resetChallengeStats: () => set(DEFAULT_STATE),
    }),
    {
      name: STORAGE_KEYS.challengeStats,
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
