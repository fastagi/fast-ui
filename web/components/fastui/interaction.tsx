'use client'

import { useEffect, useId, useRef, useState, type ReactNode, type PointerEvent } from 'react'
import {
  Archive,
  ArrowUp,
  Copy,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  LoaderCircle,
  RotateCcw,
  Undo2,
} from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { beginSwipe, projectedTravel } from '@/components/fastui/swipe'
import { Roll } from '@/components/fastui/motion'

type Stage = 'idle' | 'pending' | 'done' | 'retry'

/** One request at a time. Only a fulfilled operation gets a check mark. */
export function AsyncAction({
  labels,
  run,
  action = 'submit',
}: {
  labels: Record<Stage, string>
  run: () => Promise<void>
  action?: 'submit' | 'copy'
}) {
  const [stage, set] = useState<Stage>('idle')
  const locked = useRef(false)
  useEffect(() => {
    if (stage !== 'done') return
    const reset = setTimeout(() => {
      locked.current = false
      set('idle')
    }, 1800)
    return () => clearTimeout(reset)
  }, [stage])
  async function perform() {
    if (locked.current) return
    locked.current = true
    set('pending')
    try {
      await run()
      set('done')
    } catch {
      locked.current = false
      set('retry')
    }
  }
  const Icon = { idle: action === 'copy' ? Copy : ArrowUp, pending: LoaderCircle, done: Check, retry: RotateCcw }[stage]
  return (
    <div className="fu-async">
      <Button
        variant={stage === 'done' || stage === 'retry' ? 'soft' : action === 'copy' ? 'ghost' : 'primary'}
        size={action === 'copy' ? 'sm' : 'md'}
        tone={stage === 'done' ? 'success' : stage === 'retry' ? 'danger' : undefined}
        data-stage={stage}
        aria-disabled={stage === 'pending' || stage === 'done'}
        aria-busy={stage === 'pending'}
        onClick={perform}
      >
        <span className="fu-stage-icon" key={stage}>
          <Icon className={stage === 'pending' ? 'fu-spin' : undefined} aria-hidden size={16} />
        </span>
        <span className="fu-stage-label">
          {Object.entries(labels).map(([key, text]) => (
            <span key={key} aria-hidden={key !== stage}>
              {text}
            </span>
          ))}
        </span>
      </Button>
      <span role="status" className="sr-only">
        {stage === 'idle' ? '' : labels[stage]}
      </span>
    </div>
  )
}

/** Shared disclosure motion. Keep the child mounted so its state and measurements survive reversal. */
export function TraceBody({
  open,
  id,
  children,
  className,
}: {
  open: boolean
  id?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div
      id={id}
      aria-hidden={!open}
      inert={!open}
      data-open={open}
      className={className ? 'fu-trace-body ' + className : 'fu-trace-body'}
    >
      <div>{children}</div>
    </div>
  )
}

export function TraceDisclosure({
  title,
  summary,
  steps,
}: {
  title: string
  summary: string
  steps: { label: string; time: string }[]
}) {
  const [open, set] = useState(false)
  const id = useId()
  return (
    <div className="fu-trace fu-box">
      <button type="button" onClick={() => set(!open)} aria-controls={id} aria-expanded={open}>
        <span className="fu-trace-check">
          <Check size={15} />
        </span>
        <span>
          {title}
          <small>{summary}</small>
        </span>
        <ChevronDown size={16} />
      </button>
      <TraceBody open={open} id={id}>
        <ol>
          {steps.map((s, i) => (
            <li key={i}>
              <span>{s.label}</span>
              <small>{s.time}</small>
            </li>
          ))}
        </ol>
      </TraceBody>
    </div>
  )
}

