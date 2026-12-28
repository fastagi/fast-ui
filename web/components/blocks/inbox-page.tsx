import { useEffect, useRef } from 'react'
import { Check, Inbox } from 'lucide-react'
import { Page, PageSection, type PageStateProps } from '@/components/blocks/app-frame'
import { InboxLayout } from '@/components/blocks/inbox-layout'
import type { PendingDecision } from '@/components/blocks/tasks-page'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { Card } from '@/components/fastui/card'
import { DecisionCard, type DecisionAction } from '@/components/fastui/decision-card'
import { EmptyState } from '@/components/fastui/empty-state'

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
  const empty = useRef<HTMLDivElement>(null)
  const previouslyPending = useRef(decisions.length)
  useEffect(() => {
    if (previouslyPending.current && !decisions.length && document.activeElement === document.body) {
      empty.current?.focus()
    }
    previouslyPending.current = decisions.length
  }, [decisions.length])
  return (
    <Page title="待处理" className="max-w-[1080px]" {...state}>
      {decisions.length === 0 ? (
        <Card><EmptyState ref={empty} tabIndex={-1} role="status" icon={<Inbox aria-hidden />} title="都处理完了" description="员工需要你决定时，会按等待时间排在这里。" /></Card>
      ) : (
        <InboxLayout
          label="等你决定的事"
          defaultSelected={defaultSelected}
          rows={decisions.map((item) => ({ id: item.id, title: item.title, meta: item.agent, time: item.waited, icon: <AgentAvatar aria-hidden name={item.agent} size={28} />, source: item }))}
          renderDetail={({ source: item }) => (
            <div className="flex min-w-0 flex-col gap-4">
              <DecisionCard
                icon={<AgentAvatar aria-hidden name={item.agent} size={24} />}
                kind={`${item.agent}，${item.task}`}
                title={item.title}
                meta={item.waited}
                context={item.context}
                evidence={item.detail ? undefined : item.evidence}
                defaultEvidenceOpen
                actions={item.actions}
                onCommit={(action) => onDecide(item, action)}
              />
              {item.detail}
            </div>
          )}
        />
      )}
      {handled.length > 0 && (
        <PageSection title="今天处理过" count={handled.length} className="mt-8">
          <Card padded={false} className="divide-y divide-[var(--fu-line)]">
            {handled.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-[var(--fu-pad)] py-[var(--fu-row)] text-[length:var(--fu-text)] leading-5">
                <Check aria-hidden className="size-4 shrink-0 text-[var(--fu-ink-3)]" />
                <span className="min-w-0 flex-1">{item.title}<span className="block text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{item.result}</span></span>
                <span className="shrink-0 text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-2)]">{item.time}</span>
              </div>
            ))}
          </Card>
        </PageSection>
      )}
    </Page>
  )
}
