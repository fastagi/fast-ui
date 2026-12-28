'use client'

import { Check, Minus, Pause, Play, RotateCcw, X } from 'lucide-react'
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { Card } from '@/components/fastui/card'
import { Elapsed, formatDuration } from '@/components/fastui/elapsed'
import { Slider } from '@/components/fastui/slider'
import { RunStatusBadge, type RunStatus } from '@/components/fastui/run-controls'
import { StatusDot } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export type StepStatus = 'paused' | 'cancelled' | 'pending' | 'active' | 'waiting' | 'done' | 'skipped' | 'failed'

export interface RunStep {
  id: string
  title: string
  status: StepStatus
  /** One line about what happened, or what is needed. */
  note?: ReactNode
  /** Final duration. Shown once the step is over. */
  durationMs?: number
  /** Epoch milliseconds. Gives an active or waiting step a live timer. */
  startedAt?: number
  /** Sits under the note: an allow button, or nested tool calls. */
  content?: ReactNode
}

export interface RunPlayback {
  /** How many steps are behind us, from 0 to steps.length. */
  position: number
  playing: boolean
  onPositionChange: (position: number) => void
  onPlayingChange: (playing: boolean) => void
}

export interface RunTimelineProps extends Omit<ComponentProps<'div'>, 'title' | 'children' | 'onSelect'> {
  steps: RunStep[]
  title?: ReactNode
  status?: RunStatus
  /** Quiet text at the end of the header, such as who runs it and where. */
  meta?: ReactNode
  /** Adds the play button and the slider. useRunReplay returns this object. */
  playback?: RunPlayback
  emptyText?: ReactNode
}

const marker: Record<StepStatus, { className: string; icon: ReactNode }> = {
  paused: { className: 'bg-[var(--fu-neutral-bg)] text-[var(--fu-neutral-fg)]', icon: <Pause aria-hidden className="size-3" /> },
  cancelled: { className: 'bg-[var(--fu-neutral-bg)] text-[var(--fu-neutral-fg)]', icon: <X aria-hidden className="size-3" /> },
  pending: { className: 'shadow-[inset_0_0_0_1px_var(--fu-line)]', icon: <span className="size-1 rounded-full bg-[var(--fu-ink-3)] opacity-40" /> },
  active: { className: 'bg-[var(--fu-running-bg)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--fu-running-dot)_45%,transparent)]', icon: <StatusDot tone="running" size={6} /> },
  waiting: { className: 'bg-[var(--fu-attention-bg)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--fu-attention-dot)_60%,transparent)]', icon: <StatusDot tone="attention" size={6} className="fu-pop" /> },
  done: { className: 'bg-[var(--fu-success-bg)] text-[var(--fu-success-fg)]', icon: <Check aria-hidden strokeWidth={2.5} className="fu-draw size-3" /> },
  skipped: { className: 'bg-[var(--fu-neutral-bg)] text-[var(--fu-neutral-fg)]', icon: <Minus aria-hidden strokeWidth={2.5} className="size-3" /> },
  failed: { className: 'bg-[var(--fu-danger-bg)] text-[var(--fu-danger-fg)]', icon: <X aria-hidden strokeWidth={2.5} className="fu-pop size-3" /> },
}
const words: Record<StepStatus, string> = { paused: '已暂停', cancelled: '已终止', pending: '未开始', active: '进行中', waiting: '等你', done: '已完成', skipped: '已跳过', failed: '失败' }

