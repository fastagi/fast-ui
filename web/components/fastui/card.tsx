'use client'

import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface CardProps extends Omit<ComponentProps<'div'>, 'title' | 'onSelect'> {
  title?: ReactNode
  /** Quiet line under the title. */
  description?: ReactNode
  /** Sits at the right end of the header. */
  action?: ReactNode
  footer?: ReactNode
  /** Stronger border for the chosen card in a set. */
  selected?: boolean
  /** Makes the whole card clickable through its title, so it needs a title. Buttons in action and footer still work on their own. */
  onSelect?: () => void
  /** Turn off when the content brings its own rows or code block. */
  padded?: boolean
}

export function Card({ title, description, action, footer, selected = false, onSelect, padded = true, className, children, ...props }: CardProps) {
  return (
    <div
      data-selected={selected || undefined}
      className={cn(
        'rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] text-[var(--fu-ink)] transition-[color,background-color,box-shadow] duration-[var(--fu-fast)] motion-reduce:transition-none',
        onSelect && 'relative has-[.fu-card-trigger:active]:bg-[var(--fu-button-down)] hover:[box-shadow:var(--fu-shadow-card-hover)]',
        selected && 'bg-[var(--fu-selected)] [box-shadow:var(--fu-shadow-on)] hover:[box-shadow:var(--fu-shadow-on)]',
        padded && 'p-[var(--fu-pad)]',
        className,
      )}
      {...props}
    >
      {(title || description || action) && (
        <div className={cn('flex items-start gap-3', children && padded && 'mb-3')}>
          <div className="min-w-0 flex-1 break-words">
            {title && (
              <div className="text-[length:var(--fu-text)] font-medium leading-5">
                {onSelect ? (
                  // The ::after layer stretches the hit area over the card without nesting buttons.
                  <button type="button" aria-pressed={selected} onClick={onSelect} className="fu-card-trigger max-w-full cursor-pointer break-words text-left outline-none after:absolute after:inset-0 after:rounded-[var(--fu-r-card)] after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--fu-focus)] focus-visible:after:[outline-style:solid]">
                    {title}
                  </button>
                ) : title}
              </div>
            )}
            {description && <div className="text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]">{description}</div>}
          </div>
          {action && <div className={cn('shrink-0', onSelect && 'relative z-10')}>{action}</div>}
        </div>
      )}
      {children}
      {footer && <div className={cn('mt-4 flex items-center gap-2', onSelect && 'relative z-10')}>{footer}</div>}
    </div>
  )
}
