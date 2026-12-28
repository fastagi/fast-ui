'use client'

import { Laptop } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { CapacitySlots } from '@/components/fastui/capacity-bar'
import { StatusBadge, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export type DeviceState = 'online' | 'busy' | 'stale' | 'offline' | 'revoked'

const states: Record<DeviceState, { tone: Tone; label: string; action?: string }> = {
  online: { tone: 'success', label: '在线' },
  busy: { tone: 'running', label: '繁忙' },
  stale: { tone: 'warning', label: '失去连接', action: '换设备' },
  offline: { tone: 'neutral', label: '离线', action: '怎么唤醒' },
  revoked: { tone: 'danger', label: '已撤销', action: '重新配对' },
}

export interface DeviceStatusProps extends Omit<ComponentProps<'div'>, 'children'> {
  name: string
  status: DeviceState
  /** Last heartbeat: Date, epoch ms or ISO string. Shown when stale or offline and kept up to date. */
  lastSeen?: Date | number | string
  /** Current task, shown when busy. */
  task?: ReactNode
  /** Tasks it can still take, shown when online. */
  freeSlots?: number
  /** Tasks running now. With capacity, adds a small load bar when online or busy. */
  used?: number
  /** Tasks it can run at once. */
  capacity?: number
  /** Tasks stuck because of this device, shown when stale, offline or revoked. */
  affectedTasks?: number
  /** Replaces the built-in second line. */
  detail?: ReactNode
  statusLabel?: string
  /** The one next step when stale, offline or revoked. Without it no button is shown. */
  onAction?: () => void
  actionLabel?: string
}

function useNow(everyMs: number, active: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    const tick = () => setNow(Date.now())
    tick()
    const timer = setInterval(tick, everyMs)
    return () => clearInterval(timer)
  }, [everyMs, active])
  return now
}

function ago(ms: number) {
  const minutes = Math.floor(Math.max(0, ms) / 60_000)
  if (minutes < 1) return '不到 1 分钟'
  if (minutes < 60) return `${minutes} 分钟`
  if (minutes < 1440) return `${Math.floor(minutes / 60)} 小时`
  return `${Math.floor(minutes / 1440)} 天`
}

function clock(date: Date, now: number) {
  const time = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
  const today = new Date(now)
  if (date.toDateString() === today.toDateString()) return `今天 ${time}`
  today.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return `昨天 ${time}`
  return `${date.getFullYear() === new Date(now).getFullYear() ? '' : `${date.getFullYear()}年`}${date.getMonth() + 1}月${date.getDate()}日 ${time}`
}

export function DeviceStatus({ name, status, lastSeen, task, used, capacity, freeSlots = used !== undefined && capacity !== undefined ? capacity - used : undefined, affectedTasks = 0, detail, statusLabel, onAction, actionLabel, className, ...props }: DeviceStatusProps) {
  const state = states[status]
  const summary = useRef<HTMLDivElement>(null)
  const acted = useRef(false)
  useEffect(() => {
    if (!acted.current) return
    acted.current = false
    if (document.activeElement === document.body && !(onAction && state.action)) summary.current?.focus()
  })
  const lost = status === 'stale' || status === 'offline'
  const now = useNow(15_000, lost && lastSeen !== undefined)
  const parsed = lastSeen === undefined ? undefined : new Date(lastSeen)
  const seen = parsed && !Number.isNaN(parsed.getTime()) ? parsed : undefined

  const line = () => {
    if (status === 'busy') return task ?? '正在执行任务'
    if (status === 'online') return freeSlots === undefined ? '空闲，可以接任务' : freeSlots > 0 ? `空闲，可接 ${freeSlots} 个任务` : '在线，暂时没有空位'
    const reason =
      status === 'revoked' ? '授权被收回'
      : status === 'stale' ? (seen ? `${ago(now - seen.getTime())}没响应` : '很久没响应')
      : seen ? `${clock(seen, now)} 离线` : '已离线'
    const impact = affectedTasks > 0 ? `${affectedTasks} 个任务受影响` : status === 'stale' ? '先不派新任务' : '接不了新任务'
    return <>{seen && lost ? <time dateTime={seen.toISOString()} title={`最后响应：${seen.toLocaleString('zh-CN')}`}>{reason}</time> : reason}，{impact}</>
  }

  return (
    <div className={cn('flex min-h-10 w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-[var(--fu-pad)] py-[calc(var(--fu-row)+0.25rem)] text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink)]', className)} {...props}>
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-[var(--fu-r-control)] bg-[var(--fu-fill)] text-[var(--fu-ink-2)]">
        <Laptop className="size-5" />
      </span>
      <div className="min-w-0 flex-1 basis-28">
        <div className="truncate font-medium" title={name}>{name}</div>
        {/* Relative time depends on when it renders, so server and client text may differ. */}
        <div ref={summary} tabIndex={-1} suppressHydrationWarning className="mt-0.5 break-words text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{detail ?? line()}</div>
      </div>
      {!!capacity && used !== undefined && (status === 'online' || status === 'busy') && (
        <span className="mr-2 flex shrink-0 items-center gap-2.5 text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-2)]">
          <CapacitySlots used={used} capacity={capacity} className="w-24 max-sm:hidden" />
          <span aria-hidden>{used}/{capacity}</span>
          <span className="sr-only">在跑 {used} 个任务，最多 {capacity} 个</span>
        </span>
      )}
      <div className="ml-auto flex items-center gap-2">
        {state.action && onAction && (
          <Button variant="secondary" size="sm" aria-label={`${actionLabel ?? state.action}：${name}`} onClick={() => { acted.current = true; onAction() }} className="px-2.5">
            {actionLabel ?? state.action}
          </Button>
        )}
        <StatusBadge aria-live="polite" tone={state.tone}>{statusLabel ?? state.label}</StatusBadge>
      </div>
    </div>
  )
}