export function SwipeArchive({
  title,
  subtitle,
  labels,
  archived: controlled,
  onChange,
}: {
  title: string
  subtitle: string
  labels: { reveal: string; archive: string; undo: string; archived: string }
  archived?: boolean
  onChange?: (archived: boolean) => void
}) {
  const [open, setOpen] = useState(false),
    [ownArchived, setArchived] = useState(false)
  const archived = controlled ?? ownArchived
  const [drag, setDrag] = useState<number | null>(null)
  const gesture = useRef<ReturnType<typeof beginSwipe> | null>(null)
  const undo = useRef<HTMLButtonElement>(null),
    toggle = useRef<HTMLButtonElement>(null)
  const id = useId()
  const distance = 84
  function change(next: boolean) {
    setArchived(next)
    setOpen(false)
    onChange?.(next)
    requestAnimationFrame(() => (next ? undo : toggle).current?.focus({ preventScroll: true }))
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const movement = gesture.current?.sample(e)
    if (!movement) return
    const travel = (open ? distance : 0) - movement.dx
    setDrag(Math.max(0, travel <= distance ? travel : distance + 8 * Math.tanh((travel - distance) / 30)))
  }
  function cancel() {
    gesture.current = null
    setDrag(null)
  }
  return (
    <div
      className="fu-swipe"
      data-archived={archived}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && (open || gesture.current)) {
          cancel()
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      {archived ? (
        <div className="fu-swipe-result fu-in">
          <span role="status">{labels.archived}</span>
          <Button ref={undo} size="sm" variant="ghost" icon={<Undo2 />} onClick={() => change(false)}>
            {labels.undo}
          </Button>
        </div>
      ) : (
        <>
          <div
            className="fu-swipe-face"
            data-dragging={drag !== null}
            style={
              {
                '--fu-reserved': distance + 'px',
                '--fu-reveal': (drag ?? (open ? distance : 0)) + 'px',
              } as React.CSSProperties
            }
          >
            <div
              className="fu-swipe-handle"
              onPointerDown={(e) => {
                if (e.button !== 0 || gesture.current) return
                e.currentTarget.setPointerCapture(e.pointerId)
                gesture.current = beginSwipe(e)
              }}
              onPointerMove={move}
              onLostPointerCapture={cancel}
              onPointerCancel={cancel}
              onPointerUp={(e) => {
                const g = gesture.current
                if (g?.id !== e.pointerId) return
                const movement = g.sample(e)
                if (movement) {
                  const dx = projectedTravel(movement)
                  setOpen(open ? dx < distance * 0.4 : dx < -distance * 0.4)
                }
                cancel()
              }}
            >
              <span>{title}</span>
              <small>{subtitle}</small>
            </div>
            <Button
              ref={toggle}
              variant="ghost"
              size="icon"
              aria-label={labels.reveal}
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setOpen(!open)}
            >
              <ChevronLeft />
            </Button>
          </div>
          <button
            id={id}
            type="button"
            className="fu-swipe-action"
            style={{ width: distance }}
            inert={!open}
            aria-hidden={!open}
            onClick={() => change(true)}
          >
            <Archive size={16} />
            {labels.archive}
          </button>
        </>
      )}
    </div>
  )
}

export function MetricScrubber({
  label,
  points,
  unit = '',
  onChange,
}: {
  label: string
  points: { label: string; value: number }[]
  unit?: string
  onChange?: (i: number) => void
}) {
  const [index, set] = useState<number>()
  if (!points.length) return null
  const active = Math.min(index ?? points.length - 1, points.length - 1)
  const max = Math.max(1, ...points.map((p) => p.value))
  const point = points[active]
  function choose(i: number) {
    if (i !== active) {
      set(i)
      onChange?.(i)
    }
  }
  return (
    <div className="fu-box fu-metric">
      <div>
        <span>{label}</span>
        <small>{point.label}</small>
      </div>
      <div>
        <strong>
          <Roll>{point.value}</Roll> {unit}
        </strong>
      </div>
      <div className="fu-bars">
        {points.map((p, i) => (
          <span
            key={i}
            style={{ height: Math.max(4, (p.value / max) * 100) + '%' }}
            data-active={active === i}
            data-near={Math.abs(active - i) === 1}
          />
        ))}
        <input
          type="range"
          min={0}
          max={points.length - 1}
          value={active}
          aria-label={label}
          aria-valuetext={point.label + ' ' + point.value + unit}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse' || e.buttons) return
            const r = e.currentTarget.getBoundingClientRect()
            choose(
              Math.min(points.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) * points.length) / r.width))),
            )
          }}
          onChange={(e) => choose(+e.target.value)}
        />
      </div>
    </div>
  )
}

export function BookmarkAction({
  label,
  saved,
  compact,
  disabled,
  onChange,
}: {
  label: string
  compact?: boolean
  disabled?: boolean
  saved: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <button
      type="button"
      className="fu-bookmark"
      data-compact={compact || undefined}
      disabled={disabled}
      title={compact ? label : undefined}
      aria-label={label}
      aria-pressed={saved}
      onClick={() => onChange(!saved)}
    >
      <Bookmark size={20} aria-hidden />
      {!compact && <span aria-hidden>{label}</span>}
    </button>
  )
}

/** Equal width options keep the marker aligned across density and language changes. */
export function SlidingChoice({
  label,
  items,
  buttons = false,
  value,
  onChange,
}: {
  label: string
  items: { id: string; label: ReactNode; disabled?: boolean; accessibleName?: string }[]
  buttons?: boolean
  value: string
  onChange: (id: string) => void
}) {
  const group = useId()
  const pos = items.findIndex((i) => i.id === value)
  if (!items.length) return null
  return (
    <div className="fu-sliding" role={buttons ? 'group' : 'radiogroup'} aria-label={label}>
      {pos >= 0 && (
        <span
          aria-hidden
          className="fu-sliding-thumb"
          style={{ width: 100 / items.length + '%', transform: 'translateX(' + pos * 100 + '%)' }}
        />
      )}
      {items.map((i) =>
        buttons ? (
          <button
            type="button"
            key={i.id}
            aria-label={i.accessibleName}
            aria-pressed={i.id === value}
            disabled={i.disabled}
            onClick={() => onChange(i.id)}
          >
            {i.label}
          </button>
        ) : (
          <label key={i.id}>
            <input
              type="radio"
              name={group}
              value={i.id}
              checked={value === i.id}
              disabled={i.disabled}
              onChange={() => onChange(i.id)}
            />
            {i.label}
          </label>
        ),
      )}
    </div>
  )
}
