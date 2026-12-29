import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import type { Screen } from '../mobile'

export function initialDemo() {
  return {
    role: 0,
    name: '',
    created: false,
    answer: '',
    connected: [] as string[],
    question: '',
    permission: 0,
    editing: false,
    briefAnswered: false,
    manual: false,
    source: false,
    research: false,
    report: false,
    citation: false,
    weekly: false,
    repaired: false,
    rollback: false,
    history: [] as Screen[],
    selected: 0,
    series: 0,
    voice: 0,
    record: 0,
    summary: false,
    idea: '',
    style: 0,
    image: 0,
    version: 0,
    saved: [] as number[],
    notes: [] as string[],
    files: [] as string[],
    messages: [] as string[],
    memory: true,
    accent: 0,
    nickname: '',
    logged: false,
    plan: 0,
    paid: false,
    request: '',
    roleAnswer: false,
    mode: 0,
    priority: false,
    schedules: [
      { name: 'Daily digest', time: '09:00', active: true },
      { name: 'Code review', time: '16:30', active: false },
    ],
  }
}
export type Demo = ReturnType<typeof initialDemo>
export type Props = {
  s: Demo
  patch: (p: Partial<Demo>) => void
  go: (id: Screen) => void
  screen: Screen
  flow?: string
  en: boolean
  t: (zh: string, en: string) => string
}
export function Choices({ items, value, onChange }: { items: string[]; value: number; onChange: (n: number) => void }) {
  return (
    <div className="mx-choice">
      {items.map((name, j) => (
        <button key={j} aria-pressed={value === j} onClick={() => onChange(j)}>
          {name}
        </button>
      ))}
    </div>
  )
}
export function Slide({ children, move, label }: { children: ReactNode; move: (dir: number) => void; label: string }) {
  const start = useRef<{ x: number; y: number } | undefined>(undefined)
  const [drag, set] = useState(0)
  const [turn, rotate] = useState(0)
  const shift = (d: number) => {
    move(d)
    rotate((v) => (Math.abs(v) + 1) * d)
  }
  const end = (e: PointerEvent) => {
    if (!start.current) return
    const dx = e.clientX - start.current.x,
      dy = e.clientY - start.current.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) shift(dx < 0 ? 1 : -1)
    start.current = undefined
    set(0)
  }
  return (
    <div
      className="mx-slide"
      role="group"
      aria-label={label}
      onKeyDown={(e) => {
        if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
          e.preventDefault()
          shift(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <button onClick={() => shift(-1)} aria-label={label + ' −'}>
        <ChevronLeft size={18} />
      </button>
      <div
        tabIndex={0}
        data-dragging={!!drag}
        style={{ transform: 'translateX(' + drag + 'px)' }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          start.current = { x: e.clientX, y: e.clientY }
        }}
        onPointerMove={(e) => {
          if (start.current) set(Math.min(24, Math.max(-24, (e.clientX - start.current.x) * 0.22)))
        }}
        onPointerCancel={() => {
          set(0)
          start.current = undefined
        }}
        onPointerUp={end}
      >
        <div key={turn} data-swipe={turn < 0 ? 'previous' : 'next'}>
          {children}
        </div>
      </div>
      <button onClick={() => shift(1)} aria-label={label + ' +'}>
        <ChevronRight size={18} />
      </button>
    </div>
  )
}
export function Hold({ allow, disabled, en }: { allow: () => void; disabled: boolean; en: boolean }) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [armed, set] = useState(false)
  const cancelled = useRef(false)
  const point = useRef({ x: 0, y: 0 })
  useEffect(() => {
    if (!armed) return
    const id = setTimeout(() => set(false), 3500)
    return () => clearTimeout(id)
  }, [armed])
  const stop = () => {
    clearTimeout(timer.current)
    timer.current = undefined
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <Button
      className="mx-hold"
      aria-live="polite"
      disabled={disabled}
      onPointerDown={(e) => {
        if (e.button !== 0 || disabled || !e.isPrimary) return
        stop()
        cancelled.current = false
        point.current = { x: e.clientX, y: e.clientY }
        timer.current = setTimeout(() => {
          timer.current = undefined
          allow()
        }, 650)
      }}
      onPointerMove={(e) => {
        if (timer.current && Math.hypot(e.clientX - point.current.x, e.clientY - point.current.y) > 14) {
          stop()
          set(false)
          cancelled.current = true
        }
      }}
      onPointerUp={stop}
      onPointerLeave={() => {
        if (timer.current) cancelled.current = true
        stop()
        set(false)
      }}
      onPointerCancel={() => {
        cancelled.current = true
        set(false)
        stop()
      }}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        stop()
        if (e.detail !== 0 && cancelled.current) {
          cancelled.current = false
          return
        }
        if (e.detail === 0 || armed) allow()
        else set(true)
      }}
      onBlur={() => {
        set(false)
        stop()
      }}
    >
      {armed ? (en ? 'Confirm' : '再次确认') : en ? 'Allow once' : '允许一次'}
    </Button>
  )
}
export function Stream({ text }: { text: string }) {
  const [length, set] = useState(0)
  useEffect(() => {
    set(0)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      set(text.length)
      return
    }
    let n = 0
    const timer = setInterval(() => {
      n += 3
      set(n)
      if (n >= text.length) clearInterval(timer)
    }, 32)
    return () => clearInterval(timer)
  }, [text])
  return (
    <p aria-label={text}>
      <span aria-hidden>{text.slice(0, length)}</span>
    </p>
  )
}
export function Toggle({ label, on, change }: { label: string; on: boolean; change: () => void }) {
  return (
    <button role="switch" aria-checked={on} className="mb-setting" onClick={change}>
      {label}
      <i className="mx-toggle">{on && <Check size={12} />}</i>
    </button>
  )
}
