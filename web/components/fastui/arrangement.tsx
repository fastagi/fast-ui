'use client'

import { useState, useRef, useId, createContext, useContext, type ReactNode, type ComponentProps } from 'react'
import { ArrowUp, ChevronDown, ChevronLeft, ChevronRight, PanelLeft, X } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { Menu, type MenuItem } from '@/components/fastui/menu'

type Content = { children: ReactNode }
export function Space({ children, vertical = false }: Content & { vertical?: boolean }) {
  return <div className={vertical ? 'fu-stack' : 'fu-flow'}>{children}</div>
}
export function Row({ children }: Content) {
  return <div className="fu-row">{children}</div>
}
export function Col({ children, span = 12 }: Content & { span?: number }) {
  return <div style={{ gridColumn: 'span ' + Math.max(1, Math.min(24, Math.round(span))) }}>{children}</div>
}
export function Layout({
  header,
  aside,
  children,
  footer,
}: Content & { header?: ReactNode; aside?: ReactNode; footer?: ReactNode }) {
  return (
    <div className="fu-box fu-layout">
      {header && <header>{header}</header>}
      <div>
        {aside && <aside>{aside}</aside>}
        <section>{children}</section>
      </div>
      {footer && <footer>{footer}</footer>}
    </div>
  )
}
export function CardGroup({ children }: Content) {
  return <div className="fu-cards">{children}</div>
}
export function Divider({ children }: { children?: ReactNode }) {
  return (
    <div role="separator" className="fu-divider">
      {children}
    </div>
  )
}
export function ButtonGroup({ label, children }: Content & { label: string }) {
  return (
    <div role="group" aria-label={label} className="fu-joined">
      {children}
    </div>
  )
}
export function SplitButtonGroup({
  label,
  more,
  items,
  onClick,
}: {
  label: string
  more: string
  items: MenuItem[]
  onClick: () => void
}) {
  return (
    <ButtonGroup label={label}>
      <Button onClick={onClick}>{label}</Button>
      <Menu
        trigger={
          <Button aria-label={more} size="icon">
            <ChevronDown />
          </Button>
        }
        items={items}
      />
    </ButtonGroup>
  )
}
export function IconButton({ label, ...props }: Omit<ComponentProps<typeof Button>, 'size'> & { label: string }) {
  return <Button {...props} aria-label={label} size="icon" />
}
export function Tag({ children, onRemove, removeLabel }: Content & { onRemove?: () => void; removeLabel?: string }) {
  return (
    <span className="fu-tag">
      {children}
      {onRemove && (
        <button type="button" aria-label={removeLabel ?? '×'} onClick={onRemove}>
          <X size={12} />
        </button>
      )}
    </span>
  )
}
export function TagGroup({ items }: { items: string[] }) {
  return (
    <div className="fu-flow">
      {items.map((v) => (
        <Tag key={v}>{v}</Tag>
      ))}
    </div>
  )
}
export function SplitTagGroup({ items }: { items: string[] }) {
  return (
    <div className="fu-flow">
      {items.map((v, i) => (
        <span className="fu-split-tag" key={v}>
          {i > 0 && <span aria-hidden>/</span>}
          {v}
        </span>
      ))}
    </div>
  )
}
export function OverflowList({ items, limit = 2 }: { items: string[]; limit?: number }) {
  const [all, set] = useState(false)
  return (
    <div className="fu-flow">
      {items.slice(0, all ? undefined : limit).map((x) => (
        <Tag key={x}>{x}</Tag>
      ))}
      {items.length > limit && (
        <button className="fu-action" type="button" aria-expanded={all} onClick={() => set(!all)}>
          {all ? '−' : '+' + (items.length - limit)}
        </button>
      )}
    </div>
  )
}
export function AvatarGroup({ names, max = 3 }: { names: string[]; max?: number }) {
  return (
    <div className="fu-faces">
      {names.slice(0, max).map((n) => (
        <span key={n} role="img" aria-label={n} title={n}>
          {Array.from(n)[0]}
        </span>
      ))}
      {names.length > max && <span title={names.slice(max).join(', ')}>+{names.length - max}</span>}
    </div>
  )
}
export function Avatar({ name }: { name: string }) {
  return <AvatarGroup names={[name]} />
}
export function Badge({ children, count }: Content & { count: number }) {
  return (
    <span className="fu-count">
      {children}
      {count > 0 && <sup>{count > 99 ? '99+' : count}</sup>}
    </span>
  )
}
export function Collapse({ items }: { items: Record<string, ReactNode> }) {
  const name = useId()
  return (
    <div className="fu-box fu-disclosure">
      {Object.entries(items).map(([k, v]) => (
        <details key={k} name={name}>
          <summary>
            {k}
            <ChevronDown size={16} />
          </summary>
          <div>{v}</div>
        </details>
      ))}
    </div>
  )
}
export function Collapsible({ label, children }: Content & { label: string }) {
  return <Collapse items={{ [label]: children }} />
}
type Links = { items: { label: string; href: string }[]; label: string }
export function Anchor({ items, label }: Links) {
  return (
    <nav className="fu-anchor" aria-label={label}>
      {items.map(({ label, href }) => (
        <a href={href} key={href}>
          {label}
        </a>
      ))}
    </nav>
  )
}
export function Breadcrumb({ items, label }: Links) {
  return (
    <nav className="fu-flow fu-crumb" aria-label={label}>
      {items.map(({ label, href }, i) =>
        i === items.length - 1 ? (
          <span key={href} aria-current="page">
            {label}
          </span>
        ) : (
          <a href={href} key={href}>
            {label}
          </a>
        ),
      )}
    </nav>
  )
}
type Sections = { items: { name: string; children?: string[] }[]; label: string; onChange?: (value: string) => void }
export function Nav({ items, label, onChange }: Sections) {
  const [active, set] = useState(items[0]?.children?.[0] ?? items[0]?.name)
  function link(v: string) {
    return (
      <button
        type="button"
        className="fu-action"
        key={v}
        aria-current={active === v ? 'page' : undefined}
        onClick={() => {
          set(v)
          onChange?.(v)
        }}
      >
        {v}
      </button>
    )
  }
  return (
    <nav className="fu-tree" aria-label={label}>
      {items.map((i) =>
        i.children ? (
          <details key={i.name} open>
            <summary>{i.name}</summary>
            {i.children.map(link)}
          </details>
        ) : (
          link(i.name)
        ),
      )}
    </nav>
  )
}
export function Sidebar(props: Sections) {
  const [expanded, set] = useState(true)
  return (
    <div className="fu-box fu-side">
      <Button variant="ghost" aria-expanded={expanded} icon={<PanelLeft />} onClick={() => set(!expanded)}>
        {props.label}
      </Button>
      <div hidden={!expanded}>
        <Nav {...props} />
      </div>
    </div>
  )
}
export function Pagination({
  total,
  initial = 1,
  onChange,
}: {
  total: number
  initial?: number
  onChange?: (page: number) => void
}) {
  const [requested, set] = useState(initial)
  const count = Math.max(1, Math.floor(total)),
    page = Math.min(count, Math.max(1, requested))
  function change(n: number) {
    set(n)
    onChange?.(n)
  }
  return (
    <div className="fu-flow">
      <Button variant="secondary" size="icon" aria-label="−1" disabled={page === 1} onClick={() => change(page - 1)}>
        <ChevronLeft />
      </Button>
      <output>
        {page} / {count}
      </output>
      <Button
        variant="secondary"
        size="icon"
        aria-label="+1"
        disabled={page === count}
        onClick={() => change(page + 1)}
      >
        <ChevronRight />
      </Button>
    </div>
  )
}
export function BackTop({ label, target }: { label: string; target?: () => HTMLElement | null }) {
  return (
    <Button
      variant="secondary"
      icon={<ArrowUp />}
      onClick={() => {
        const el = target ? target() : window
        el?.scrollTo?.({
          top: 0,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        })
      }}
    >
      {label}
    </Button>
  )
}
export function Resizable({ first, second, label }: { first: ReactNode; second: ReactNode; label: string }) {
  const [width, set] = useState(44)
  const host = useRef<HTMLDivElement>(null)
  return (
    <div className="fu-box fu-resize" ref={host}>
      <section style={{ width: width + '%' }}>{first}</section>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-valuenow={width}
        aria-valuemin={20}
        aria-valuemax={80}
        aria-label={label}
        tabIndex={0}
        onKeyDown={(e) => {
          if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault()
            set(Math.min(80, Math.max(20, width + (e.key === 'ArrowRight' ? 5 : -5))))
          }
        }}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
          const r = host.current!.getBoundingClientRect()
          set(Math.round(Math.min(80, Math.max(20, (100 * (e.clientX - r.left)) / r.width))))
        }}
      />
      <section>{second}</section>
    </div>
  )
}
type Settings = { locale: string; disabled: boolean }
const Context = createContext<Settings>({ locale: 'zh-CN', disabled: false })
export function ConfigProvider({ children, locale, disabled }: Content & Partial<Settings>) {
  const parent = useContext(Context)
  const value = { locale: locale ?? parent.locale, disabled: disabled ?? parent.disabled }
  return (
    <Context.Provider value={value}>
      <fieldset disabled={value.disabled} lang={value.locale} className="fu-stack">
        {children}
      </fieldset>
    </Context.Provider>
  )
}
export function LocaleProvider({ locale, children }: Content & { locale: string }) {
  return <ConfigProvider locale={locale}>{children}</ConfigProvider>
}
export const ConfigConsumer = Context.Consumer
export function LocaleConsumer({ children }: { children: (locale: string) => ReactNode }) {
  return <>{children(useContext(Context).locale)}</>
}
/** Geometry comes from the caller. Leave label out inside a named button. */
export function Icon({ children, label, size }: Content & { label?: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size ?? 'var(--fu-icon-md)'}
      height={size ?? 'var(--fu-icon-md)'}
      stroke="currentColor"
      fill="none"
      strokeWidth="var(--fu-icon-stroke)"
      strokeLinejoin="round"
      strokeLinecap="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
    >
      {children}
    </svg>
  )
}
