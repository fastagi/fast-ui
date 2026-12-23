'use client'

import { Slot } from '@radix-ui/react-slot'
import { LoaderCircle } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

const variants = {
  primary: 'bg-[var(--fu-primary)] text-[var(--fu-on-primary)] [box-shadow:var(--fu-shadow-main)] hover:bg-[color-mix(in_srgb,var(--fu-primary)_86%,var(--fu-surface))]',
  outline: 'bg-[var(--fu-surface)] text-[var(--fu-ink)] [box-shadow:var(--fu-shadow)] hover:[box-shadow:var(--fu-shadow-hover)]',
  secondary: 'bg-[var(--fu-surface)] text-[var(--fu-ink)] [box-shadow:var(--fu-shadow)] hover:[box-shadow:var(--fu-shadow-hover)]',
  ghost: 'bg-transparent text-[var(--fu-ink-2)] hover:bg-[color-mix(in_srgb,var(--fu-ink)_4%,transparent)] hover:text-[var(--fu-ink)]',
  danger: 'bg-[var(--fu-danger-bg)] text-[var(--fu-danger-fg)] hover:brightness-95',
}
const sizes = {
  md: 'h-[var(--fu-h)] px-[var(--fu-px)] pointer-coarse:min-h-11',
  sm: 'h-[calc(var(--fu-h)-4px)] px-[calc(var(--fu-px)-2px)] text-xs pointer-coarse:min-h-11',
  icon: 'size-[var(--fu-h)] pointer-coarse:size-11',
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
    'relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--fu-r-button)] text-[length:var(--fu-text)] font-medium leading-none',
    'transition-[transform,color,background-color,box-shadow,opacity] duration-[140ms] active:scale-[0.97] motion-reduce:transition-none',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)]',
    'disabled:cursor-not-allowed disabled:active:scale-100',
    variants[variant],
    sizes[size],
    ((disabled && !loading) || explained) && 'cursor-not-allowed bg-[var(--fu-fill)] text-[var(--fu-ink-3)] [box-shadow:none] hover:bg-[var(--fu-fill)] hover:text-[var(--fu-ink-3)] hover:opacity-100 hover:brightness-100 active:scale-100',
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
