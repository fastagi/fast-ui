'use client'

import { useEffect, useState, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const pad = (n: number) => String(n).padStart(2, '0')

/** 40ms, 4.2s, 48s, 2m 03s, 1h 05m */
export function formatDuration(ms: number): string {
  const safe = Math.max(0, ms)
  if (safe > 0 && safe < 100) return `${Math.ceil(safe)}ms`
  if (safe < 10_000) return `${(Math.floor(safe / 100) / 10).toFixed(1)}s`
  const s = Math.floor(safe / 1000)
  if (s < 60) return `${s}s`
  if (s < 3600) return `${Math.floor(s / 60)}m ${pad(s % 60)}s`
  return `${Math.floor(s / 3600)}h ${pad(Math.floor((s % 3600) / 60))}m`
}

export interface ElapsedProps extends ComponentProps<'span'> {
  /** Start time in epoch milliseconds. */
  since: number
}

/** Counts up once a second. role="timer" keeps screen readers quiet while it ticks. */
export function Elapsed({ since, className, ...props }: ElapsedProps) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [since])
  const seconds = Math.max(0, Math.floor((now - since) / 1000))
  return (
    <span role="timer" suppressHydrationWarning className={cn('tabular-nums', className)} {...props}>
      {seconds < 10 ? `${seconds}s` : formatDuration(seconds * 1000)}
    </span>
  )
}
