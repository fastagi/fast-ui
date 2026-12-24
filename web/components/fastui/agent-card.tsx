'use client'

import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { CapacitySlots } from '@/components/fastui/capacity-bar'
import { Card, type CardProps } from '@/components/fastui/card'
import { StatusBadge, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

/** waiting means a person must act before the agent can go on. */
export type AgentState = 'idle' | 'working' | 'waiting' | 'offline'

const states: Record<AgentState, { tone: Tone; label: string; empty: string }> = {
  idle: { tone: 'neutral', label: '空闲', empty: '现在没有任务' },
  working: { tone: 'running', label: '工作中', empty: '正在做任务' },
  waiting: { tone: 'attention', label: '等你处理', empty: '有事在等你' },
  offline: { tone: 'neutral', label: '离线', empty: '设备没连上，接不了任务' },
}

export interface AgentCardProps extends Omit<CardProps, 'role' | 'title' | 'description' | 'action' | 'footer' | 'padded' | 'children'> {
  name: string
  /** What it is good at, in a few words. */
  role?: ReactNode
  status: AgentState
  statusLabel?: string
  /** What it is doing, or what it needs from a person. */
  task?: ReactNode
  /** Tasks running now. */
  used: number
  /** Tasks it can run at once. */
  capacity: number
  /** Picture instead of the generated mark. */
  avatarSrc?: string
  /** Turns the task line into a button. Pass it whenever status is waiting. */
  onOpenTask?: () => void
}

export function AgentCard({ name, role, status, statusLabel, task, used, capacity, avatarSrc, onOpenTask, className, ...props }: AgentCardProps) {
  const state = states[status]
  const line = task || state.empty
  return (
    <Card className={cn('w-full min-w-0', className)} {...props}>
      <div className="flex items-center gap-3 text-[length:var(--fu-text)] leading-5">
        <AgentAvatar aria-hidden name={name} src={avatarSrc} size={36} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium" title={name}>{name}</div>
          {role && <div className="truncate text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{role}</div>}
        </div>
        <StatusBadge aria-live="polite" tone={state.tone}>{statusLabel ?? state.label}</StatusBadge>
      </div>
      <div className="mb-2 mt-4 flex min-h-5 items-center gap-3 text-[length:var(--fu-text)] leading-5">
        {onOpenTask ? (
          <button type="button" onClick={onOpenTask} className="-my-1 inline-flex min-w-0 cursor-pointer items-center gap-0.5 rounded-[var(--fu-r-control)] py-1 text-left hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)] pointer-coarse:min-h-11">
            <span className="truncate">{line}</span>
            <ChevronRight aria-hidden className="size-3.5 shrink-0 text-[var(--fu-ink-3)]" />
          </button>
        ) : (
          <span className="min-w-0 truncate">{line}</span>
        )}
        <span className={cn('ml-auto shrink-0 text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-3)]', used > capacity && 'text-[var(--fu-warning-fg)]')}>
          {capacity === 0 && used === 0 ? '不接任务' : `${used}/${capacity} 个任务`}
          {used > capacity && `，超出 ${used - capacity} 个`}
        </span>
      </div>
      <CapacitySlots used={used} capacity={capacity} />
    </Card>
  )
}
