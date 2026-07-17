# Code Survival

Write real code. Lose fake code. A browser-only survival typing game — write recognizable code and the timer favors you; stall, mash the keyboard, or stop and it turns against you — and eventually kills the run. No backend, no accounts — everything lives in your browser.

## The game loop

```
Mission Brief (rules + difficulty)
  ↓
Press any key to begin
  ↓
Type code
  ↓
Quality band decides the timer's rate (gains, holds, or drains faster)
  ↓
Timer hits zero (frozen ~150ms first — the loss lands as a beat, not a flip)
  ↓
Escalating penalty deletes the last N lines (permanently — not undoable)
  ↓
Nothing left to delete on the next expiry
  ↓
GAME OVER — or keep surviving toward the win goal
```

- The screen is one thing: a timer, a Monaco editor, a footer of stats. No sidebar, no explorer, no IDE chrome.
- **Mission Brief first.** Before the run starts, a full-screen briefing explains the rules in scannable form and lets you pick a difficulty (Easy / Normal / Hardcore). Only after you hit **START MISSION** does the "press any key to survive" gate appear.
- The countdown doesn't start until you actually type — the start screen holds it off so the first few seconds aren't spent staring at a running clock.
- Every keystroke is scored by a lightweight heuristic and bucketed into one of three quality bands:
  - 🟢 **Healthy** — recognizable code (keywords, calls, assignments, balanced structure) → the timer gains time.
  - 🟡 **In Progress** — empty edits, deletions, bare punctuation (`{`, `//`, `)`), incomplete constructs (`if (`, `def add(`) → the timer counts down normally. Nothing is punished here; this is what ordinary typing looks like.
  - 🔴 **Noise** — repeated characters, keyboard mashing, punctuation-heavy gibberish → the timer drains faster.
