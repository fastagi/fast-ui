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
          'flex h-9 w-full min-w-0 cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--fu-line)] bg-[var(--fu-surface)] px-3 text-left text-sm text-[var(--fu-ink)] transition-colors motion-reduce:transition-none',
          'hover:border-[var(--fu-ink-3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-ink)] data-[placeholder]:text-[var(--fu-ink-3)] data-[state=open]:border-[var(--fu-ink-2)]',
          'aria-[invalid=true]:border-[var(--fu-danger-fg)] disabled:cursor-not-allowed disabled:border-[var(--fu-line)] disabled:bg-[var(--fu-fill)] disabled:text-[var(--fu-ink-3)] pointer-coarse:h-11',
          className,
        )}
        {...props}
      >
        <span className="min-w-0 flex-1 truncate"><Radix.Value placeholder={placeholder} /></span>
        <Radix.Icon asChild><ChevronDown aria-hidden className="size-4 shrink-0" /></Radix.Icon>
      </Radix.Trigger>
      <Radix.Portal>
        <Radix.Content
          position="popper"
          sideOffset={6}
          collisionPadding={8}
          className="fu-in z-50 max-h-[min(360px,var(--radix-select-content-available-height))] w-[max(var(--radix-select-trigger-width),180px)] max-w-[calc(100vw-16px)] overflow-hidden rounded-[14px] border border-[var(--fu-line)] bg-[var(--fu-surface)] text-[var(--fu-ink)] shadow-lg"
        >
          <Radix.ScrollUpButton className={scroll}><ChevronUp aria-hidden className="size-4" /></Radix.ScrollUpButton>
          <Radix.Viewport className="p-1.5">
            {options.length === 0 && <div className="px-3 py-2 text-sm text-[var(--fu-ink-2)]">{emptyText}</div>}
            {options.map((option) => (
              <Radix.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="flex min-h-9 cursor-pointer select-none items-center gap-3 rounded-[9px] px-3 py-1.5 text-sm leading-5 outline-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-[var(--fu-fill)] data-[disabled]:text-[var(--fu-ink-3)] pointer-coarse:min-h-11"
              >
                <span className="min-w-0 flex-1 break-words">
                  <Radix.ItemText>{option.label}</Radix.ItemText>
                  {option.description && <span className="block text-[13px] leading-5 text-[var(--fu-ink-2)]">{option.description}</span>}
                </span>
                <Radix.ItemIndicator><Check aria-hidden className="size-4 shrink-0" /></Radix.ItemIndicator>
              </Radix.Item>
            ))}
          </Radix.Viewport>
          <Radix.ScrollDownButton className={scroll}><ChevronDown aria-hidden className="size-4" /></Radix.ScrollDownButton>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  )
}
