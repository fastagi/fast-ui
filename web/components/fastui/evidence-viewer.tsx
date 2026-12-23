'use client'

import { Check, ChevronDown, FlaskConical, Image, ScrollText, X } from 'lucide-react'
import { useId, useState, type ComponentProps } from 'react'
import { Button } from '@/components/fastui/button'
import { cn } from '@/lib/utils'

interface EvidenceBase {
  id: string
  title: string
  /** Quiet line: what kind of proof, how long it took, size. */
  meta?: string
}

export interface TestCase {
  name: string
  status: 'passed' | 'failed' | 'skipped'
  duration?: string
}

export type Evidence =
  | (EvidenceBase & { kind: 'test'; status: 'passed' | 'failed'; cases?: TestCase[]; output?: string })
  | (EvidenceBase & { kind: 'screenshot'; src: string; alt: string })
  | (EvidenceBase & { kind: 'log'; text: string })

const icons = { test: FlaskConical, screenshot: Image, log: ScrollText }
const caseLabels = { passed: '通过', failed: '没过', skipped: '跳过' }
const TAIL = 500

function Output({ text, label }: { text: string; label: string }) {
  const [all, setAll] = useState(false)
  if (!text.trim()) return <p className="m-0 text-[length:var(--fu-text)] text-[var(--fu-ink-2)]">没有留下输出</p>
  const lines = text.replace(/\n$/, '').split('\n')
  const cut = !all && lines.length > TAIL
  return (
    <div>
      {cut && (
        <div className="mb-2 flex flex-wrap items-center gap-2 text-[length:var(--fu-text)] text-[var(--fu-ink-2)]">
          共 {lines.length} 行，先看最后 {TAIL} 行
          <Button variant="ghost" size="sm" onClick={() => setAll(true)}>看全部</Button>
        </div>
      )}
      <pre
        tabIndex={0}
        role="region"
        aria-label={label}
        className="m-0 max-h-72 overflow-auto rounded-[var(--fu-r-control)] bg-[var(--fu-side)] px-3.5 py-3 font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)] leading-5 text-[var(--fu-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)]"
      >
        {(cut ? lines.slice(-TAIL) : lines).join('\n')}
      </pre>
    </div>
  )
}

function Screenshot({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState<string>()
  if (!src || failed === src) return <p role="alert" className="m-0 text-[length:var(--fu-text)] text-[var(--fu-danger-fg)]">截图打不开，可能已经过期</p>
  return <img src={src} alt={alt} onError={() => setFailed(src)} className="block h-auto max-w-full rounded-[var(--fu-r-control)] bg-[var(--fu-side)]" />
}

function Body({ item }: { item: Evidence }) {
  if (item.kind === 'screenshot') return <Screenshot src={item.src} alt={item.alt} />
  if (item.kind === 'log') return <Output text={item.text} label={`${item.title} 的内容`} />
  return (
    <div className="flex flex-col gap-3">
      {item.cases && item.cases.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[length:var(--fu-text-2)] leading-[18px]">
          {item.cases.map((test, i) => (
            <li key={i} className="flex items-baseline gap-3">
              <span className="min-w-0 flex-1 break-words">{test.name}</span>
              <span className={cn('shrink-0', test.status === 'passed' ? 'text-[var(--fu-success-fg)]' : test.status === 'failed' ? 'text-[var(--fu-danger-fg)]' : 'text-[var(--fu-ink-2)]')}>{caseLabels[test.status]}</span>
              {test.duration && <span className="shrink-0 tabular-nums text-[var(--fu-ink-3)]">{test.duration}</span>}
            </li>
          ))}
        </ul>
      )}
      {(item.output !== undefined || !item.cases?.length) && <Output text={item.output ?? ''} label={`${item.title} 的输出`} />}
    </div>
  )
}

export interface EvidenceViewerProps extends Omit<ComponentProps<'div'>, 'children'> {
  items: Evidence[]
  /** Opened on first render. One item is open at a time. */
  defaultOpenId?: string
  /** Drops the outer border when it already sits inside a card or a row. */
  flush?: boolean
}

export function EvidenceViewer({ items, defaultOpenId, flush = false, className, ...props }: EvidenceViewerProps) {
  const uid = useId()
  const [open, setOpen] = useState<string | null>(defaultOpenId ?? null)
  return (
    <div className={cn('w-full overflow-hidden text-[var(--fu-ink)]', !flush && 'rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)]', className)} {...props}>
      {items.length === 0 && <p className={cn('m-0 text-[length:var(--fu-text)] text-[var(--fu-ink-2)]', !flush && 'px-[var(--fu-pad)] py-[var(--fu-pad)]')}>还没有证据，先别当它做完了</p>}
      {items.map((item, i) => {
        const Icon = icons[item.kind]
        const expanded = open === item.id
        return (
          <div key={item.id} className={cn(i > 0 && 'border-t border-[var(--fu-line)]')}>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={`${uid}-${item.id}`}
              onClick={() => setOpen(expanded ? null : item.id)}
              className={cn('flex min-h-10 w-full cursor-pointer items-center gap-2.5 py-2 text-left text-[length:var(--fu-text)] leading-5 transition-colors hover:bg-[var(--fu-side)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--fu-focus)]', flush ? 'rounded-[var(--fu-r-control)] px-2' : 'px-[var(--fu-pad)]')}
            >
              <Icon aria-hidden className="size-4 shrink-0 text-[var(--fu-ink-2)]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{item.title}</span>
                {item.meta && <span className="block truncate text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{item.meta}</span>}
              </span>
              {item.kind === 'test' ? (
                <span className={cn('inline-flex shrink-0 items-center gap-1 text-[length:var(--fu-text-2)]', item.status === 'passed' ? 'text-[var(--fu-success-fg)]' : 'text-[var(--fu-danger-fg)]')}>
                  {item.status === 'passed' ? <Check aria-hidden className="size-3.5" /> : <X aria-hidden className="size-3.5" />}
                  {item.status === 'passed' ? '通过' : '没过'}
                </span>
              ) : (
                <span className="shrink-0 text-[length:var(--fu-text-2)] text-[var(--fu-ink-3)]">{expanded ? '收起' : '查看'}</span>
              )}
              <ChevronDown aria-hidden className={cn('size-3.5 shrink-0 text-[var(--fu-ink-3)] transition-transform motion-reduce:transition-none', expanded && 'rotate-180')} />
            </button>
            <div id={`${uid}-${item.id}`} className="fu-fold" data-open={expanded} inert={!expanded}>
              <div><div className={cn('pb-4 pt-1', flush ? 'px-2' : 'px-[var(--fu-pad)]')}>{expanded && <Body item={item} />}</div></div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
