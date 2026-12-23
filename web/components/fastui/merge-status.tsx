import { Check, GitMerge, LoaderCircle, Lock, X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { toneSurface, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export type MergeState = 'mergeable' | 'checking' | 'conflict' | 'blocked' | 'merged'

export interface MergeStatusProps extends Omit<ComponentProps<'div'>, 'children'> {
  status: MergeState
  /** Replaces the built-in status words. */
  label?: ReactNode
  /** Second line: why it is stuck, or what is being checked. */
  reason?: ReactNode
  /** Short fact at the right end, such as "还剩 2 项" or a time. */
  meta?: ReactNode
  /** Who clears a conflict or a block. A person turns the row amber. Left out, the row says nobody has it. */
  resolver?: { name: string; kind?: 'agent' | 'person' }
  /** Usually one Button. */
  action?: ReactNode
}

const icon = 'size-[13px] stroke-[2.4]'
const states: Record<MergeState, { tone: Tone; label: string; mark: ReactNode }> = {
  mergeable: { tone: 'success', label: '可以合并', mark: <Check aria-hidden className={cn(icon, 'fu-draw')} /> },
  checking: { tone: 'running', label: '检查进行中', mark: <LoaderCircle aria-hidden className={cn(icon, 'fu-spin')} /> },
  conflict: { tone: 'danger', label: '有冲突', mark: <X aria-hidden className={icon} /> },
  blocked: { tone: 'danger', label: '暂时不能合并', mark: <Lock aria-hidden className={icon} /> },
  merged: { tone: 'success', label: '已合并', mark: <GitMerge aria-hidden className={icon} /> },
}

export function MergeStatus({ status, label, reason, meta, resolver, action, className, ...props }: MergeStatusProps) {
  const state = states[status]
  const stuck = status === 'conflict' || status === 'blocked'
  const person = resolver?.kind === 'person'
  const owner = stuck && (resolver ? (person ? `等${resolver.name}处理` : `${resolver.name}在处理`) : '还没人处理')

  return (
    <div
      className={cn('flex min-h-10 w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] px-[var(--fu-pad)] py-[var(--fu-row)] text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink)]', className)}
      {...props}
    >
      <div role="status" className="flex min-w-0 flex-1 basis-52 items-center gap-2.5">
        <span className={cn('grid size-5 shrink-0 place-items-center rounded-full', toneSurface[stuck && person ? 'attention' : state.tone])}>{state.mark}</span>
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3">
          <span className="min-w-0 [overflow-wrap:anywhere]">
            <span className="block font-medium">{label ?? state.label}</span>
            {reason && <span className="block text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{reason}</span>}
          </span>
          {(owner || meta) && (
            <span className="ml-auto text-right text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-3)]">
              {owner}
              {owner && meta && '，'}
              {meta}
            </span>
          )}
        </span>
      </div>
      {action && <div className="ml-auto flex shrink-0 gap-2">{action}</div>}
    </div>
  )
}
