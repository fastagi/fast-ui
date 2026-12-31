'use client'

import { useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, GripVertical, ChevronLeft, ChevronRight } from 'lucide-react'

type Task = { id: string; title: string; done: boolean }
type Drag = { id: string; pointer: number; x: number; y: number; dx: number; dy: number; target: number | null }

/** Pointer and keyboard actions commit through the same controlled update. */
export function TaskBoard({
  tasks,
  columns,
  moveLabel,
  onChange,
}: {
  tasks: Task[]
  columns: [string, string]
  moveLabel: string
  onChange: (tasks: Task[]) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const [moved, setMoved] = useState('')
  const hint = useId()
  function commit(task: Task, done: boolean) {
    if (task.done === done) return
    onChange(tasks.map((t) => (t.id === task.id ? { ...t, done } : t)))
    setMoved(task.id)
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
        if (e.key === 'Escape') setDrag(null)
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
                  data-held={held}
                  data-moved={moved === t.id && !held}
                  className="mx-task"
                  style={
                    held ? { transform: 'translate(' + drag.dx + 'px,' + drag.dy + 'px) rotate(-2deg)' } : undefined
                  }
                  onPointerDown={(e) => {
                    if (e.button !== 0 || !e.isPrimary || (e.target as Element).closest('button')) return
                    e.currentTarget.setPointerCapture(e.pointerId)
                    setMoved('')
                    setDrag({ id: t.id, pointer: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, target: index })
                  }}
                  onPointerMove={(e) => {
                    if (held && drag.pointer === e.pointerId)
                      setDrag({ ...drag, dx: e.clientX - drag.x, dy: e.clientY - drag.y, target: target(e) })
                  }}
                  onPointerUp={(e) => {
                    if (!held || drag.pointer !== e.pointerId) return
                    const column = target(e)
                    setDrag(null)
                    if (column !== null) commit(t, !!column)
                  }}
                  onLostPointerCapture={() => {
                    if (held) setDrag(null)
                  }}
                  onPointerCancel={() => setDrag(null)}
                >
                  <GripVertical size={12} />
                  <span>{t.title}</span>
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
  const [pull, setPull] = useState(0)
  const [held, setHeld] = useState(false)
  const at = Math.min(100, Math.max(0, value))
  function move(e: PointerEvent<HTMLInputElement>) {
    if (!held) return
    const r = e.currentTarget.getBoundingClientRect()
    const outside = e.clientX - Math.max(r.left, Math.min(e.clientX, r.right))
    setPull(10 * Math.tanh(outside / 42))
  }
  function end() {
    setPull(0)
    setHeld(false)
  }
  return (
    <label className="fu-mx mx-elastic" data-held={held}>
      <span>
        {label}
        <strong>{at}%</strong>
      </span>
      <span className="mx-track">
        <i style={{ transform: 'scaleX(' + at / 100 + ')' }} />
        <span style={{ left: at + '%', transform: 'translateX(calc(-50% + ' + pull + 'px))' }} />
        <input
          type="range"
          min={0}
          max={100}
          value={at}
          aria-label={label}
          aria-valuetext={at + '%'}
          onChange={(e) => onChange(+e.target.value)}
          onPointerDown={(e) => {
            if (e.isPrimary && e.button === 0) {
              e.currentTarget.setPointerCapture(e.pointerId)
              setHeld(true)
            }
          }}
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
  label,
  previous,
  next,
}: {
  cards: { id: string; content: ReactNode }[]
  label: string
  previous: string
  next: string
}) {
  const [index, set] = useState(0)
  const [offset, setOffset] = useState<number | null>(null)
  const origin = useRef<number | null>(null)
  const [direction, setDirection] = useState(0)
  const count = cards.length
  if (!count) return null
  const active = index % count
  function turn(dir: number) {
    if (count < 2) return
    setDirection(dir)
    set((i) => (i + dir + count) % count)
    cancel()
  }
  function cancel() {
    origin.current = null
    setOffset(null)
  }
  return (
    <section
      className="fu-mx mx-deck"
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
        className="mx-pile"
        onPointerDown={(e) => {
          if (
            !e.isPrimary ||
            e.button !== 0 ||
            count < 2 ||
            (e.target as Element).closest('a,button,input,textarea,select')
          )
            return
          e.currentTarget.setPointerCapture(e.pointerId)
          origin.current = e.clientX
        }}
        onPointerMove={(e) => {
          if (origin.current !== null) setOffset(Math.min(96, Math.max(-96, e.clientX - origin.current)))
        }}
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
        onPointerUp={(e) => {
          if (origin.current === null) return
          const delta = e.clientX - origin.current
          if (Math.abs(delta) > 42) turn(delta < 0 ? 1 : -1)
          else cancel()
        }}
      >
        {Array.from({ length: Math.min(count, 3) }, (_, i) => {
          const card = cards[(active + i) % count]
          return (
            <div
              className="mx-sheet"
              key={card.id}
              data-depth={i}
              inert={i !== 0}
              data-held={i === 0 && offset !== null}
              style={
                i === 0 && offset !== null
                  ? { transform: 'translateX(' + offset + 'px) rotate(' + offset * 0.055 + 'deg)' }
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
