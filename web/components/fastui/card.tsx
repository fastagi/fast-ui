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
        'rounded-[14px] border border-[var(--fu-line)] bg-[var(--fu-surface)] text-[var(--fu-ink)] transition-colors motion-reduce:transition-none',
        onSelect && 'relative hover:border-[var(--fu-ink-3)]',
        selected && 'border-[var(--fu-ink-2)] shadow-[inset_0_0_0_1px_var(--fu-ink-2)] hover:border-[var(--fu-ink-2)]',
        padded && 'px-5 py-[18px]',
        className,
      )}
      {...props}
    >
      {(title || description || action) && (
        <div className={cn('flex items-start gap-3', children && padded && 'mb-3')}>
          <div className="min-w-0 flex-1 break-words">
            {title && (
              <div className="text-[15px] font-semibold leading-6">
                {onSelect ? (
                  // The ::after layer stretches the hit area over the card without nesting buttons.
                  <button type="button" aria-pressed={selected} onClick={onSelect} className="max-w-full cursor-pointer break-words text-left outline-none after:absolute after:inset-0 after:rounded-[14px] after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--fu-ink)] focus-visible:after:[outline-style:solid]">
                    {title}
                  </button>
                ) : title}
              </div>
            )}
            {description && <div className="text-[13px] leading-5 text-[var(--fu-ink-2)]">{description}</div>}
          </div>
          {action && <div className={cn('shrink-0', onSelect && 'relative z-10')}>{action}</div>}
        </div>
      )}
      {children}
      {footer && <div className={cn('mt-4 flex items-center gap-2', onSelect && 'relative z-10')}>{footer}</div>}
    </div>
  )
}
