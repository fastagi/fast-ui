'use client'

import * as Radix from '@radix-ui/react-tooltip'
import { cloneElement, useState, type MouseEvent, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TriggerProps {
  disabled?: boolean
  'aria-disabled'?: boolean
  onClick?: (event: MouseEvent<HTMLElement>) => void
}

export interface TooltipProps {
  label: ReactNode
  /** Hint only. The product still has to bind the key itself. */
  shortcut?: string
  side?: 'top' | 'right' | 'bottom' | 'left'
  /** One focusable element. A disabled button stays focusable here so people can find out why it is off. */
  children: ReactElement<TriggerProps>
  className?: string
}

export function Tooltip({ label, shortcut, side = 'top', children, className }: TooltipProps) {
  const [open, setOpen] = useState(false)
  // Browsers send no hover or focus events to a disabled button, so it becomes aria-disabled and its click only explains.
  const trigger = children.props.disabled
    ? cloneElement(children, {
        disabled: undefined,
        'aria-disabled': true,
        onClick: (event) => { event.preventDefault(); setOpen(true) },
      })
    : children
  return (
    <Radix.Provider delayDuration={300}>
      <Radix.Root open={open} onOpenChange={setOpen}>
        <Radix.Trigger asChild>{trigger}</Radix.Trigger>
        <Radix.Portal>
          <Radix.Content
            side={side}
            sideOffset={8}
            collisionPadding={8}
            className={cn('fu-in z-50 max-w-[min(280px,calc(100vw-16px))] break-words rounded-[9px] bg-[var(--fu-ink)] px-3 py-[7px] text-[13px] leading-[18px] text-[var(--fu-bg)]', className)}
          >
            {label}
            {shortcut && <> <kbd className="ml-1 font-[family-name:var(--fu-mono)] text-[13px] opacity-80">{shortcut}</kbd></>}
          </Radix.Content>
        </Radix.Portal>
      </Radix.Root>
    </Radix.Provider>
  )
}
