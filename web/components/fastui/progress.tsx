import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const fills = {
  primary: 'bg-[var(--fu-focus)]',
  running: 'bg-[var(--fu-running-dot)]',
  success: 'bg-[var(--fu-success-dot)]',
  attention: 'bg-[var(--fu-attention-dot)]',
  warning: 'bg-[var(--fu-warning-dot)]',
  danger: 'bg-[var(--fu-danger-dot)]',
}

export interface ProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  value: number
  max?: number
  tone?: keyof typeof fills
  /** What is being measured. Screen readers need it. */
  label: string
  /** How to read the value aloud, for example "已用 920 元，上限 1,000 元". */
  valueText?: string
  /** meter for an amount that goes up and down, progressbar for a task moving to its end. */
  role?: 'meter' | 'progressbar'
}

export function Progress({ value, max = 100, tone = 'primary', label, valueText, role = 'progressbar', className, ...props }: ProgressProps) {
  const percent = Math.min(100, Math.max(0, (value / (max || 1)) * 100))
  return (
    <div role={role} aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(max, Math.max(0, value))} aria-valuetext={valueText} className={cn('h-[calc(0.375rem*var(--fu-scale))] w-full overflow-hidden rounded-full bg-[var(--fu-rail)]', className)} {...props}>
      <div className={cn('h-full rounded-full transition-[width] duration-[var(--fu-slow)] ease-[var(--fu-ease)] motion-reduce:transition-none', fills[tone])} style={{ width: `${percent}%` }} />
    </div>
  )
}
