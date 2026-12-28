'use client'

import { Check, Copy } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/** Text that rolls to its new value. Nothing moves until it changes for the first time, and quick changes, such as dragging, don't restart it. */
export function Roll({ children, className }: { children: string | number; className?: string }) {
  const [last, setLast] = useState({ text: children, at: 0, turn: 0 })
  if (children !== last.text) {
    const at = performance.now()
    setLast({ text: children, at, turn: last.turn + (at - last.at > 300 ? 1 : 0) })
  }
  return <span key={last.turn} className={cn('inline-block', last.turn > 0 && 'fu-roll', className)}>{children}</span>
}

/** Copies text, also where the page may not use the clipboard API, such as embedded views and plain http. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch (error) {
    const active = document.activeElement
    const box = document.createElement('textarea')
    box.value = text
    box.style.cssText = 'position:fixed;opacity:0'
    // Inside an open dialog, focus may not leave it.
    ;(active?.closest('[role="dialog"], [role="alertdialog"]') ?? document.body).append(box)
    box.select()
    const copied = document.execCommand?.('copy')
    box.remove()
    if (active instanceof HTMLElement) active.focus({ preventScroll: true })
    if (!copied) throw error
  }
}

/** Copy icon that turns into a drawn tick. */
export function CopyMark({ done, className }: { done: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn('grid size-4 shrink-0 place-items-center [&>svg]:col-start-1 [&>svg]:row-start-1 [&>svg]:size-full', className)}>
      <Copy data-on={!done} className="fu-swap" />
      <Check key={String(done)} data-on={done} className={cn('fu-swap', done && 'fu-draw')} />
    </span>
  )
}

/** Animates an element to its new height whenever `state` changes. Put the ref on a plain wrapper. */
export function useSmoothHeight<E extends HTMLElement>(state: unknown) {
  const ref = useRef<E>(null)
  const height = useRef(0)
  const running = useRef<Animation>(undefined)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    // Remembers the height on screen, so a change halfway through starts from there.
    const observer = new ResizeObserver(() => { height.current = el.offsetHeight })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const from = height.current
    running.current?.cancel()
    const to = el.offsetHeight
    height.current = to
    if (!from || from === to || !el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    running.current = el.animate(
      [{ height: `${from}px`, overflow: 'clip' }, { height: `${to}px`, overflow: 'clip' }],
      { duration: parseFloat(getComputedStyle(el).getPropertyValue('--fu-base')) || 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }, [state])

  return ref
}
