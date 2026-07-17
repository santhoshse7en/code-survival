import { useCallback, useEffect, useRef, useState } from 'react'
import type { OnMount } from '@monaco-editor/react'

export interface InputRestrictionFlags {
  disableCopy: boolean
  disablePaste: boolean
  disableCut: boolean
  disableDragDrop: boolean
  disableUndo: boolean
}

interface UseInputRestrictionsResult {
  handleMount: OnMount
  /** Set for ~2s whenever a restricted action is blocked; null otherwise. */
  blockedMessage: string | null
}

const BLOCKED_MESSAGE_DURATION_MS = 2000

const CLIPBOARD_ACTION_IDS = {
  copy: 'editor.action.clipboardCopyAction',
  cut: 'editor.action.clipboardCutAction',
  paste: 'editor.action.clipboardPasteAction',
} as const

function blockDomEvent(event: Event) {
  event.preventDefault()
  event.stopImmediatePropagation()
}

/**
 * Restricts the editor to direct typed input only.
 *
 * Primary defense is Monaco's own public API:
 *  - addCommand() overrides for Ctrl+C/V/X. Overriding a keybinding this
 *    way replaces Monaco's bound action *and* the browser never sees a
 *    native copy/paste/cut, since Monaco's keybinding dispatch calls
 *    preventDefault on the underlying keydown regardless of what the
 *    handler does.
 *  - addCommand() override for F1, plus contextmenu:false — this is a
 *    minimal code canvas, not an IDE. No command palette, no quick-open,
 *    no context-menu entries (which include IDE actions Monaco'd
 *    otherwise show, like the palette itself and format-document).
 *  - the dragAndDrop editor option, for Monaco's own internal
 *    drag-selection-to-move-it behavior.
 *
 * DOM-level clipboard/drop listeners are kept only as a fallback for
 * invocation paths Monaco's command layer doesn't cover — e.g. middle-click
 * paste, or external drag-and-drop from outside the browser, which has no
 * Monaco editor-option equivalent.
 */
export function useInputRestrictions(
  flags: InputRestrictionFlags,
): UseInputRestrictionsResult {
  const flagsRef = useRef(flags)
  flagsRef.current = flags

  const editorRef = useRef<Parameters<OnMount>[0] | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)

  const [blockedMessage, setBlockedMessage] = useState<string | null>(null)
  const blockedMessageTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  )

  const notifyBlocked = useCallback((label: string) => {
    setBlockedMessage(
      `🚫 ${label} Disabled — Code Survival only accepts typed input.`,
    )
    if (blockedMessageTimeoutRef.current !== null) {
      clearTimeout(blockedMessageTimeoutRef.current)
    }
    blockedMessageTimeoutRef.current = setTimeout(() => {
      setBlockedMessage(null)
      blockedMessageTimeoutRef.current = null
    }, BLOCKED_MESSAGE_DURATION_MS)
  }, [])

  const handleMount: OnMount = useCallback(
    (editorInstance, monaco) => {
      editorRef.current = editorInstance

      // --- Primary: Monaco's public API ---

      editorInstance.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyC,
        () => {
          if (flagsRef.current.disableCopy) {
            notifyBlocked('Copy')
            return
          }
          editorInstance
            .getAction(CLIPBOARD_ACTION_IDS.copy)
            ?.run()
            .catch(() => {})
        },
      )
      editorInstance.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyX,
        () => {
          if (flagsRef.current.disableCut) {
            notifyBlocked('Cut')
            return
          }
          editorInstance
            .getAction(CLIPBOARD_ACTION_IDS.cut)
            ?.run()
            .catch(() => {})
        },
      )
      editorInstance.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyV,
        () => {
          if (flagsRef.current.disablePaste) {
            notifyBlocked('Paste')
            return
          }
          editorInstance
            .getAction(CLIPBOARD_ACTION_IDS.paste)
            ?.run()
            .catch(() => {})
        },
      )
      editorInstance.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyZ,
        () => {
          if (flagsRef.current.disableUndo) {
            notifyBlocked('Undo')
          }
        },
      )
      editorInstance.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyY,
        () => {
          if (flagsRef.current.disableUndo) {
            notifyBlocked('Redo')
          }
        },
      )
      editorInstance.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyZ,
        () => {
          if (flagsRef.current.disableUndo) {
            notifyBlocked('Redo')
          }
        },
      )

      // No command palette / quick-open — this is a game, not an IDE.
      editorInstance.addCommand(monaco.KeyCode.F1, () => {})

      editorInstance.updateOptions({ contextmenu: false })

      // --- Fallback: native browser events Monaco's command layer can't see ---

      const domNode = editorInstance.getDomNode()
      if (!domNode) return

      const handleCopy = (event: Event) => {
        if (flagsRef.current.disableCopy) {
          blockDomEvent(event)
          notifyBlocked('Copy')
        }
      }
      const handleCut = (event: Event) => {
        if (flagsRef.current.disableCut) {
          blockDomEvent(event)
          notifyBlocked('Cut')
        }
      }
      const handlePaste = (event: Event) => {
        if (flagsRef.current.disablePaste) {
          blockDomEvent(event)
          notifyBlocked('Paste')
        }
      }
      const handleDrop = (event: Event) => {
        if (flagsRef.current.disableDragDrop) {
          blockDomEvent(event)
          notifyBlocked('Drag & Drop')
        }
      }
      const handleDragOver = (event: Event) => {
        // No notify here: dragover fires continuously while dragging.
        // Still preventDefault so the browser treats this as a valid drop
        // target — otherwise some browsers fall back to navigating the tab
        // to a dropped file instead of firing 'drop' at all.
        if (flagsRef.current.disableDragDrop) blockDomEvent(event)
      }

      domNode.addEventListener('copy', handleCopy, true)
      domNode.addEventListener('cut', handleCut, true)
      domNode.addEventListener('paste', handlePaste, true)
      domNode.addEventListener('drop', handleDrop, true)
      domNode.addEventListener('dragover', handleDragOver, true)

      cleanupRef.current = () => {
        domNode.removeEventListener('copy', handleCopy, true)
        domNode.removeEventListener('cut', handleCut, true)
        domNode.removeEventListener('paste', handlePaste, true)
        domNode.removeEventListener('drop', handleDrop, true)
        domNode.removeEventListener('dragover', handleDragOver, true)
      }
    },
    [notifyBlocked],
  )

  useEffect(() => {
    return () => {
      cleanupRef.current?.()
      if (blockedMessageTimeoutRef.current !== null) {
        clearTimeout(blockedMessageTimeoutRef.current)
      }
    }
  }, [])

  // Ctrl+A / select-all is deliberately untouched by all of the above — it
  // isn't a clipboard, drag, or F1 event, so none of these handlers ever
  // see it.

  // dragAndDrop is a genuine Monaco editor option, so it's kept reactive to
  // the setting (initial value included) rather than fixed at mount time.
  useEffect(() => {
    editorRef.current?.updateOptions({
      dragAndDrop: !flags.disableDragDrop,
    })
  }, [flags.disableDragDrop])

  return { handleMount, blockedMessage }
}
