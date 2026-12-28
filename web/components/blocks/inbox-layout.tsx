import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { cn } from '@/lib/utils'

export interface InboxRow {
  id: string
  title: ReactNode
  /** One quiet line: who asks, for what. */
  meta?: ReactNode
  /** Right end of the first line, usually how long it has waited. */
  time?: ReactNode
  icon?: ReactNode
  /** Rows with the same group sit together under this heading. Keep them next to each other. */
  group?: string
}

export interface InboxLayoutProps<Row extends InboxRow = InboxRow> extends Omit<ComponentProps<'div'>, 'children' | 'onSelect'> {
  /** Accessible name of the list. */
  label: string
  /** Oldest first. Never empty: show an empty state instead of this layout. */
  rows: readonly Row[]
  /** Any card, with its own rules and buttons. Stays mounted while another row is open, so drafts and undo survive. */
  renderDetail: (row: Row) => ReactNode
  /** Opens this one first, for links that lead to one item. */
  defaultSelected?: string
  /** The row a person opened, or undefined when they went back to the list. */
  onSelect?: (row: Row | undefined) => void
  backLabel?: string
}

/** A list on the left and one item on the right. Narrow screens show the list, then the item. */
export function InboxLayout<Row extends InboxRow>({ label, rows, renderDetail, defaultSelected, onSelect, backLabel = '返回列表', className, ...props }: InboxLayoutProps<Row>) {
  const [picked, setPicked] = useState(defaultSelected)
  const [followed, setFollowed] = useState(defaultSelected)
  if (defaultSelected !== followed) {
    setFollowed(defaultSelected)
    setPicked(defaultSelected)
  }
  const opened = rows.some((row) => row.id === picked)
  const shown = opened ? picked : rows[0]?.id
  const list = useRef<HTMLUListElement>(null)
  const detail = useRef<HTMLDivElement>(null)
  const moveFocus = useRef<'detail' | 'list' | undefined>(undefined)
  const opener = useRef<string | undefined>(defaultSelected)
  const previous = useRef(shown)

  useEffect(() => {
    const removed = previous.current !== undefined && !rows.some((row) => row.id === previous.current)
    previous.current = shown
    if (moveFocus.current === 'detail' && !list.current?.offsetParent) {
      detail.current?.querySelector('button')?.focus()
    } else if (moveFocus.current === 'list') {
      const index = rows.findIndex((row) => row.id === opener.current)
      list.current?.querySelectorAll('button')[Math.max(0, index)]?.focus()
    } else if (removed && document.activeElement === document.body) {
      // A background decision can settle while another row or navigation control has focus.
      list.current?.querySelector<HTMLButtonElement>('button[aria-current="true"]')?.focus()
    }
    moveFocus.current = undefined
  }, [picked, shown, rows])

  return (
    <div className={cn('grid grid-cols-[minmax(0,1fr)] items-start gap-5 text-[var(--fu-ink)] lg:grid-cols-[minmax(240px,320px)_minmax(0,1fr)]', className)} {...props}>
      <ul ref={list} aria-label={label} className={cn('m-0 flex min-w-0 list-none flex-col gap-1 p-0', opened && 'max-lg:hidden')}>
        {rows.map((row, i) => (
          <li key={row.id}>
            {row.group && row.group !== rows[i - 1]?.group && <p className={cn('m-0 truncate px-2.5 pb-1.5 text-[length:var(--fu-text-2)] font-medium leading-5 text-[var(--fu-ink-2)]', i > 0 && 'pt-4')}>{row.group}</p>}
            <button
              type="button"
              aria-current={row.id === shown || undefined}
              onClick={() => { moveFocus.current = 'detail'; setPicked(row.id); onSelect?.(row) }}
              className={cn('flex w-full cursor-pointer gap-3 rounded-[var(--fu-r-card)] px-3 py-3 text-left transition-colors motion-reduce:transition-none hover:bg-[var(--fu-fill)] focus-visible:outline-2 focus-visible:outline-[var(--fu-focus)]', row.id === shown && 'lg:bg-[var(--fu-selected)] lg:text-[var(--fu-on-soft)] lg:[box-shadow:inset_0_0_0_1px_color-mix(in_srgb,var(--fu-primary)_18%,transparent)] lg:hover:bg-[var(--fu-selected)]')}
            >
              {row.icon && <span className="mt-0.5 shrink-0">{row.icon}</span>}
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="line-clamp-2 min-w-0 flex-1 break-words text-[length:var(--fu-text)] font-medium leading-5">{row.title}</span>
                  {row.time && <span className="shrink-0 text-[length:var(--fu-text-2)] leading-5 text-[var(--fu-ink-2)]">{row.time}</span>}
                </span>
                {row.meta && <span className="mt-1 line-clamp-2 break-words text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{row.meta}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div ref={detail} tabIndex={-1} className={cn('min-w-0 outline-none', !opened && 'max-lg:hidden')}>
        <Button variant="ghost" size="sm" className="-ml-3 mb-2 lg:hidden" icon={<ArrowLeft aria-hidden className="size-4" />} onClick={() => { opener.current = shown; moveFocus.current = 'list'; setPicked(undefined); onSelect?.(undefined) }}>{backLabel}</Button>
        {rows.map((row) => <div key={row.id} hidden={row.id !== shown}>{renderDetail(row)}</div>)}
      </div>
    </div>
  )
}
