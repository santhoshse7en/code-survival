import { Card } from '../common/Card'
import { MissionProgress, StreakReadout, DestroyedCount } from '../Hud'

export function GameFooter() {
  return (
    <footer className="grid grid-cols-3 gap-4 px-4 py-4">
      <Card className="text-center">
        <p className="text-xs uppercase tracking-widest text-neutral-500">
          🎯 Mission
        </p>
        <div className="mt-2">
          <MissionProgress />
        </div>
      </Card>
      <Card className="text-center">
        <p className="text-xs uppercase tracking-widest text-neutral-500">
          🔥 Streak
        </p>
        <div className="mt-2">
          <StreakReadout />
        </div>
      </Card>
      <Card className="text-center">
        <p className="text-xs uppercase tracking-widest text-neutral-500">
          ☠ Lines Lost
        </p>
        <DestroyedCount />
      </Card>
    </footer>
  )
}
