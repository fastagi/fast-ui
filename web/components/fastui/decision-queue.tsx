'use client'

import { CircleCheck } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { DecisionButtons, DecisionError, DecisionOutcome, decisionResult, useDecision, useHeldFocus, type DecisionAction, type DecisionActions, type DecisionServerState } from '@/components/fastui/decision-card'
import { StatusBadge } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export interface DecisionQueueItem {
  /** Stable and unique. */
  id: string
  title: string
  /** Who asks and what for, for example “前端员工，权限申请”. */
  meta?: ReactNode
  actions: DecisionActions
  /** Set to anything but `open` when it was settled elsewhere. The row folds away. */
  state?: DecisionServerState
}

export interface DecisionQueueProps<Item extends DecisionQueueItem = DecisionQueueItem> extends Omit<ComponentProps<'section'>, 'title' | 'children'> {
  title?: string
  items: readonly Item[]
  /** Runs once per item, after its undo window closes. Reject with a readable reason to reopen the row. */
  onCommit: (item: Item, action: DecisionAction) => void | Promise<unknown>
  /** Makes titles clickable, to open the full card with its evidence. */
  onOpen?: (item: Item) => void
  undoSeconds?: number
  /** First load. Without it an empty list would claim that everything is done. */
  loading?: boolean
  /** Why the list could not load. */
  error?: ReactNode
  onRetry?: () => void
  emptyTitle?: string
  emptyText?: ReactNode
}

type Step = ReturnType<typeof useDecision>['step']
const focusRing = 'outline-none focus-visible:outline-2 focus-visible:outline-[var(--fu-focus)]'

interface RowProps<Item> {
  item: Item
  undoSeconds?: number
  onCommit: (item: Item, action: DecisionAction) => void | Promise<unknown>
  onOpen?: (item: Item) => void
  onStep: (id: string, step: Step) => void
  onLeave: (id: string) => void
  rowId: string
}

