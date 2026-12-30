'use client'

import { useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown, Check, ChevronLeft, ChevronRight } from 'lucide-react'

type Column<T> = { key: keyof T & string; title: string; numeric?: boolean; render?: (item: T) => ReactNode }
export function Table<T extends { id: string }>({
  rows,
  columns,
  caption,
  empty = '—',
  selectable,
  onSelectionChange,
}: {
  rows: T[]
  columns: Column<T>[]
  caption: string
  empty?: ReactNode
  selectable?: boolean
  onSelectionChange?: (ids: string[]) => void
}) {
  const [sort, setSort] = useState<{ key: keyof T; asc: boolean }>()
  const [selected, setSelected] = useState<string[]>([])
  const selectedSet = new Set(selected)
  const ids = rows.filter((r) => selectedSet.has(r.id)).map((r) => r.id)
  function select(next: string[]) {
    setSelected(next)
    onSelectionChange?.(next)
  }
  const ordered = sort
    ? [...rows].sort(
        (a, b) =>
          String(a[sort.key] ?? '').localeCompare(String(b[sort.key] ?? ''), undefined, { numeric: true }) *
          (sort.asc ? 1 : -1),
      )
    : rows
  return (
    <div className="fu-box fu-scroll fu-table-wrap">
      <table className="fu-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {selectable && (
              <th>
                <input
                  className="fu-check"
                  type="checkbox"
                  aria-label={caption}
                  disabled={!rows.length}
                  checked={!!rows.length && ids.length === rows.length}
                  ref={(el) => {
                    if (el) el.indeterminate = ids.length > 0 && ids.length < rows.length
                  }}
                  onChange={(e) => select(e.target.checked ? rows.map((r) => r.id) : [])}
                />
              </th>
            )}
            {columns.map((col) => {
              const current = sort?.key === col.key
              const Icon = current ? (sort.asc ? ArrowUp : ArrowDown) : ChevronsUpDown
              return (
                <th
                  key={col.key}
                  scope="col"
                  data-numeric={col.numeric}
                  aria-sort={current ? (sort.asc ? 'ascending' : 'descending') : undefined}
                >
                  <button
                    type="button"
                    className="fu-sort"
                    onClick={() => setSort(current && !sort.asc ? undefined : { key: col.key, asc: !current })}
                  >
                    {col.title}
                    <Icon size={13} aria-hidden />
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {ordered.map((row) => (
            <tr key={row.id} data-selected={selectedSet.has(row.id)}>
              {selectable && (
                <td>
                  <input
                    aria-label={row.id}
                    className="fu-check"
                    type="checkbox"
                    checked={selectedSet.has(row.id)}
                    onChange={(e) => select(e.target.checked ? [...ids, row.id] : ids.filter((i) => i !== row.id))}
                  />
                </td>
              )}
              {columns.map((c) => (
                <td key={c.key} data-numeric={c.numeric}>
                  {c.render ? c.render(row) : String(row[c.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={columns.length + Number(!!selectable)}>{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export function Descriptions({ items }: { items: Record<string, ReactNode> }) {
  return (
    <dl className="fu-box fu-pairs">
      {Object.entries(items).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
export function List({ items }: { items: { id: string; title: ReactNode; detail?: ReactNode; action?: ReactNode }[] }) {
  return (
    <ul className="fu-box fu-pairs">
      {items.map((i) => (
        <li key={i.id}>
          <div>
            {i.title}
            {i.detail && <small>{i.detail}</small>}
          </div>
          {i.action}
        </li>
      ))}
    </ul>
  )
}
export function Timeline({ items }: { items: { time: string; title: ReactNode; detail?: ReactNode }[] }) {
  return (
    <ol className="fu-timeline">
      {items.map(({ time, title, detail }, i) => (
        <li key={i}>
          <time>{time}</time>
          <div>
            {title}
            <small>{detail}</small>
          </div>
        </li>
      ))}
    </ol>
  )
}
export function Steps({
  items,
  initial = 0,
  onChange,
}: {
  items: string[]
  initial?: number
  onChange?: (index: number) => void
}) {
  const [step, set] = useState(initial)
  return (
    <ol className="fu-steps">
      {items.map((item, i) => (
        <li key={item} data-done={i < step}>
          <button
            type="button"
            aria-current={step === i ? 'step' : undefined}
            onClick={() => {
              set(i)
              onChange?.(i)
            }}
          >
            <span>{i < step ? <Check size={14} /> : i + 1}</span>
            {item}
          </button>
        </li>
      ))}
    </ol>
  )
}
export function JsonViewer({ value, label = 'JSON' }: { value: unknown; label?: string }) {
  function branch(v: unknown, k: string, depth: number): ReactNode {
    if (!v || typeof v !== 'object')
      return (
        <div key={k}>
          {k} <span>{JSON.stringify(v)}</span>
        </div>
      )
    const rows = Object.entries(v)
    return (
      <details key={k} open={depth < 2}>
        <summary>
          {k} <small>{Array.isArray(v) ? '[' + rows.length + ']' : '{' + rows.length + '}'}</small>
        </summary>
        {rows.map(([key, item]) => branch(item, key, depth + 1))}
      </details>
    )
  }
  return <div className="fu-box fu-json">{branch(value, label, 0)}</div>
}
export function Highlight({ text, query }: { text: string; query: string }) {
  const term = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return (
    <span className="fu-type">
      {term
        ? text.split(new RegExp('(' + term + ')', 'gi')).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))
        : text}
    </span>
  )
}
export function Typography({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="fu-type">
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  )
}
export function Calendar({
  initial,
  locale = 'zh-CN',
  onChange,
}: {
  initial?: Date
  locale?: string
  onChange?: (date: Date) => void
}) {
  const [value, setValue] = useState(() => initial ?? new Date())
  const [month, move] = useState(value)
  const year = month.getFullYear(),
    m = month.getMonth()
  const offset = (new Date(year, m, 1).getDay() + 6) % 7
  const count = new Date(year, m + 1, 0).getDate()
  const fmt = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long' })
  const short = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  return (
    <div className="fu-box fu-calendar">
      <header>
        {[-1, 1].map((n) => (
          <button
            type="button"
            className="fu-action"
            key={n}
            aria-label={fmt.format(new Date(year, m + n, 1))}
            onClick={() => move(new Date(year, m + n, 1))}
          >
            {n === -1 ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        ))}
        <strong aria-live="polite">{fmt.format(month)}</strong>
      </header>
      <div>
        {Array.from({ length: 7 }, (_, i) => (
          <small key={i}>{short.format(new Date(2024, 0, i + 1))}</small>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const date = new Date(year, m, i + 1)
          return (
            <button
              key={i}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className="fu-action"
              type="button"
              aria-label={date.toLocaleDateString(locale, { dateStyle: 'long' })}
              aria-pressed={value.toDateString() === date.toDateString()}
              onClick={() => {
                setValue(date)
                onChange?.(new Date(date))
              }}
            >
              {i + 1}
            </button>
          )
        })}
      </div>
    </div>
  )
}
