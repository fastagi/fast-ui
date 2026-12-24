'use client'

import { useEffect, useState, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function SkeletonBlock({ className, ...props }: ComponentProps<'span'>) {
  return <span className={cn('fu-shimmer block h-3 rounded-[var(--fu-r-control)] bg-[var(--fu-soft)]', className)} {...props} />
}

export interface SkeletonProps extends ComponentProps<'div'> {
  /** Square on the left, for lists of people or agents. */
  avatar?: boolean
  lines?: number
  /** Milliseconds before anything shows, so fast loads do not flash. The space is kept meanwhile. */
  delay?: number
  /** Read by screen readers once it shows. */
  label?: string
}

const widths = ['w-[60%]', 'w-[85%]', 'w-[72%]']

/** Pass SkeletonBlock children for a custom shape instead of avatar and lines. */
export function Skeleton({ avatar = false, lines = 2, delay = 300, label = '加载中', className, children, ...props }: SkeletonProps) {
  const [shown, setShown] = useState(delay <= 0)
  useEffect(() => {
    if (shown) return
    const timer = setTimeout(() => setShown(true), delay)
    return () => clearTimeout(timer)
  }, [shown, delay])
  return (
    <div role="status" data-shown={shown} className={cn('w-full min-w-0', className)} {...props}>
      {shown && <span className="sr-only">{label}</span>}
      <div aria-hidden className={cn('transition-opacity duration-[var(--fu-base)] motion-reduce:transition-none', shown ? 'opacity-100' : 'opacity-0')}>
        {children ?? (
          <div className="flex items-center gap-3">
            {avatar && <SkeletonBlock className="size-7 shrink-0 rounded-[var(--fu-r-control)]" />}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              {Array.from({ length: lines }, (_, i) => <SkeletonBlock key={i} className={widths[i % widths.length]} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
