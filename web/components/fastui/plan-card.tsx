'use client'

import { useId, useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/fastui/button'
import { Roll } from '@/components/fastui/motion'
import { Card, type CardProps } from '@/components/fastui/card'

export type PlanStatus = 'planning' | 'ready' | 'starting'

export interface PlanStep {
  id: string
  title: string
  /** What it touches, or why it is optional. */
  detail?: string
  /** Estimated minutes. Leave out when unknown; the total then says 至少. */
  minutes?: number
  /** Estimated cost in the unit set by currency. */
  cost?: number
  /** Set to false for extras the person has to opt into. */
  defaultSelected?: boolean
}

export interface PlanCardProps extends Omit<CardProps, 'title' | 'description' | 'action' | 'footer' | 'selected' | 'onSelect' | 'padded' | 'children'> {
  title: string
  steps: PlanStep[]
  /** planning: steps are still being written. starting: the start request is in flight. */
  status?: PlanStatus
  /** Why planning or starting failed. Shown above the buttons. */
  error?: string
  currency?: string
  startLabel?: string
  /** Receives the ids of the ticked steps, in plan order. */
  onStart: (stepIds: string[]) => void
  /** Leave out to hide the edit button. */
  onEdit?: () => void
}

function duration(value: number) {
  const minutes = Math.ceil(value)
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return hours ? `${hours} 小时${rest ? ` ${rest} 分钟` : ''}` : `${minutes} 分钟`
}

function estimate(all: PlanStep[], chosen: PlanStep[], currency: string) {
  const parts: string[] = []
  let partial = false
  for (const key of ['minutes', 'cost'] as const) {
    if (all.every((step) => step[key] === undefined)) continue
    const sum = chosen.reduce((total, step) => total + (step[key] ?? 0), 0)
    partial ||= chosen.some((step) => step[key] === undefined)
    parts.push(key === 'minutes' ? duration(sum) : `${sum.toLocaleString('zh-CN', { maximumFractionDigits: 2 })} ${currency}`)
  }
  return parts.length ? `${partial ? '至少' : '约'} ${parts.join('，')}` : ''
}

export function PlanCard({ title, steps, status = 'ready', error, currency = '元', startLabel = '开始执行', onStart, onEdit, className, ...props }: PlanCardProps) {
  const id = useId()
  // Only the person's own changes are stored, so steps that arrive later keep their own default.
  const [changed, setChanged] = useState<Record<string, boolean>>({})
  const isOn = (step: PlanStep) => changed[step.id] ?? step.defaultSelected ?? true
  const chosen = steps.filter(isOn)
  const planning = status === 'planning'
  const blocked = planning ? '' : !steps.length ? '还没有步骤，先改一下计划。' : !chosen.length ? '至少留一个步骤才能开始。' : ''

  return (
    <Card role="group" aria-labelledby={`${id}-title`} aria-busy={status !== 'ready' || undefined} className={cn('w-full min-w-0 px-[var(--fu-pad)] py-[var(--fu-pad)]', className)} {...props}>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h3 id={`${id}-title`} className="min-w-0 flex-[1_1_180px] text-[length:var(--fu-text-title)] font-medium leading-5 [overflow-wrap:anywhere]">{title}</h3>
        <span aria-live="polite" className="text-[length:var(--fu-text-2)] leading-5 tabular-nums text-[var(--fu-ink-2)]">
          <Roll>{planning ? '正在拆步骤' : estimate(steps, chosen, currency)}</Roll>
        </span>
      </div>

      <ul className="mb-5 mt-3.5">
        {steps.map((step) => (
          <li key={step.id} className="fu-in border-t border-[var(--fu-line)]">
            <label className={cn('flex min-h-10 items-start gap-3 py-2.5 text-[length:var(--fu-text)] leading-5', status === 'starting' ? 'cursor-default' : 'cursor-pointer')}>
              <input
                type="checkbox"
                checked={isOn(step)}
                disabled={status === 'starting'}
                onChange={(event) => setChanged({ ...changed, [step.id]: event.target.checked })}
                className="fu-check mt-0.5 cursor-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)]"
              />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className={cn('block font-medium transition-colors motion-reduce:transition-none', !isOn(step) && 'text-[var(--fu-ink-2)]')}>{step.title}</span>
                {step.detail && <span className="block text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{step.detail}</span>}
              </span>
            </label>
          </li>
        ))}
        {planning && Array.from({ length: steps.length ? 1 : 3 }, (_, i) => (
          <li key={i} aria-hidden className="flex min-h-10 items-center gap-3 border-t border-[var(--fu-line)]">
            <span className="fu-shimmer size-4 rounded-[var(--fu-r-tag)] bg-[var(--fu-fill)]" />
            <span className="fu-shimmer h-3 w-1/2 rounded-[var(--fu-r-control)] bg-[var(--fu-fill)]" />
          </li>
        ))}
      </ul>

      {error && <p role="alert" className="mb-3 text-[length:var(--fu-text)] leading-5 text-[var(--fu-danger-fg)] [overflow-wrap:anywhere]">{error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Button loading={status === 'starting'} disabled={planning || !!blocked} aria-describedby={`${id}-blocked`} onClick={() => onStart(chosen.map((step) => step.id))}>{startLabel}</Button>
        {onEdit && <Button variant="secondary" disabled={status === 'starting'} onClick={onEdit}>改计划</Button>}
        <span id={`${id}-blocked`} aria-live="polite" className="text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]">{blocked}</span>
      </div>
    </Card>
  )
}
