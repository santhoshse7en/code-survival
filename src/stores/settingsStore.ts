import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CodeEditorTheme } from '../components/Editor'
import {
  DEFAULT_CHALLENGE_DIFFICULTY,
  DEFAULT_COUNTDOWN_MS,
  DEFAULT_DIFFICULTY,
  DEFAULT_GAME_MODE,
  DEFAULT_LANGUAGE,
  DEFAULT_LINES_TO_DELETE,
  DEFAULT_SURVIVAL_GOAL_MS,
  DIFFICULTY_PRESETS,
  STORAGE_KEYS,
  type ChallengeDifficulty,
  type Difficulty,
  type GameMode,
} from '../utils/constants'

export interface SettingsState {
  countdownMs: number
  linesToDelete: number
  language: string
  theme: CodeEditorTheme
  readOnly: boolean
  paused: boolean
  /** Game rules: restrict input to direct typing only. */
  disableCopy: boolean
  disablePaste: boolean
  disableCut: boolean
  disableDragDrop: boolean
  disableUndo: boolean
  /** Cumulative survival time (across deaths) needed to win a run. */
  survivalGoalMs: number
  difficulty: Difficulty
  gameMode: GameMode
  challengeDifficulty: ChallengeDifficulty
}

type SettingsPatch =
  Partial<SettingsState> | ((state: SettingsState) => Partial<SettingsState>)

interface SettingsActions {
  updateSettings: (patch: SettingsPatch) => void
  resetSettings: () => void
}

export type SettingsStore = SettingsState & SettingsActions

const DEFAULT_SETTINGS: SettingsState = {
  countdownMs: DEFAULT_COUNTDOWN_MS,
  linesToDelete: DEFAULT_LINES_TO_DELETE,
  language: DEFAULT_LANGUAGE,
  theme: 'vs-dark',
  readOnly: false,
  paused: false,
  disableCopy: true,
  disablePaste: true,
  disableCut: true,
  disableDragDrop: true,
  disableUndo: true,
  survivalGoalMs: DEFAULT_SURVIVAL_GOAL_MS,
  difficulty: DEFAULT_DIFFICULTY,
  gameMode: DEFAULT_GAME_MODE,
  challengeDifficulty: DEFAULT_CHALLENGE_DIFFICULTY,
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      updateSettings: (patch) =>
        set((state) => (typeof patch === 'function' ? patch(state) : patch)),
      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: STORAGE_KEYS.settings,
      version: 6,
      storage: createJSONStorage(() => localStorage),
      // Every version bump so far has been additive (new fields with
      // defaults). Without a migrate function, zustand discards the whole
      // persisted blob on a version mismatch instead of merging it — an
      // identity migrate keeps existing users' settings intact.
      migrate: (persistedState) => {
        const state = persistedState as Partial<SettingsState>
        const difficulty = state.difficulty ?? DEFAULT_DIFFICULTY
        const preset = DIFFICULTY_PRESETS[difficulty]
        return {
          ...state,
          difficulty,
          gameMode: state.gameMode ?? DEFAULT_GAME_MODE,
          challengeDifficulty:
            state.challengeDifficulty ?? DEFAULT_CHALLENGE_DIFFICULTY,
          disableUndo: state.disableUndo ?? true,
          countdownMs: state.countdownMs ?? preset.countdownMs,
          linesToDelete: state.linesToDelete ?? preset.linesToDelete,
          survivalGoalMs: state.survivalGoalMs ?? preset.survivalGoalMs,
        } as SettingsState
      },
    },
  ),
)
