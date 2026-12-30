'use client'

import { X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ToastTone = 'neutral' | 'danger'

export interface ToastAction {
  /** 撤销 for something done, 重试 for something that failed. */
  label: ReactNode
  onClick: () => void
}

export interface ToastProps extends Omit<ComponentProps<'div'>, 'children'> {
  message: ReactNode
  tone?: ToastTone
  action?: ToastAction
  /** Shows a close button. */
  onClose?: () => void
  closeLabel?: string
}

/** The bar itself. Most products only need ToastProvider and useToast. */
export function Toast({ message, tone = 'neutral', action, onClose, closeLabel = '关闭', className, ...props }: ToastProps) {
  const control =
    'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-[var(--fu-r-button)] text-[length:var(--fu-text-2)] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current pointer-coarse:h-11'
  return (
    <div
      className={cn(
        'fu-in flex min-h-[calc(var(--fu-h)+8px)] w-full items-center gap-2 rounded-[var(--fu-r-card)] py-1.5 pl-4 pr-1.5 text-[length:var(--fu-text)] leading-5 [box-shadow:var(--fu-shadow-pop)]',
        tone === 'danger' ? 'bg-[var(--fu-danger-bg)] text-[var(--fu-danger-fg)]' : 'fu-material text-[var(--fu-ink)]',
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 break-words">{message}</span>
      {action && (
        <button type="button" onClick={action.onClick} className={cn(control, 'px-2.5', tone === 'danger' ? 'bg-[var(--fu-surface)]' : 'bg-[var(--fu-soft)] text-[var(--fu-on-soft)] hover:underline underline-offset-2')}>
          {action.label}
        </button>
      )}
      {onClose && (
        <button type="button" aria-label={closeLabel} onClick={onClose} className={cn(control, 'w-7 opacity-70 transition-opacity hover:opacity-100 motion-reduce:transition-none pointer-coarse:w-11')}>
          <X aria-hidden className="size-3.5" />
        </button>
      )}
    </div>
  )
}

export interface ToastOptions {
  message: ReactNode
  /** danger never closes by itself. */
  tone?: ToastTone
  action?: ToastAction
  /** Milliseconds before it closes. Zero keeps it open. Ignored for danger. */
  duration?: number
}

interface ToastApi {
  /** Returns an id for dismiss. */
  show: (options: ToastOptions) => number
  dismiss: (id: number) => void
}

const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const api = useContext(ToastContext)
  if (!api) throw new Error('useToast must be used inside <ToastProvider>')
  return api
}

function TimedToast({ options, paused, closeLabel, onClose }: { options: ToastOptions; paused: boolean; closeLabel: string; onClose: () => void }) {
  const { message, tone, action, duration = 6000 } = options
  const left = useRef(duration)
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    if (paused || duration <= 0 || tone === 'danger') return
    const started = Date.now()
    const timer = setTimeout(() => close.current(), left.current)
    return () => {
      clearTimeout(timer)
      left.current -= Date.now() - started
    }
  }, [duration, paused, tone])
  return <Toast message={message} tone={tone} action={action && { ...action, onClick: () => { onClose(); action.onClick() } }} onClose={onClose} closeLabel={closeLabel} className="pointer-events-auto" />
}

export interface ToastProviderProps {
  children: ReactNode
  /** Names the notification area for screen readers. */
  label?: string
  closeLabel?: string
}

export function ToastProvider({ children, label = '通知，按 F8 跳到这里', closeLabel = '关闭' }: ToastProviderProps) {
  const [toasts, setToasts] = useState<(ToastOptions & { id: number })[]>([])
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const lastId = useRef(0)
  const region = useRef<HTMLDivElement>(null)
  const cameFrom = useRef<HTMLElement | null>(null)

  const [leaving, setLeaving] = useState<readonly number[]>([])

  const dismiss = useCallback((id: number) => {
    const remove = () => {
      setToasts((all) => all.filter((toast) => toast.id !== id))
      setLeaving((all) => all.filter((other) => other !== id))
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return remove()
    setLeaving((all) => [...all, id])
    setTimeout(remove, 180)
  }, [])
  const show = useCallback((options: ToastOptions) => {
    const id = ++lastId.current
    setToasts((all) => [...all, { ...options, id }])
    return id
  }, [])
  const api = useMemo(() => ({ show, dismiss }), [show, dismiss])

  const close = (id: number) => {
    // The bar under the pointer or focus is about to go, and browsers do not report that as leaving.
    setHovered(false)
    const active = document.activeElement
    if (active instanceof HTMLElement && region.current?.contains(active)) {
      active.blur()
      if (cameFrom.current?.isConnected) cameFrom.current.focus()
    }
    dismiss(id)
  }

  const any = toasts.length > 0
  useEffect(() => {
    if (!any) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'F8') return
      event.preventDefault()
      region.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [any])

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* Mounted before the first toast, otherwise screen readers miss it. */}
      <div
        ref={region}
        role="region"
        aria-label={label}
        aria-live="polite"
        tabIndex={-1}
        onPointerMove={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={(event) => {
          setFocused(true)
          if (event.relatedTarget instanceof HTMLElement && !event.currentTarget.contains(event.relatedTarget)) cameFrom.current = event.relatedTarget
        }}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-h-[45dvh] max-w-[420px] flex-col gap-2 overflow-y-auto overscroll-contain p-2 rounded-[var(--fu-r-card)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--fu-focus)]"
      >
        {toasts.map(({ id, ...options }) => (
          // Inert on the way out, so a second click cannot run the action again.
          <div key={id} inert={leaving.includes(id)} className={leaving.includes(id) ? 'fu-out' : undefined}><TimedToast options={options} paused={hovered || focused} closeLabel={closeLabel} onClose={() => close(id)} /></div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
