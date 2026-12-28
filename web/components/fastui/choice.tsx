'use client'

import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)]'

export type CheckboxProps = Omit<ComponentProps<'input'>, 'type'>

/** Give it a visible label: wrap both in a label, or pass aria-label. */
export function Checkbox({ className, ...props }: CheckboxProps) {
  return <input type="checkbox" className={cn('fu-check cursor-pointer disabled:cursor-not-allowed', ring, className)} {...props} />
}

export type RadioProps = Omit<ComponentProps<'input'>, 'type'>

/** Radios that share a name form one group. Put them in a fieldset or role="radiogroup". */
export function Radio({ className, ...props }: RadioProps) {
  return <input type="radio" className={cn('fu-radio cursor-pointer disabled:cursor-not-allowed', ring, className)} {...props} />
}

/** The look of one option row, for a row that is not a label. */
export const optionRow =
  'flex min-h-11 items-center gap-3 rounded-[var(--fu-r-control)] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow-card)] px-[var(--fu-pad)] py-2 text-[length:var(--fu-text)] leading-5 transition-[color,background-color,box-shadow] duration-[var(--fu-fast)] has-[:checked]:bg-[var(--fu-selected)] has-[:checked]:[box-shadow:var(--fu-shadow-on)] has-[:checked]:hover:[box-shadow:var(--fu-shadow-on)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--fu-focus)] motion-reduce:transition-none'

export interface OptionRowProps extends Omit<ComponentProps<'label'>, 'title'> {
  title: ReactNode
  description?: ReactNode
  /** Set it to point the control's aria-describedby at the description. */
  descriptionId?: string
  /** Icon or avatar before the text. */
  leading?: ReactNode
  /** Greys the text and stops the hover. Also disable the control inside. */
  disabled?: boolean
  /** One Radio or Checkbox. The whole row clicks it. */
  children: ReactNode
}

/** A whole row that picks one option: text on the left, the Radio or Checkbox on the right. */
export function OptionRow({ title, description, descriptionId, leading, disabled = false, className, children, ...props }: OptionRowProps) {
  return (
    <label className={cn(optionRow, '[&_input]:cursor-[inherit] [&_input:focus-visible]:outline-none', disabled ? 'cursor-not-allowed bg-[var(--fu-fill)]' : 'cursor-pointer hover:[box-shadow:var(--fu-shadow-card-hover)]', className)} {...props}>
      {leading}
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <span className={cn('block font-medium', disabled && 'text-[var(--fu-ink-2)]')}>{title}</span>
        {description && <span id={descriptionId} className="block text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{description}</span>}
      </span>
      {children}
    </label>
  )
}
