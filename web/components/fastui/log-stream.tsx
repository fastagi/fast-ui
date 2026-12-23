'use client'

import { ArrowDown } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { cn } from '@/lib/utils'

export type LogLevel = 'info' | 'command' | 'success' | 'warning' | 'error'

export interface LogLine {
  /** Stable and unique, so old lines can be dropped from the top. */
  id: string | number
  text: string
  /** Sets the mark in front and the color. Do not repeat the mark in text. */
  level?: LogLevel
}

export interface LogStreamProps extends Omit<ComponentProps<'div'>, 'children'> {
  lines: LogLine[]
  /** More lines may come. Shows a caret at the end. */
  live?: boolean
  /** Maximum height in px. */
  height?: number
  /** Name for screen readers. */
  label?: string
  emptyText?: ReactNode
}

const levels: Record<LogLevel, { mark: string; className?: string; spoken?: string }> = {
  info: { mark: '' },
  command: { mark: '$' },
  success: { mark: '✓' },
  warning: { mark: '!', className: 'text-[var(--fu-warning-fg)]', spoken: '警告：' },
  error: { mark: '✗', className: 'text-[var(--fu-danger-fg)]', spoken: '错误：' },
}
/** Distance from the bottom, in px, that still counts as reading the latest line. */
const NEAR = 8

export function LogStream({ lines, live = false, height = 260, label = '运行日志', emptyText, className, ...props }: LogStreamProps) {
  const boxRef = useRef<HTMLDivElement>(null)
  const pinnedHeight = useRef(0)
  const [following, setFollowing] = useState(true)
  const [seenId, setSeenId] = useState<LogLine['id']>()
  const lastId = lines.at(-1)?.id
  const unread = following ? 0 : lines.length - 1 - lines.findLastIndex((line) => line.id === seenId)
  const lastError = lines.findLast((line) => line.level === 'error')

  const leaveTail = () => {
    setFollowing(false)
    setSeenId(lastId)
  }
  const toLatest = () => {
    const box = boxRef.current
    if (!box) return
    box.scrollTop = box.scrollHeight
    pinnedHeight.current = box.scrollHeight
    setFollowing(true)
  }

  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box || !following) return
    // A line can arrive before the browser reports that the reader scrolled up.
    // Compare with the height we last pinned to, not only with the new one.
    const bottom = box.scrollTop + box.clientHeight
    if (pinnedHeight.current && bottom < Math.min(pinnedHeight.current, box.scrollHeight) - NEAR) return leaveTail()
    box.scrollTop = box.scrollHeight
    pinnedHeight.current = box.scrollHeight
  }, [lines, height, following])

  return (
    <div className={cn('relative w-full overflow-hidden rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] text-[var(--fu-ink)]', className)} {...props}>
      <div
        ref={boxRef}
        role="log"
        aria-label={label}
        // Reading every line aloud would drown everything else. Errors are announced below.
        aria-live="off"
        tabIndex={0}
        onScroll={(e) => {
          const box = e.currentTarget
          const atEnd = box.scrollHeight - box.scrollTop - box.clientHeight <= NEAR
          if (atEnd && !following) {
            pinnedHeight.current = box.scrollHeight
            setFollowing(true)
          }
          if (!atEnd && following) leaveTail()
        }}
        style={{ maxHeight: height }}
        className={cn('overflow-y-auto overscroll-contain [scrollbar-color:var(--fu-line)_transparent] [scrollbar-width:thin] px-[var(--fu-pad)] py-4 font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)] leading-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--fu-focus)]', following && '[overflow-anchor:none]')}
      >
        {lines.map((line) => {
          const level = levels[line.level ?? 'info']
          return (
            <div key={line.id} className={cn('flex', level.className)}>
              <span aria-hidden className="w-[2ch] shrink-0 select-none">{level.mark}</span>
              <span className="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
                {level.spoken && <span className="sr-only">{level.spoken}</span>}
                {line.text}
              </span>
            </div>
          )
        })}
        {!lines.length && <div className="font-[family-name:var(--fu-sans)] text-[length:var(--fu-text)] text-[var(--fu-ink-2)]">{emptyText ?? (live ? '等第一行日志。' : '这次运行没有日志。')}</div>}
        {live && <span aria-hidden className="fu-caret ml-[2ch] inline-block h-4 w-[7px] translate-y-[3px] bg-[var(--fu-ink-3)]" />}
      </div>
      <span role="status" className="sr-only">{live && lastError ? `日志出错：${lastError.text}` : ''}</span>
      {!following && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <Button
            variant="outline"
            size="sm"
            className="fu-in pointer-events-auto tabular-nums shadow-[inset_0_0_0_1px_var(--fu-line),0_4px_12px_rgb(0_0_0/0.12)]"
            icon={<ArrowDown aria-hidden className="size-3.5" />}
            onClick={() => {
              toLatest()
              boxRef.current?.focus({ preventScroll: true })
            }}
          >
            {unread > 0 ? `跳到最新，多了 ${unread > 999 ? '999+' : unread} 行` : '跳到最新'}
          </Button>
        </div>
      )}
    </div>
  )
}
