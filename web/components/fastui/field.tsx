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
      <label htmlFor={id} className="mb-1.5 block break-words font-medium text-[length:var(--fu-text)] leading-5">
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
        {error && <div id={`${id}-error`} className="mt-1.5 break-words text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-danger-fg)]">{error}</div>}
      </div>
      {hint && <div id={`${id}-hint`} className="mt-1.5 break-words text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{hint}</div>}
    </div>
  )
}

export type InputProps = ComponentProps<'input'>

export function Input({ type = 'text', className, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        'h-[var(--fu-h-field)] w-full min-w-0 rounded-[var(--fu-r-control)] fu-field bg-[var(--fu-surface)] px-[var(--fu-px)] text-[length:var(--fu-text)] text-[var(--fu-ink)] transition-[color,background-color,box-shadow] duration-[var(--fu-fast)] placeholder:text-[var(--fu-ink-3)] motion-reduce:transition-none',
        'disabled:cursor-not-allowed disabled:bg-[var(--fu-fill)] disabled:text-[var(--fu-ink-3)]',
        // 16px on touch screens stops iOS from zooming into the field.
        'pointer-coarse:h-11 pointer-coarse:text-base',
        className,
      )}
      {...props}
    />
  )
}

export type TextareaProps = ComponentProps<'textarea'>

/** Grows with its text where the browser supports it. */
export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        'block min-h-20 w-full min-w-0 resize-y rounded-[var(--fu-r-control)] fu-field bg-[var(--fu-surface)] px-[var(--fu-px)] py-2 text-[length:var(--fu-text)] leading-6 text-[var(--fu-ink)] transition-[color,background-color,box-shadow] duration-[var(--fu-fast)] [field-sizing:content] placeholder:text-[var(--fu-ink-3)] motion-reduce:transition-none',
        'disabled:cursor-not-allowed disabled:bg-[var(--fu-fill)] disabled:text-[var(--fu-ink-3)]',
        'pointer-coarse:text-base',
        className,
      )}
      {...props}
    />
  )
}
