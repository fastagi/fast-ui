import type { ComponentProps, ReactNode } from 'react'
import { Roll } from '@/components/fastui/motion'
import { cn } from '@/lib/utils'

export type Tone = 'neutral' | 'running' | 'success' | 'warning' | 'danger' | 'attention'

const dots: Record<Tone, string> = {
  neutral: 'bg-[var(--fu-neutral-dot)] text-[var(--fu-neutral-dot)]',
  running: 'bg-[var(--fu-running-dot)] text-[var(--fu-running-dot)]',
  success: 'bg-[var(--fu-success-dot)] text-[var(--fu-success-dot)]',
  warning: 'bg-[var(--fu-warning-dot)] text-[var(--fu-warning-dot)]',
  danger: 'bg-[var(--fu-danger-dot)] text-[var(--fu-danger-dot)]',
  attention: 'bg-[var(--fu-attention-dot)] text-[var(--fu-attention-dot)]',
}

/** Background and text for a tone. Use it for any tinted surface so tones never drift. */
export const toneSurface: Record<Tone, string> = {
  neutral: 'bg-[var(--fu-neutral-bg)] text-[var(--fu-neutral-fg)]',
  running: 'bg-[var(--fu-running-bg)] text-[var(--fu-running-fg)]',
  success: 'bg-[var(--fu-success-bg)] text-[var(--fu-success-fg)]',
  warning: 'bg-[var(--fu-warning-bg)] text-[var(--fu-warning-fg)]',
  danger: 'bg-[var(--fu-danger-bg)] text-[var(--fu-danger-fg)]',
  attention: 'bg-[var(--fu-attention-bg)] text-[var(--fu-attention-fg)]',
}

export interface StatusDotProps extends ComponentProps<'span'> {
  tone?: Tone
  /** Diameter in px. */
  size?: number
  /** Expanding ring. On by default for running. */
  pulse?: boolean
  /** Read by screen readers. Leave out when text next to the dot says the same. */
  label?: string
}

export function StatusDot({ tone = 'neutral', size = 8, pulse = tone === 'running', label, className, style, ...props }: StatusDotProps) {
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('inline-block shrink-0 rounded-full transition-colors duration-[var(--fu-base)] motion-reduce:transition-none', dots[tone], pulse && 'fu-pulse', className)}
      style={{ zoom: 'var(--fu-scale)', width: size, height: size, ...style }}
      {...props}
    />
  )
}

export interface StatusBadgeProps extends ComponentProps<'span'> {
  tone?: Tone
  /** Shown before the label. Pass false to hide it, or your own icon. */
  icon?: ReactNode | false
  /** Number after the label, capped at 99+. */
  count?: number
}

export function StatusBadge({ tone = 'neutral', icon, count, className, children, ...props }: StatusBadgeProps) {
  return (
    <span
      className={cn('inline-flex h-[calc(1.25rem*var(--fu-scale))] items-center gap-1 whitespace-nowrap rounded-[var(--fu-r-tag)] [box-shadow:inset_0_0_0_1px_color-mix(in_srgb,currentColor_12%,transparent)] px-2 text-[length:var(--fu-text-2)] font-medium transition-colors duration-[var(--fu-base)] motion-reduce:transition-none', toneSurface[tone], className)}
      {...props}
    >
      {icon === false ? null : (icon ?? <StatusDot tone={tone} size={6} />)}
      {typeof children === 'string' ? <Roll>{children}</Roll> : children}
      {count !== undefined && <Roll className="tabular-nums">{count > 99 ? '99+' : count}</Roll>}
    </span>
  )
}
