import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { STORAGE_KEYS } from '../utils/constants'

export interface StatsState {
  sessionsPlayed: number
  totalKeystrokes: number
  totalDeletions: number
  totalLinesLost: number
  longestSurvivalMs: number
  bestStreakMs: number
  totalPlayTimeMs: number
  lastPlayedAt: string | null
}

type StatsPatch =
  Partial<StatsState> | ((state: StatsState) => Partial<StatsState>)

interface StatsActions {
  updateStats: (patch: StatsPatch) => void
  resetStats: () => void
}

export type StatsStore = StatsState & StatsActions

const DEFAULT_STATS: StatsState = {
  sessionsPlayed: 0,
  totalKeystrokes: 0,
  totalDeletions: 0,
  totalLinesLost: 0,
  longestSurvivalMs: 0,
  bestStreakMs: 0,
  totalPlayTimeMs: 0,
  lastPlayedAt: null,
}

export const useStatsStore = create<StatsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_STATS,
      updateStats: (patch) =>
        set((state) => (typeof patch === 'function' ? patch(state) : patch)),
      resetStats: () => set(DEFAULT_STATS),
    }),
    {
      name: STORAGE_KEYS.stats,
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
