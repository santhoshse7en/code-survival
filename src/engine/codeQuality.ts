import type { editor } from 'monaco-editor'

export type QualityBand = 'healthy' | 'inProgress' | 'noise'

// Deliberately broad and English/ASCII-centric — false negatives here just
// mean "benefit of the doubt"; false positives (scoring real code as noise)
// are the failure mode to avoid.
const CODE_KEYWORDS = [
  'function',
  'const',
  'let',
  'var',
  'if',
  'else',
  'elif',
  'for',
  'while',
  'switch',
  'case',
  'break',
  'continue',
  'def',
  'class',
  'return',
  'import',
  'include',
  'from',
  'public',
  'private',
  'protected',
  'static',
  'void',
  'try',
  'catch',
  'finally',
  'throw',
  'new',
  'delete',
  'this',
  'self',
  'super',
  'extends',
  'implements',
  'interface',
  'struct',
  'enum',
  'package',
  'func',
  'print',
  'println',
  'printf',
  'using',
  'namespace',
  'template',
  'typedef',
  'null',
  'true',
  'false',
  'async',
  'await',
  'yield',
  'console',
  'log',
]

const KEYWORD_PATTERN = new RegExp(`\\b(${CODE_KEYWORDS.join('|')})\\b`, 'i')

// Requires the punctuation to sit in an actual code position, adjacent to
// an identifier — not just present anywhere in the string.
// Call/index patterns deliberately require the bracket to actually close on
// this line — "def add(" would otherwise match the unclosed prefix of
// "def add(a, b):", handing it the same +20 as a complete call and
// overpowering the incompleteness penalty below. An unclosed one is exactly
// the in-progress case that penalty exists to catch.
const CODE_CONSTRUCT_PATTERNS = [
  /[a-zA-Z_$][\w$]*\s*\([^()]*\)/, // function/method call: foo(...)
  /[a-zA-Z_$][\w$]*\.[a-zA-Z_$]/, // member access: foo.bar
  /[a-zA-Z_$][\w$]*\s*\[[^[\]]*\]/, // indexing: foo[...]
  /[a-zA-Z_$][\w$]*\s*[+\-*/%]?=(?!=)\s*\S/, // assignment: foo =, foo +=
  /==|!=|<=|>=|&&|\|\||=>|->|::/, // multi-char operators as whole tokens
  /^[a-zA-Z_$][\w$]*\s*:\s*\S/, // key: value / type annotation / label
]

// Short tokens that are meaningful on their own — someone typing a brace
// or a comment marker and pausing to think is normal, in-progress coding,
// not noise, even though the line is "just punctuation."
const SHORT_CODE_TOKENS = new Set([
  '{',
  '}',
  '(',
  ')',
  '[',
  ']',
  ';',
  ':',
  ',',
  '.',
  '#',
  '//',
  '/*',
  '*/',
  '=',
  '==',
  '===',
  '=>',
  '->',
  '<',
  '>',
  '<=',
  '>=',
  '!',
  '!=',
  '&&',
  '||',
  '+',
  '-',
  '*',
  '/',
  '%',
  '+=',
  '-=',
  '*=',
  '/=',
  "'",
  '"',
  '`',
  '_',
  '@',
])

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u'])

function hasNonAscii(text: string): boolean {
  // eslint-disable-next-line no-control-regex
  return /[^\x00-\x7F]/.test(text)
}

function isAllSameCharacter(text: string): boolean {
  return text.length >= 3 && new Set(text).size === 1
}

function isSingleWordRepeated(text: string): boolean {
  const words = text.split(/\s+/).filter(Boolean)
  return words.length >= 2 && new Set(words).size === 1
}

