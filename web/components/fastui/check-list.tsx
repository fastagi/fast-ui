'use client'

import { Check, ChevronDown, CircleDashed, Minus, TriangleAlert, User, X, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { toneSurface, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

/** accepted means accepted with a known defect. */
export type CheckStatus = 'pending' | 'passed' | 'failed' | 'manual' | 'accepted' | 'skipped'

export interface CheckItem {
  id: string
  title: string
  status: CheckStatus
  /** Where the pass comes from, e.g. the test and its duration. A passed item without it stays open. */
  evidence?: string
  /** Why it failed, was skipped, needs a person, or where the defect went. */
  note?: string
  /** Opens under the row, e.g. an EvidenceViewer. */
  detail?: ReactNode
}

type View = CheckStatus | 'unproven'

const views: Record<View, { label: string; tone: Tone; icon: LucideIcon; bar: string }> = {
  pending: { label: '还没验', tone: 'neutral', icon: CircleDashed, bar: 'bg-[var(--fu-line)]' },
  passed: { label: '通过', tone: 'success', icon: Check, bar: 'bg-[var(--fu-success-dot)]' },
  failed: { label: '没通过', tone: 'danger', icon: X, bar: 'bg-[var(--fu-danger-dot)]' },
  manual: { label: '等你确认', tone: 'attention', icon: User, bar: 'bg-[var(--fu-attention-dot)]' },
  accepted: { label: '带缺陷接受', tone: 'warning', icon: TriangleAlert, bar: 'bg-[var(--fu-warning-dot)]' },
  skipped: { label: '已跳过', tone: 'neutral', icon: Minus, bar: 'bg-[var(--fu-neutral-dot)]' },
  unproven: { label: '缺证据', tone: 'neutral', icon: CircleDashed, bar: 'bg-[var(--fu-line)]' },
}

const viewOf = (item: CheckItem): View => (item.status === 'passed' && !item.evidence?.trim() ? 'unproven' : item.status)

/** Use the same rule on the server before merging. */
export function isCheckOpen(item: CheckItem) {
  return !['passed', 'accepted', 'skipped'].includes(viewOf(item))
}

function blockedReason(items: CheckItem[]) {
  if (!items.length) return '还没有验收项，不能合并'
  const count = (view: View) => items.filter((item) => viewOf(item) === view).length
  const parts = [
    [count('failed'), '条没通过'],
    [count('unproven'), '条缺证据'],
    [count('pending'), '条还没验'],
    [count('manual'), '条需要你确认'],
  ].filter(([n]) => n)
  return parts.length ? `还差 ${parts.map(([n, text]) => `${n} ${text}`).join('，')}` : undefined
}

function subline(item: CheckItem, view: View) {
  if (view === 'passed') return item.evidence
  if (view === 'unproven') return '没有证据，还不能算通过'
  if (view === 'manual') return item.note ?? '机器判断不了，需要你确认'
  return item.note ? `${views[view].label}，${item.note}` : views[view].label
}

export interface CheckListProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: ReactNode
  items: CheckItem[]
  /** The person confirms a manual item. Set it to passed and write who confirmed into evidence. */
  onPass?: (id: string) => void
  /** The person accepts a manual item with a defect. Set it to accepted and write where the defect went into note. */
  onAcceptDefect?: (id: string) => void
  /** Leave out to hide the footer. Never called while something is open. */
  onMerge?: () => void
  mergeState?: 'idle' | 'merging' | 'merged'
  mergeLabel?: string
  mergedLabel?: string
  /** Why the last merge attempt failed. */
  mergeError?: string
}

export function CheckList({
  title = '验收清单',
  items,
  onPass,
  onAcceptDefect,
  onMerge,
  mergeState = 'idle',
  mergeLabel = '合并',
  mergedLabel = '已合并',
  mergeError,
  className,
  ...props
}: CheckListProps) {
  const uid = useId()
  const root = useRef<HTMLElement>(null)
  const decided = useRef(false)
  const [open, setOpen] = useState<string | null>(null)
  const blocked = blockedReason(items)
  const settled = items.filter((item) => !isCheckOpen(item)).length
  const firstManual = items.find((item) => item.status === 'manual')?.id

  // The pressed button disappears with its row state, so keyboard users continue at the next decision.
  useEffect(() => {
    if (!decided.current) return
    decided.current = false
    if (document.activeElement !== document.body) return
    root.current?.querySelector<HTMLElement>('[data-decide], [data-merge]')?.focus()
  }, [items])

  const decide = (handler: (id: string) => void, id: string) => {
    decided.current = true
    handler(id)
  }

  return (
    <section
      ref={root}
      aria-labelledby={`${uid}-title`}
      className={cn('w-full overflow-hidden rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] text-[var(--fu-ink)]', className)}
      {...props}
    >
      <div className="px-[var(--fu-pad)] pb-3 pt-4">
        <div className="flex items-baseline gap-2.5">
          <h3 id={`${uid}-title`} className="m-0 min-w-0 truncate text-[length:var(--fu-text-title)] font-medium">{title}</h3>
          <span className="ml-auto shrink-0 text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-2)]">
            <span className="sr-only">已完成 </span>
            {settled}/{items.length}
          </span>
        </div>
        {items.length > 0 && (
          <div aria-hidden className={cn('mt-3 flex', items.length <= 30 && 'gap-0.5')}>
            {items.map((item) => (
              <span key={item.id} className={cn('h-1 min-w-0 flex-1 rounded-full transition-colors duration-[var(--fu-base)] motion-reduce:transition-none', views[viewOf(item)].bar)} />
            ))}
          </div>
        )}
      </div>

      {items.length === 0 && <p className="m-0 border-t border-[var(--fu-line)] px-[var(--fu-pad)] py-6 text-[length:var(--fu-text)] text-[var(--fu-ink-2)]">还没有验收项。先写清楚怎样算做完。</p>}

      <ul className="m-0 list-none p-0">
        {items.map((item) => {
          const view = viewOf(item)
          const { label, tone, icon: Icon } = views[view]
          const expanded = open === item.id
          const text = (
            <>
              <span className="block break-words font-medium">{item.title}</span>
              <span className="block break-words text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{subline(item, view)}</span>
            </>
          )
          return (
            <li key={item.id} className="border-t border-[var(--fu-line)] text-[length:var(--fu-text)] leading-5">
              <div className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 px-[var(--fu-pad)] py-2">
                <span key={view} role="img" aria-label={label} className={cn('grid size-5 shrink-0 place-items-center rounded-full', toneSurface[tone], view === 'manual' && 'fu-pop')}>
                  <Icon aria-hidden className={cn('size-3', view === 'passed' && 'fu-draw')} strokeWidth={2.5} />
                </span>
                {item.detail ? (
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`${uid}-${item.id}`}
                    onClick={() => setOpen(expanded ? null : item.id)}
                    className="flex min-h-8 min-w-0 flex-1 basis-40 cursor-pointer items-center gap-2 rounded-[var(--fu-r-control)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)] pointer-coarse:min-h-11"
                  >
                    <span className="min-w-0 flex-1">{text}</span>
                    <ChevronDown aria-hidden className={cn('size-4 shrink-0 text-[var(--fu-ink-3)] transition-transform motion-reduce:transition-none', expanded && 'rotate-180')} />
                  </button>
                ) : (
                  <div className="min-w-0 flex-1 basis-40">{text}</div>
                )}
                {view === 'manual' && (onPass || onAcceptDefect) && (
                  <div role="group" aria-label={item.title} className="ml-auto flex gap-1.5">
                    {onPass && <Button data-decide variant={item.id === firstManual ? 'primary' : 'secondary'} onClick={() => decide(onPass, item.id)}>通过</Button>}
                    {onAcceptDefect && <Button data-decide variant="secondary" onClick={() => decide(onAcceptDefect, item.id)}>带缺陷接受</Button>}
                  </div>
                )}
              </div>
              {item.detail && (
                <div id={`${uid}-${item.id}`} className="fu-fold" data-open={expanded} inert={!expanded}>
                  <div><div className="px-[var(--fu-pad)] pb-4 pt-1">{item.detail}</div></div>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {onMerge && (
        <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--fu-line)] px-[var(--fu-pad)] py-3.5">
          {mergeState === 'merged' ? (
            <span className={cn('fu-in inline-flex h-[var(--fu-h)] items-center gap-1.5 rounded-[var(--fu-r-button)] px-[var(--fu-px)] text-[length:var(--fu-text)] font-medium', toneSurface.success)}>
              <Check aria-hidden className="fu-draw size-4" />
              {mergedLabel}
            </span>
          ) : (
            // aria-disabled keeps the button reachable, so the reason next to it gets read.
            <Button
              data-merge
              loading={mergeState === 'merging'}
              aria-disabled={blocked ? true : undefined}
              aria-describedby={`${uid}-reason`}
              onClick={() => { if (!blocked) onMerge() }}
              className={cn(blocked && 'cursor-not-allowed bg-[var(--fu-fill)] text-[var(--fu-ink-3)] hover:opacity-100 active:scale-100')}
            >
              {mergeLabel}
            </Button>
          )}
          <span id={`${uid}-reason`} role="status" className={cn('min-w-0 text-[length:var(--fu-text-2)] leading-5 text-[var(--fu-ink-2)]', mergeError && mergeState === 'idle' && !blocked && 'text-[var(--fu-danger-fg)]')}>
            {mergeState === 'merged' ? '记录已保存' : mergeState === 'merging' ? '正在合并' : (blocked ?? mergeError ?? '可以合并了')}
          </span>
        </div>
      )}
    </section>
  )
}
