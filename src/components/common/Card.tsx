import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
}

/** Subtle glass panel — rgba(255,255,255,.03) background, hairline border. */
export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm ${className}`}
    >
      {children}
    </div>
  )
}