function Row<Item extends DecisionQueueItem>({ item, undoSeconds, onCommit, onOpen, onStep, onLeave, rowId }: RowProps<Item>) {
  const closed = (item.state ?? 'open') !== 'open'
  const { step, value, left, direct, error, decide, undo } = useDecision<DecisionAction>({ onCommit: (action) => onCommit(item, action), undoSeconds, closed })
  const gone = closed || step === 'done'
  const held = useHeldFocus<HTMLDivElement>(() => (gone ? onLeave(item.id) : held.ref.current?.focus()))
  const sending = step === 'sending'
  const collapsed = gone || (value && !(sending && direct))

  useEffect(() => onStep(item.id, step), [item.id, step])

  return (
    <li className="fu-fold" data-open={!gone} aria-hidden={gone || undefined}>
      <div>
        <div
          {...held}
          id={rowId}
          role="group"
          aria-label={item.title}
          tabIndex={-1}
          className={cn('border-t border-[var(--fu-line)] px-[var(--fu-pad)] focus-visible:-outline-offset-2', focusRing)}
        >
          <div hidden={!!collapsed}>
            <div className="fu-in flex flex-wrap items-center gap-x-3.5 gap-y-2 py-3">
              <div className="min-w-0 flex-[1_1_240px]">
                {onOpen ? (
                  <button type="button" onClick={() => onOpen(item)} className={cn('min-h-6 max-w-full cursor-pointer rounded-[var(--fu-r-tag)] text-left text-[length:var(--fu-text)] font-medium leading-5 [overflow-wrap:anywhere] hover:underline hover:underline-offset-4 pointer-coarse:min-h-11', focusRing)}>{item.title}</button>
                ) : (
                  <div className="text-[length:var(--fu-text)] font-medium leading-5 [overflow-wrap:anywhere]">{item.title}</div>
                )}
                {item.meta && <div className="mt-0.5 text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{item.meta}</div>}
              </div>
              <DecisionButtons
                quiet
                actions={item.actions}
                sendingId={sending ? value?.id : undefined}
                onDecide={(action) => {
                  decide(action, { skipUndo: action.highRisk })
                  onLeave(item.id)
                }}
              />
              {error && <div className="w-full"><DecisionError>{error}</DecisionError></div>}
            </div>
          </div>
          {value && collapsed && (
            <div className="py-1.5">
              <DecisionOutcome state={sending ? 'sending' : value.outcome} left={left} onUndo={step === 'undo' ? undo : undefined}>
                {decisionResult(value)}
                <span className="ml-2 text-[length:var(--fu-text)] text-[var(--fu-ink-3)]">{item.title}</span>
              </DecisionOutcome>
            </div>
          )}
        </div>
      </div>
    </li>
  )
}

export function DecisionQueue<Item extends DecisionQueueItem>({ title = '等你处理', items, onCommit, onOpen, undoSeconds, loading = false, error, onRetry, emptyTitle = '都处理完了', emptyText = '需要你决定时，会出现在这里。', className, ...props }: DecisionQueueProps<Item>) {
  const [steps, setSteps] = useState<Record<string, Step>>({})
  const uid = useId()
  const heading = useRef<HTMLHeadingElement>(null)

  const unsettled = items.filter((item) => (item.state ?? 'open') === 'open')
  const waiting = (item: Item) => (steps[item.id] ?? 'open') === 'open'
  const count = unsettled.filter(waiting).length
  const empty = unsettled.every((item) => steps[item.id] === 'done')
  const ready = !loading && !error

  // Focus lands on the row, not on its button, so a repeated Enter cannot approve something unread.
  const focusNext = (id: string) => {
    const at = items.findIndex((item) => item.id === id)
    const next = [...items.slice(at + 1), ...items.slice(0, at)].find((item) => unsettled.includes(item) && waiting(item))
    const target = next && document.getElementById(`${uid}-${next.id}`)
    ;(target ?? heading.current)?.focus()
  }

  return (
    <section aria-busy={loading || undefined} className={cn('w-full min-w-0 overflow-hidden rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] text-[var(--fu-ink)]', className)} {...props}>
      <div className="flex items-center gap-2.5 px-[var(--fu-pad)] py-3">
        <h3 ref={heading} tabIndex={-1} className={cn('m-0 rounded-[var(--fu-r-tag)] text-[length:var(--fu-text)] font-medium leading-5', focusRing)}>{title}</h3>
        {ready && <StatusBadge aria-hidden tone={count ? 'attention' : 'neutral'} icon={false} className="min-w-6 justify-center px-2 tabular-nums">{count > 99 ? '99+' : count}</StatusBadge>}
        <span role="status" className="sr-only">{ready ? (count ? `还有 ${count} 件等你处理` : emptyTitle) : loading ? '正在加载' : ''}</span>
      </div>

      {loading && (
        <div aria-hidden className="flex flex-col">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-4 border-t border-[var(--fu-line)] px-[var(--fu-pad)] py-4">
              <div className="fu-shimmer flex flex-1 flex-col gap-2"><span className="h-3 w-3/5 rounded-[var(--fu-r-control)] bg-[var(--fu-fill)]" /><span className="h-3 w-2/5 rounded-[var(--fu-r-control)] bg-[var(--fu-fill)]" /></div>
              <span className="fu-shimmer h-8 w-16 rounded-[var(--fu-r-control)] bg-[var(--fu-fill)]" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div role="alert" className="flex flex-wrap items-center gap-3 border-t border-[var(--fu-line)] px-[var(--fu-pad)] py-4 text-[length:var(--fu-text)] leading-5 text-[var(--fu-danger-fg)]">
          <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{error}</span>
          {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>重试</Button>}
        </div>
      )}

      {/* Rows stay mounted through a refresh, so reloading never cuts an undo window short. */}
      <div hidden={!ready}>
        <ul className="m-0 list-none p-0">
          {items.map((item) => (
            <Row
              key={item.id}
              item={item}
              undoSeconds={undoSeconds}
              onCommit={onCommit}
              onOpen={onOpen}
              onStep={(id, step) => setSteps((all) => (all[id] === step ? all : { ...all, [id]: step }))}
              onLeave={focusNext}
              rowId={`${uid}-${item.id}`}
            />
          ))}
        </ul>
        {empty && (
          <div className="fu-in flex flex-col items-center border-t border-[var(--fu-line)] px-[var(--fu-pad)] pb-8 pt-6 text-center">
            <CircleCheck aria-hidden className="mb-2 size-6 text-[var(--fu-success-dot)]" />
            <div className="text-[length:var(--fu-text)] font-medium leading-5">{emptyTitle}</div>
            <div className="mt-1 text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]">{emptyText}</div>
          </div>
        )}
      </div>
    </section>
  )
}
