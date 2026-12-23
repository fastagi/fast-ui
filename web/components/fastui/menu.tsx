'use client'

import * as Radix from '@radix-ui/react-dropdown-menu'
import { useRef, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface MenuItem {
  label: ReactNode
  icon?: ReactNode
  /** Hint only. The product still has to bind the key itself. */
  shortcut?: string
  /** Moved to the end, after a separator, whatever its position in items. */
  danger?: boolean
  disabled?: boolean
  /** Runs after the menu has closed and focus is back on the trigger, so it may open a dialog or move focus. */
  onSelect: () => void
}

export interface MenuProps {
  trigger: ReactElement
  items: MenuItem[]
  align?: 'start' | 'center' | 'end'
  className?: string
}

export function Menu({ trigger, items, align = 'start', className }: MenuProps) {
  const button = useRef<HTMLButtonElement>(null)
  const chosen = useRef<(() => void) | null>(null)
  const safe = items.filter((item) => !item.danger)
  const danger = items.filter((item) => item.danger)

  const row = (item: MenuItem, index: number) => (
    <Radix.Item
      key={index}
      disabled={item.disabled}
      onSelect={() => { chosen.current = item.onSelect }}
      className={cn(
        'flex min-h-8 cursor-pointer select-none items-center gap-2.5 rounded-[var(--fu-r-control)] px-2.5 py-1.5 text-[length:var(--fu-text)] leading-5 outline-none data-[highlighted]:bg-[var(--fu-fill)] pointer-coarse:min-h-11 [&_svg]:size-[15px] [&_svg]:shrink-0',
        item.danger && 'text-[var(--fu-danger-fg)] data-[highlighted]:bg-[var(--fu-danger-bg)]',
        item.disabled && 'cursor-not-allowed text-[var(--fu-ink-3)]',
      )}
    >
      {item.icon && <span aria-hidden className="inline-flex">{item.icon}</span>}
      <span className="min-w-0 flex-1 break-words">{item.label}</span>
      {item.shortcut && <> <kbd className="ml-4 shrink-0 font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)] text-[var(--fu-ink-3)]">{item.shortcut}</kbd></>}
    </Radix.Item>
  )

  return (
    <Radix.Root>
      <Radix.Trigger ref={button} asChild>{trigger}</Radix.Trigger>
      <Radix.Portal>
        <Radix.Content
          align={align}
          sideOffset={6}
          collisionPadding={8}
          onCloseAutoFocus={(event) => {
            const run = chosen.current
            chosen.current = null
            if (!run) return
            event.preventDefault()
            button.current?.focus()
            run()
          }}
          className={cn('fu-float z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[200px] max-w-[min(320px,calc(100vw-16px))] overflow-y-auto rounded-[calc(var(--fu-r-control)+4px)] [box-shadow:var(--fu-shadow-pop)] bg-[var(--fu-surface)] p-1 text-[var(--fu-ink)] outline-none', className)}
        >
          {safe.map(row)}
          {safe.length > 0 && danger.length > 0 && <Radix.Separator className="my-1.5 h-px bg-[var(--fu-line)]" />}
          {danger.map((item, index) => row(item, safe.length + index))}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  )
}
