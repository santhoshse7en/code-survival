# Code Survival

**Write real code. Lose fake code.**

A browser-only coding game with two modes: **Survival** — keep typing or lose your work — and **Challenge** — solve a timed programming problem before the clock runs out. No backend, no accounts, no install. Everything runs in your browser.

---

## Quick start

```bash
npm install
npm run dev       # local dev server
npm run build     # typecheck + production build
npm run lint      # oxlint
npm run format    # prettier --write
```

Deployable as a static site. GitHub Pages workflow included — see `.github/workflows/deploy.yml` and `vite.config.ts` `base`.

---

## How you play

Every run starts with the **Mission Brief**: pick a mode, pick a difficulty, read the rules, hit **START MISSION**.

### Survival Mode

The arcade loop. A countdown timer watches every keystroke. Write recognizable code and the timer favors you; stall, mash, or go idle and it turns against you — eventually deleting lines from your file.

```
Mission Brief
  ↓
Press any key to begin
  ↓
Type code — quality band sets timer rate
  ↓
Timer hits zero (~150ms freeze beat)
  ↓
Escalating penalty deletes last N lines (permanent)
  ↓
Nothing left to delete on next expiry → GAME OVER
  — or survive long enough → MISSION COMPLETE
```

**Quality bands** (only the band is shown, never a hidden 0–100 score):

| Band | What it means | Timer |
|------|---------------|-------|
| 🟢 Healthy | Keywords, calls, assignments, real structure | Gains time |
| 🟡 In Progress | Normal typing, blanks, `{`, incomplete `if (` | Normal drain |
| 🔴 Noise | Mashing, repeated chars, gibberish | Faster drain |

Idle for ~1s falls back to normal drain. Danger coloring is **proportional** to time remaining (>60% / 30–60% / <30%), not a fixed second count. Penalties escalate (1× → 2× → 4×, cap 8×). Game Over triggers one beat after the file is emptied — you always get one more chance. Winning is **cumulative** across deaths (e.g. `8m 20s / 10m` on the Mission card).

**Survival difficulty presets:**

| Difficulty | Countdown | Lines / penalty | Win goal |
|------------|-----------|-----------------|----------|
| Easy | 8s | 5 | 5 min |
| Normal | 5s | 8 | 10 min |
| Hardcore | 3s | 12 | 15 min |

---

### Challenge Mode

The puzzle loop. A random Python problem, a short read window, then a solve timer. Pass all hidden tests to win.

```
Mission Brief
  ↓
Challenge Brief — read the problem
  ↓
Editor unlocks with starter code
  ↓
Submit → tests run in-browser (Pyodide)
  ↓
All tests pass → CHALLENGE PASSED
  — or time runs out → CHALLENGE FAILED
```

Wrong submits show an error and let you keep trying until time runs out. Retry replays the same problem; **Next Challenge** draws a new one.

**Challenge difficulty presets:**

| Difficulty | Read time | Solve time |
|------------|-----------|------------|
| Easy | 10s | 3 min |
| Medium | 15s | 6 min |
| Hard | 20s | 10 min |

**Current problem bank** (9 Python challenges):

| Easy | Medium | Hard |
|------|--------|------|
| Add Two Numbers | Two Sum | Binary Search |
| Reverse a String | Valid Palindrome | Merge Sorted Lists |
| Count Vowels | Max Subarray Sum | Longest Unique Substring |

---

### Shared rules

- **Direct typing only** — copy, cut, paste, undo, and drag-and-drop are blocked by default.
- **Monaco editor** — one screen: timer, editor, stats. No IDE chrome.
- **Python only** for now (Monaco language registration).

---

## Tech stack

| Layer | Choice |
|-------|--------|
| UI | React 19, TypeScript (strict), Tailwind CSS v4 |
| Build | Vite 8 |
| Editor | Monaco (`@monaco-editor/react`), self-hosted worker |
| State | Zustand (persisted settings/stats) + standalone engine stores |
| Challenge tests | Pyodide (lazy-loaded from CDN on first submit) |
| Lint / format | oxlint, Prettier |

No database. No auth. Settings and stats live in `localStorage` with versioned migrations.

---

## Architecture

```
src/
├── App.tsx                     # Mode routing, editor remount on retry, overlay stack
├── challenges/
│   ├── bank.ts                 # Problem definitions + hidden test scripts
│   └── types.ts
├── components/
│   ├── Editor/                 # Generic Monaco wrapper (uncontrolled defaultValue)
│   ├── Game/                   # Mission Brief, Survival/Challenge overlays, layout
│   ├── Hud/                    # Leaf subscribers (timer, mission, quality, streak…)
│   └── common/
├── engine/                     # Pure logic — no React, no Monaco at runtime
│   ├── timerEngine.ts          # Rate-based countdown (subscribe/getSnapshot)
│   ├── codeQuality.ts          # Heuristic scorer → healthy / inProgress / noise
│   ├── gameState.ts            # Survival run state (session-scoped)
│   ├── challengeStore.ts       # Challenge phases + read/solve timers
│   ├── challengeRunner.ts      # Pyodide test execution
│   ├── editorPenalty.ts        # LastLinesPenalty via model.setValue (non-undoable)
│   └── qualityBandStore.ts
├── hooks/
│   ├── useEditorSurvival.ts    # Monaco ↔ timer ↔ penalty ↔ gameState
│   ├── useChallengeMode.ts     # Monaco mount + submit
│   └── useInputRestrictions.ts # Clipboard/undo blocking
├── stores/
│   ├── settingsStore.ts        # Mode, difficulties, restrictions, theme…
│   └── statsStore.ts           # Personal bests, play stats (partially wired)
└── utils/                      # Constants, presets, time formatting, danger tiers
```

### Design principles

- **Monaco owns the document.** React never holds editor text as state. Retry remounts `CodeEditor` with a fresh `key`.
- **Engines are framework-independent.** `timerEngine`, `gameState`, `challengeStore`, and `qualityBandStore` expose `subscribe()` / `getSnapshot()` for `useSyncExternalStore`. High-frequency ticks re-render only leaf HUD nodes.
- **`CodeEditor` stays generic.** Survival and challenge behavior live in hooks and wrappers around it.
- **Narrow scoring boundary.** `getQualityBandForContentChange(event, line) → band` is the only surface `useEditorSurvival` needs — the heuristic can be swapped without touching the timer or HUD.

---

## What's built

- Full **Survival** loop: quality-scored timer, escalating line deletion, hesitation flash, cumulative win, results screen with run timeline
- Full **Challenge** loop: random problems, read/solve phases, in-browser test validation, pass/fail results
- **Mission Brief** with mode + difficulty picker
- Complete HUD for Survival; challenge header + submit bar for Challenge
- Input restrictions (including undo)
- Persisted settings (mode, difficulties, restrictions)
- GitHub Pages deploy workflow (Node 24)

## What's next

- More challenges and challenge stats/history
- Settings UI beyond the Mission Brief
- Help dialog for deeper mechanics
- Additional languages
- Bundle Pyodide locally for offline challenge validation
- Smarter scoring (Tree-sitter / AST-aware quality bands)
- Shareable run summaries, achievements, leaderboards

---

## Roadmap

| Version | Focus |
|---------|--------|
| **v1.0** | Polish both modes, ship, collect feedback |
| **v1.1** | Syntax-aware quality scoring (Tree-sitter) for Survival |
| **v1.5** | Challenge packs, curated problem sets, structural hints |
| **v2.0** | Sandboxed multi-language execution, test-driven missions at scale, leaderboards |