// A single long token with no code punctuation and no keyword — e.g.
// "asdfasdfasdf". Only fires for genuinely single-token lines; multi-word
// gibberish is caught by the vowel-ratio and punctuation-ratio checks
// below instead.
function isLongNonsenseToken(text: string): boolean {
  const words = text.split(/\s+/).filter(Boolean)
  if (words.length !== 1) return false
  const token = words[0]
  return (
    token.length >= 10 &&
    !/[{}()[\]<>=+\-*/%!&|^~?:;,.#@$'"`\\]/.test(token) &&
    !KEYWORD_PATTERN.test(token)
  )
}

// Real words and identifiers almost always contain some vowels; long runs
// of pure consonants are a decent lightweight proxy for keyboard mashing
// ("ghcggchgv", "jkl;jkl;") without a keyboard-adjacency map.
function looksLikeKeyboardMash(text: string): boolean {
  const letters = text.replace(/[^a-zA-Z]/g, '')
  if (letters.length < 6) return false
  const vowelCount = [...letters.toLowerCase()].filter((char) =>
    VOWELS.has(char),
  ).length
  return vowelCount / letters.length < 0.15
}

// Catches gibberish padded with scattered punctuation that doesn't form a
// real construct (e.g. "./ mn n .\"'. m ?,.'") — real code, even dense
// code like "seen[num] = i", has more letters than punctuation.
function isPunctuationHeavy(text: string): boolean {
  const letters = (text.match(/[a-zA-Z]/g) ?? []).length
  const punctuation = (text.match(/[^a-zA-Z0-9\s]/g) ?? []).length
  return letters > 0 && punctuation > letters
}

// An unclosed ( or [ at the end of a line means "still mid-construct" —
// e.g. "def add(" or "if (". Deliberately excludes { — ending a line with
// an open brace is the normal, complete way to open a block in C-like
// languages ("class Solution {"), not a sign of incompleteness.
function hasUnclosedParenOrBracket(text: string): boolean {
  let balance = 0
  for (const char of text) {
    if (char === '(' || char === '[') balance++
    if (char === ')' || char === ']') balance--
  }
  return balance > 0
}

/**
 * Hidden 0-100 quality score for a line. Never shown to the player
 * directly — only the band it buckets into (getQualityBand). Expressed as
 * a score rather than nested if/else so individual signal weights can be
 * tuned later without touching the rest of the game.
 */
export function computeQualityScore(lineText: string): number {
  const trimmed = lineText.trim()
  let score = 50

  if (KEYWORD_PATTERN.test(trimmed)) score += 30
  if (CODE_CONSTRUCT_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    score += 20
  }

  if (hasUnclosedParenOrBracket(trimmed)) score -= 15
  if (isAllSameCharacter(trimmed)) score -= 30
  if (isSingleWordRepeated(trimmed)) score -= 25
  if (isLongNonsenseToken(trimmed)) score -= 25
  if (looksLikeKeyboardMash(trimmed)) score -= 30
  if (isPunctuationHeavy(trimmed)) score -= 20

  return Math.max(0, Math.min(100, score))
}

const HEALTHY_THRESHOLD = 70
const IN_PROGRESS_THRESHOLD = 40

/**
 * Buckets a line into one of three player-facing bands. Bypass rules run
 * before scoring for cases the point system can't safely judge: empty
 * edits, non-Latin script (no reliable way to classify it here), and bare
 * structural tokens someone just typed mid-thought.
 */
export function getQualityBand(lineText: string): QualityBand {
  const trimmed = lineText.trim()

  if (trimmed.length === 0) return 'inProgress'
  if (hasNonAscii(trimmed)) return 'healthy'
  if (SHORT_CODE_TOKENS.has(trimmed)) return 'inProgress'

  const score = computeQualityScore(trimmed)
  if (score >= HEALTHY_THRESHOLD) return 'healthy'
  if (score >= IN_PROGRESS_THRESHOLD) return 'inProgress'
  return 'noise'
}

/**
 * Decides the quality band for a Monaco content-change event. Deletions
 * and newline insertions are always 'inProgress' (neutral) — normal
 * editing and line navigation shouldn't be scored as either good or bad.
 */
export function getQualityBandForContentChange(
  event: editor.IModelContentChangedEvent,
  currentLineText: string,
): QualityBand {
  const isPureDeletion = event.changes.every((change) => change.text === '')
  if (isPureDeletion) return 'inProgress'

  const insertedNewline = event.changes.some((change) =>
    change.text.includes('\n'),
  )
  if (insertedNewline) return 'inProgress'

  return getQualityBand(currentLineText)
}
