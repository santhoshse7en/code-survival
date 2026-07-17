import { TimerReadout, SurvivalStatusBadge } from '../Hud'

export function GameHeader() {
  return (
    <header className="flex flex-col items-center gap-1 px-4 pt-3 pb-1 text-center">
      <div className="flex items-center gap-3">
        <h1 className="text-xs font-semibold tracking-[0.3em] text-neutral-500">
          CODE SURVIVAL
        </h1>
        <SurvivalStatusBadge />
      </div>

      <TimerReadout />
      <p className="text-accent -mt-1 text-sm font-light tracking-wide">
        ⚠ Keep Typing
      </p>
    </header>
  )
}
