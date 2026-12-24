'use client'

import { Check, ChevronRight, LoaderCircle, Pause, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { useSmoothHeight } from '@/components/fastui/motion'
import { toneSurface } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export type DecisionState = 'open' | 'sending' | 'approved' | 'rejected' | 'expired'
/** What your server knows. `sending` is never passed in, the component owns it. */
export type DecisionServerState = Exclude<DecisionState, 'sending'>

export interface DecisionAction {
  id: string
  label: string
  /** Which final state this choice leads to. */
  outcome: 'approved' | 'rejected'
  /** One line shown after choosing, for example “已允许安装”. */
  result?: string
  /** Cannot be taken back: skips undo and asks a second time instead. */
  highRisk?: boolean
  /** Question in the second confirmation. Say what cannot be undone. */
  confirmText?: string
}
/** One to three. The first one is the main choice. */
export type DecisionActions =
  | readonly [DecisionAction]
  | readonly [DecisionAction, DecisionAction]
  | readonly [DecisionAction, DecisionAction, DecisionAction]

export const decisionResult = (action: DecisionAction) => action.result ?? `已选择：${action.label}`

export interface UseDecisionOptions<T> {
  /** Runs once per decision, when the undo window closes. Throw or reject with a readable reason if it fails. */
  onCommit: (value: T) => void | Promise<unknown>
  undoSeconds?: number
  /** True once the decision was settled elsewhere. Cancels a choice that is still in its undo window. */
  closed?: boolean
}
interface DecisionView<T> {
  step: 'open' | 'undo' | 'sending' | 'done'
  value?: T
  left: number
  /** Sent without an undo window, so the buttons stay on screen while sending. */
  direct: boolean
  error?: string
}
const idle = { step: 'open', left: 0, direct: false } as const

const reasonOf = (error: unknown) =>
  (error instanceof Error ? error.message : typeof error === 'string' ? error : '') || '请再试一次'

/**
 * Choose, wait for undo, commit once.
 * - Undo cancels the commit.
 * - Leaving (unmount or page close) inside the undo window commits at once, exactly once:
 *   undo is out of reach by then, and dropping the choice would leave the agent waiting.
 * - A commit that fails after unmount is rethrown, so it reaches your error reporting.
 * - The `onCommit` used is the one from the moment of choosing, never one for a later item.
 */
export function useDecision<T>({ onCommit, undoSeconds = 5, closed = false }: UseDecisionOptions<T>) {
  const [view, setView] = useState<DecisionView<T>>(idle)
  // The ref answers "may I act?" synchronously, so a double click cannot commit twice.
  const now = useRef<DecisionView<T>>(idle)
  const job = useRef<(() => void) | null>(null)
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  const run = useRef(0)
  const mounted = useRef(true)

  const move = (next: DecisionView<T>) => {
    now.current = next
    setView(next)
  }
  const cancel = () => {
    job.current = null
    clearInterval(timer.current)
  }
  const flush = () => {
    const go = job.current
    cancel()
    go?.()
  }
  const send = async (value: T, direct: boolean) => {
    const mine = run.current
    move({ step: 'sending', value, left: 0, direct })
    try {
      await onCommit(value)
      if (run.current === mine) move({ step: 'done', value, left: 0, direct })
    } catch (error) {
      if (!mounted.current) throw error
      if (run.current === mine || now.current.step === 'open') move({ ...idle, error: reasonOf(error) })
    }
  }
  const decide = (value: T, { skipUndo = false } = {}) => {
    if (closed || now.current.step !== 'open') return
    if (skipUndo || undoSeconds <= 0) {
      void send(value, true)
      return
    }
    const end = performance.now() + undoSeconds * 1000
    job.current = () => void send(value, false)
    move({ step: 'undo', value, left: Math.ceil(undoSeconds), direct: false })
    timer.current = setInterval(() => {
      // Measured against the clock: background tabs fire this far less than once a second.
      const left = Math.round((end - performance.now()) / 1000)
      if (left > 0) move({ ...now.current, left })
      else flush()
    }, 1000)
  }
  const undo = () => {
    if (now.current.step !== 'undo') return
    cancel()
    move(idle)
  }

  useEffect(() => {
    mounted.current = true
    window.addEventListener('pagehide', flush)
    return () => {
      mounted.current = false
      window.removeEventListener('pagehide', flush)
      flush()
    }
    // flush only touches refs, so the first one stays valid.
  }, [])

  useEffect(() => {
    if (!closed) return
    run.current += 1
    cancel()
    if (now.current.step !== 'open') move(idle)
  }, [closed])

  return { ...view, decide, undo }
}

/**
 * Catches keyboard focus when the focused control disappears, instead of dropping it to the page top.
 * React sends no blur for elements it removes, so the last known position survives the update.
 */
export function useHeldFocus<E extends HTMLElement>(onLost?: () => void) {
  const ref = useRef<E>(null)
  const inside = useRef(false)
  useLayoutEffect(() => {
    if (!inside.current) return
    const active = document.activeElement
    if (active && ref.current?.contains(active) && !active.closest('[hidden]') && !active.matches(':disabled')) return
    inside.current = false
    if (onLost) onLost()
    else ref.current?.focus()
  })
  return { ref, onFocus: () => { inside.current = true }, onBlur: () => { inside.current = false } }
}

export interface DecisionButtonsProps {
  actions: DecisionActions
  onDecide: (action: DecisionAction) => void
  /** Id of the action being sent. Shows its spinner and locks the others. */
  sendingId?: string
  /** For rows in a list: no primary button, smaller size. */
  quiet?: boolean
}

/** The action row, including the second confirmation for high-risk actions. */
export function DecisionButtons({ actions, onDecide, sendingId, quiet = false }: DecisionButtonsProps) {
  const [asking, setAsking] = useState<DecisionAction | null>(null)
  const opener = useRef('')
  const held = useHeldFocus<HTMLDivElement>(() => {
    const buttons = held.ref.current?.querySelectorAll<HTMLButtonElement>('button[data-action]') ?? []
    Array.from(buttons).find((button) => button.dataset.action === opener.current)?.focus()
  })
  const size = quiet ? 'sm' : 'md'

  return (
    <div {...held} className={cn('min-w-0', asking && 'w-full')}>
      {asking ? (
        <div
          role="group"
          aria-label="再次确认"
          className="fu-in flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[var(--fu-r-control)] bg-[var(--fu-danger-bg)] px-[var(--fu-pad)] py-3 text-[length:var(--fu-text)] leading-5 text-[var(--fu-danger-fg)]"
          onKeyDown={(event) => {
            if (event.key !== 'Escape') return
            event.stopPropagation()
            setAsking(null)
          }}
        >
          <p className="m-0 min-w-0 flex-[1_1_200px] break-words">{asking.confirmText ?? '这一步不能撤销，确定继续吗？'}</p>
          <div className="flex flex-wrap gap-2">
            {/* Focus starts on the safe choice, so a second Enter never confirms by accident. */}
            <Button autoFocus size={size} variant="secondary" onClick={() => setAsking(null)}>先不</Button>
            <Button
              size={size}
              variant="danger"
              className="bg-[var(--fu-danger-fg)] text-[var(--fu-danger-bg)]"
              onClick={() => { setAsking(null); onDecide(asking) }}
            >
              确认{asking.label}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {actions.map((action, index) => (
            <Button
              key={action.id}
              data-action={action.id}
              size={size}
              variant={quiet ? (index ? 'ghost' : 'secondary') : index ? 'secondary' : 'primary'}
              className={cn('h-auto max-w-full whitespace-normal py-1.5 leading-5', quiet ? 'min-h-8' : 'min-h-8', !quiet && !index && 'min-w-[104px]')}
              loading={sendingId === action.id}
              disabled={sendingId !== undefined}
              onClick={() => {
                opener.current = action.id
                if (action.highRisk) setAsking(action)
                else onDecide(action)
              }}
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}

export interface DecisionOutcomeProps {
  state: Exclude<DecisionState, 'open'>
  /** Seconds left. Shown next to undo. */
  left?: number
  /** Leave out when the decision can no longer be undone. */
  onUndo?: () => void
  children: ReactNode
}

/** The single line a decision shrinks to. */
export function DecisionOutcome({ state, left, onUndo, children }: DecisionOutcomeProps) {
  const tone = state === 'sending' ? 'running' : state === 'approved' ? 'success' : 'neutral'
  return (
    <div className="fu-in flex min-h-8 items-center gap-3 text-[length:var(--fu-text)] leading-5 pointer-coarse:min-h-11">
      <span key={state} aria-hidden className={cn('fu-pop grid size-6 shrink-0 place-items-center rounded-full', toneSurface[tone])}>
        {state === 'sending' && <LoaderCircle className="fu-spin size-3.5" />}
        {state === 'approved' && <Check strokeWidth={2.5} className="fu-draw size-3.5" />}
        {state === 'rejected' && <X strokeWidth={2.5} className="size-3.5" />}
        {state === 'expired' && <Pause className="size-3.5" />}
      </span>
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{children}</span>
      {state === 'sending' && <span className="shrink-0 text-[length:var(--fu-text)] text-[var(--fu-ink-2)]">提交中</span>}
      {onUndo && (
        <Button variant="ghost" size="sm" className="-mr-2 text-[var(--fu-ink)]" onClick={onUndo}>
          撤销{left !== undefined && <span aria-hidden className="tabular-nums">{left}s</span>}
        </Button>
      )}
    </div>
  )
}

export function DecisionError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="m-0 rounded-[var(--fu-r-control)] bg-[var(--fu-danger-bg)] px-3.5 py-2.5 text-[length:var(--fu-text)] leading-5 text-[var(--fu-danger-fg)] [overflow-wrap:anywhere]">
      没提交成功：{children}
    </p>
  )
}

export interface DecisionFrameProps extends ComponentProps<'article'> {
  /** Accessible name of the whole decision. */
  label: string
  /** When set, replaces the body. The body stays mounted, so undo brings back every input as it was. */
  outcome?: ReactNode
}

/** Card surface that shrinks to one line and keeps focus and announcements in order. */
export function DecisionFrame({ label, outcome, className, children, ...props }: DecisionFrameProps) {
  const held = useHeldFocus<HTMLDivElement>()
  const box = useSmoothHeight<HTMLDivElement>(!!outcome)
  return (
    <article className={cn('w-full min-w-0 rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] text-[var(--fu-ink)]', className)} {...props}>
      <div ref={box}><div {...held} role="group" aria-label={label} tabIndex={-1} className="rounded-[var(--fu-r-control)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)]">
        <div hidden={!!outcome}>{children}</div>
        <div role="status" className={outcome ? 'px-[var(--fu-pad)] py-[var(--fu-row)]' : undefined}>{outcome}</div>
      </div></div>
    </article>
  )
}

const settledText = { approved: '已同意', rejected: '已拒绝', expired: '已过期' }

export interface DecisionCardProps extends Omit<ComponentProps<'article'>, 'title'> {
  icon: ReactNode
  /** Who asks and what for, for example “前端员工，权限申请”. */
  kind: string
  /** The decision as a question. */
  title: string
  /** Quiet text at the right of the header, usually how long it has waited. */
  meta?: ReactNode
  /** Why the agent needs this. One or two sentences. */
  context?: ReactNode
  /** Facts to check before choosing. Folded unless defaultEvidenceOpen. Plain text keeps its line breaks. */
  evidence?: ReactNode
  evidenceLabel?: string
  /** Starts unfolded. Use it where the card has room and is the only thing to read. */
  defaultEvidenceOpen?: boolean
  actions: DecisionActions
  /** Runs once, after the undo window closes. Reject with a readable reason to reopen the card. */
  onCommit: (action: DecisionAction) => void | Promise<unknown>
  undoSeconds?: number
  /** Server truth. Anything but `open` wins over a local choice still in its undo window. */
  state?: DecisionServerState
  /** One line for a state that came from the server, such as what the agent did after expiry. */
  stateText?: ReactNode
  /** Inputs that belong to the decision, such as PermissionScope. Sits above the evidence. */
  children?: ReactNode
}

export function DecisionCard({ icon, kind, title, meta, context, evidence, evidenceLabel = '看依据', defaultEvidenceOpen = false, actions, onCommit, undoSeconds, state = 'open', stateText, children, ...props }: DecisionCardProps) {
  const { step, value, left, direct, error, decide, undo } = useDecision<DecisionAction>({ onCommit, undoSeconds, closed: state !== 'open' })
  const [showEvidence, setShowEvidence] = useState(defaultEvidenceOpen)
  const sending = step === 'sending'

  const outcome =
    state !== 'open' ? <DecisionOutcome state={state}>{stateText ?? settledText[state]}</DecisionOutcome>
    : value && !(sending && direct) ? (
      <DecisionOutcome state={sending ? 'sending' : value.outcome} left={left} onUndo={step === 'undo' ? undo : undefined}>{decisionResult(value)}</DecisionOutcome>
    ) : undefined

  return (
    <DecisionFrame label={title} data-state={state !== 'open' ? state : sending ? 'sending' : (value?.outcome ?? 'open')} outcome={outcome} {...props}>
      <div className="fu-in flex flex-col gap-3.5 p-[var(--fu-pad)]">
        <div className="flex items-center gap-2.5 text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]">
          <span aria-hidden className={cn('grid size-6 shrink-0 place-items-center rounded-[var(--fu-r-control)] [&_svg]:size-3.5', toneSurface.attention)}>{icon}</span>
          <span className="min-w-0 truncate">{kind}</span>
          {meta && <span className="ml-auto shrink-0 text-[length:var(--fu-text-2)] text-[var(--fu-ink-3)]">{meta}</span>}
        </div>
        <h3 className="m-0 text-[length:var(--fu-text-title)] font-medium leading-5 [overflow-wrap:anywhere]">{title}</h3>
        {context && <div className="text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)] [overflow-wrap:anywhere]">{context}</div>}
        {children}
        {evidence && (
          <div>
            <button
              type="button"
              aria-expanded={showEvidence}
              onClick={() => setShowEvidence(!showEvidence)}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-[var(--fu-r-control)] text-[length:var(--fu-text)] font-medium text-[var(--fu-ink-2)] hover:text-[var(--fu-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)] pointer-coarse:min-h-11"
            >
              <ChevronRight aria-hidden className={cn('size-3.5 transition-transform duration-[var(--fu-fast)] motion-reduce:transition-none', showEvidence && 'rotate-90')} />
              {evidenceLabel}
            </button>
            <div className="fu-fold" data-open={showEvidence}>
              {/* visibility keeps folded links out of the tab order */}
              <div className={cn('transition-[visibility] duration-[var(--fu-base)] motion-reduce:transition-none', !showEvidence && 'invisible')}>
                <div className="mt-1.5 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-[var(--fu-r-control)] bg-[var(--fu-fill)] px-3.5 py-3 font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)] leading-5 text-[var(--fu-ink-2)] [overflow-wrap:anywhere]">{evidence}</div>
              </div>
            </div>
          </div>
        )}
        {error && <DecisionError>{error}</DecisionError>}
        <DecisionButtons actions={actions} sendingId={sending ? value?.id : undefined} onDecide={(action) => decide(action, { skipUndo: action.highRisk })} />
      </div>
    </DecisionFrame>
  )
}
