import { TraceBody } from '@/components/fastui/interaction'
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject, type PointerEvent } from 'react'
import type { Screen } from '../mobile'

const easing = 'cubic-bezier(.2,.8,.2,1)'
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Keep only the departing pixels in the device, never another active application. */
export function usePhoneTransition(target: RefObject<HTMLDivElement | null>, screen: Screen, epoch: number) {
  const outgoing = useRef<HTMLDivElement | null>(null)
  const cleanup = useRef<() => void>(() => {})
  const departing = useRef<{ screen: Screen; page: HTMLElement } | null>(null)
  type Frame = { transform: string; opacity: string }
  function capture(page: HTMLElement): Frame {
    const { transform, opacity } = getComputedStyle(page)
    return { transform, opacity }
  }
  const pending = useRef<
    { back: boolean; sheet: boolean; scroll: number; exitFrom?: Frame; enterFrom?: Frame } | undefined
  >(undefined)
  const prepare = (next: Screen, back = false) => {
    const el = target.current
    if (!el || !el.animate || reduced() || screen === next) {
      cleanup.current()
      return
    }
    // Sample both layers before interruption so a quick Back reverses from the visible positions.
    const exitFrom = departing.current ? capture(el.querySelector<HTMLElement>('.mf-page')!) : undefined
    const enterFrom = departing.current?.screen === next ? capture(departing.current.page) : undefined
    cleanup.current()
    const previous = el.cloneNode(true) as HTMLDivElement
    previous.inert = true
    previous.setAttribute('aria-hidden', 'true')
    previous.setAttribute('data-snapshot-omit', '')
    previous.classList.add('mf-out')
    previous.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
    previous.querySelectorAll('input,textarea,button,select').forEach((n) => n.removeAttribute('name'))
    pending.current = {
      back,
      exitFrom,
      enterFrom,
      sheet: ['approval', 'upgrade', 'live'].includes(back ? screen : next),
      scroll: el.querySelector('.mb-body')?.scrollTop || 0,
    }
    outgoing.current = previous
  }
  useLayoutEffect(() => {
    const el = target.current,
      old = outgoing.current,
      opts = pending.current
    outgoing.current = null
    pending.current = undefined
    if (!old || !el || !opts) return
    const { back, sheet, scroll } = opts
    el.after(old)
    old.style.zIndex = '2'
    const scroller = old.querySelector('.mb-body')
    if (scroller) scroller.scrollTop = scroll
    const prior = old.querySelector<HTMLElement>('.mf-page')!,
      current = el.querySelector<HTMLElement>('.mf-page')!
    departing.current = { screen: old.dataset.screen as Screen, page: prior }
    const duration = opts.enterFrom
      ? Math.max(100, Math.round(270 * (1 - Number(opts.enterFrom.opacity))))
      : sheet
        ? 310
        : 270
    const timing = { duration, easing, fill: 'both' as const }
    const incoming = sheet ? 'translateY(17%)' : 'translateX(64%)'
    const under = sheet ? 'translateY(-2%) scale(.97)' : 'translateX(-20%)'
    // The foreground page travels further. The system bar and home indicator stay fixed.
    const anim = current.animate(
      [
        opts.enterFrom ?? { transform: back ? under : incoming, opacity: back ? 0.7 : 0.32 },
        { transform: 'none', opacity: 1 },
      ],
      timing,
    )
    const exit = prior.animate(
      [opts.exitFrom ?? { transform: 'none', opacity: 1 }, { transform: back ? incoming : under, opacity: 0 }],
      timing,
    )
    const done = () => {
      departing.current = null
      old.remove()
      anim.cancel()
      exit.cancel()
      cleanup.current = () => {}
    }
    cleanup.current = done
    exit.onfinish = done
    return () => {
      exit.onfinish = null
      done()
    }
  }, [screen, epoch, target])
  return prepare
}

/** Animate disclosure height even on close without fixed max-height guesses. */
export function Reveal({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <TraceBody open={open} className="mf-reveal">
      {children}
    </TraceBody>
  )
}

export function PullSheet({
  children,
  header,
  opened,
  expand,
}: {
  children: ReactNode
  header: ReactNode
  opened: boolean
  expand: (open: boolean) => void
}) {
  const start = useRef<number | null>(null),
    moved = useRef(false)
  const [y, offset] = useState(0)
  const cancel = () => {
    start.current = null
    offset(0)
  }
  const end = (e: PointerEvent) => {
    if (start.current === null) return
    const distance = e.clientY - start.current
    moved.current = Math.abs(distance) > 6
    if (Math.abs(distance) > 32) expand(distance < 0)
    cancel()
  }
  return (
    <div className="mb-card mf-plan-sheet" data-pulling={!!y} style={{ transform: 'translateY(' + y + 'px)' }}>
      <button
        type="button"
        className="mb-setting mf-grip"
        aria-expanded={opened}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          moved.current = false
          start.current = e.clientY
          e.currentTarget.setPointerCapture?.(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (start.current !== null && !reduced())
            offset(Math.max(-48, Math.min(48, (e.clientY - start.current) * 0.48)))
        }}
        onPointerCancel={cancel}
        onPointerUp={end}
        onClick={(e) => {
          if (!e.detail || !moved.current) expand(!opened)
          moved.current = false
        }}
      >
        {header}
        <span aria-hidden>{opened ? '−' : '＋'}</span>
      </button>
      {children}
    </div>
  )
}
