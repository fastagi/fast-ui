'use client'

import * as Radix from '@radix-ui/react-select'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface SelectOption {
  /** Must not be an empty string. Leave value undefined on Select to show the placeholder. */
  value: string
  label: ReactNode
  /** Second line in the list. The closed control only shows the label. */
  description?: ReactNode
  disabled?: boolean
}

export interface SelectProps extends Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'children' | 'dir'> {
  options: SelectOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  /** Shown when options is empty. */
  emptyText?: ReactNode
  required?: boolean
}

const scroll = 'flex h-6 items-center justify-center text-[var(--fu-ink-2)]'

export function Select({ options, value, defaultValue, onValueChange, placeholder = '请选择', emptyText = '没有可选项', required, name, form, disabled, className, ...props }: SelectProps) {
  return (
    <Radix.Root value={value} defaultValue={defaultValue} onValueChange={onValueChange} required={required} name={name} form={form} disabled={disabled}>
      <Radix.Trigger
        className={cn(
          'flex h-[calc(var(--fu-h)+4px)] w-full min-w-0 cursor-pointer items-center gap-2 rounded-[var(--fu-r-control)] [box-shadow:var(--fu-shadow)] bg-[var(--fu-surface)] px-[var(--fu-px)] text-left text-[length:var(--fu-text)] text-[var(--fu-ink)] transition-[color,background-color,box-shadow] motion-reduce:transition-none',
          'hover:[box-shadow:var(--fu-shadow-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)] data-[placeholder]:text-[var(--fu-ink-3)] data-[state=open]:[box-shadow:var(--fu-shadow-on)]',
          'aria-[invalid=true]:[box-shadow:0_0_0_1px_var(--fu-danger-dot),0_0_0_4px_color-mix(in_srgb,var(--fu-danger-dot)_12%,transparent)] disabled:cursor-not-allowed disabled:bg-[var(--fu-fill)] disabled:text-[var(--fu-ink-3)] pointer-coarse:h-11',
          className,
        )}
        {...props}
      >
        <span className="min-w-0 flex-1 truncate"><Radix.Value placeholder={placeholder} /></span>
        <Radix.Icon asChild><ChevronDown aria-hidden className="size-3.5 shrink-0 text-[var(--fu-ink-3)] transition-transform duration-[var(--fu-base)] ease-[var(--fu-ease)] motion-reduce:transition-none [[data-state=open]>&]:rotate-180" /></Radix.Icon>
      </Radix.Trigger>
      <Radix.Portal>
        <Radix.Content
          position="popper"
          sideOffset={6}
          collisionPadding={8}
          className="fu-float z-50 max-h-[min(360px,var(--radix-select-content-available-height))] w-[max(var(--radix-select-trigger-width),180px)] max-w-[calc(100vw-16px)] overflow-hidden rounded-[calc(var(--fu-r-control)+4px)] [box-shadow:var(--fu-shadow-pop)] bg-[var(--fu-surface)] text-[var(--fu-ink)]"
        >
          <Radix.ScrollUpButton className={scroll}><ChevronUp aria-hidden className="size-4" /></Radix.ScrollUpButton>
          <Radix.Viewport className="p-1">
            {options.length === 0 && <div className="px-2.5 py-2 text-[length:var(--fu-text)] text-[var(--fu-ink-2)]">{emptyText}</div>}
            {options.map((option) => (
              <Radix.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="flex min-h-8 cursor-pointer select-none items-center gap-3 rounded-[var(--fu-r-control)] px-2.5 py-1.5 text-[length:var(--fu-text)] leading-5 outline-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-[var(--fu-fill)] data-[disabled]:text-[var(--fu-ink-3)] pointer-coarse:min-h-11"
              >
                <span className="min-w-0 flex-1 break-words">
                  <Radix.ItemText>{option.label}</Radix.ItemText>
                  {option.description && <span className="block text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{option.description}</span>}
                </span>
                <Radix.ItemIndicator><Check aria-hidden className="size-3.5 shrink-0" /></Radix.ItemIndicator>
              </Radix.Item>
            ))}
          </Radix.Viewport>
          <Radix.ScrollDownButton className={scroll}><ChevronDown aria-hidden className="size-4" /></Radix.ScrollDownButton>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  )
}
