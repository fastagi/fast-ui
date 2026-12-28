'use client'

import { Check, Clock, LoaderCircle, Pause, X } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { toneSurface, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

/** Result of the latest run. missed: the time passed but it never started. */
export type ScheduleResult = 'succeeded' | 'failed' | 'missed' | 'running' | 'none'

export interface ScheduleItem {
  id: string
  title: string
  /** The rule in plain words, e.g. 每周一 06:00. */
  schedule: string
  lastResult: ScheduleResult
  /** How the latest run went, e.g. 上次用了 12 分钟. Has a default for every result. */
  lastDetail?: string
  /** Date, epoch ms or ISO string. Shown in the viewer's time zone. */
  nextRunAt?: Date | number | string
  paused?: boolean
  /** Who paused it. */
  pausedBy?: string
}

type Handler = (id: string) => void | Promise<unknown>

export interface ScheduleListProps extends Omit<ComponentProps<'ul'>, 'children' | 'onPause'> {
  items: ScheduleItem[]
  /** Runs a missed or failed job once, now. Return a promise to get a busy state and a retry message. */
  onRunNow?: Handler
  onPause?: Handler
  onResume?: Handler
  loading?: boolean
  /** Shown when items is empty. */
  empty?: ReactNode
}

const marks: Record<ScheduleResult, { tone: Tone; icon: typeof Check; detail: string }> = {
  succeeded: { tone: 'success', icon: Check, detail: '上次正常跑完' },
  failed: { tone: 'danger', icon: X, detail: '上次没跑成功' },
  missed: { tone: 'danger', icon: X, detail: '上次到点没跑' },
  running: { tone: 'running', icon: LoaderCircle, detail: '正在跑' },
  none: { tone: 'neutral', icon: Clock, detail: '还没跑过' },
}

function when(value: Date | number | string, now: number) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '时间未知'
  const time = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
  const day = new Date(now)
  for (const name of ['今天', '明天', '后天']) {
    if (date.toDateString() === day.toDateString()) return `${name} ${time}`
    day.setDate(day.getDate() + 1)
  }
  return `${date.getFullYear() === new Date(now).getFullYear() ? '' : `${date.getFullYear()}年`}${date.getMonth() + 1}月${date.getDate()}日 ${time}`
}

function ScheduleRow({ item, now, onRunNow, onPause, onResume }: { item: ScheduleItem; now: number } & Pick<ScheduleListProps, 'onRunNow' | 'onPause' | 'onResume'>) {
  const [busy, setBusy] = useState<'run' | 'toggle'>()
  const [failed, setFailed] = useState(false)
  const { id, title, paused, lastResult } = item
  const mark = paused ? { tone: 'neutral' as const, icon: Pause } : marks[lastResult]
  const Icon = mark.icon
  const canRun = !paused && (lastResult === 'missed' || lastResult === 'failed')
  const toggle = paused ? onResume : onPause

  const summary = useRef<HTMLDivElement>(null)
  const runButton = useRef<HTMLButtonElement>(null)
  const toggleButton = useRef<HTMLButtonElement>(null)
  const initiated = useRef<'run' | 'toggle' | null>(null)
  useEffect(() => {
    if (!initiated.current || busy) return
    const action = initiated.current === 'run' ? runButton : toggleButton
    initiated.current = null
    if (document.activeElement === document.body) (action.current ?? summary.current)?.focus()
  })

  const call = async (kind: 'run' | 'toggle', handler: Handler) => {
    if (busy) return
    initiated.current = kind
    setFailed(false)
    try {
      const result = handler(id)
      if (result) {
        setBusy(kind)
        await result
      }
    } catch {
      setFailed(true)
    } finally {
      setBusy(undefined)
    }
  }

  return (
    <li className="flex min-h-10 flex-wrap items-center gap-x-2.5 gap-y-1 px-[var(--fu-pad)] py-[var(--fu-row)]">
      <span className={cn('grid size-5 shrink-0 place-items-center rounded-full', toneSurface[mark.tone])}>
        <Icon aria-hidden strokeWidth={2.5} className={cn('size-3', !paused && lastResult === 'running' && 'fu-spin')} />
      </span>
      <div className="min-w-0 flex-1 basis-44">
        <div className="truncate font-medium" title={title}>{title}</div>
        <div ref={summary} tabIndex={-1} aria-live="polite" className="break-words text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">
          {paused ? (item.pausedBy ? `${item.pausedBy}暂停了它` : '已暂停') : `${item.schedule}，${item.lastDetail ?? marks[lastResult].detail}`}
          {failed && <span className="text-[var(--fu-danger-fg)]">，刚才没成功，再试一次</span>}
        </div>
      </div>
      <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-1.5">
        {!paused && item.nextRunAt !== undefined && <span suppressHydrationWarning className="whitespace-nowrap text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-3)]">下次：{when(item.nextRunAt, now)}</span>}
        {canRun && onRunNow && (
          <Button ref={runButton} variant="secondary" aria-label={`${lastResult === 'missed' ? '现在补跑' : '再跑一次'}：${title}`} loading={busy === 'run'} disabled={!!busy} onClick={() => call('run', onRunNow)}>
            {lastResult === 'missed' ? '现在补跑' : '再跑一次'}
          </Button>
        )}
        {toggle && (
          <Button
            key="toggle"
            ref={toggleButton}
            variant={paused ? 'secondary' : 'ghost'}
            size={paused ? 'md' : 'icon'}
            aria-label={`${paused ? '恢复' : '暂停'}：${title}`}
            title={paused ? undefined : '暂停'}
            loading={busy === 'toggle'}
            disabled={!!busy}
            onClick={() => call('toggle', toggle)}
          >
            {paused ? '恢复' : <Pause aria-hidden className="size-4" />}
          </Button>
        )}
      </div>
    </li>
  )
}

export function ScheduleList({ items, onRunNow, onPause, onResume, loading = false, empty = '还没有定时任务', className, ...props }: ScheduleListProps) {
  const [now, setNow] = useState(() => Date.now())
  const timed = !loading && items.some((item) => !item.paused && item.nextRunAt !== undefined)
  // Keeps 明天 from going stale when the page stays open past midnight.
  useEffect(() => {
    if (!timed) return
    const tick = () => setNow(Date.now())
    tick()
    const timer = setInterval(tick, 60_000)
    return () => clearInterval(timer)
  }, [timed])

  return (
    <ul aria-busy={loading || undefined} className={cn('m-0 w-full min-w-0 list-none divide-y divide-[var(--fu-line)] overflow-hidden rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] p-0 text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink)]', className)} {...props}>
      {loading ? (
        [0, 1, 2].map((i) => (
          <li key={i} className="flex min-h-14 items-center gap-2.5 px-[var(--fu-pad)]">
            {i === 0 && <span className="sr-only">正在加载</span>}
            <span aria-hidden className="fu-shimmer size-5 shrink-0 rounded-full bg-[var(--fu-fill)]" />
            <span aria-hidden className="fu-shimmer h-3.5 w-2/5 rounded-[var(--fu-r-tag)] bg-[var(--fu-fill)]" />
          </li>
        ))
      ) : items.length ? (
        items.map((item) => <ScheduleRow key={item.id} item={item} now={now} onRunNow={onRunNow} onPause={onPause} onResume={onResume} />)
      ) : (
        <li className="px-[var(--fu-pad)] py-8 text-center text-[var(--fu-ink-2)]">{empty}</li>
      )}
    </ul>
  )
}
