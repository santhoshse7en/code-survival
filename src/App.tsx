import { Suspense, lazy, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { OnMount } from '@monaco-editor/react'
import {
  GameScreen,
  GameHeader,
  GameFooter,
  ChallengeHeader,
  EditorFrame,
  ResultsOverlay,
  ChallengeResultsOverlay,
  HesitationOverlay,
  InstructionsOverlay,
  StartScreen,
  ChallengeBriefOverlay,
  ChallengePanel,
  LanguageSelect,
  type LanguageOption,
} from './components/Game'
import { BlockedActionToast, QualityBadge } from './components/Hud'
import { useSettingsStore } from './stores/settingsStore'
import { useEditorSurvival } from './hooks/useEditorSurvival'
import { useChallengeMode } from './hooks/useChallengeMode'
import { useInputRestrictions } from './hooks/useInputRestrictions'
import { gameStateStore } from './engine/gameState'
import { challengeStore } from './engine/challengeStore'
import { DEFAULT_CODE } from './utils/constants'

const CodeEditor = lazy(() =>
  import('./components/Editor').then((module) => ({
    default: module.CodeEditor,
  })),
)

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'python', label: '🐍 Python' },
]

function App() {
  const language = useSettingsStore((state) => state.language)
  const theme = useSettingsStore((state) => state.theme)
  const settingsReadOnly = useSettingsStore((state) => state.readOnly)
  const gameMode = useSettingsStore((state) => state.gameMode)
  const challengeDifficulty = useSettingsStore(
    (state) => state.challengeDifficulty,
  )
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
  const challengeSnapshot = useSyncExternalStore(
    challengeStore.subscribe,
    challengeStore.getSnapshot,
  )

  const [runKey, setRunKey] = useState(0)
  const [editorDefaultValue, setEditorDefaultValue] = useState(DEFAULT_CODE)
  const [instructionsDismissed, setInstructionsDismissed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const solvingMountedRef = useRef(false)

  const isSurvival = gameMode === 'survival'
  const isChallenge = gameMode === 'challenge'

  const { handleMount: handleSurvivalMount } = useEditorSurvival({
    countdownMs,
    linesToDelete,
    survivalGoalMs,
  })
  const { handleMount: handleChallengeMount, submitSolution } =
    useChallengeMode()
  const { handleMount: handleInputRestrictionsMount, blockedMessage } =
    useInputRestrictions({
      disableCopy,
      disablePaste,
      disableCut,
      disableDragDrop,
      disableUndo,
    })

  const handleMount: OnMount = (editorInstance, monaco) => {
    if (isSurvival) {
      handleSurvivalMount(editorInstance, monaco)
    } else {
      handleChallengeMount(editorInstance, monaco)
    }
    handleInputRestrictionsMount(editorInstance, monaco)
  }

  useEffect(() => {
    if (!isChallenge || !instructionsDismissed) return
    if (challengeStore.getSnapshot().phase !== 'idle') return
    challengeStore.startRandom(challengeDifficulty)
  }, [isChallenge, instructionsDismissed, challengeDifficulty])

  useEffect(() => {
    if (!isChallenge) return undefined

    return challengeStore.subscribe(() => {
      const { phase } = challengeStore.getSnapshot()
      const challenge = challengeStore.getActiveChallenge()

      if (phase === 'solving' && challenge && !solvingMountedRef.current) {
        solvingMountedRef.current = true
        setEditorDefaultValue(challenge.starterCode)
        setRunKey((key) => key + 1)
      }

      if (phase === 'idle' || phase === 'reading') {
        solvingMountedRef.current = false
      }
    })
  }, [isChallenge])

  const handleRetry = () => {
    gameStateStore.reset()
    challengeStore.reset()
    solvingMountedRef.current = false
    setInstructionsDismissed(false)
    setEditorDefaultValue(DEFAULT_CODE)
    setRunKey((key) => key + 1)
  }

  const handleChallengeRetry = () => {
    const wasPassed = challengeStore.getSnapshot().phase === 'passed'
    const difficulty = useSettingsStore.getState().challengeDifficulty
    solvingMountedRef.current = false
    setSubmitting(false)

    if (wasPassed) {
      challengeStore.reset()
      setEditorDefaultValue('')
      setRunKey((key) => key + 1)
      challengeStore.startRandom(difficulty)
      return
    }

    challengeStore.retryCurrent()
    const challenge = challengeStore.getActiveChallenge()
    if (challenge) {
      setEditorDefaultValue(challenge.starterCode)
      setRunKey((key) => key + 1)
    }
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await submitSolution()
    } finally {
      setSubmitting(false)
    }
  }

  const showInstructions =
    (isSurvival && gameStatus === 'ready' && !instructionsDismissed) ||
    (isChallenge && !instructionsDismissed)

  const challengeReadOnly =
    isChallenge &&
    (challengeSnapshot.phase === 'reading' ||
      challengeSnapshot.phase === 'validating' ||
      challengeSnapshot.phase === 'passed' ||
      challengeSnapshot.phase === 'failed' ||
      !instructionsDismissed)

  const survivalReadOnly =
    isSurvival &&
    (gameStatus === 'gameOver' ||
      gameStatus === 'won' ||
      (gameStatus === 'ready' && !instructionsDismissed))

  return (
    <>
      <BlockedActionToast message={blockedMessage} />
      <InstructionsOverlay
        visible={showInstructions}
        onDismiss={() => setInstructionsDismissed(true)}
      />
      {isSurvival && <HesitationOverlay />}
      {isSurvival && <ResultsOverlay onRetry={handleRetry} />}
      {isChallenge && (
        <>
          <ChallengeBriefOverlay />
          <ChallengeResultsOverlay onRetry={handleChallengeRetry} />
        </>
      )}
      <LanguageSelect
        language={language}
        languageOptions={LANGUAGE_OPTIONS}
        onLanguageChange={(id) => updateSettings({ language: id })}
      />
      <GameScreen
        header={isSurvival ? <GameHeader /> : <ChallengeHeader />}
        footer={isSurvival ? <GameFooter /> : null}
      >
        <EditorFrame>
          {isSurvival && (
            <div className="absolute top-2 left-2 z-20">
              <QualityBadge />
            </div>
          )}
          {isSurvival && <StartScreen active={instructionsDismissed} />}
          {isChallenge && (
            <ChallengePanel onSubmit={handleSubmit} submitting={submitting} />
          )}
          <div
            className={
              isChallenge &&
              (challengeSnapshot.phase === 'solving' ||
                challengeSnapshot.phase === 'validating')
                ? 'h-full pt-[4.75rem]'
                : 'h-full'
            }
          >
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
              defaultValue={editorDefaultValue}
              theme={theme}
              readOnly={
                settingsReadOnly || challengeReadOnly || survivalReadOnly
              }
              onMount={handleMount}
            />
          </Suspense>
          </div>
        </EditorFrame>
      </GameScreen>
    </>
  )
}

export default App
