'use client'

import { Check, ChevronRight, Hourglass, X } from 'lucide-react'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { toneSurface, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export type AwayItemStatus = 'waiting' | 'failed' | 'done'
export interface AwayItem {
  id: string
  title: string
  status: AwayItemStatus
  /** Replaces the status icon, for example a key for a permission request. */
  icon?: ReactNode
}

export interface AwaySummaryProps extends Omit<ComponentProps<'section'>, 'children'> {
  /** How long the person was away, already formatted, for example “2 小时”. */
  duration: string
  items: readonly AwayItem[]
  /** Rows shown before “还有 N 件”. Items waiting on the person are never hidden. */
  limit?: number
  onOpen?: (item: AwayItem) => void
}

const look: Record<AwayItemStatus, { tone: Tone; label: string; icon: ReactNode }> = {
  waiting: { tone: 'attention', label: '等你处理', icon: <Hourglass /> },
  failed: { tone: 'danger', label: '没成功', icon: <X /> },
  done: { tone: 'success', label: '已完成', icon: <Check /> },
}
const order: AwayItemStatus[] = ['waiting', 'failed', 'done']

export function AwaySummary({ duration, items, limit = 5, onOpen, className, ...props }: AwaySummaryProps) {
  const [all, setAll] = useState(false)
  const groups = order.map((status) => items.filter((item) => item.status === status))
  const [waiting, failed, done] = groups.map((group) => group.length)
  const sorted = groups.flat()
  const shown = all ? sorted : sorted.slice(0, Math.max(limit, waiting))
  const headline = [done && `完成 ${done} 件`, failed && `${failed} 件没成功`, waiting && `${waiting} 件在等你`].filter(Boolean).join('，') || '这段时间没有新进展'

  return (
    <section className={cn('w-full min-w-0 rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] px-[var(--fu-pad)] py-4 text-[var(--fu-ink)]', className)} {...props}>
      <div className="text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">你离开了 {duration}</div>
      <h3 className="m-0 mt-0.5 text-[length:var(--fu-text-title)] font-medium leading-5">{headline}</h3>
      {shown.length > 0 && (
        <ul className="m-0 mt-2.5 flex list-none flex-col p-0">
          {shown.map((item) => {
            const { tone, label, icon } = look[item.status]
            const content = (
              <>
                <span aria-hidden className={cn('grid size-5 shrink-0 place-items-center rounded-full [&_svg]:size-3 [&_svg]:stroke-[2.5]', toneSurface[tone])}>{item.icon ?? icon}</span>
                <span className="min-w-0 flex-1 truncate" title={item.title}><span className="sr-only">{label}：</span>{item.title}</span>
              </>
            )
            return (
              <li key={item.id}>
                {onOpen ? (
                  <button type="button" onClick={() => onOpen(item)} className="-mx-2 flex min-h-8 w-[calc(100%+16px)] cursor-pointer items-center gap-2.5 rounded-[var(--fu-r-control)] px-2 text-left text-[length:var(--fu-text)] leading-5 hover:bg-[var(--fu-fill)] focus-visible:outline-2 focus-visible:outline-[var(--fu-focus)] pointer-coarse:min-h-11">
                    {content}
                    <ChevronRight aria-hidden className="size-3.5 shrink-0 text-[var(--fu-ink-3)]" />
                  </button>
                ) : (
                  <div className="flex min-h-8 items-center gap-2.5 text-[length:var(--fu-text)] leading-5">{content}</div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {sorted.length > Math.max(limit, waiting) && (
        <Button variant="ghost" size="sm" aria-expanded={all} className="-ml-3 mt-1" onClick={() => setAll(!all)}>
          {all ? '收起' : `还有 ${sorted.length - shown.length} 件`}
        </Button>
      )}
    </section>
  )
}
