import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface CapacitySlotsProps extends ComponentProps<'span'> {
  /** Tasks running now. May be larger than capacity. */
  used: number
  /** Tasks it can run at once. */
  capacity: number
}

/** Past this many slots one cell stands for several, so the row stays readable. */
const maxCells = 40

/** Only the cells, hidden from screen readers. Put the numbers in text next to it. */
export function CapacitySlots({ used, capacity, className, ...props }: CapacitySlotsProps) {
  const perCell = Math.max(1, Math.ceil(capacity / maxCells))
  const cells = Math.ceil(capacity / perCell)
  // A free slot must stay visible, so the last cell only fills when everything is taken.
  const filled = used >= capacity ? cells : Math.min(cells - 1, Math.ceil(used / perCell))
  const over = Math.min(maxCells, Math.ceil(Math.max(0, used - capacity) / perCell))
  return (
    <span aria-hidden className={cn('grid grid-cols-[repeat(auto-fit,minmax(10px,1fr))] gap-0.5', className)} {...props}>
      {Array.from({ length: cells + over }, (_, i) => (
        <span key={i} className={cn('h-[calc(0.375rem*var(--fu-scale))] rounded-full transition-colors duration-[var(--fu-base)] motion-reduce:transition-none', i >= cells ? 'bg-[var(--fu-warning-dot)]' : i < filled ? 'bg-[var(--fu-meter)]' : 'bg-[var(--fu-rail)]')} />
      ))}
    </span>
  )
}

export interface CapacityBarProps extends ComponentProps<'div'> {
  used: number
  capacity: number
  /** Device or agent name in front of the cells. */
  label?: ReactNode
}

export function CapacityBar({ used, capacity, label, className, ...props }: CapacityBarProps) {
  const over = Math.max(0, used - capacity)
  const state = over ? `超出 ${over} 个` : capacity === 0 ? '不接任务' : used === capacity ? '已满' : `还能接 ${capacity - used} 个`
  return (
    <div className={cn('flex w-full min-w-0 items-center gap-3 text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink)]', className)} {...props}>
      {label && <span className="w-24 shrink-0 truncate" title={typeof label === 'string' ? label : undefined}>{label}</span>}
      <CapacitySlots used={used} capacity={capacity} className="min-w-0 flex-1" />
      <span className="shrink-0 text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-2)]">
        {capacity === 0 && !over ? state : `${used}/${capacity}`}
        {over > 0 ? <span className="ml-1.5 text-[var(--fu-warning-fg)]">{state}</span> : capacity > 0 && <span className="sr-only">，{state}</span>}
      </span>
    </div>
  )
}
