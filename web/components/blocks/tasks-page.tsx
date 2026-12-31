import { TaskBoard } from '@/components/fastui/motion-gestures'
import { MotionMenu } from '@/components/fastui/motion-navigation'
import { SlidingChoice } from '@/components/fastui/interaction'
import { ListChecks, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Page, PageSection, type PageStateProps } from '@/components/blocks/app-frame'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { Button } from '@/components/fastui/button'
import { Card } from '@/components/fastui/card'
import { DecisionCard, type DecisionAction, type DecisionActions } from '@/components/fastui/decision-card'
import { DecisionQueue } from '@/components/fastui/decision-queue'
import { EmptyState } from '@/components/fastui/empty-state'
import { TaskCard, taskStatuses, type TaskStatus } from '@/components/fastui/task-card'

/** One thing an agent cannot settle alone. Shared by the task and inbox pages. */
export interface PendingDecision {
  id: string
  /** The decision as a question. */
  title: string
  agent: string
  task: string
  /** Already formatted, for example 等了 18 分钟. */
  waited?: string
  context?: ReactNode
  evidence?: ReactNode
  /** Full proof, such as test results and the diff. The inbox shows it under the card in place of evidence. */
  detail?: ReactNode
  actions: DecisionActions
}
export interface PageTask {
  id: string
  title: string
  status: TaskStatus
  statusLabel?: string
  agent?: string
  meta?: string
}

export interface TasksPageProps extends PageStateProps {
  /** Oldest first. The first one gets the large card. */
  decisions: readonly PendingDecision[]
  tasks: readonly PageTask[]
  /** A personal priority view. Moving a card never modifies execution status. */
  focusIds?: readonly string[]
  onFocusChange?: (ids:string[])=>void
  defaultView?: 'list'|'board'
  /** Runs after the undo window. Reject with a readable reason to reopen the decision. */
  onDecide: (decision: PendingDecision, action: DecisionAction) => void | Promise<unknown>
  onOpenDecision?: (decision: PendingDecision) => void
  onOpenTask?: (task: PageTask) => void
  onNewTask?: () => void
}

const finished: readonly TaskStatus[] = ['succeeded', 'failed', 'cancelled']

export function TasksPage({ decisions, tasks, onDecide, onOpenDecision, onOpenTask, onNewTask, focusIds, onFocusChange, defaultView="list", ...state }: TasksPageProps) {
  // The large card keeps its place. Moving the next row up would cut off an undo that is still running there.
  const [leadId, setLeadId] = useState<string | undefined>(decisions[0]?.id)
  if (!decisions.length && leadId) setLeadId(undefined)
  if (decisions.length && !leadId) setLeadId(decisions[0].id)
  const lead = decisions.find((item) => item.id === leadId)
  const rest = decisions.filter((item) => item.id !== leadId)

  const [view,setView]=useState<string>(defaultView)
  const [scope,setScope]=useState('all')
  const [localFocus,setLocalFocus]=useState<string[]>([])
  const focused=focusIds??localFocus
  const filterItems=[{id:'all',label:'全部任务'},{id:'open',label:'进行中'},{id:'done',label:'已结束'}]
  const open = tasks.filter((task) => !finished.includes(task.status))
  const done = tasks.filter((task) => finished.includes(task.status))
  const shown=scope==='all'?tasks:scope==='open'?open:done
  const list = (items: PageTask[]) => (
    <div className="flex flex-col gap-2">
      {items.map((task) => (
        <TaskCard key={task.id} layout="row" title={task.title} status={task.status} statusLabel={task.statusLabel} agent={task.agent ? { name: task.agent } : undefined} meta={task.meta} onOpen={onOpenTask && (() => onOpenTask(task))} />
      ))}
    </div>
  )
  const add = onNewTask && <Button variant="secondary" icon={<Plus aria-hidden className="size-4" />} onClick={onNewTask}>派个任务</Button>

  return (
    <Page title="任务" action={(decisions.length > 0 || tasks.length > 0) && add} {...state}>
      {!decisions.length && !tasks.length && (
        <Card><EmptyState icon={<ListChecks aria-hidden />} title="还没有任务" description="派出第一个任务后，进度和需要你决定的事都会出现在这里。" action={add} /></Card>
      )}
      {tasks.length>0&&<div className="fu-task-toolbar">
        <SlidingChoice buttons label="任务视图" items={[{id:'list',label:'列表'},{id:'board',label:'关注看板'}]} value={view} onChange={setView}/>
        <MotionMenu label="筛选任务" items={filterItems} value={scope} onChange={setScope}/>
      </div>}
      {view==='board' && tasks.length>0 && <div className="fu-focus-board fu-in">
        <p>拖动卡片或点箭头调整关注范围，不改变执行状态。</p>
        <TaskBoard columns={['其他任务','重点关注']} moveLabel="移到另一列"
          tasks={shown.map(t=>({id:t.id,title:t.title,done:focused.includes(t.id),detail:[t.agent,t.statusLabel??taskStatuses[t.status].label].filter(Boolean).join(' · ')}))}
          onOpen={onOpenTask? id=>{const task=tasks.find(t=>t.id===id);if(task)onOpenTask(task)}:undefined}
          onChange={next=>{
            const ids=[...focused.filter(id=>!next.some(t=>t.id===id)),...next.filter(t=>t.done).map(t=>t.id)]
            setLocalFocus(ids);onFocusChange?.(ids)
          }}/>
      </div>}
      {tasks.length>0&&!shown.length&&<p role="status" className="fu-filter-empty">当前筛选下没有任务</p>}
      {decisions.length > 0 && (
        <PageSection title="等你处理" count={decisions.length} tone="attention">
          <div className="flex flex-col gap-3">
            {lead && (
              <DecisionCard
                key={lead.id}
                icon={<AgentAvatar name={lead.agent} size={24} />}
                kind={`${lead.agent}，${lead.task}`}
                title={lead.title}
                meta={lead.waited}
                context={lead.context}
                evidence={lead.evidence}
                actions={lead.actions}
                onCommit={(action) => onDecide(lead, action)}
              />
            )}
            {rest.length > 0 && (
              <DecisionQueue
                title={lead ? '后面还有' : '还在等你'}
                items={rest.map((item) => ({ ...item, meta: `${item.agent}，${item.task}`, source: item }))}
                onOpen={onOpenDecision && ((item) => onOpenDecision(item.source))}
                onCommit={(item, action) => onDecide(item.source, action)}
              />
            )}
          </div>
        </PageSection>
      )}
      {view==='list' && scope!=='done' && open.length > 0 && <PageSection title="进行中" count={open.length} tone="running">{list(open)}</PageSection>}
      {view==='list' && scope!=='open' && done.length > 0 && <PageSection title="已结束" count={done.length}>{list(done)}</PageSection>}
    </Page>
  )
}
