'use client'

import type { ComponentProps, MouseEvent } from 'react'
import { cn } from '@/lib/utils'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { StatusBadge, type Tone } from '@/components/fastui/status'

export type TaskStatus = 'queued' | 'running' | 'waiting' | 'succeeded' | 'failed' | 'paused' | 'cancelled'

export const taskStatuses: Record<TaskStatus, { tone: Tone; label: string }> = {
  queued: { tone: 'neutral', label: '排队中' },
  running: { tone: 'running', label: '运行中' },
  waiting: { tone: 'attention', label: '等你处理' },
  succeeded: { tone: 'success', label: '已完成' },
  failed: { tone: 'danger', label: '失败' },
  paused: { tone: 'neutral', label: '已暂停' },
  cancelled: { tone: 'neutral', label: '已取消' },
}

export interface TaskCardProps extends Omit<ComponentProps<'article'>, 'title'> {
  title: string
  status: TaskStatus
  /** Replaces the built-in word. The color still follows status. */
  statusLabel?: string
  /** Leave out when nobody has picked the task up yet. */
  agent?: { name: string; initial?: string; src?: string }
  /** One quiet fact, such as a project or a time. */
  meta?: string
  /** card for a board column, row for a list. */
  layout?: 'card' | 'row'
  /** Makes the whole card a link. */
  href?: string
  /** Makes the whole card clickable. With href it runs on the link's click. */
  onOpen?: (event: MouseEvent<HTMLElement>) => void
}

// The stretched ::after makes the whole card the target while the title stays the only tab stop.
const openClass = 'cursor-pointer text-left [overflow-wrap:anywhere] after:absolute after:inset-0 after:rounded-[var(--fu-r-card)] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--fu-focus)]'

export function TaskCard({ title, status, statusLabel, agent, meta, layout = 'card', href, onOpen, className, ...props }: TaskCardProps) {
  const { tone, label } = taskStatuses[status]
  const row = layout === 'row'
  return (
    <article
      className={cn(
        'relative w-full min-w-0 rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] text-[var(--fu-ink)]',
        (href || onOpen) && 'transition-[color,background-color,box-shadow] duration-[var(--fu-fast)] hover:bg-[var(--fu-selected)] hover:[box-shadow:var(--fu-shadow-card-hover)] motion-reduce:transition-none',
        row ? 'flex flex-wrap items-center gap-x-4 gap-y-2 px-[var(--fu-pad)] py-3' : 'px-[var(--fu-pad)] py-3.5',
        className,
      )}
      {...props}
    >
      <div className={cn('min-w-0', row && 'flex-[1_1_200px]')}>
        <h3 className="text-[length:var(--fu-text)] font-medium leading-5 [overflow-wrap:anywhere]">
          {href ? <a href={href} onClick={onOpen} className={openClass}>{title}</a>
            : onOpen ? <button type="button" onClick={onOpen} className={openClass}>{title}</button>
            : title}
        </h3>
        {meta && <p className="mt-0.5 truncate text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{meta}</p>}
      </div>
      <div className={cn('flex min-w-0 items-center gap-2 text-[length:var(--fu-text-2)] leading-5', row ? 'max-w-full flex-[0_1_auto]' : 'mt-3')}>
        {agent ? (
          <>
            <AgentAvatar {...agent} size={20} aria-hidden />
            <span className="min-w-0 truncate">{agent.name}</span>
          </>
        ) : (
          <span className="text-[var(--fu-ink-2)]">还没分配</span>
        )}
        <StatusBadge tone={tone} className={cn('shrink-0', row ? 'ml-2' : 'ml-auto')}>{statusLabel ?? label}</StatusBadge>
      </div>
    </article>
  )
}
