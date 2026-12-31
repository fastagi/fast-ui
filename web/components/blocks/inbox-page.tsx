import { SwipeArchive } from '@/components/fastui/interaction'
import { useEffect, useRef } from 'react'
import { Inbox } from 'lucide-react'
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
  archivedIds?: readonly string[]
  onArchiveChange?: (item: HandledDecision, archived:boolean)=>void
  /** Opens this one first. */
  defaultSelected?: string
  onDecide: (decision: PendingDecision, action: DecisionAction) => void | Promise<unknown>
}

export function InboxPage({ decisions, handled = [], archivedIds, onArchiveChange, defaultSelected, onDecide, ...state }: InboxPageProps) {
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
          <div className="fu-handled">
            {handled.map(item=><SwipeArchive key={item.id} title={item.title} subtitle={item.result+' · '+item.time}
              labels={{reveal:'归档操作 · '+item.title,archive:'归档',undo:'撤销',archived:'已归档 · '+item.title}}
              archived={archivedIds?.includes(item.id)} onChange={value=>onArchiveChange?.(item,value)}/>)}
          </div>
        </PageSection>
      )}
    </Page>
  )
}
