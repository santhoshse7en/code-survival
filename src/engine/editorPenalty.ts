import type { editor } from 'monaco-editor'

export interface PenaltyResult {
  linesRemoved: number
  charsRemoved: number
  /** True if the document has nothing left in it after this penalty. */
  documentIsEmpty: boolean
}

export interface PenaltyStrategy {
  apply(editorInstance: editor.IStandaloneCodeEditor): PenaltyResult
}

/**
 * Deletes the last N lines of the document. Uses model.setValue() rather
 * than executeEdits/applyEdits: setValue replaces the buffer wholesale and
 * resets Monaco's undo/redo stack for the model, instead of being tracked
 * as an undoable edit operation — so the penalty can't be Ctrl+Z'd away.
 */
export class LastLinesPenalty implements PenaltyStrategy {
  private readonly lineCount: number

  constructor(lineCount: number) {
    this.lineCount = lineCount
  }

  apply(editorInstance: editor.IStandaloneCodeEditor): PenaltyResult {
    const model = editorInstance.getModel()
    if (!model) {
      return { linesRemoved: 0, charsRemoved: 0, documentIsEmpty: true }
    }

    const totalLines = model.getLineCount()
    // Monaco models always report at least 1 line, even when the document
    // is completely empty (an empty line 1) — without this check, every
    // expiry after the document is already destroyed would still report
    // "1 line removed" forever. Checked independently of lineCount<=0 below
    // so a disabled penalty doesn't get misreported as "document empty".
    const isAlreadyEmpty = totalLines === 1 && model.getLineMaxColumn(1) === 1
    if (isAlreadyEmpty || this.lineCount <= 0) {
      return {
        linesRemoved: 0,
        charsRemoved: 0,
        documentIsEmpty: isAlreadyEmpty,
      }
    }

    const linesToRemove = Math.min(this.lineCount, totalLines)
    const firstRemovedLine = totalLines - linesToRemove + 1

    const removedText = model.getValueInRange({
      startLineNumber: firstRemovedLine,
      startColumn: 1,
      endLineNumber: totalLines,
      endColumn: model.getLineMaxColumn(totalLines),
    })

    const keepUpToLine = firstRemovedLine - 1
    const nextValue =
      keepUpToLine > 0
        ? model.getValueInRange({
            startLineNumber: 1,
            startColumn: 1,
            endLineNumber: keepUpToLine,
            endColumn: model.getLineMaxColumn(keepUpToLine),
          })
        : ''

    model.setValue(nextValue)

    const endPosition = model.getFullModelRange().getEndPosition()
    editorInstance.setPosition(endPosition)
    editorInstance.revealPosition(endPosition)

    return {
      linesRemoved: linesToRemove,
      charsRemoved: removedText.length,
      documentIsEmpty: nextValue.length === 0,
    }
  }
}
