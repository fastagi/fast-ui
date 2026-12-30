'use client'

import * as Radix from '@radix-ui/react-tabs'
import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface TabItem {
  value: string
  label: ReactNode
  /** Number after the label, capped at 99+. */
  count?: number
  disabled?: boolean
  content: ReactNode
}

export interface TabsProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'children' | 'dir'> {
  items: TabItem[]
  /** Names the tab row for screen readers. */
  label: string
  value?: string
  /** First enabled tab when left out. */
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Equal widths across the full row. */
  fill?: boolean
}

export function Tabs({ items, label, value, defaultValue, onValueChange, fill = false, className, ...props }: TabsProps) {
  const [own, setOwn] = useState(() => defaultValue ?? items.find((item) => !item.disabled)?.value ?? '')
  const active = value ?? own
  const list = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<{ left: number; width: number } | null>(null)
  const ids = items.map((item) => item.value).join('\n')

  useLayoutEffect(() => {
    const root = list.current
    if (!root) return
    const measure = () => {
      const tab = root.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
      setBox(tab && { left: tab.offsetLeft, width: tab.offsetWidth })
    }
    measure()
    // Watching every tab also covers web fonts: any label that changes width moves the ones after it.
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    root.querySelectorAll('[role="tab"]').forEach((tab) => observer.observe(tab))
    return () => observer.disconnect()
  }, [active, ids, fill])

  return (
    <Radix.Root value={active} onValueChange={(next) => { setOwn(next); onValueChange?.(next) }} className={cn('w-full min-w-0 text-[var(--fu-ink)]', className)} {...props}>
      <Radix.List ref={list} aria-label={label} className={cn('relative flex max-w-full overflow-x-auto rounded-[var(--fu-r-control)] bg-[var(--fu-track)] p-0.5 [scrollbar-width:none]', fill ? 'w-full' : 'w-fit')}>
        {box && (
          <span
            aria-hidden
            data-indicator=""
            className="absolute bottom-0.5 left-0 top-0.5 rounded-[calc(var(--fu-r-control)-2px)] bg-[var(--fu-thumb)] [box-shadow:var(--fu-shadow)] transition-[transform,width] duration-[var(--fu-base)] ease-[var(--fu-ease)] motion-reduce:transition-none"
            style={{ width: box.width, transform: `translateX(${box.left}px)` }}
          />
        )}
        {items.map((item) => (
          <Radix.Trigger
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className={cn(
              'relative inline-flex h-[var(--fu-h)] shrink-0 cursor-pointer select-none items-center justify-center gap-[var(--fu-button-gap)] whitespace-nowrap rounded-[calc(var(--fu-r-control)-2px)] px-[var(--fu-px)] text-[length:var(--fu-text)] font-medium text-[var(--fu-ink-2)] transition-colors duration-[var(--fu-fast)] hover:text-[var(--fu-ink)] motion-reduce:transition-none pointer-coarse:h-11',
              // Inset, because the scrolling row would clip an outer ring.
              'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--fu-focus)] data-[state=active]:text-[var(--fu-on-soft)] disabled:cursor-not-allowed disabled:text-[var(--fu-ink-3)]',
              fill && 'flex-1',
            )}
          >
            {item.label}
            {item.count !== undefined && <span className="tabular-nums">{item.count > 99 ? '99+' : item.count}</span>}
          </Radix.Trigger>
        ))}
      </Radix.List>
      {items.map((item) => (
        <Radix.Content key={item.value} value={item.value} className="mt-3.5 rounded-[var(--fu-r-control)] text-[length:var(--fu-text)] leading-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)]">
          {item.content}
        </Radix.Content>
      ))}
    </Radix.Root>
  )
}
