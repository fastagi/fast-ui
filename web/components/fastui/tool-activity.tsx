'use client'

import { TraceBody } from '@/components/fastui/interaction'
import { ChevronRight, RefreshCw } from 'lucide-react'
import { useEffect, useId, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { Elapsed, formatDuration } from '@/components/fastui/elapsed'
import { CopyMark, copyText } from '@/components/fastui/motion'
import { StatusDot, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export type ToolKind = 'read' | 'edit' | 'execute' | 'search' | 'other'
export type ToolStatus = 'paused' | 'cancelled' | 'running' | 'done' | 'failed'
export type ToolConnection = 'connecting' | 'live' | 'reconnecting' | 'failed'

export interface ToolCall {
  id: string
  kind: ToolKind
  /** File path, command or query. */
  target: string
  status: ToolStatus
  /** Replaces the default word for the kind. */
  label?: string
  /** Epoch milliseconds. Drives the timer while running. */
  startedAt?: number
  /** Final duration, once the call is over. */
  durationMs?: number
  input?: string
  output?: string
}

export interface ToolActivityProps extends Omit<ComponentProps<'section'>, 'title' | 'children'> {
  calls: ToolCall[]
  title?: ReactNode
  /** Leave out for a finished run that no longer streams. */
  connection?: ToolConnection
  /** Extra words after the connection state, such as where the log stopped. */
  connectionNote?: ReactNode
  /** Shows the retry button when the connection failed. */
  onRetry?: () => void
  emptyText?: ReactNode
}

const kinds: Record<ToolKind, string> = { read: '读取', edit: '修改', execute: '执行', search: '搜索', other: '调用' }
const connections: Record<ToolConnection, { tone: Tone; label: string; text: string }> = {
  connecting: { tone: 'running', label: '连接中', text: 'text-[var(--fu-running-fg)]' },
  live: { tone: 'success', label: '实时', text: 'text-[var(--fu-success-fg)]' },
  reconnecting: { tone: 'warning', label: '重连中', text: 'text-[var(--fu-warning-fg)]' },
  failed: { tone: 'danger', label: '已断开', text: 'text-[var(--fu-danger-fg)]' },
}

function CopyText({ text, name }: { text: string; name: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const timer = setTimeout(() => setState('idle'), 1600)
    return () => clearTimeout(timer)
  }, [state])
  const word = { idle: '复制', copied: '已复制', failed: '复制失败' }[state]
  return (
    <Button
      variant="ghost"
      size="sm"
      className="-mr-1.5 text-[length:var(--fu-text-2)] text-inherit hover:text-inherit"
      aria-label={`${word}${name}`}
      icon={<CopyMark done={state === 'copied'} className="size-3.5" />}
      onClick={async () => {
        try {
          await copyText(text)
          setState('copied')
        } catch {
          setState('failed')
        }
      }}
    >
      <span aria-live="polite">{word}</span>
    </Button>
  )
}

function Block({ name, text, failed }: { name: string; text: string; failed?: boolean }) {
  return (
    <div>
      <div className="flex min-h-7 items-center justify-between text-[length:var(--fu-text-2)]">{name}<CopyText text={text} name={name} /></div>
      <pre tabIndex={0} aria-label={name} className={cn('m-0 max-h-60 overflow-auto whitespace-pre-wrap font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)] leading-5 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)] text-[var(--fu-ink)]', failed && 'text-[var(--fu-danger-fg)]')}>{text}</pre>
    </div>
  )
}

/** reserve keeps the times lined up when other rows have an arrow. */
function CallRow({ call, open, offline, reserve, onToggle }: { call: ToolCall; open: boolean; reserve: boolean; offline: boolean; onToggle: () => void }) {
  const bodyId = useId()
  const failed = call.status === 'failed'
  const expandable = Boolean(call.input || call.output)
  const row = 'flex min-h-10 w-full items-center gap-2.5 px-[var(--fu-pad)] pointer-coarse:min-h-11 text-left text-[length:var(--fu-text)] text-[var(--fu-ink)]'
  const line = (
    <>
      <span className="min-w-7 shrink-0 text-[var(--fu-ink-2)]">{call.label ?? kinds[call.kind]}</span>
      <span title={call.target} className="min-w-0 truncate font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)]">{call.target}</span>
      <span className={cn('ml-auto inline-flex shrink-0 items-center gap-1.5 text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-3)]', failed && 'text-[var(--fu-danger-fg)]')}>
        {call.status === 'running' && (offline ? '断开前进行中' : <><StatusDot tone="running" size={6} className="mr-0.5" />进行中{call.startedAt !== undefined && <Elapsed since={call.startedAt} />}</>)}
        {call.status === 'paused' && '已暂停'}
        {call.status === 'cancelled' && '已终止'}
        {failed && '失败'}
        {call.status === 'done' && <span className="sr-only">完成</span>}
        {call.status !== 'running' && call.durationMs !== undefined && <span>{formatDuration(call.durationMs)}</span>}
      </span>
      {expandable ? (
        <ChevronRight aria-hidden className={cn('size-3.5 shrink-0 text-[var(--fu-ink-3)] transition-transform duration-[var(--fu-fast)] motion-reduce:transition-none', open && 'rotate-90')} />
      ) : (
        reserve && <span aria-hidden className="w-3.5 shrink-0" />
      )}
    </>
  )
  if (!expandable) return <li className={cn('fu-in border-t border-[var(--fu-line)]', row)}>{line}</li>
  return (
    <li className="fu-in border-t border-[var(--fu-line)]">
      <button type="button" aria-expanded={open} aria-controls={bodyId} onClick={onToggle} className={cn(row, 'cursor-pointer transition-colors hover:bg-[var(--fu-side)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--fu-focus)] motion-reduce:transition-none')}>
        {line}
      </button>
      <TraceBody open={open} id={bodyId}>
          <div className={cn('mx-1.5 mb-1.5 flex flex-col gap-1.5 rounded-[var(--fu-r-control)] bg-[var(--fu-side)] px-2.5 pb-2.5 pt-1 text-[var(--fu-ink-2)]', failed && 'bg-[color-mix(in_srgb,var(--fu-danger-bg)_55%,var(--fu-surface))]')}>
            {call.input && <Block name="输入" text={call.input} />}
            {call.output && <Block name="输出" text={call.output} failed={failed} />}
          </div>
      </TraceBody>
    </li>
  )
}

export function ToolActivity({ calls, title = '工具活动', connection, connectionNote, onRetry, emptyText, className, ...props }: ToolActivityProps) {
  const titleId = useId()
  // Only what the person chose. Everything else follows the status, so a new failure opens by itself.
  const [chosen, setChosen] = useState<Record<string, boolean | undefined>>({})
  const state = connection && connections[connection]
  const empty = emptyText ?? (connection === 'connecting' ? '正在连接，马上就能看到它在做什么。' : connection === 'failed' ? '连不上，暂时看不到记录。' : '还没有调用工具。')

  return (
    <section aria-labelledby={titleId} aria-busy={connection === 'connecting' || undefined} className={cn('w-full overflow-hidden rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] text-[var(--fu-ink)]', className)} {...props}>
      <div className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 px-[var(--fu-pad)] py-2">
        <span id={titleId} className="text-[length:var(--fu-text)] font-medium">{title}</span>
        <span role="status" className={cn('ml-auto inline-flex min-w-0 items-center gap-1.5 text-[length:var(--fu-text-2)]', state?.text)}>
          {state && <><StatusDot tone={state.tone} size={6} pulse={connection === 'connecting'} /><span>{state.label}{connectionNote && <>，{connectionNote}</>}</span></>}
        </span>
        {connection === 'failed' && onRetry && <Button variant="secondary" size="sm" icon={<RefreshCw aria-hidden className="size-3.5" />} onClick={onRetry}>重新连接</Button>}
      </div>
      {calls.length ? (
        <ol className="m-0 list-none p-0">
          {calls.map((call) => {
            const failed = call.status === 'failed'
            const open = chosen[call.id] ?? failed
            return (
              <CallRow
                key={call.id}
                call={call}
                reserve={calls.some((other) => other.input || other.output)}
                open={open}
                offline={connection === 'failed'}
                // Closing a row that has not failed is not a choice to hide a later failure.
                onToggle={() => setChosen((c) => ({ ...c, [call.id]: open ? (failed ? false : undefined) : true }))}
              />
            )
          })}
        </ol>
      ) : (
        <p className={cn('border-t border-[var(--fu-line)] px-[var(--fu-pad)] py-4 text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]', connection === 'connecting' && 'fu-shimmer')}>{empty}</p>
      )}
    </section>
  )
}
