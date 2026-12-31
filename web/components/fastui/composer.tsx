'use client'

import { MotionIcon } from '@/components/fastui/motion-icons'
import { Paperclip, Square, X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { filterOptions, isComposing, MentionMenu, menuOptionId, SlashMenu, useMenuKeys, type MentionPerson, type SlashCommand } from '@/components/fastui/composer-menu'
import { cn } from '@/lib/utils'

export interface ComposerAttachment {
  id: string
  name: string
  /** Quiet text after the name, such as the size. */
  note?: string
}

const defaultLabels = {
  input: '给员工发消息',
  send: '发送',
  stop: '停止回复',
  retry: '重试发送',
  empty: '写点内容才能发送',
  ready: '回车发送',
  sending: '正在发送',
  busy: '正在回复',
  queue: '回车后排到当前任务后面',
  failed: '没发出去，内容还在。点按钮重试',
  failedWhileBusy: '没发出去，内容还在。回车重试',
}
export type ComposerLabels = typeof defaultLabels

export interface ComposerProps extends Omit<ComponentProps<'div'>, 'onChange' | 'children' | 'defaultValue'> {
  /** Controlled text. Leave out to let the composer keep it. */
  value?: string
  defaultValue?: string
  onValueChange?: (text: string) => void
  /**
   * Return a promise that settles once the message is accepted, not when the reply ends.
   * The text stays until then. If it rejects, the text is kept and the button becomes retry.
   */
  onSend: (text: string) => void | Promise<unknown>
  /** A reply is running. The send button becomes stop, in the same place. */
  busy?: boolean
  onStop?: () => void
  /** Lets Enter send while a reply is running. The button still stops. */
  queueWhileBusy?: boolean
  /** Returns what is missing, or nothing. Shown before sending, never blocks it. */
  check?: (text: string) => string | undefined
  people?: readonly MentionPerson[]
  commands?: readonly SlashCommand[]
  attachments?: readonly ComposerAttachment[]
  onRemoveAttachment?: (id: string) => void
  /** Left end of the bottom row, for example an attach button. */
  tools?: ReactNode
  placeholder?: string
  /** Lines shown before the text starts to scroll. */
  maxRows?: number
  /** Where the @ and / menus open. Use bottom when the composer sits at the top of the page. */
  menuSide?: 'top' | 'bottom'
  disabled?: boolean
  labels?: Partial<ComposerLabels>
}

function findTrigger(text: string, caret: number) {
  const before = text.slice(0, Math.max(0, caret))
  const command = /^\/(\S*)$/.exec(before)
  if (command) return { kind: 'command' as const, start: 0, query: command[1] }
  // Chinese is written without spaces, so @ may follow a Chinese character. After a Latin letter it is an email.
  const mention = /(?:^|[^\w.@/-])@([^\s@]*)$/.exec(before)
  if (mention) return { kind: 'mention' as const, start: before.length - mention[1].length - 1, query: mention[1] }
  return null
}

const noPeople: readonly MentionPerson[] = []
const noCommands: readonly SlashCommand[] = []
const noAttachments: readonly ComposerAttachment[] = []
const typeface = 'text-[length:var(--fu-text)] leading-5 pointer-coarse:text-base pointer-coarse:leading-6'

export function Composer({
  value, defaultValue = '', onValueChange, onSend, busy = false, onStop, queueWhileBusy = false, check,
  people = noPeople, commands = noCommands, attachments = noAttachments, onRemoveAttachment, tools,
  placeholder, maxRows = 8, menuSide = 'top', disabled = false, labels, className, ...props
}: ComposerProps) {
  const words = { ...defaultLabels, ...labels }
  const id = useId()
  const input = useRef<HTMLTextAreaElement>(null)
  const nextCaret = useRef<number | null>(null)
  const [inner, setInner] = useState(defaultValue)
  const [caret, setCaret] = useState(-1)
  const [focused, setFocused] = useState(false)
  const [dismissed, setDismissed] = useState<number | null>(null)
  const [phase, setPhase] = useState<'idle' | 'sending' | 'failed'>('idle')

  const text = value ?? inner
  const latest = useRef(text)
  latest.current = text
  const setText = (next: string) => {
    setInner(next)
    onValueChange?.(next)
  }

  const trigger = findTrigger(text, caret)
  const foundPeople = trigger?.kind === 'mention' ? filterOptions(people, trigger.query) : []
  const foundCommands = trigger?.kind === 'command' ? filterOptions(commands, trigger.query) : []
  const count = foundPeople.length + foundCommands.length
  const open = focused && !disabled && phase !== 'sending' && trigger !== null && trigger.start !== dismissed && count > 0

  const insert = (name: string) => {
    if (!trigger) return
    const word = `${trigger.kind === 'mention' ? '@' : '/'}${name} `
    nextCaret.current = trigger.start + word.length
    setPhase('idle')
    setText(text.slice(0, trigger.start) + word + text.slice(caret).replace(/^ /, ''))
  }
  useLayoutEffect(() => {
    if (nextCaret.current === null) return
    input.current?.focus()
    input.current?.setSelectionRange(nextCaret.current, nextCaret.current)
    setCaret(nextCaret.current)
    nextCaret.current = null
  }, [text])

  const menu = useMenuKeys({
    count,
    query: `${trigger?.kind}${trigger?.query}`,
    onPick: (index) => insert((foundPeople[index] ?? foundCommands[index]).name),
    onClose: () => setDismissed(trigger?.start ?? null),
  })
  const menuProps = {
    id: `${id}-menu`,
    active: menu.active,
    onActiveChange: menu.setActive,
    onSelect: (option: { name: string }) => insert(option.name),
    className: cn('absolute inset-x-0 z-20', menuSide === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'),
  }

  const track = (element: HTMLTextAreaElement) => {
    const next = element.selectionStart === element.selectionEnd ? element.selectionStart : -1
    setCaret(next)
    if (findTrigger(element.value, next)?.start !== dismissed) setDismissed(null)
  }

  const filled = text.trim() !== '' || attachments.length > 0
  const canSend = filled && !disabled && phase !== 'sending' && (!busy || queueWhileBusy)

  const send = async () => {
    if (!canSend) return
    const sent = text
    const result = onSend(sent.trim())
    if (result) {
      setPhase('sending')
      try {
        await result
      } catch {
        setPhase('failed')
        return
      }
    }
    setPhase('idle')
    if (latest.current === sent) setText('')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isComposing(event) || (open && menu.onKeyDown(event))) return
    if (event.key !== 'Enter' || event.shiftKey) return
    event.preventDefault()
    void send()
  }

  const warning = filled && text.trim() ? check?.(text.trim()) : undefined
  const failed = phase === 'failed' && filled
  const queueing = busy && queueWhileBusy
  const failedText = busy ? words.failedWhileBusy : words.failed
  const announced = phase === 'sending' ? words.sending : failed ? failedText : busy ? words.busy : ''
  const hint =
    phase === 'sending' ? words.sending
    : failed ? failedText
    : busy ? (queueing && filled ? words.queue : words.busy)
    : !filled ? words.empty
    : (warning ?? words.ready)
  const action = busy ? words.stop : failed ? words.retry : words.send

  return (
    <div className={cn('relative w-full min-w-0 text-[var(--fu-ink)]', className)} {...props}>
      {open && (trigger.kind === 'mention' ? <MentionMenu {...menuProps} people={foundPeople} /> : <SlashMenu {...menuProps} commands={foundCommands} />)}
      <div className="rounded-[var(--fu-r-panel)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] pb-2.5 pl-4 pr-2.5 pt-3.5 transition-[color,background-color,box-shadow] duration-[var(--fu-fast)] focus-within:[box-shadow:var(--fu-shadow-on)] motion-reduce:transition-none">
        {attachments.length > 0 && (
          <ul aria-label="附件" className="m-0 mb-3 flex list-none flex-wrap gap-2 p-0">
            {attachments.map((file) => (
              <li key={file.id} className="flex h-7 min-w-0 max-w-full items-center gap-2 rounded-[var(--fu-r-control)] bg-[var(--fu-fill)] pl-3 pr-1 text-[length:var(--fu-text)] pointer-coarse:h-11">
                <Paperclip aria-hidden className="size-3.5 shrink-0 text-[var(--fu-ink-2)]" />
                <span title={file.name} className="max-w-[200px] truncate">{file.name}</span>
                {file.note && <span className="shrink-0 text-[var(--fu-ink-2)]">{file.note}</span>}
                {onRemoveAttachment ? (
                  <button
                    type="button"
                    aria-label={`移除 ${file.name}`}
                    disabled={disabled || phase === 'sending'}
                    onClick={() => { onRemoveAttachment(file.id); input.current?.focus() }}
                    className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-[var(--fu-r-control)] text-[var(--fu-ink-2)] hover:bg-[var(--fu-soft)] hover:text-[var(--fu-ink)] focus-visible:outline-2 focus-visible:outline-[var(--fu-focus)] disabled:cursor-not-allowed pointer-coarse:size-11"
                  >
                    <X aria-hidden className="size-3.5" />
                  </button>
                ) : <span className="w-2" />}
              </li>
            ))}
          </ul>
        )}
        {/* The hidden ::after holds the same text, so the row grows with it and follows width changes. */}
        <div
          data-text={text}
          style={{ '--rows': maxRows } as CSSProperties}
          className={cn(
            'grid min-w-0 grid-cols-[minmax(0,1fr)] after:invisible after:max-h-[calc(var(--rows)*24px)] after:overflow-hidden after:whitespace-pre-wrap after:break-words after:content-[attr(data-text)_"_"] after:[grid-area:1/1]',
            typeface,
          )}
        >
          <textarea
            ref={input}
            rows={Math.min(2, maxRows)}
            value={text}
            disabled={disabled}
            readOnly={phase === 'sending'}
            placeholder={placeholder ?? (queueing ? '继续补充，会排到当前任务后面' : '交代一件事，@ 指派员工，/ 用命令')}
            aria-label={words.input}
            aria-describedby={`${id}-hint`}
            aria-autocomplete={people.length || commands.length ? 'list' : undefined}
            aria-controls={open ? menuProps.id : undefined}
            aria-activedescendant={open ? menuOptionId(menuProps.id, menu.active) : undefined}
            onChange={(event) => { setPhase('idle'); setText(event.target.value); track(event.target) }}
            onSelect={(event) => track(event.currentTarget)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={onKeyDown}
            className={cn('m-0 block max-h-[calc(var(--rows)*24px)] w-full resize-none overflow-y-auto border-0 bg-transparent p-0 text-[var(--fu-ink)] outline-none [grid-area:1/1] placeholder:text-[var(--fu-ink-3)] disabled:cursor-not-allowed', typeface)}
          />
        </div>
        <div className="mt-1.5 flex items-center gap-2.5">
          {tools}
          <span id={`${id}-hint`} className={cn('min-w-0 flex-1 text-[length:var(--fu-text-2)] leading-5 text-[var(--fu-ink-2)]', failed ? 'text-[var(--fu-danger-fg)]' : !busy && warning && 'text-[var(--fu-warning-fg)]')}>{hint}</span>
          <span role="status" className="sr-only">{announced}</span>
          <Button
            size="icon"
            aria-label={action}
            loading={phase === 'sending' && !busy}
            disabled={busy ? !onStop : !canSend}
            // Focus goes back to the text: the button may turn disabled right after the click.
            onClick={() => { if (busy) onStop?.(); else void send(); input.current?.focus() }}
            className={cn('rounded-full', failed && !busy && 'bg-[var(--fu-danger-fg)] text-[var(--fu-danger-bg)]')}
          >
            <span key={action} className="fu-pop grid">
              {busy ? <Square aria-hidden className="size-3.5 fill-current" /> : failed ? <MotionIcon name="sync" className="size-4" /> : <MotionIcon name="send" className="size-4" />}
            </span>
          </Button>
        </div>
      </div>
    </div>
  )
}
