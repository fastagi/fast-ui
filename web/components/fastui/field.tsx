'use client'

import { cloneElement, useId, type AriaAttributes, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ControlProps extends Pick<AriaAttributes, 'aria-describedby' | 'aria-invalid'> {
  id?: string
  required?: boolean
}

export interface FieldProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: ReactNode
  /** Stays visible while there is an error. */
  hint?: ReactNode
  /** Say how to fix it, not only that it is wrong. */
  error?: ReactNode
  required?: boolean
  requiredLabel?: string
  /** One control: Input, Select or any element that accepts id and aria-* props. */
  children: ReactElement<ControlProps>
}

export function Field({ label, hint, error, required = false, requiredLabel = '必填', className, children, ...props }: FieldProps) {
  const auto = useId()
  const id = children.props.id ?? auto
  const describedBy = [children.props['aria-describedby'], error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ')
  return (
    <div className={cn('w-full min-w-0 text-[var(--fu-ink)]', className)} {...props}>
      <label htmlFor={id} className="mb-1.5 block break-words text-[13px] leading-5">
        {label}
        {required && <span className="ml-1.5 text-[var(--fu-ink-3)]">{requiredLabel}</span>}
      </label>
      {cloneElement(children, {
        id,
        required: required || children.props.required,
        'aria-invalid': error ? true : children.props['aria-invalid'],
        'aria-describedby': describedBy || undefined,
      })}
      {/* Always mounted, so an error that appears later is read out. */}
      <div aria-live="polite">
        {error && <div id={`${id}-error`} className="mt-1.5 break-words text-[13px] leading-5 text-[var(--fu-danger-fg)]">{error}</div>}
      </div>
      {hint && <div id={`${id}-hint`} className="mt-1.5 break-words text-[13px] leading-5 text-[var(--fu-ink-2)]">{hint}</div>}
    </div>
  )
}

export type InputProps = ComponentProps<'input'>

export function Input({ type = 'text', className, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        'h-9 w-full min-w-0 rounded-[10px] border border-[var(--fu-line)] bg-[var(--fu-surface)] px-3 text-sm text-[var(--fu-ink)] transition-colors placeholder:text-[var(--fu-ink-3)] motion-reduce:transition-none',
        'hover:border-[var(--fu-ink-3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-ink)]',
        'aria-[invalid=true]:border-[var(--fu-danger-fg)] disabled:cursor-not-allowed disabled:border-[var(--fu-line)] disabled:bg-[var(--fu-fill)] disabled:text-[var(--fu-ink-3)]',
        // 16px on touch screens stops iOS from zooming into the field.
        'pointer-coarse:h-11 pointer-coarse:text-base',
        className,
      )}
      {...props}
    />
  )
}
