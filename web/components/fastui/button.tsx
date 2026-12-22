'use client'

import { Slot } from '@radix-ui/react-slot'
import { LoaderCircle } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

const variants = {
  primary: 'bg-[var(--fu-primary)] text-[var(--fu-on-primary)] hover:opacity-90',
  outline: 'bg-[var(--fu-surface)] text-[var(--fu-ink)] shadow-[inset_0_0_0_1px_var(--fu-line)] hover:bg-[var(--fu-fill)]',
  secondary: 'bg-[var(--fu-fill)] text-[var(--fu-ink)] hover:bg-[var(--fu-soft)]',
  ghost: 'bg-transparent text-[var(--fu-ink-2)] hover:bg-[var(--fu-fill)] hover:text-[var(--fu-ink)]',
  danger: 'bg-[var(--fu-danger-bg)] text-[var(--fu-danger-fg)] hover:brightness-95',
}
const sizes = {
  md: 'h-9 px-[15px] pointer-coarse:min-h-11',
  sm: 'h-8 px-[13px] pointer-coarse:min-h-11',
  icon: 'size-9 pointer-coarse:size-11',
}

export interface ButtonProps extends ComponentProps<'button'> {
  /** primary is for the one decision on screen. Use outline for page-level actions. */
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  icon?: ReactNode
  /** Keeps the width, shows a spinner and blocks repeat clicks. */
  loading?: boolean
  /** Renders the child element (for example a link) with button styles. */
  asChild?: boolean
}

export function Button({ variant = 'primary', size = 'md', icon, loading = false, asChild = false, disabled, type, className, children, ...props }: ButtonProps) {
  // aria-disabled keeps the button focusable so a Tooltip can explain why it is off.
  const explained = props['aria-disabled'] === true
  const classes = cn(
    'relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] text-sm font-medium leading-none',
    'transition-[transform,background-color,opacity] duration-[120ms] active:scale-[0.96] motion-reduce:transition-none',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-ink)]',
    'disabled:cursor-not-allowed disabled:active:scale-100',
    variants[variant],
    sizes[size],
    ((disabled && !loading) || explained) && 'cursor-not-allowed bg-[var(--fu-fill)] text-[var(--fu-ink-3)] shadow-none hover:bg-[var(--fu-fill)] hover:text-[var(--fu-ink-3)] hover:opacity-100 hover:brightness-100 active:scale-100',
    className,
  )
  if (asChild) return <Slot className={classes} {...props}>{children}</Slot>
  return (
    <button type={type ?? 'button'} disabled={disabled || loading} aria-busy={loading || undefined} className={classes} {...props}>
      <span className={cn('inline-flex items-center gap-1.5', loading && 'opacity-0')}>
        {icon}
        {children}
      </span>
      {loading && <LoaderCircle aria-hidden className="fu-spin absolute size-4" />}
    </button>
  )
}
