import type { ReactNode } from 'react'

interface GameScreenProps {
  header: ReactNode
  footer: ReactNode
  children: ReactNode
}

/**
 * Single-screen game layout: header / editor / footer stacked in a wide
 * centered column. No sidebar, no chrome, no dividers — the EditorFrame's
 * own border and the footer's cards already separate the sections, so
 * hairlines on top of that would just be clutter.
 */
export function GameScreen({ header, footer, children }: GameScreenProps) {
  return (
    <div className="bg-grid-animated flex h-full flex-col items-center text-neutral-100">
      <div className="flex h-full w-[80%] max-w-[1400px] flex-col">
        {header}
        <div className="min-h-0 flex-1 px-2 pb-4">{children}</div>
        {footer}
      </div>
    </div>
  )
}
