import { Suspense, lazy, useState, useSyncExternalStore } from 'react'
import type { OnMount } from '@monaco-editor/react'
import {
  GameScreen,
  GameHeader,
  GameFooter,
  EditorFrame,
  ResultsOverlay,
  HesitationOverlay,
  InstructionsOverlay,
  StartScreen,
  LanguageSelect,
  type LanguageOption,
} from './components/Game'
import { BlockedActionToast, QualityBadge } from './components/Hud'
import { useSettingsStore } from './stores/settingsStore'
import { useEditorSurvival } from './hooks/useEditorSurvival'
import { useInputRestrictions } from './hooks/useInputRestrictions'
import { gameStateStore } from './engine/gameState'
import { DEFAULT_CODE } from './utils/constants'

// Monaco is large (~1MB gzipped). Loading it as a separate chunk keeps it
// off the initial page load instead of bundling it into the entry chunk.
const CodeEditor = lazy(() =>
  import('./components/Editor').then((module) => ({
    default: module.CodeEditor,
  })),
)

// Only Python is registered with Monaco so far (see monacoEnvironment.ts).
// More languages arrive in a later step.
const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'python', label: '🐍 Python' },
]

function App() {
  const language = useSettingsStore((state) => state.language)
  const theme = useSettingsStore((state) => state.theme)
  const settingsReadOnly = useSettingsStore((state) => state.readOnly)
  const countdownMs = useSettingsStore((state) => state.countdownMs)
  const linesToDelete = useSettingsStore((state) => state.linesToDelete)
  const survivalGoalMs = useSettingsStore((state) => state.survivalGoalMs)
  const disableCopy = useSettingsStore((state) => state.disableCopy)
  const disablePaste = useSettingsStore((state) => state.disablePaste)
  const disableCut = useSettingsStore((state) => state.disableCut)
  const disableDragDrop = useSettingsStore((state) => state.disableDragDrop)
  const disableUndo = useSettingsStore((state) => state.disableUndo)
  const updateSettings = useSettingsStore((state) => state.updateSettings)

  const gameStatus = useSyncExternalStore(
    gameStateStore.subscribe,
    () => gameStateStore.getSnapshot().status,
  )

  // Bumped on Retry to force CodeEditor (and Monaco under it) to fully
  // remount with fresh content — CodeEditor is uncontrolled, so this is
  // simpler than imperatively resetting the model's value.
  const [runKey, setRunKey] = useState(0)
  const [instructionsDismissed, setInstructionsDismissed] = useState(false)

  const { handleMount: handleSurvivalMount } = useEditorSurvival({
    countdownMs,
    linesToDelete,
    survivalGoalMs,
  })
  const { handleMount: handleInputRestrictionsMount, blockedMessage } =
    useInputRestrictions({
      disableCopy,
      disablePaste,
      disableCut,
      disableDragDrop,
      disableUndo,
    })

  const handleMount: OnMount = (editorInstance, monaco) => {
    handleSurvivalMount(editorInstance, monaco)
    handleInputRestrictionsMount(editorInstance, monaco)
  }

  const handleRetry = () => {
    gameStateStore.reset()
    setRunKey((key) => key + 1)
  }

  return (
    <>
      <BlockedActionToast message={blockedMessage} />
      <InstructionsOverlay
        visible={gameStatus === 'ready' && !instructionsDismissed}
        onDismiss={() => setInstructionsDismissed(true)}
      />
      <HesitationOverlay />
      <ResultsOverlay onRetry={handleRetry} />
      <LanguageSelect
        language={language}
        languageOptions={LANGUAGE_OPTIONS}
        onLanguageChange={(id) => updateSettings({ language: id })}
      />
      <GameScreen header={<GameHeader />} footer={<GameFooter />}>
        <EditorFrame>
          <div className="absolute top-2 left-2 z-20">
            <QualityBadge />
          </div>
          <StartScreen active={instructionsDismissed} />
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center text-sm text-neutral-500">
                Loading editor…
              </div>
            }
          >
            <CodeEditor
              key={runKey}
              language={language}
              defaultValue={DEFAULT_CODE}
              theme={theme}
              readOnly={
                settingsReadOnly ||
                gameStatus === 'gameOver' ||
                gameStatus === 'won' ||
                (gameStatus === 'ready' && !instructionsDismissed)
              }
              onMount={handleMount}
            />
          </Suspense>
        </EditorFrame>
      </GameScreen>
    </>
  )
}

export default App
