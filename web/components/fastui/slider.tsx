'use client'

import type { ComponentProps, CSSProperties } from 'react'
import { cn } from '@/lib/utils'

export interface SliderProps extends Omit<ComponentProps<'input'>, 'type' | 'value' | 'min' | 'max'> {
  value: number
  min?: number
  max?: number
  onValueChange?: (value: number) => void
}

/** Native range input, so arrow keys, Home and End work. Give it a label and an aria-valuetext people can understand. */
export function Slider({ value, min = 0, max = 100, onValueChange, onChange, className, style, ...props }: SliderProps) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(event) => { onChange?.(event); onValueChange?.(event.target.valueAsNumber) }}
      style={{ '--fu-at': `${((value - min) / (max - min || 1)) * 100}%`, ...style } as CSSProperties}
      className={cn('fu-range m-0 block h-8 w-full cursor-pointer rounded-[var(--fu-r-control)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)] disabled:cursor-not-allowed pointer-coarse:h-11', className)}
      {...props}
    />
  )
}
