interface BlockedActionToastProps {
  message: string | null
}

/** Brief overlay so a blocked copy/paste/cut/drop doesn't look like a bug. */
export function BlockedActionToast({ message }: BlockedActionToastProps) {
  if (!message) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 top-6 z-50 flex justify-center">
      <div className="rounded-md border border-white/10 bg-neutral-900/95 px-4 py-2 text-sm text-neutral-200 shadow-lg">
        {message}
      </div>
    </div>
  )
}
