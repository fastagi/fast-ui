'use client'

import { useId, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { Roll } from '@/components/fastui/motion'
import { Card, type CardProps } from '@/components/fastui/card'

/** pause: work stops until someone raises the limit. ask: a person is asked before any more is spent. */
export type BudgetLimitAction = 'pause' | 'ask'

export interface BudgetFieldProps extends Omit<CardProps, 'title' | 'description' | 'action' | 'footer' | 'selected' | 'onSelect' | 'padded' | 'children'> {
  value: number
  /** Runs on every move while dragging. Save on submit, not here. */
  onValueChange: (value: number) => void
  /** What a similar task usually costs. Leave out when there is no history. */
  costPerTask?: number
  min?: number
  max?: number
  step?: number
  label?: string
  currency?: string
  /** Percentage of the budget at which people get a reminder. */
  warnAt?: number
  atLimit?: BudgetLimitAction
  disabled?: boolean
}

const limitText: Record<BudgetLimitAction, string> = {
  pause: '用完暂停，不会超支。',
  ask: '用完先停下来，问你要不要加。',
}

function worth(value: number, costPerTask?: number) {
  if (!costPerTask || costPerTask < 0) return ''
  const tasks = Math.floor(value / costPerTask)
  return tasks ? `大约 ${tasks.toLocaleString('zh-CN')} 个同类任务` : '可能不够做完一个'
}

export function BudgetField({ value, onValueChange, costPerTask, min = 10, max = 200, step = 10, label = '这个任务最多花', currency = '元', warnAt = 80, atLimit = 'pause', disabled = false, className, ...props }: BudgetFieldProps) {
  const id = useId()
  const amount = value.toLocaleString('zh-CN')
  const tasks = worth(value, costPerTask)
  return (
    <Card className={cn('w-full min-w-0', className)} {...props}>
      {/* The slider's value text says the same, so screen readers hear it once. */}
      <div aria-hidden className={cn('flex flex-wrap items-baseline gap-x-1.5 tabular-nums', disabled && 'text-[var(--fu-ink-2)]')}>
        <span className="text-[length:var(--fu-text-figure)] font-medium leading-8 tracking-[-0.02em]"><Roll>{amount}</Roll></span>
        <span className="text-[length:var(--fu-text)]">{currency}</span>
        <span className="ml-auto text-[length:var(--fu-text-2)] text-[var(--fu-ink-2)]"><Roll>{tasks}</Roll></span>
      </div>
      <label className="mb-1.5 mt-2.5 block text-[length:var(--fu-text-2)] leading-5 text-[var(--fu-ink-2)]">
        {label}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-valuetext={[`${amount} ${currency}`, tasks].filter(Boolean).join('，')}
          aria-describedby={`${id}-limit`}
          onChange={(event) => onValueChange(event.target.valueAsNumber)}
          style={{ '--fu-at': `${((value - min) / (max - min || 1)) * 100}%` } as CSSProperties}
          className="fu-range m-0 block h-8 w-full cursor-pointer rounded-[var(--fu-r-control)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)] disabled:cursor-not-allowed pointer-coarse:h-11"
        />
      </label>
      <p id={`${id}-limit`} className="text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">用到 {warnAt}% 提醒，{limitText[atLimit]}</p>
    </Card>
  )
}
