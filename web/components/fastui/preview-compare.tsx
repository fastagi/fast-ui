'use client'

import { ChevronsLeftRight } from 'lucide-react'
import { useRef, useState, type ComponentProps, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

const clamp = (value: number) => Math.min(100, Math.max(0, Math.round(value)))

export interface PreviewCompareProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Left side. Any static node; both sides should have the same size. */
  before: ReactNode
  after: ReactNode
  beforeLabel?: string
  afterLabel?: string
  /** Where the split starts, 0 to 100 from the left. */
  defaultPosition?: number
}

export function PreviewCompare({ before, after, beforeLabel = '改之前', afterLabel = '改之后', defaultPosition = 50, className, ...props }: PreviewCompareProps) {
  const frame = useRef<HTMLDivElement>(null)
  const handle = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const [position, setPosition] = useState(() => clamp(defaultPosition))

  const follow = (event: PointerEvent) => {
    const box = frame.current?.getBoundingClientRect()
    if (box?.width) setPosition(clamp(((event.clientX - box.left) / box.width) * 100))
  }
  const stop = () => { dragging.current = false }

  return (
    <div className={cn('w-full text-[var(--fu-ink)]', className)} {...props}>
      <div className="mb-2 flex justify-between gap-4 text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">
        <span className="min-w-0 truncate">{beforeLabel}</span>
        <span className="min-w-0 truncate text-right">{afterLabel}</span>
      </div>
      <div
        ref={frame}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          // Stops text selection and native image dragging.
          event.preventDefault()
          dragging.current = true
          event.currentTarget.setPointerCapture?.(event.pointerId)
          handle.current?.focus({ preventScroll: true })
          follow(event)
        }}
        onPointerMove={(event) => { if (dragging.current) follow(event) }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        className="relative grid cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)]"
      >
        <div role="group" aria-label={beforeLabel} className="pointer-events-none col-start-1 row-start-1 min-w-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>{before}</div>
        <div role="group" aria-label={afterLabel} className="pointer-events-none col-start-1 row-start-1 min-w-0" style={{ clipPath: `inset(0 0 0 ${position}%)` }}>{after}</div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-[var(--fu-ink)] opacity-60" style={{ left: `${position}%` }} />
        <div
          ref={handle}
          role="slider"
          tabIndex={0}
          aria-label={`${beforeLabel}和${afterLabel}的分界`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={position}
          aria-valuetext={`${beforeLabel} ${position}%，${afterLabel} ${100 - position}%`}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 10 : 2
            const next = {
              ArrowLeft: position - step, ArrowDown: position - step,
              ArrowRight: position + step, ArrowUp: position + step,
              PageDown: position - 10, PageUp: position + 10,
              Home: 0, End: 100,
            }[event.key]
            if (next === undefined) return
            event.preventDefault()
            setPosition(clamp(next))
          }}
          // The grip stays fully inside the frame at both ends; the line shows the exact split.
          style={{ left: `clamp(22px, ${position}%, calc(100% - 22px))` }}
          className="absolute top-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full [box-shadow:var(--fu-shadow-pop)] bg-[var(--fu-surface)] text-[var(--fu-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)] pointer-coarse:size-11"
        >
          <ChevronsLeftRight aria-hidden className="size-4" />
        </div>
      </div>
    </div>
  )
}
