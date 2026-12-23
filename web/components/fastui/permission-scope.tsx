'use client'

import { useId, useState, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export interface PermissionScopeOption {
  value: string
  label: string
  /** What exactly is allowed, or when it ends. */
  description?: string
}

/** Narrowest first. */
export const defaultPermissionScopes: readonly PermissionScopeOption[] = [
  { value: 'once', label: '只这一次', description: '下次还会问你' },
  { value: 'task', label: '这个任务里都允许', description: '到任务结束失效' },
  { value: 'repo', label: '这个仓库总是允许', description: '可在设置里收回' },
]

export interface PermissionScopeProps extends Omit<ComponentProps<'fieldset'>, 'onChange' | 'defaultValue'> {
  legend?: string
  /** Order from narrowest to widest. The first one is chosen until the person picks another. */
  options?: readonly PermissionScopeOption[]
  value?: string
  onValueChange?: (value: string) => void
}

export function PermissionScope({ legend = '允许到什么范围', options = defaultPermissionScopes, value, onValueChange, name, className, ...props }: PermissionScopeProps) {
  const id = useId()
  const [picked, setPicked] = useState<string>()
  const current = value ?? picked ?? options[0]?.value

  return (
    <fieldset className={cn('m-0 w-full min-w-0 border-0 p-0 text-[var(--fu-ink)] disabled:opacity-60', className)} {...props}>
      <legend className="mb-2 p-0 text-[length:var(--fu-text)] font-medium leading-5 text-[var(--fu-ink-2)]">{legend}</legend>
      <div className="flex flex-col gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--fu-r-control)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] px-[var(--fu-pad)] py-2 text-[length:var(--fu-text)] leading-5 transition-[color,background-color,box-shadow] hover:[box-shadow:var(--fu-shadow-hover)] has-[:checked]:[box-shadow:var(--fu-shadow-on)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--fu-focus)] has-[:disabled]:cursor-not-allowed motion-reduce:transition-none"
          >
            <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
              <span className="block font-medium">{option.label}</span>
              {option.description && <span id={`${id}-${option.value}`} className="block text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{option.description}</span>}
            </span>
            <input
              type="radio"
              name={name ?? id}
              value={option.value}
              checked={current === option.value}
              aria-label={option.label}
              aria-describedby={option.description ? `${id}-${option.value}` : undefined}
              onChange={() => {
                setPicked(option.value)
                onValueChange?.(option.value)
              }}
              className="fu-radio cursor-[inherit] outline-none"
            />
          </label>
        ))}
      </div>
    </fieldset>
  )
}
