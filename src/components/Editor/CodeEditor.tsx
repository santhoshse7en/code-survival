import './monacoEnvironment'
import Editor, { type OnChange, type OnMount } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'

export type CodeEditorTheme = 'vs-dark' | 'light'

export interface CodeEditorProps {
  /** Monaco language id, e.g. "python", "typescript". */
  language: string
  /**
   * Initial document content. Monaco owns the text after mount — this is
   * deliberately uncontrolled. Changing this prop after the initial render
   * does not overwrite what the user has typed.
   */
  defaultValue?: string
  /** Monaco color theme. Defaults to "vs-dark". */
  theme?: CodeEditorTheme
  /** Disables all editing when true. */
  readOnly?: boolean
  /** Fires once Monaco has mounted, exposing the editor and monaco instances. */
  onMount?: OnMount
  /** Fires with the latest full document content on every edit. */
  onChange?: (value: string) => void
}

const FONT_FAMILY =
  "'JetBrains Mono', 'Fira Code', ui-monospace, Menlo, Consolas, monospace"

const EDITOR_OPTIONS: editor.IStandaloneEditorConstructionOptions = {
  automaticLayout: true,
  minimap: { enabled: false },
  smoothScrolling: true,
  bracketPairColorization: { enabled: true },
  fontLigatures: true,
  fontFamily: FONT_FAMILY,
  fontSize: 14,
  tabSize: 4,
  insertSpaces: true,
  wordWrap: 'off',
  scrollBeyondLastLine: false,
  cursorSmoothCaretAnimation: 'on',
  stickyScroll: { enabled: false },
  lineNumbers: 'on',
}

/**
 * Thin, stateless wrapper around Monaco Editor. Purely presentational: it
 * renders the editor and forwards mount/change events, and holds no
 * knowledge of settings, timers, or any other application concern.
 */
export function CodeEditor({
  language,
  defaultValue,
  theme = 'vs-dark',
  readOnly = false,
  onMount,
  onChange,
}: CodeEditorProps) {
  const handleChange: OnChange = (nextValue) => {
    onChange?.(nextValue ?? '')
  }

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        width="100%"
        language={language}
        defaultValue={defaultValue}
        theme={theme}
        onMount={onMount}
        onChange={handleChange}
        options={{ ...EDITOR_OPTIONS, readOnly }}
        loading={
          <div className="flex h-full w-full items-center justify-center text-sm text-neutral-500">
            Loading editor…
          </div>
        }
      />
    </div>
  )
}
