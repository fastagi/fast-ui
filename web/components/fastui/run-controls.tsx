'use client'

import { Pause, Play } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { StatusBadge, type StatusBadgeProps, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export type RunStatus = 'queued' | 'running' | 'waiting' | 'succeeded' | 'failed' | 'paused' | 'cancelled'

export const runStatus: Record<RunStatus, { tone: Tone; label: string }> = {
  queued: { tone: 'neutral', label: '排队中' },
  running: { tone: 'running', label: '运行中' },
  waiting: { tone: 'attention', label: '等你处理' },
  succeeded: { tone: 'success', label: '已完成' },
  failed: { tone: 'danger', label: '失败' },
  paused: { tone: 'neutral', label: '已暂停' },
  cancelled: { tone: 'neutral', label: '已终止' },
}

export interface RunStatusBadgeProps extends Omit<StatusBadgeProps, 'tone'> {
  status: RunStatus
}

/** Children replace the default word for the status. */
export function RunStatusBadge({ status, children, ...props }: RunStatusBadgeProps) {
  return <StatusBadge tone={runStatus[status].tone} {...props}>{children ?? runStatus[status].label}</StatusBadge>
}

export interface RunControlsProps extends Omit<ComponentProps<'div'>, 'children'> {
  status: RunStatus
  /** Replaces the default word in the badge. */
  statusLabel?: ReactNode
  /** Leave out when the run cannot be paused. */
  onPause?: () => void
  onResume?: () => void
  /** Called only after the person confirms. Leave out when the run cannot be stopped. */
  onStop?: () => void
  /** The request that is on its way. Its button spins and the others are blocked. */
  pending?: 'pause' | 'resume' | 'stop'
  /** Says what happens to unfinished work. Shown before stopping. */
  stopNote?: ReactNode
}

export function RunControls({ status, statusLabel, onPause, onResume, onStop, pending, stopNote = '终止后，这次运行不能再继续。', className, onKeyDown, ...props }: RunControlsProps) {
  const [confirming, setConfirming] = useState(false)
  const noteId = useId()
  const keepRef = useRef<HTMLButtonElement>(null)
  const stopRef = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)
  const canStop = Boolean(onStop) && (status === 'queued' || status === 'running' || status === 'waiting' || status === 'paused')
  // The run can end by itself while the question is open.
  if (confirming && !canStop) setConfirming(false)

  useEffect(() => {
    if (confirming) keepRef.current?.focus()
    else if (restoreFocus.current) {
      restoreFocus.current = false
      stopRef.current?.focus()
    }
  }, [confirming])

  const close = () => {
    restoreFocus.current = true
    setConfirming(false)
  }
  const paused = status === 'paused'
  const toggle = paused ? onResume : status === 'running' ? onPause : undefined

  return (
    <div
      className={cn('rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] px-[var(--fu-pad)] py-3.5 text-[var(--fu-ink)]', className)}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (confirming && e.key === 'Escape') {
          e.stopPropagation()
          close()
        }
      }}
      {...props}
    >
      {confirming ? (
        <div role="group" aria-labelledby={noteId} className="fu-in">
          <p id={noteId} className="mb-3 text-[length:var(--fu-text)] leading-5">{stopNote}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" disabled={Boolean(pending)} onClick={() => { close(); onStop?.() }}>终止运行</Button>
            <Button ref={keepRef} variant="secondary" aria-describedby={noteId} onClick={close}>先不终止</Button>
          </div>
        </div>
      ) : (
        <div className="flex min-h-8 flex-wrap items-center gap-2">
          <span role="status" className="mr-auto inline-flex"><RunStatusBadge status={status}>{statusLabel}</RunStatusBadge></span>
          {toggle && (
            <Button
              variant={paused ? 'outline' : 'secondary'}
              icon={paused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-[15px]" />}
              loading={pending === 'pause' || pending === 'resume'}
              disabled={pending === 'stop'}
              onClick={toggle}
            >
              {paused ? '继续' : '暂停'}
            </Button>
          )}
          {canStop && (
            <Button ref={stopRef} variant="danger" loading={pending === 'stop'} disabled={Boolean(pending)} onClick={() => setConfirming(true)}>终止</Button>
          )}
        </div>
      )}
    </div>
  )
}
