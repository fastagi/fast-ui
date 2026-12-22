import { ArrowLeft, Check, Inbox } from 'lucide-react'
import { useState } from 'react'
import { Page, PageSection, type PageStateProps } from '@/components/blocks/app-frame'
import type { PendingDecision } from '@/components/blocks/tasks-page'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { Button } from '@/components/fastui/button'
import { Card } from '@/components/fastui/card'
import { DecisionCard, type DecisionAction } from '@/components/fastui/decision-card'
import { EmptyState } from '@/components/fastui/empty-state'
import { cn } from '@/lib/utils'

export interface HandledDecision {
  id: string
  title: string
  /** What you chose, for example 已允许安装. */
  result: string
  time: string
}

export interface InboxPageProps extends PageStateProps {
  /** Oldest first. */
  decisions: readonly PendingDecision[]
  handled?: readonly HandledDecision[]
  /** Opens this one first. */
  defaultSelected?: string
  onDecide: (decision: PendingDecision, action: DecisionAction) => void | Promise<unknown>
}

export function InboxPage({ decisions, handled = [], defaultSelected, onDecide, ...state }: InboxPageProps) {
  // Wide screens always show one decision. Narrow ones show the list until a row is picked.
  const [picked, setPicked] = useState(defaultSelected)
  const opened = decisions.some((item) => item.id === picked)
  const shown = opened ? picked : decisions[0]?.id

  return (
    <Page title="待处理" className="max-w-[1080px]" {...state}>
      {decisions.length === 0 ? (
        <Card><EmptyState icon={<Inbox aria-hidden />} title="都处理完了" description="员工需要你决定时，会按等待时间排在这里。" /></Card>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          <ul aria-label="等你决定的事" className={cn('m-0 flex list-none flex-col gap-1 p-0', opened && 'max-lg:hidden')}>
            {decisions.map((item) => (
              <li key={item.id}>
                <button type="button" aria-current={item.id === shown || undefined} onClick={() => setPicked(item.id)} className={cn('flex w-full cursor-pointer gap-3 rounded-xl p-3 text-left hover:bg-[var(--fu-fill)]', item.id === shown && 'lg:bg-[var(--fu-soft)] lg:text-[var(--fu-on-soft)]')}>
                  <AgentAvatar name={item.agent} size={28} className="mt-0.5" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium leading-[22px]">{item.title}</span>
                    <span className="mt-0.5 block text-[13px] leading-5 text-[var(--fu-ink-2)]">{[item.agent, item.waited].filter(Boolean).join('，')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className={cn(!opened && 'max-lg:hidden')}>
            <Button variant="ghost" size="sm" className="-ml-3 mb-2 lg:hidden" icon={<ArrowLeft aria-hidden className="size-4" />} onClick={() => setPicked(undefined)}>返回列表</Button>
            {/* All stay mounted: leaving a card would end its undo window early. */}
            {decisions.map((item) => (
              <div key={item.id} hidden={item.id !== shown}>
                <DecisionCard
                  icon={<AgentAvatar name={item.agent} size={24} />}
                  kind={`${item.agent}，${item.task}`}
                  title={item.title}
                  meta={item.waited}
                  context={item.context}
                  evidence={item.evidence}
                  actions={item.actions}
                  onCommit={(action) => onDecide(item, action)}
                />
              </div>
            ))}
          </div>
        </div>
      )}
      {handled.length > 0 && (
        <PageSection title="今天处理过" count={handled.length} className="mt-8">
          <Card padded={false} className="divide-y divide-[var(--fu-line)]">
            {handled.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-3 text-sm leading-5">
                <Check aria-hidden className="size-4 shrink-0 text-[var(--fu-ink-3)]" />
                <span className="min-w-0 flex-1">{item.title}<span className="block text-[13px] text-[var(--fu-ink-2)]">{item.result}</span></span>
                <span className="shrink-0 text-[13px] tabular-nums text-[var(--fu-ink-2)]">{item.time}</span>
              </div>
            ))}
          </Card>
        </PageSection>
      )}
    </Page>
  )
}
