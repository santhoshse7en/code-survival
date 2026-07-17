import type { PyodideInterface } from 'pyodide'
import type { Challenge } from '../challenges/types'

export interface ChallengeValidationResult {
  passed: boolean
  error: string | null
}

let pyodidePromise: Promise<PyodideInterface> | null = null

async function getPyodide(): Promise<PyodideInterface> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const { loadPyodide } = await import('pyodide')
      return loadPyodide({
        indexURL: `${import.meta.env.BASE_URL}pyodide/`,
      })
    })()
  }
  return pyodidePromise
}

/**
 * Wraps bare `assert expr` lines so failures name the test instead of
 * raising a message-less AssertionError.
 */
function buildValidationScript(
  sourceCode: string,
  testScript: string,
): string {
  const testLines = testScript
    .trim()
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  const wrappedTests = testLines
    .map((line, index) => {
      const testNum = index + 1
      if (!line.startsWith('assert ')) {
        return line
      }
      const expr = line.slice('assert '.length).trim()
      const label = JSON.stringify(`Test ${testNum}: ${expr}`)
      const exprLabel = expr.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
      return `
try:
    if not (${expr}):
        __failures.append(${label})
except Exception as e:
    __failures.append(f"Test ${testNum} error (${exprLabel}): {type(e).__name__}: {e}")`.trim()
    })
    .join('\n')

  return `${sourceCode.trim()}

__failures = []
${wrappedTests}
if __failures:
    raise AssertionError("\\n".join(__failures))
`
}

function formatPythonError(error: unknown): string {
  const message =
    error instanceof Error
      ? error.message.replace(/^PythonError:\s*/i, '').trim()
      : String(error)

  // Pyodide often puts the full traceback in message — keep the useful tail.
  const lines = message.split('\n').map((line) => line.trim()).filter(Boolean)

  const failureLine = lines.find(
    (line) =>
      line.startsWith('Test ') ||
      line.startsWith('AssertionError:') ||
      line.includes('expected') ||
      line.includes('Error:'),
  )
  if (failureLine) {
    return failureLine.replace(/^AssertionError:\s*/, '')
  }

  // Bare "AssertionError" with no detail — give a helpful default.
  if (lines.length <= 1 && /^AssertionError$/i.test(message)) {
    return 'One or more tests failed. Check your function returns the correct value for every case.'
  }

  // Syntax / name errors — last non-empty line is usually clearest.
  const lastLine = lines.at(-1)
  if (lastLine && lastLine !== 'AssertionError') {
    return lastLine
  }

  return message || 'Tests failed.'
}

/**
 * Runs the player's Python against hidden tests via Pyodide (lazy-loaded
 * on first submit). No backend — execution stays in the browser.
 */
export async function validateChallengeSolution(
  challenge: Challenge,
  sourceCode: string,
): Promise<ChallengeValidationResult> {
  try {
    const pyodide = await getPyodide()
    const script = buildValidationScript(sourceCode, challenge.testScript)
    await pyodide.runPythonAsync(script)
    return { passed: true, error: null }
  } catch (error) {
    return {
      passed: false,
      error: formatPythonError(error),
    }
  }
}