function Step({ step, last }: { step: RunStep; last: boolean }) {
  const { status, durationMs } = step
  const current = status === 'active' || status === 'waiting'
  const over = status === 'cancelled' || status === 'done' || status === 'skipped' || status === 'failed'
  // A plain finished or untouched step is already told by its icon, so the word is only read out.
  const quiet = status === 'done' || status === 'pending'
  return (
    <li aria-current={current || status === 'paused' ? 'step' : undefined} className={cn('relative flex gap-3', !last && 'pb-4')}>
      {!last && <span aria-hidden className={cn('absolute bottom-[3px] left-2.5 top-[23px] w-px bg-[var(--fu-line)] after:absolute after:inset-0 after:origin-top after:bg-[var(--fu-meter)] after:transition-transform after:duration-[var(--fu-slow)] after:ease-[var(--fu-ease)] motion-reduce:after:transition-none', !over && 'after:scale-y-0')} />}
      <span className={cn('relative grid size-5 shrink-0 place-items-center rounded-full transition-[color,background-color,box-shadow] duration-[var(--fu-base)] motion-reduce:transition-none', marker[status].className)}>{marker[status].icon}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2.5 text-[length:var(--fu-text)] leading-5">
          <span className={cn('min-w-0 break-words font-medium', status === 'pending' && 'font-normal text-[var(--fu-ink-3)]')}>{step.title}</span>
          <span className={cn('ml-auto shrink-0 text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-3)]', status === 'waiting' && 'text-[var(--fu-attention-fg)]', status === 'failed' && 'text-[var(--fu-danger-fg)]')}>
            <span className={quiet ? 'sr-only' : undefined}>{words[status]}</span>
            {current && step.startedAt !== undefined && <> <Elapsed since={step.startedAt} /></>}
            {(over || status === 'paused') && durationMs !== undefined && <> {formatDuration(durationMs)}</>}
          </span>
        </div>
        {step.note && <div className="break-words text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{step.note}</div>}
        {step.content && <div className="mt-2.5">{step.content}</div>}
      </div>
    </li>
  )
}

function PlaybackBar({ steps, playback }: { steps: RunStep[]; playback: RunPlayback }) {
  const { position, playing, onPositionChange, onPlayingChange } = playback
  const ended = position >= steps.length
  const label = playing ? '暂停' : ended ? '重播' : '播放'
  const Icon = playing ? Pause : ended ? RotateCcw : Play
  return (
    <div className="mt-4 flex items-center gap-3.5 border-t border-[var(--fu-line)] pt-4">
      {/* A waiting step needs its own answer. Play must not skip it. */}
      <Button size="icon" className="rounded-full" aria-label={label} title={label} disabled={steps[position]?.status === 'waiting'} onClick={() => onPlayingChange(!playing)}>
        <Icon aria-hidden className="size-4" />
      </Button>
      <label className="flex min-w-0 flex-1 flex-col gap-0.5 text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">
        拖动回看任意一步
        <Slider
          max={steps.length}
          step={1}
          value={position}
          aria-valuetext={ended ? '全部完成' : `第 ${position + 1} 步，${steps[position].title}`}
          onValueChange={onPositionChange}
          className="h-6"
        />
      </label>
    </div>
  )
}

export function RunTimeline({ steps, title, status, meta, playback, emptyText = '还没有开始，步骤会出现在这里。', className, ...props }: RunTimelineProps) {
  return (
    <Card className={cn('w-full p-[var(--fu-pad)]', className)} {...props}>
      {(title || status || meta) && (
        <div className="mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          {title && <span className="min-w-0 break-words text-[length:var(--fu-text-title)] font-medium">{title}</span>}
          {status && <span role="status"><RunStatusBadge status={status} /></span>}
          {meta && <span className="ml-auto text-[length:var(--fu-text-2)] text-[var(--fu-ink-3)]">{meta}</span>}
        </div>
      )}
      {steps.length ? (
        <ol className="m-0 list-none p-0">{steps.map((step, i) => <Step key={step.id} step={step} last={i === steps.length - 1} />)}</ol>
      ) : (
        <p className="text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]">{emptyText}</p>
      )}
      {playback && steps.length > 0 && <PlaybackBar steps={steps} playback={playback} />}
    </Card>
  )
}

export interface RecordedStep extends Omit<RunStep, 'status' | 'startedAt'> {
  /** How the step ended. */
  status?: 'done' | 'skipped' | 'failed'
  /** Playback stops here until allow() is called. */
  needsPerson?: boolean
}

/** Replays a recorded run. Spread steps, status and playback into RunTimeline. */
export function useRunReplay(recorded: RecordedStep[], { initialPosition = 0, stepMs = 1300 }: { initialPosition?: number; stepMs?: number } = {}) {
  const [position, setPosition] = useState(initialPosition)
  const [wantsPlay, setWantsPlay] = useState(false)
  const at = Math.min(position, recorded.length)
  const ended = at === recorded.length
  const waiting = !ended && Boolean(recorded[at].needsPerson)
  const playing = wantsPlay && !waiting && !ended

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setPosition(at + 1), stepMs)
    return () => clearTimeout(timer)
  }, [playing, at, stepMs])

  const steps = recorded.map(({ needsPerson, status = 'done', ...step }, i): RunStep => {
    if (i < at) return { ...step, status }
    if (i === at) return { ...step, status: needsPerson ? 'waiting' : 'active' }
    return { ...step, status: 'pending', note: undefined, content: undefined }
  })
  const status: RunStatus = ended ? (recorded.at(-1)?.status === 'failed' ? 'failed' : 'succeeded') : waiting ? 'waiting' : 'running'

  return {
    steps,
    status,
    /** Answers the waiting step and keeps playing. */
    allow: () => {
      if (!waiting) return
      setPosition(at + 1)
      setWantsPlay(true)
    },
    playback: {
      position: at,
      playing,
      onPositionChange: (next: number) => {
        setWantsPlay(false)
        setPosition(next)
      },
      onPlayingChange: (next: boolean) => {
        if (next && ended) setPosition(0)
        setWantsPlay(next)
      },
    } satisfies RunPlayback,
  }
}
