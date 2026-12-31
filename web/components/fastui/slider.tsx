'use client'

import { useRef, useState, type PointerEvent, type ComponentProps, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'

export interface SliderProps extends Omit<ComponentProps<'input'>, 'type' | 'value' | 'min' | 'max'> {
  value: number
  min?: number
  max?: number
  onValueChange?: (value: number) => void
}

/** Native range input, so arrow keys, Home and End work. Give it a label and an aria-valuetext people can understand. */
export function Slider({
  value,
  min = 0,
  max = 100,
  onValueChange,
  onChange,
  className,
  style,
  ...props
}: SliderProps) {
  const pull = useRangePull()
  return (
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(event) => {
        onChange?.(event)
        onValueChange?.(event.target.valueAsNumber)
      }}
      style={
        {
          '--fu-pull': pull.pull + 'px',
          '--fu-at': `${((value - min) / (max - min || 1)) * 100}%`,
          ...style,
        } as CSSProperties
      }
      className={cn(
        'fu-range m-0 block h-8 w-full cursor-pointer rounded-[var(--fu-r-control)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)] disabled:cursor-not-allowed pointer-coarse:h-11',
        className,
      )}
      {...props}
      data-held={pull.held}
      onPointerDown={(e) => {
        props.onPointerDown?.(e)
        pull.start(e)
      }}
      onPointerMove={(e) => {
        props.onPointerMove?.(e)
        pull.move(e)
      }}
      onPointerUp={(e) => {
        pull.end(e)
        props.onPointerUp?.(e)
      }}
      onLostPointerCapture={(e) => {
        pull.end(e)
        props.onLostPointerCapture?.(e)
      }}
      onPointerCancel={(e) => {
        pull.end(e)
        props.onPointerCancel?.(e)
      }}
    />
  )
}

/** Extra travel is purely visual. Keep native input values, keyboard and form behavior. */
export function useRangePull() {
  const [pull, setPull] = useState(0)
  const [held, setHeld] = useState(false)
  const pointer = useRef<number | null>(null)
  function move(e: PointerEvent<HTMLInputElement>) {
    if (pointer.current !== e.pointerId) return
    const r = e.currentTarget.getBoundingClientRect()
    const outside = e.clientX - Math.max(r.left, Math.min(e.clientX, r.right))
    setPull(10 * Math.tanh(outside / 32))
  }
  function end(e: PointerEvent<HTMLInputElement>) {
    if (pointer.current !== e.pointerId) return
    pointer.current = null
    setPull(0)
    setHeld(false)
  }

  function start(e: PointerEvent<HTMLInputElement>) {
    if (e.isPrimary && e.button === 0 && !e.currentTarget.disabled && !e.defaultPrevented) {
      e.currentTarget.setPointerCapture?.(e.pointerId)
      pointer.current = e.pointerId
      setHeld(true)
    }
  }
  return { held, pull, start, move, end }
}
