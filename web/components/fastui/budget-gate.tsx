'use client'

import type { ComponentProps } from 'react'
import { DecisionButtons, DecisionError, DecisionFrame, DecisionOutcome, decisionResult, useDecision, type DecisionAction, type DecisionActions } from '@/components/fastui/decision-card'
import { cn } from '@/lib/utils'

export type BudgetChoice = 'topup' | 'pause'

export interface BudgetGateProps extends Omit<ComponentProps<'article'>, 'children'> {
  used: number
  limit: number
  /** What the remaining work is expected to cost, lowest and highest. */
  estimate?: readonly [low: number, high: number]
  /** Name of the remaining work, for example “剩下 3 个任务”. */
  remaining?: string
  /** Amount the main button adds. */
  topUp: number
  formatAmount?: (value: number) => string
  /** Runs once, after the undo window closes. Reject with a readable reason to reopen the gate. */
  onCommit: (choice: BudgetChoice) => void | Promise<unknown>
  undoSeconds?: number
}

const yuan = (value: number) => `${value.toLocaleString('zh-CN', { maximumFractionDigits: 2 })} 元`

export function BudgetGate({ used, limit, estimate, remaining = '剩下的工作', topUp, formatAmount = yuan, onCommit, undoSeconds, ...props }: BudgetGateProps) {
  const { step, value, left, direct, error, decide, undo } = useDecision<DecisionAction>({ onCommit: (action) => onCommit(action.id as BudgetChoice), undoSeconds })
  const sending = step === 'sending'
  const percent = limit > 0 ? Math.min(100, Math.max(0, (used / limit) * 100)) : 100
  const range = (low: number, high: number) => (low === high ? formatAmount(low) : `${formatAmount(low)}到 ${formatAmount(high)}`)
  const room = limit - used
  const short = estimate && ([Math.max(0, estimate[0] - room), Math.max(0, estimate[1] - room)] as const)

  const actions: DecisionActions = [
    { id: 'topup', label: `追加 ${formatAmount(topUp)}`, outcome: 'approved', result: `已追加 ${formatAmount(topUp)}` },
    { id: 'pause', label: '先暂停', outcome: 'rejected', result: '已选择先暂停' },
  ]

  return (
    <DecisionFrame
      label="预算确认"
      outcome={value && !(sending && direct) ? (
        <DecisionOutcome state={sending ? 'sending' : value.outcome} left={left} onUndo={step === 'undo' ? undo : undefined}>{decisionResult(value)}</DecisionOutcome>
      ) : undefined}
      {...props}
    >
      <div className="fu-in px-[var(--fu-pad)] py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 tabular-nums">
          <span className="text-[length:var(--fu-text-figure)] font-medium leading-8 tracking-[-0.02em]"><span className="sr-only">已用 </span>{formatAmount(used)}</span>
          <span className="text-[length:var(--fu-text-2)] leading-5 text-[var(--fu-ink-3)]">上限 {formatAmount(limit)}</span>
        </div>
        <div role="meter" aria-label="预算用量" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)} aria-valuetext={`已用 ${formatAmount(used)}，上限 ${formatAmount(limit)}`} className="my-3 h-1.5 overflow-hidden rounded-full bg-[var(--fu-fill)]">
          <div className={cn('h-full rounded-full transition-[width] duration-[var(--fu-base)] motion-reduce:transition-none', room < 0 ? 'bg-[var(--fu-danger-dot)]' : 'bg-[var(--fu-attention-dot)]')} style={{ width: `${percent}%` }} />
        </div>
        <div className="mb-4 text-[length:var(--fu-text-2)] leading-5 text-[var(--fu-ink-2)]">
          {room < 0 && <p className="m-0 font-medium text-[var(--fu-danger-fg)]">已经超出 {formatAmount(-room)}</p>}
          {estimate && <p className="m-0">{remaining}还要 {range(...estimate)}</p>}
          {short && <p className="m-0 font-medium text-[var(--fu-ink)]">{short[1] === 0 ? '现有预算够用' : short[0] === 0 ? `最多还差 ${formatAmount(short[1])}` : `还差 ${range(...short)}`}</p>}
        </div>
        {error && <div className="mb-3"><DecisionError>{error}</DecisionError></div>}
        <DecisionButtons actions={actions} sendingId={sending ? value?.id : undefined} onDecide={decide} />
      </div>
    </DecisionFrame>
  )
}
