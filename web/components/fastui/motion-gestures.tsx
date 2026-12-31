'use client'

import { useRangePull } from '@/components/fastui/slider'
import { useLayoutEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, GripVertical, ChevronLeft, ChevronRight } from 'lucide-react'

import { beginSwipe, projectedTravel } from '@/components/fastui/swipe'

type Task = { id: string; title: string; done: boolean; detail?: string }
type Drag = { id: string; pointer: number; x: number; y: number; dx: number; dy: number; target: number | null }

/** Pointer and keyboard actions commit through the same controlled update. */
export function TaskBoard({
  tasks,
  columns,
  moveLabel,
  onOpen,
  onChange,
}: {
  tasks: Task[]
  columns: [string, string]
  moveLabel: string
  onOpen?: (id: string) => void
  onChange: (tasks: Task[]) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const moved = useRef(false)
  const previous = useRef(new Map<string, DOMRect>())
  function cards() {
    return Array.from(host.current?.querySelectorAll<HTMLElement>('.mx-task') ?? [])
  }
  function remember() {
    for (const node of cards()) previous.current.set(node.dataset.id!, node.getBoundingClientRect())
  }
  // Read only before and after a drop, including keyboard moves. While held the pointer owns the transform.
  useLayoutEffect(() => {
    if (drag || !previous.current.size) return
    const before = previous.current
    previous.current = new Map()
    if (!Element.prototype.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const base = getComputedStyle(host.current!).getPropertyValue('--fu-base').trim() || '200ms'
    const duration = parseFloat(base) * (base.endsWith('ms') ? 1 : 1000) * 1.4
    for (const node of cards()) {
      const old = before.get(node.dataset.id!)
      if (!old) continue
      node
        .getAnimations()
        .filter((a) => a.id === 'fu-drop')
        .forEach((a) => a.cancel())
      const box = node.getBoundingClientRect(),
        dx = old.left - box.left,
        dy = old.top - box.top
      if (Math.hypot(dx, dy) < 1) continue
      node.animate(
        [
          { transform: 'translate(' + dx + 'px,' + dy + 'px)', zIndex: dx ? 4 : 1 },
          { transform: 'translate(0,0)', zIndex: dx ? 4 : 1 },
        ],
        { id: 'fu-drop', duration, easing: 'cubic-bezier(.2,.82,.22,1.05)' },
      )
    }
  })
  function cancelDrag() {
    if (drag) remember()
    setDrag(null)
  }
  const hint = useId()
  function commit(task: Task, done: boolean) {
    if (task.done === done) return
    if (!drag) remember()
    onChange(tasks.map((t) => (t.id === task.id ? { ...t, done } : t)))
    setAnnouncement(task.title + ' → ' + columns[Number(done)])
    requestAnimationFrame(() =>
      Array.from(host.current?.querySelectorAll<HTMLButtonElement>('button[data-task]') ?? [])
        .find((el) => el.dataset.task === task.id)
        ?.focus({ preventScroll: true }),
    )
  }
  function target(e: PointerEvent) {
    const box = host.current!.getBoundingClientRect()
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) return null
    return Number(e.clientX >= box.left + box.width / 2)
  }
  return (
    <div
      className="fu-mx mx-board"
      ref={host}
      onKeyDown={(e) => {
        if (e.key === 'Escape') cancelDrag()
      }}
    >
      <span id={hint} className="sr-only">
        {moveLabel}
      </span>
      {columns.map((name, index) => {
        const list = tasks.filter((t) => Number(t.done) === index)
        return (
          <section
            key={index}
            aria-label={name}
            data-drop={drag?.target === index && !list.some((t) => t.id === drag.id)}
          >
            <header>
              <i />
              {name}
              <span>{list.length}</span>
            </header>
            {list.map((t) => {
              const held = drag?.id === t.id
              const Icon = t.done ? ArrowLeft : ArrowRight
              return (
                <div
                  key={t.id}
                  data-held={held && moved.current}
                  data-id={t.id}
                  className="mx-task"
                  style={
                    held && moved.current
                      ? { transform: 'translate(' + drag.dx + 'px,' + drag.dy + 'px) rotate(-2deg)' }
                      : undefined
                  }
                  onPointerDown={(e) => {
                    if (drag || e.button !== 0 || !e.isPrimary || (e.target as Element).closest('button[data-task]'))
                      return
                    moved.current = false
                    const capture = (e.target as Element).closest('.mx-task-title') ?? e.currentTarget
                    capture.setPointerCapture?.(e.pointerId)
                    e.currentTarget
                      .getAnimations?.()
                      .filter((a) => a.id === 'fu-drop')
                      .forEach((a) => a.cancel())
                    setDrag({ id: t.id, pointer: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, target: index })
                  }}
                  onPointerMove={(e) => {
                    if (!held || drag.pointer !== e.pointerId) return
                    const dx = e.clientX - drag.x,
                      dy = e.clientY - drag.y
                    if (!moved.current && Math.hypot(dx, dy) < 4) return
                    moved.current = true
                    setDrag({ ...drag, dx, dy, target: target(e) })
                  }}
                  onPointerUp={(e) => {
                    if (!held || drag.pointer !== e.pointerId) return
                    const column = target(e)
                    cancelDrag()
                    if (column !== null && moved.current) commit(t, !!column)
                  }}
                  onLostPointerCapture={() => {
                    if (held) cancelDrag()
                  }}
                  onPointerCancel={cancelDrag}
                >
                  <GripVertical size={12} />
                  <span>
                    {onOpen ? (
                      <button
                        type="button"
                        className="mx-task-title"
                        onClick={(e) => {
                          if (!e.detail || !moved.current) onOpen(t.id)
                        }}
                      >
                        {t.title}
                      </button>
                    ) : (
                      t.title
                    )}
                    {t.detail && <small>{t.detail}</small>}
                  </span>
                  <button
                    type="button"
                    aria-describedby={hint}
                    data-task={t.id}
                    aria-label={t.title + ' → ' + columns[1 - index]}
                    onClick={() => commit(t, !t.done)}
                  >
                    <Icon size={13} />
                  </button>
                </div>
              )
            })}
          </section>
        )
      })}
      <span className="sr-only" role="status">
        {announcement}
      </span>
    </div>
  )
}

export function ElasticSlider({
  value,
  label,
  onChange,
}: {
  value: number
  label: string
  onChange: (value: number) => void
}) {
  const { held, pull, move, start, end } = useRangePull()
  const at = Math.min(100, Math.max(0, value))
  return (
    <label className="fu-mx mx-elastic" data-held={held}>
      <span>
        {label}
        <strong>{at}%</strong>
      </span>
      <span className="mx-track">
        <i
          style={{
            width: at + '%',
            transform: 'translateX(' + Math.min(0, pull) + 'px)',
            paddingRight: Math.abs(pull),
            boxSizing: 'content-box',
          }}
        />
        <span style={{ left: at + '%', transform: 'translateX(calc(-50% + ' + pull + 'px))' }} />
        <input
          type="range"
          min={0}
          max={100}
          value={at}
          aria-label={label}
          aria-valuetext={at + '%'}
          onChange={(e) => onChange(+e.target.value)}
          onPointerDown={start}
          onPointerMove={move}
          onLostPointerCapture={end}
          onPointerUp={end}
          onPointerCancel={end}
        />
      </span>
    </label>
  )
}

export function CardDeck({
  cards,
  index: controlledIndex,
  onChange,
  label,
  previous,
  next,
}: {
  cards: { id: string; content: ReactNode }[]
  index?: number
  onChange?: (index: number) => void
  label: string
  previous: string
  next: string
}) {
  const [index, set] = useState(0)
  const [offset, setOffset] = useState<number | null>(null)
  const origin = useRef<ReturnType<typeof beginSwipe> | null>(null)
  const pile = useRef<HTMLDivElement>(null)
  const [outgoing, leave] = useState<number | null>(null)
  const [direction, setDirection] = useState(0)
  const count = cards.length
  if (!count) return null
  const active = Math.max(0, controlledIndex ?? index) % count
  function turn(dir: number) {
    if (count < 2) return
    const node = pile.current
    if (node) {
      node.style.setProperty('--mx-release', (offset ?? 0) + 'px')
      node.style.setProperty('--mx-angle', (offset ?? 0) * 0.05 + 'deg')
    }
    leave(active)
    setDirection(dir)
    const next = (active + dir + count) % count
    set(next)
    onChange?.(next)
    cancel()
  }
  function cancel() {
    origin.current = null
    setOffset(null)
  }
  return (
    <section
      className="fu-mx mx-deck"
      role="group"
      aria-label={label}
      data-direction={direction}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          turn(e.key === 'ArrowLeft' ? -1 : 1)
        }
        if (e.key === 'Escape') cancel()
      }}
    >
      <div
        ref={pile}
        className="mx-pile"
        data-dragging={offset !== null}
        onPointerDown={(e) => {
          if (
            !e.isPrimary ||
            e.button !== 0 ||
            count < 2 ||
            (e.target as Element).closest('a,button,input,textarea,select')
          )
            return
          e.currentTarget.setPointerCapture(e.pointerId)
          leave(null)
          origin.current = beginSwipe(e)
        }}
        onPointerMove={(e) => {
          const movement = origin.current?.sample(e)
          if (!movement) return
          const { dx } = movement
          // Keep the first part 1:1, then resist beyond half the card width.
          const limit = Math.max(80, e.currentTarget.clientWidth * 0.48)
          setOffset(Math.abs(dx) <= limit ? dx : Math.sign(dx) * (limit + 28 * Math.tanh((Math.abs(dx) - limit) / 28)))
        }}
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
        onPointerUp={(e) => {
          if (origin.current?.id !== e.pointerId) return
          const movement = origin.current.sample(e)
          const delta = movement ? projectedTravel(movement) : 0
          const threshold = Math.max(36, Math.min(56, e.currentTarget.clientWidth * 0.2))
          if (Math.abs(delta) >= threshold) turn(delta < 0 ? 1 : -1)
          else cancel()
        }}
      >
        {Array.from({ length: Math.min(count, 3) }, (_, i) => {
          const behind = offset !== null && offset > 0 ? -1 : 1
          const card = cards[(active + i * behind + count) % count]
          const progress = Math.min(1, Math.abs(offset ?? 0) / 88)
          return (
            <div
              className="mx-sheet"
              key={card.id}
              data-depth={i}
              data-leaving={i !== 0 && cards[outgoing ?? -1]?.id === card.id}
              onAnimationEnd={(e) => {
                if (e.animationName === 'mx-deck-away') leave(null)
              }}
              inert={i !== 0}
              data-held={i === 0 && offset !== null}
              style={
                i === 0 && offset !== null
                  ? { transform: 'translateX(' + offset + 'px) rotate(' + offset * 0.05 + 'deg)' }
                  : offset !== null && i > 0
                    ? {
                        transform:
                          'translateY(' + (i - progress) * 9 + 'px) scale(' + (1 - (i - progress) * 0.06) + ')',
                      }
                    : undefined
              }
            >
              {card.content}
            </div>
          )
        })}
      </div>
      <footer>
        <button
          className="mx-icon-button"
          type="button"
          aria-label={previous}
          disabled={count < 2}
          onClick={() => turn(-1)}
        >
          <ChevronLeft />
        </button>
        <output>
          {active + 1} / {count}
        </output>
        <button className="mx-icon-button" type="button" aria-label={next} disabled={count < 2} onClick={() => turn(1)}>
          <ChevronRight />
        </button>
      </footer>
    </section>
  )
}
