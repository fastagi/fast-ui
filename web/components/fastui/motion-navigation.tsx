'use client'

import { useId, useState, type ReactNode } from 'react'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'

type Option = { id: string; label: string; icon?: ReactNode; disabled?: boolean }
export function MotionMenu({
  items,
  label,
  value,
  onChange,
}: {
  items: Option[]
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const current = items.find((item) => item.id === value)
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="fu-mx mx-menu-trigger" aria-label={label + ' · ' + (current?.label ?? '')}>
        {current?.icon}
        {current?.label ?? label}
        <ChevronDown size={15} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="center" sideOffset={6} collisionPadding={10} className="fu-mx fu-material mx-menu">
          <Menu.RadioGroup value={value} onValueChange={onChange} aria-label={label}>
            {items.map((item) => (
              <Menu.RadioItem className="fu-option" key={item.id} value={item.id} disabled={item.disabled}>
                {item.icon}
                <span>{item.label}</span>
                <Menu.ItemIndicator>
                  <Check size={14} />
                </Menu.ItemIndicator>
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

export function PageTransition({
  pages,
  label,
  previous,
  next,
  onChange,
}: {
  pages: { id: string; title: string; content: ReactNode }[]
  label: string
  previous: string
  next: string
  onChange?: (index: number) => void
}) {
  const id = useId()
  const [state, set] = useState({ active: 0, from: -1 })
  if (!pages.length) return null
  const current = Math.min(pages.length - 1, state.active)
  function go(target: number) {
    if (target === current || target < 0 || target >= pages.length) return
    set({ active: target, from: current })
    onChange?.(target)
  }
  return (
    <section className="fu-mx mx-pages" aria-label={label} data-back={current < state.from}>
      <header>
        <button
          type="button"
          className="mx-icon-button"
          disabled={!current}
          aria-label={previous}
          onClick={() => go(current - 1)}
        >
          <ChevronLeft />
        </button>
        <strong aria-live="polite">
          <span key={pages[current].id}>{pages[current].title}</span>
        </strong>
        <button
          type="button"
          className="mx-icon-button"
          disabled={current === pages.length - 1}
          aria-label={next}
          onClick={() => go(current + 1)}
        >
          <ChevronRight />
        </button>
      </header>
      <PagePanels pages={pages} current={current} from={state.from} id={id} />
      <footer>
        {pages.map((p, i) => (
          <button
            type="button"
            key={p.id}
            aria-current={i === current ? 'step' : undefined}
            aria-controls={id + i}
            aria-label={p.title}
            onClick={() => go(i)}
          />
        ))}
      </footer>
    </section>
  )
}

export function PagePanels({
  pages,
  current,
  from,
  id,
}: {
  pages: { id: string; content: ReactNode }[]
  current: number
  from: number
  id: string
}) {
  return (
    <div className="mx-scenes">
      {pages.map((p, i) => (
        <div
          id={id + i}
          key={p.id}
          inert={current !== i}
          data-position={Math.sign(i - current)}
          data-scene={current === i ? (from < 0 ? 'initial' : 'active') : i === from ? 'exit' : 'hidden'}
        >
          {p.content}
        </div>
      ))}
    </div>
  )
}
