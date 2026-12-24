'use client'

import { Check, Clock, LoaderCircle, Minus, X } from 'lucide-react'
import type { MouseEvent, ReactNode } from 'react'
import { Card, type CardProps } from '@/components/fastui/card'
import { StatusBadge, StatusDot, toneSurface, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export type PullRequestStatus = 'open' | 'merged' | 'closed'
export type PullRequestStopId = 'requirement' | 'run' | 'review' | 'merge'
/** waiting means a person has to act. skipped means it will not happen. */
export type PullRequestStopState = 'pending' | 'active' | 'waiting' | 'done' | 'failed' | 'skipped'

export interface PullRequestStop {
  state: PullRequestStopState
  /** Short fact under the name, such as a duration or "5/5 有证据". */
  detail?: ReactNode
  /** Makes the stop a link. */
  href?: string
}

export interface PullRequestCardProps extends Omit<CardProps, 'title' | 'description' | 'action' | 'footer' | 'selected' | 'padded'> {
  title: string
  status: PullRequestStatus
  number: number
  additions?: number
  deletions?: number
  stops: Record<PullRequestStopId, PullRequestStop>
  /** Called when a stop is opened. Call event.preventDefault() to stop the browser from following href. */
  onOpenStop?: (id: PullRequestStopId, event: MouseEvent<HTMLElement>) => void
  stopLabels?: Partial<Record<PullRequestStopId, string>>
  statusLabel?: string
}

const order: PullRequestStopId[] = ['requirement', 'run', 'review', 'merge']
const names: Record<PullRequestStopId, string> = { requirement: '需求', run: '执行', review: '验收', merge: '合并' }
const statuses: Record<PullRequestStatus, { tone: Tone; label: string }> = {
  open: { tone: 'running', label: '待合并' },
  merged: { tone: 'success', label: '已合并' },
  closed: { tone: 'neutral', label: '已关闭' },
}
const icon = 'size-3 stroke-[3]'
const states: Record<PullRequestStopState, { label: string; surface: string; mark: ReactNode }> = {
  pending: { label: '未开始', surface: toneSurface.neutral, mark: <StatusDot size={6} /> },
  active: { label: '进行中', surface: toneSurface.running, mark: <LoaderCircle aria-hidden className={cn(icon, 'fu-spin')} /> },
  waiting: { label: '等人处理', surface: toneSurface.attention, mark: <Clock aria-hidden className={icon} /> },
  done: { label: '已完成', surface: 'bg-[var(--fu-soft)] text-[var(--fu-on-soft)]', mark: <Check aria-hidden className={icon} /> },
  failed: { label: '未通过', surface: toneSurface.danger, mark: <X aria-hidden className={icon} /> },
  skipped: { label: '不再进行', surface: toneSurface.neutral, mark: <Minus aria-hidden className={icon} /> },
}

export function PullRequestCard({ title, status, number, additions, deletions, stops, onOpenStop, stopLabels, statusLabel, className, children, ...props }: PullRequestCardProps) {
  const { tone, label } = statuses[status]
  const changes = [additions !== undefined && `+${additions.toLocaleString('en-US')}`, deletions !== undefined && `−${deletions.toLocaleString('en-US')}`].filter(Boolean).join(' ')

  return (
    <Card className={cn('w-full p-[var(--fu-pad)]', className)} {...props}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <h3 className="m-0 min-w-0 text-[length:var(--fu-text-title)] font-medium leading-5 [overflow-wrap:anywhere]">{title}</h3>
        <StatusBadge tone={tone} icon={<StatusDot tone={tone} size={6} pulse={false} />}>{statusLabel ?? label}</StatusBadge>
        <span className="ml-auto whitespace-nowrap text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-3)]">#{number}{changes && `，${changes}`}</span>
      </div>

      {/* Runs down the card on phones and across it from the sm breakpoint. */}
      <ol className="m-0 mt-5 list-none p-0 sm:grid sm:grid-cols-4">
        {order.map((id, i) => {
          const stop = stops[id]
          const state = states[stop.state]
          const next = stops[order[i + 1]]
          const reached = next && next.state !== 'pending' && next.state !== 'skipped'
          const content = (
            <>
              <span className={cn('grid size-5 shrink-0 place-items-center rounded-full', state.surface)}>{state.mark}</span>
              <span className="block min-w-0 sm:mt-2.5">
                <span className="block text-[length:var(--fu-text)] font-medium group-hover:underline group-hover:underline-offset-4">{stopLabels?.[id] ?? names[id]}</span>
                {stop.detail && <span className="block text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)] [overflow-wrap:anywhere]">{stop.detail}</span>}
                <span className="sr-only">，{state.label}</span>
              </span>
            </>
          )
          const layout = 'relative flex min-h-11 w-full gap-3 rounded-[var(--fu-r-control)] text-left text-[var(--fu-ink)] sm:block sm:pr-2.5'
          const open = cn(layout, 'group cursor-pointer no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--fu-focus)]')
          return (
            <li key={id} className="relative pb-4 last:pb-0 sm:pb-0">
              {next && <span aria-hidden className={cn('absolute bottom-0 left-2.5 top-6 w-px sm:bottom-auto sm:left-[26px] sm:right-1.5 sm:top-2.5 sm:h-px sm:w-auto', reached ? 'bg-[var(--fu-meter)]' : 'bg-[var(--fu-line)]')} />}
              {stop.href ? (
                <a href={stop.href} onClick={(event) => onOpenStop?.(id, event)} className={open}>{content}</a>
              ) : onOpenStop ? (
                <button type="button" onClick={(event) => onOpenStop(id, event)} className={cn(open, 'border-0 bg-transparent p-0')}>{content}</button>
              ) : (
                <div className={layout}>{content}</div>
              )}
            </li>
          )
        })}
      </ol>
      {children}
    </Card>
  )
}
