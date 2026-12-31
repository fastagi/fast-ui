'use client'

import { OrbMark } from '@/components/fastui/motion-signals'
import { Check, LoaderCircle, X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { Elapsed, formatDuration } from '@/components/fastui/elapsed'
import { StatusDot } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export type ThinkingState = 'working' | 'slow' | 'waiting' | 'done' | 'failed'

export interface ThinkingIndicatorProps extends Omit<ComponentProps<'div'>, 'children'> {
  state?: ThinkingState
  /** The concrete thing happening now. Change it as the agent moves on and the new words slide in. */
  label: string
  /** Epoch milliseconds. Live timer for working, slow and waiting. */
  startedAt?: number
  /** Total time, for done and failed. */
  durationMs?: number
  /** A small button or link, for example to the thing that is waiting. */
  action?: ReactNode
}

const icons: Record<ThinkingState, ReactNode> = {
  working: <span className="fu-orb-small"><OrbMark mode="thinking" /></span>,
  slow: <LoaderCircle aria-hidden className="fu-spin size-4 shrink-0 text-[var(--fu-warning-fg)]" />,
  waiting: <StatusDot tone="attention" className="fu-pop mx-1" />,
  done: <Check aria-hidden className="fu-draw size-4 shrink-0 text-[var(--fu-success-fg)]" />,
  failed: <X aria-hidden className="fu-pop size-4 shrink-0 text-[var(--fu-danger-fg)]" />,
}

export function ThinkingIndicator({ state = 'working', label, startedAt, durationMs, action, className, ...props }: ThinkingIndicatorProps) {
  const over = state === 'done' || state === 'failed'
  const time = over ? durationMs !== undefined && formatDuration(durationMs) : startedAt !== undefined && <Elapsed since={startedAt} />
  return (
    <div data-state={state} className={cn('inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-[var(--fu-r-control)] [box-shadow:var(--fu-shadow)] bg-[var(--fu-surface)] py-1 pl-2 pr-2.5 text-[length:var(--fu-text)] font-medium leading-5 text-[var(--fu-ink-2)]', action && 'pr-1', className)} {...props}>
      {icons[state]}
      {/* The timer stays outside so it is not read out every second. */}
      <span role="status" className="min-w-0 break-words"><span key={label} className="fu-in inline-block"><span className={state === 'working' ? 'fu-glint' : undefined}>{label}</span></span></span>
      {time && <span className="shrink-0 text-[length:var(--fu-text-2)] font-normal tabular-nums text-[var(--fu-ink-3)]">{time}</span>}
      {action}
    </div>
  )
}