- The hidden 0–100 score behind each band is never shown to the player — only the band, so the feedback stays legible instead of inviting "why did I get 63?"
- Going idle (no keystrokes for ~1s) falls back to the normal rate, so a single good line typed once can't bank an indefinite bonus.
- **Danger coloring is proportional, not absolute.** Safe/Warning/Danger are based on percentage of time remaining (>60% / 30–60% / <30%) relative to your configured countdown, so a 3-second countdown and a 15-second one feel equally "safe" at the same ratio, instead of the short one starting in danger by default.
- **Loss escalates.** Each consecutive expiry deletes more than the last: your configured line count, then double, then quadruple, capping at 8× — past that point the exact number stops meaning anything, since the file's usually too short for it to matter.
- **Game Over is forgiving by one beat.** It triggers on the expiry that finds *nothing left to delete*, not the one that empties the file — you always get one more life after hitting zero.
- **Winning is cumulative, not a single perfect streak.** Survive a total goal time across the whole run, deaths included — recovering after a bad stretch still counts toward the goal, shown live as a Mission progress card (e.g. `8m 20s / 10m`).
- A brief "YOU HESITATED −N LINES" flash marks every real deletion; a full results screen (personal best front and center, this run's time, lines lost, near-deaths, and a run timeline once there are 3+ deletions) appears on Game Over or Mission Complete, with Retry.
- Copy, cut, paste, undo, and drag-and-drop are blocked by default — the only accepted input is typing directly into the editor. Each restriction is independently configurable in the settings store (no UI for it yet).

## Difficulty

Pick a preset on the Mission Brief before starting. Each sets the per-life countdown, lines deleted per penalty, and cumulative win goal.

| Difficulty | Countdown | Lines per penalty | Win goal |
|------------|-----------|-------------------|----------|
| **Easy**   | 8s        | 5                 | 5 min    |
| **Normal** | 5s        | 8                 | 10 min   |
| **Hardcore** | 3s      | 12                | 15 min   |

The choice is persisted in settings and applied when you hit **START MISSION**.

## Tech stack

- React 19 + TypeScript, strict mode, no `any`
- Vite 8 + Tailwind CSS v4
- Monaco Editor (`@monaco-editor/react`), self-hosted — not loaded from a CDN, and only the languages actually in use are bundled
- Zustand for persisted state (`localStorage`, versioned keys)
- `oxlint` + Prettier

No backend, no database, no auth. Deployable as a static site — GitHub Pages workflow included (see `.github/workflows/deploy.yml` and `vite.config.ts`'s `base`).

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # typecheck + production build
npm run lint      # oxlint
npm run format    # prettier --write
```

## Architecture

```
src/
├── App.tsx                    # owns settings-driven state, wires the mount hooks
│                               # together, drives Retry (remounts CodeEditor via key)
├── components/
│   ├── Editor/                 # CodeEditor — a generic, reusable Monaco wrapper.
│   │                           # Knows nothing about survival mechanics; self-hosts
│   │                           # Monaco (monacoEnvironment.ts) instead of using the
│   │                           # default CDN loader.
│   ├── Game/                   # Game-specific composition: GameScreen (layout),
│   │                           # GameHeader, GameFooter, EditorFrame (the
│   │                           # danger-tier border/glow around CodeEditor),
│   │                           # InstructionsOverlay (pre-run Mission Brief +
│   │                           # difficulty picker), StartScreen (post-brief
│   │                           # "press any key" gate), LanguageSelect
│   │                           # (fixed top-right), HesitationOverlay (deletion
│   │                           # flash), ResultsOverlay + RunTimeline (Game Over /
│   │                           # Mission Complete + Retry)
│   ├── Hud/                    # Small, independently-subscribing display components
│   │                           # (TimerReadout, MissionProgress, StreakReadout,
│   │                           # QualityBadge, SurvivalStatusBadge, DestroyedCount,
│   │                           # BlockedActionToast) — each reads directly from an
│   │                           # engine store via useSyncExternalStore, so only
│   │                           # that one node re-renders on every tick, not the
│   │                           # whole app
│   └── common/                  # Card, and other framework-agnostic primitives
├── engine/                      # Pure logic, no React, no Monaco imports at runtime
│   ├── timerEngine.ts           # Standalone external store. Rate-based countdown:
│   │                           # each tick integrates remainingMs += rate * elapsed,
│   │                           # clamped to [0, durationMs]. A caller can push time
│   │                           # up, hold it steady, or drain it faster than real
│   │                           # time — the engine has no opinion on what a rate means.
│   ├── codeQuality.ts           # The hidden 0–100 scorer + healthy/inProgress/noise
│   │                           # bucketing described above
│   ├── qualityBandStore.ts      # Tiny external store for the current band, kept
│   │                           # separate so timerEngine stays fully generic
│   ├── editorPenalty.ts         # LastLinesPenalty — deletes the last N lines via
│   │                           # model.setValue() (not executeEdits), which resets
│   │                           # Monaco's undo stack instead of being undoable.
│   │                           # Reports documentIsEmpty separately from
│   │                           # linesRemoved, so "nothing left to delete" (Game
│   │                           # Over) is unambiguous from "penalty disabled".
│   └── gameState.ts             # Session-scoped run state — status
│                               # (ready/playing/gameOver/won), escalation level,
│                               # lines destroyed, cumulative survived time,
│                               # deletion history with timestamps (for the run
│                               # timeline). Reset on Retry; never persisted.
├── hooks/
│   ├── useEditorSurvival.ts     # The only place Monaco, timerEngine, the penalty
│   │                           # strategy, and gameState touch each other. Also
│   │                           # records the two statsStore fields this mechanic
│   │                           # produces (bestStreakMs, longestSurvivalMs).
│   └── useInputRestrictions.ts # Copy/cut/paste/undo/drag-drop blocking. Primary
│                               # defense is Monaco's own public API
│                               # (addCommand keybinding overrides, the
│                               # dragAndDrop option); DOM-level listeners are
│                               # kept only as a fallback for paths Monaco's
│                               # command layer doesn't cover
├── stores/                      # Zustand + persist, versioned localStorage keys
│   ├── settingsStore.ts         # countdownMs, linesToDelete, survivalGoalMs,
│   │                           # difficulty (easy/normal/hardcore), language,
│   │                           # theme, readOnly, paused,
│   │                           # disableCopy/Paste/Cut/DragDrop/Undo
│   └── statsStore.ts             # sessionsPlayed, totalKeystrokes, totalDeletions,
│                               # totalLinesLost, longestSurvivalMs (personal
│                               # best), bestStreakMs, totalPlayTimeMs,
│                               # lastPlayedAt — only the two starred fields are
│                               # wired up to real gameplay so far
└── utils/                       # constants (defaults, difficulty presets),
                                  # time/timeline formatting, danger-tier
                                  # percentage thresholds
```

### Design principles this codebase follows

- **Monaco owns the document.** React never holds editor text as state — `CodeEditor` takes `defaultValue` (uncontrolled), not a controlled `value`. Retry resets content by remounting the component (a fresh `key`), not by imperatively poking the model.
- **The timer engine is framework-independent.** No React, no Zustand, no Monaco imports — a plain module with `subscribe()`/`getSnapshot()`, consumable via `useSyncExternalStore`. `gameState` and `qualityBandStore` follow the same shape, kept as separate small stores rather than folded into `timerEngine`, so the engine stays a generic rate-based countdown with no opinion on what a rate or a band means.
- **High-frequency state stays isolated.** Anything that changes every animation frame (the timer, the mission progress bar) is read by a small leaf component that subscribes directly to the engine store, not threaded through props from a parent that re-renders the whole tree. The win-condition check is a raw `timerEngine.subscribe()` callback, not a React hook, for the same reason — it runs every tick but only ever causes a re-render on the rare frame the goal is actually crossed.
- **`CodeEditor` stays generic.** Game-specific behavior (the danger-tier border, input restrictions, survival wiring, results overlays) lives in wrapper components and hooks around it, never inside it — it's meant to be reusable outside this project.

## What's built vs. what's next

Built: the full survival loop (quality-scored timer, Mission Brief with difficulty presets, post-brief start gate, escalating non-undoable line-deletion penalty with a freeze beat before it lands, Game Over, cumulative win condition, Retry), input restrictions (including undo), the complete HUD (timer, proportional danger-tier coloring, goal-tied mission progress, streak, quality/survival badges, deletion counter), a results screen with personal-best hierarchy, near-death tracking, and a run timeline, a deletion-moment animation, and persisted settings/stats scaffolding.

### Roadmap

The scoring mechanism (currently a regex/keyword heuristic in `codeQuality.ts`) is deliberately kept behind a narrow interface — `getQualityBandForContentChange(event, line) → band`, consumed only by `useEditorSurvival` to set a rate. That boundary is what makes the phases below swap-in upgrades rather than rewrites: the timer, HUD, and game-state machine don't know or care how a band gets decided.

- **v1.0 — Launch.** Polish the current experience, ship survival mode as-is, collect real player feedback before committing to anything below.
- **v1.1 — Smart scoring.** Replace the regex heuristic with a real parser (Tree-sitter) for syntax-aware validation — still no code execution, no sandbox. Reward actual AST signals (functions, loops, conditionals completed) instead of pattern-matching text.
- **v1.5 — Challenge packs.** Built-in prompts with starter templates and difficulty levels. Parser can confirm structural progress (a function exists, a loop exists); still no execution.
- **v2.0 — Compiler mode.** Sandboxed execution, hidden tests, "mission complete" by passing tests instead of surviving a clock, leaderboards. This is the one phase with real infrastructure cost (a Python runtime or backend sandbox, security, timeouts) and is explicitly gated on v1.0 proving people want to play this at all.

Also not built yet, no particular phase assigned: a settings UI (the store exists, no panel to edit it beyond the Mission Brief difficulty picker), a stats UI beyond the results screen, additional languages beyond Python, achievements, run history beyond one results screen, shareable run summaries, and a Help dialog for deeper mechanics.
