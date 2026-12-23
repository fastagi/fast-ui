'use client'

import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { DecisionError, DecisionFrame, DecisionOutcome, useDecision } from '@/components/fastui/decision-card'
import { cn } from '@/lib/utils'

export interface QuestionOption {
  value: string
  label: string
  /** What happens if this is chosen. */
  description?: string
}
export interface QuestionAnswer {
  /** The chosen label, or what the person wrote. */
  text: string
  /** Missing when the person wrote their own answer. */
  value?: string
}

export interface QuestionBlockProps extends Omit<ComponentProps<'article'>, 'children' | 'defaultValue'> {
  question: string
  /** Why the agent asks. */
  context?: ReactNode
  options: readonly QuestionOption[]
  /** Preselected option. Leave out unless the agent has a real recommendation. */
  defaultValue?: string
  allowCustom?: boolean
  customPlaceholder?: string
  submitLabel?: string
  /** Runs once, after the undo window closes. Reject with a readable reason to reopen the question. */
  onCommit: (answer: QuestionAnswer) => void | Promise<unknown>
  undoSeconds?: number
}

const row = 'flex min-h-11 items-center gap-3 rounded-[var(--fu-r-control)] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow-card)] px-[var(--fu-pad)] py-2 text-[length:var(--fu-text)] leading-5 transition-[color,background-color,box-shadow] hover:[box-shadow:var(--fu-shadow-hover)] has-[:checked]:[box-shadow:var(--fu-shadow-on)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--fu-focus)] motion-reduce:transition-none'
const radio = 'fu-radio cursor-[inherit] outline-none'

export function QuestionBlock({ question, context, options, defaultValue, allowCustom = true, customPlaceholder = '都不合适，自己写', submitLabel = '就这样定', onCommit, undoSeconds, ...props }: QuestionBlockProps) {
  const id = useId()
  const [picked, setPicked] = useState(defaultValue)
  const [writing, setWriting] = useState(options.length === 0)
  const [draft, setDraft] = useState('')
  const { step, value, left, direct, error, decide, undo } = useDecision<QuestionAnswer>({ onCommit, undoSeconds })

  const option = options.find((item) => item.value === picked)
  const answer: QuestionAnswer | undefined = writing && allowCustom ? (draft.trim() ? { text: draft.trim() } : undefined) : option && { text: option.label, value: option.value }
  const sending = step === 'sending'

  return (
    <DecisionFrame
      label={question}
      outcome={value && !(sending && direct) ? (
        <DecisionOutcome state={sending ? 'sending' : 'approved'} left={left} onUndo={step === 'undo' ? undo : undefined}>已回答：{value.text}</DecisionOutcome>
      ) : undefined}
      {...props}
    >
      <form
        className="fu-in flex flex-col gap-4 p-[var(--fu-pad)]"
        onSubmit={(event) => {
          event.preventDefault()
          if (answer) decide(answer)
        }}
      >
        <fieldset disabled={sending} aria-describedby={context ? `${id}-context` : undefined} className="m-0 min-w-0 border-0 p-0">
          <legend className="p-0 text-[length:var(--fu-text-title)] font-medium leading-5 [overflow-wrap:anywhere]">{question}</legend>
          {context && <div id={`${id}-context`} className="mt-1 text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)] [overflow-wrap:anywhere]">{context}</div>}
          <div className="mt-3 flex flex-col gap-2">
            {options.map((item) => (
              <label key={item.value} className={cn(row, 'cursor-pointer')}>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  <span className="block font-medium">{item.label}</span>
                  {item.description && <span id={`${id}-${item.value}`} className="mt-0.5 block text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{item.description}</span>}
                </span>
                <input
                  type="radio"
                  name={id}
                  value={item.value}
                  checked={!writing && picked === item.value}
                  aria-label={item.label}
                  aria-describedby={item.description ? `${id}-${item.value}` : undefined}
                  onChange={() => { setPicked(item.value); setWriting(false) }}
                  className={radio}
                />
              </label>
            ))}
            {allowCustom && (
              <div className={row}>
                {/* Starting to write is choosing this option; no extra click on the radio. */}
                <textarea
                  rows={1}
                  value={draft}
                  aria-label="自己写的答案"
                  placeholder={customPlaceholder}
                  onFocus={() => setWriting(true)}
                  onChange={(event) => setDraft(event.target.value)}
                  className="m-0 max-h-40 min-w-0 flex-1 resize-none border-0 bg-transparent p-0 text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink)] outline-none [field-sizing:content] placeholder:text-[var(--fu-ink-3)]"
                />
                <input type="radio" name={id} checked={writing} aria-label="自己写" onChange={() => setWriting(true)} className={radio} />
              </div>
            )}
          </div>
        </fieldset>
        {error && <DecisionError>{error}</DecisionError>}
        <div><Button type="submit" disabled={!answer} loading={sending}>{submitLabel}</Button></div>
      </form>
    </DecisionFrame>
  )
}
