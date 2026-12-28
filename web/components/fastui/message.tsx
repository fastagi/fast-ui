'use client'

import { ArrowDown, RotateCcw } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { Button } from '@/components/fastui/button'
import { MarkdownBlock } from '@/components/fastui/markdown-block'
import { StatusDot } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export type MessageAuthor = 'person' | 'agent' | 'system'
export type MessageStatus = 'queued' | 'streaming' | 'done' | 'failed' | 'stopped'

export interface MessageProps extends ComponentProps<'article'> {
  author: MessageAuthor
  status?: MessageStatus
  /** Shown above agent messages. For people it is only read by screen readers. */
  name?: string
  /** Replaces the default agent avatar. */
  avatar?: ReactNode
  /** Already formatted, for example 14:32. */
  time?: string
  /** Agent text is rendered as Markdown. Person and system text is shown as typed. */
  text?: string
  /** Replaces the built-in line for queued, failed and stopped. */
  statusText?: ReactNode
  /** Shows a retry button when the status is failed. */
  onRetry?: () => void
  /** Cards and attachments under the text. */
  children?: ReactNode
}

export function Message({ author, status = 'done', name = author === 'person' ? '你' : author === 'agent' ? '员工' : '系统', avatar, time, text = '', statusText, onRetry, className, children, ...props }: MessageProps) {
  const streaming = status === 'streaming'
  const builtIn = {
    queued: author === 'person' ? '排队中，当前任务做完就处理' : '排队中',
    failed: author === 'person' ? '没发出去' : '回复中断了',
    stopped: author === 'person' ? '已取消发送' : '你停止了这条回复',
    streaming: null,
    done: null,
  }[status]
  const line = statusText ?? builtIn
  const note = line && (
    <div className={cn('flex min-h-8 flex-wrap items-center gap-x-2 text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]', status === 'failed' && 'text-[var(--fu-danger-fg)]')}>
      {(status === 'queued' || status === 'failed') && <StatusDot tone={status === 'failed' ? 'danger' : 'neutral'} size={6} />}
      {line}
      {status === 'failed' && onRetry && <Button variant="ghost" size="sm" icon={<RotateCcw aria-hidden className="size-3.5" />} onClick={onRetry}>重试</Button>}
    </div>
  )
  const root = { 'aria-label': `${name}的消息`, 'aria-busy': streaming || undefined, 'data-status': status, ...props }

  if (author === 'system') {
    return (
      <article {...root} className={cn('fu-in flex flex-col items-center gap-2 px-4 text-center text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]', className)}>
        {text && <p className="m-0 max-w-full whitespace-pre-wrap break-words">{text}{time && <span className="ml-2 tabular-nums">{time}</span>}</p>}
        {children}
        {note}
      </article>
    )
  }
  if (author === 'person') {
    return (
      <article {...root} className={cn('fu-in flex flex-col items-end gap-1.5 text-[var(--fu-ink)]', className)}>
        {text && <div className="max-w-[80%] whitespace-pre-wrap break-words rounded-[calc(var(--fu-r-card)+4px)] rounded-br-[var(--fu-r-tag)] bg-[var(--fu-soft)] px-3.5 py-2 text-[length:var(--fu-text)] leading-[22px] text-[var(--fu-on-soft)]">{text}</div>}
        {children && <div className="min-w-0 max-w-[80%]">{children}</div>}
        {time && <span className="text-[length:var(--fu-text-2)] leading-[18px] tabular-nums text-[var(--fu-ink-3)]">{time}</span>}
        {note}
      </article>
    )
  }
  return (
    <article {...root} className={cn('fu-in flex gap-3 text-[var(--fu-ink)]', className)}>
      {avatar ?? <AgentAvatar aria-hidden name={name} />}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2 text-[length:var(--fu-text)] leading-5">
          <span className="min-w-0 truncate font-medium">{name}</span>
          {time && <span className="shrink-0 text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-3)]">{time}</span>}
        </div>
        {(text || streaming) && <MarkdownBlock text={text} streaming={streaming} className="text-[length:var(--fu-text)] leading-[22px]" />}
        {streaming && !text && <span className="sr-only">正在回复</span>}
        {children && <div className="mt-2.5">{children}</div>}
        {note}
      </div>
    </article>
  )
}

export interface MessageListProps extends ComponentProps<'div'> {
  /** Accessible name of the conversation. */
  label?: string
  /** Change it to jump to the newest message, for example when the person sends one. */
  jumpKey?: string | number
  jumpLabel?: string
}

/** Scroll area that follows new text only while the reader is at the bottom. Give it a height or put it in a flex column. */
export function MessageList({ label = '对话', jumpKey, jumpLabel = '回到最新', className, children, ...props }: MessageListProps) {
  const box = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const following = useRef(true)
  const lastTop = useRef(0)
  const [away, setAway] = useState(false)

  const jump = () => {
    following.current = true
    setAway(false)
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }
  useLayoutEffect(jump, [jumpKey])
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => {
      if (following.current && box.current) box.current.scrollTop = box.current.scrollHeight
    })
    observer.observe(box.current!)
    observer.observe(content.current!)
    return () => observer.disconnect()
  }, [])

  const onScroll = () => {
    const { scrollTop, scrollHeight, clientHeight } = box.current!
    // Only moving up counts as leaving. Growing content also widens the gap, and must not.
    if (scrollHeight - scrollTop - clientHeight < 24) following.current = true
    else if (scrollTop < lastTop.current) following.current = false
    lastTop.current = scrollTop
    setAway(!following.current)
  }

  return (
    <div className={cn('relative flex min-h-0 flex-1 flex-col', className)} {...props}>
      <div ref={box} role="log" aria-label={label} tabIndex={0} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 rounded-[var(--fu-r-control)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--fu-focus)]">
        <div ref={content} className="flex flex-col gap-5">{children}</div>
      </div>
      {away && (
        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
          <Button variant="secondary" size="sm" icon={<ArrowDown aria-hidden className="size-3.5" />} onClick={() => { jump(); box.current?.focus() }} className="fu-in pointer-events-auto">{jumpLabel}</Button>
        </div>
      )}
    </div>
  )
}
