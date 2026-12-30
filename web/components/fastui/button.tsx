'use client'

import { Slot } from '@radix-ui/react-slot'
import { LoaderCircle } from 'lucide-react'
import type { ComponentProps, MouseEvent, ReactNode } from 'react'
import { cn } from '@/lib/utils'

function preventAction(event: MouseEvent) {
  event.preventDefault()
  event.stopPropagation()
}

const sizes = {
  md: 'min-h-[var(--fu-h)] max-w-full whitespace-normal text-center [overflow-wrap:anywhere] leading-5 py-[max(0px,calc((var(--fu-h)-20px)/2))] px-[var(--fu-px)] pointer-coarse:min-h-11',
  sm: 'min-h-[var(--fu-h-sm)] max-w-full whitespace-normal text-center [overflow-wrap:anywhere] leading-[18px] py-[max(0px,calc((var(--fu-h-sm)-18px)/2))] px-[var(--fu-px-sm)] text-[length:var(--fu-text-2)] pointer-coarse:min-h-11',
  icon: 'size-[var(--fu-h)] pointer-coarse:size-11',
}

export interface ButtonProps extends ComponentProps<'button'> {
  /** primary is for the one decision on screen. Every other action next to it is secondary. */
  variant?: 'primary' | 'soft' | 'secondary' | 'ghost' | 'danger'
  /** Keep action meaning independent from visual weight. */
  tone?: 'success' | 'warning' | 'danger'
  size?: keyof typeof sizes
  icon?: ReactNode
  /** Keeps the width, shows a spinner and blocks repeat clicks. */
  loading?: boolean
  /** Renders the child element (for example a link) with button styles. */
  asChild?: boolean
}

export function Button({ variant = 'primary', size = 'md', tone, icon, loading = false, asChild = false, disabled, type, className, children, ...props }: ButtonProps) {
  // aria-disabled keeps the button focusable so a Tooltip can explain why it is off.
  const explained = props['aria-disabled'] === true || props['aria-disabled'] === 'true'
  const unavailable = !loading && (disabled || explained)
  const appearance = { 'data-fu-size': size, 'data-fu-variant': variant, 'data-fu-tone': variant === 'danger' ? undefined : tone }
  const classes = cn(
    'fu-button relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-[var(--fu-button-gap)] whitespace-nowrap rounded-[var(--fu-r-button)] text-[length:var(--fu-text)] font-medium leading-none',
    'transition-[color,background-color,box-shadow] duration-[var(--fu-fast)] ease-[var(--fu-ease)] motion-reduce:transition-none',
    'bg-[var(--fu-btn-bg)] text-[var(--fu-btn-fg)] [box-shadow:var(--fu-btn-edge)]',
    sizes[size],
    loading && 'cursor-progress',
    unavailable && 'cursor-not-allowed',
    className,
  )
  if (asChild) {
    return (
      <Slot {...appearance} className={classes} {...props}
        aria-disabled={disabled || loading || props['aria-disabled']}
        aria-busy={loading || undefined}
        onClickCapture={disabled || loading || explained ? preventAction : props.onClickCapture}>
        {children}
      </Slot>
    )
  }
  return (
    <button {...appearance} type={type ?? 'button'} disabled={disabled || loading} aria-busy={loading || undefined} className={classes} {...props} onClick={explained ? preventAction : props.onClick}>
      <span className={cn('fu-label inline-flex min-w-0 max-w-full items-center gap-[var(--fu-button-gap)]', loading && 'opacity-0')}>
        {icon}
        {children}
      </span>
      {loading && <LoaderCircle aria-hidden className="fu-spin absolute size-4" />}
    </button>
  )
}
