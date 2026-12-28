import { MessagesSquare } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Page, type PageStateProps } from '@/components/blocks/app-frame'
import { Button } from '@/components/fastui/button'
import { Composer, type ComposerProps } from '@/components/fastui/composer'
import { EmptyState } from '@/components/fastui/empty-state'
import { Message, MessageList, type MessageProps } from '@/components/fastui/message'
import { RunControls, type RunControlsProps } from '@/components/fastui/run-controls'
import { Tabs, type TabItem } from '@/components/fastui/tabs'
import { cn } from '@/lib/utils'

export type PageMessage = MessageProps & { id: string }

export interface WorkbenchPageProps extends PageStateProps {
  title: string
  subtitle?: ReactNode
  messages: readonly PageMessage[]
  /** Under the last message, such as a ThinkingIndicator. */
  activity?: ReactNode
  run?: RunControlsProps
  /** Progress, changes, review. Opens beside the conversation, or as a second view on phones. */
  panels?: TabItem[]
  composer: ComposerProps
}

export function WorkbenchPage({ title, subtitle, messages, activity, run, panels, composer, loading, error, onRetry }: WorkbenchPageProps) {
  const [side, setSide] = useState(false)
  const [sent, setSent] = useState(0)
  if (loading || error) return <Page title={loading ? '工作台' : title} loading={loading} error={error} onRetry={onRetry}>{null}</Page>
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--fu-line)] px-4 py-4 md:px-6">
        <div className="min-w-0 max-w-full [overflow-wrap:anywhere]">
          <h1 className="m-0 text-[length:var(--fu-text-page)] font-medium leading-7 tracking-[-0.02em]">{title}</h1>
          {subtitle && <p className="m-0 text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{subtitle}</p>}
        </div>
        {run && <RunControls {...run} className={cn('ml-auto rounded-none bg-transparent p-0 [box-shadow:none]', run.className)} />}
        {!!panels?.length && (
          <div role="group" aria-label="查看" className="flex w-full gap-1 rounded-[var(--fu-r-control)] bg-[var(--fu-track)] p-0.5 xl:hidden">
            {[false, true].map((value) => (
              <Button key={String(value)} variant="ghost" size="sm" aria-pressed={side === value} onClick={() => setSide(value)} className={cn('flex-1', side === value && 'bg-[var(--fu-thumb)] text-[var(--fu-ink)] [box-shadow:var(--fu-shadow)] hover:bg-[var(--fu-thumb)]')}>{value ? '进度和验收' : '对话'}</Button>
            ))}
          </div>
        )}
      </div>
      <div className="flex min-h-0 flex-1">
        <div className={cn('flex min-h-0 min-w-0 flex-1 flex-col', side && 'max-xl:hidden')}>
          {messages.length ? (
            <MessageList label={title} jumpKey={sent} className="min-h-0 flex-1 px-4 py-6 md:px-6">
              {messages.map(({ id, ...message }) => <Message key={id} {...message} />)}
              {activity}
            </MessageList>
          ) : (
            <div className="grid min-h-0 flex-1 place-items-center p-4"><EmptyState icon={<MessagesSquare aria-hidden />} title="说说要做什么" description="写清现象和想要的结果，员工会先给方案再动手。" /></div>
          )}
          <div className="shrink-0 px-4 pb-4 md:px-6">
            <Composer {...composer} onSend={(text) => { setSent((n) => n + 1); return composer.onSend(text) }} />
          </div>
        </div>
        {!!panels?.length && (
          <aside aria-label="进度和验收" className={cn('min-h-0 w-full overflow-y-auto border-[var(--fu-line)] bg-[var(--fu-side)] p-4 xl:w-[400px] xl:shrink-0 xl:border-l', !side && 'max-xl:hidden')}>
            <Tabs label="任务详情" items={panels} fill />
          </aside>
        )}
      </div>
    </div>
  )
}
