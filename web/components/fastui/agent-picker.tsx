'use client'

import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { OptionRow, Radio } from '@/components/fastui/choice'

export interface AgentOption {
  id: string
  name: string
  /** How well the agent suits this task. Higher comes first; the number itself is never shown. */
  fit: number
  /** Why it suits, or what to expect. Shown under the name. */
  reason: string
  /** Why it cannot take this task. Setting it disables the option and replaces reason. */
  unavailable?: string
  initial?: string
  src?: string
}

export interface AgentPickerProps extends Omit<ComponentProps<'div'>, 'children'> {
  agents: AgentOption[]
  /** Selected agent id, or null when nothing is picked. */
  value: string | null
  onValueChange: (id: string) => void
  label?: string
  loading?: boolean
  disabled?: boolean
  emptyText?: string
}

export function AgentPicker({ agents, value, onValueChange, label = '派给谁', loading = false, disabled = false, emptyText = '还没有员工，先去添加一个。', className, ...props }: AgentPickerProps) {
  const id = useId()
  const sorted = [...agents].sort((a, b) => Number(!!a.unavailable) - Number(!!b.unavailable) || b.fit - a.fit)

  return (
    <div role="radiogroup" aria-labelledby={`${id}-label`} aria-describedby={`${id}-hint`} aria-busy={loading || undefined} className={cn('flex w-full min-w-0 flex-col gap-2 text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink)]', className)} {...props}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span id={`${id}-label`} className="font-medium">{label}</span>
        <span id={`${id}-hint`} className="text-[length:var(--fu-text-2)] text-[var(--fu-ink-2)]">{loading ? '正在找合适的员工' : sorted.length > 1 && '最适合的排在前面'}</span>
      </div>
      {loading && [0, 1, 2].map((i) => <div key={i} aria-hidden className="fu-shimmer h-[56px] rounded-[var(--fu-r-card)] bg-[var(--fu-fill)]" />)}
      {!loading && !sorted.length && <p className="py-3 text-[var(--fu-ink-2)]">{emptyText}</p>}
      {!loading && sorted.map((agent) => {
        const off = disabled || !!agent.unavailable
        return (
          <OptionRow
            key={agent.id}
            title={agent.name}
            description={agent.unavailable || agent.reason}
            disabled={off}
            leading={<AgentAvatar name={agent.name} initial={agent.initial} src={agent.src} size={32} aria-hidden className={cn(off && 'opacity-60')} />}
            className="rounded-[var(--fu-r-card)] py-2.5 pl-3 pr-3.5"
          >
            <Radio name={id} value={agent.id} checked={value === agent.id} disabled={off} onChange={() => onValueChange(agent.id)} />
          </OptionRow>
        )
      })}
    </div>
  )
}
