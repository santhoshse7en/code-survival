import type { ReactNode } from 'react'
import { useSyncExternalStore } from 'react'
import { timerEngine } from '../../engine/timerEngine'
import { getDangerLevel, type DangerLevel } from '../../utils/dangerLevel'

interface EditorFrameProps {
  children: ReactNode
}

const FRAME_STYLES: Record<DangerLevel, string> = {
  safe: 'border-accent focus-within:shadow-[0_0_16px_rgba(6,182,212,0.28)]',
  warning:
    'border-[#eab308] focus-within:shadow-[0_0_15px_rgba(234,179,8,0.22)]',
  danger:
    'border-[#ef4444] focus-within:shadow-[0_0_17px_rgba(239,68,68,0.32)] animate-danger-pulse',
}

/**
 * Wraps CodeEditor with the danger-tier border/glow. Kept as a separate
 * component rather than baked into CodeEditor itself — CodeEditor stays a
 * generic, reusable Monaco wrapper with no knowledge of survival mechanics;
 * this is the game-specific layer around it.
 */
export function EditorFrame({ children }: EditorFrameProps) {
  const snapshot = useSyncExternalStore(
    timerEngine.subscribe,
    timerEngine.getSnapshot,
  )
  const level = getDangerLevel(snapshot.remainingMs, snapshot.durationMs)

  return (
    <div
      className={`relative h-full w-full rounded-xl border-2 bg-black/20 p-1 transition-colors duration-500 ${FRAME_STYLES[level]}`}
    >
      {children}
    </div>
  )
}
