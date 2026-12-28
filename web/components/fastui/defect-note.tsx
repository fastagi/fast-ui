'use client'

import { useEffect, useId, useRef, useState, type ComponentProps } from 'react'
import { Button } from '@/components/fastui/button'
import { Input } from '@/components/fastui/field'
import { Card } from '@/components/fastui/card'
import { StatusBadge } from '@/components/fastui/status'

export interface DefectNoteProps extends Omit<ComponentProps<'div'>, 'title' | 'children' | 'onSelect'> {
  /** What is wrong, in one line. */
  title: string
  /** When it happens and whether it blocks people. */
  impact?: string
  /** Where the defect went, e.g. the issue and when it gets fixed. Without it the note is unfinished. */
  destination?: string
  /** Link to the issue behind destination. */
  href?: string
  acceptedBy?: string
  /** Asks for the destination while it is missing. Return a promise to show progress; a rejection keeps the text. */
  onSave?: (destination: string) => void | Promise<void>
}

export function DefectNote({ title, impact, destination, href, acceptedBy, onSave, ...props }: DefectNoteProps) {
  const id = useId()
  const [draft, setDraft] = useState('')
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle')
  const recorded = destination?.trim()

  const result = useRef<HTMLParagraphElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const submitted = useRef(false)

  useEffect(() => {
    if (!submitted.current || (!recorded && state !== 'failed')) return
    submitted.current = false
    if (document.activeElement === document.body) (recorded ? result : input).current?.focus()
  }, [recorded, state])

  return (
    <Card {...props}>
      {recorded ? <StatusBadge tone="warning">带缺陷接受</StatusBadge> : <StatusBadge tone="attention">还没写去处</StatusBadge>}
      <div className="mb-1 mt-3 break-words text-[length:var(--fu-text-title)] font-medium leading-5">{title}</div>
      <div className="break-words text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]">
        {impact && <p className="m-0">{impact}</p>}
        {recorded && (
          <p ref={result} tabIndex={-1} role="status" className="m-0">
            {href ? <a href={href} className="text-[var(--fu-ink)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)]">{recorded}</a> : recorded}
          </p>
        )}
        {recorded && acceptedBy && <p className="m-0">由{acceptedBy}接受</p>}
        {!recorded && !onSave && <p className="m-0">没有去处的缺陷会被忘掉，先建问题再接受。</p>}
      </div>
      {!recorded && onSave && (
        <form
          className="mt-3"
          onSubmit={async (event) => {
            event.preventDefault()
            if (!draft.trim() || state === 'saving') return
            submitted.current = true
            setState('saving')
            try {
              await onSave(draft.trim())
              setState('idle')
            } catch {
              setState('failed')
            }
          }}
        >
          <label htmlFor={id} className="text-[length:var(--fu-text)] leading-[18px]">这个缺陷去哪了</label>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <Input
              id={id}
              ref={input}
              readOnly={state === 'saving'}
              autoComplete="off"
              value={draft}
              placeholder="例如：已建问题 #14，下个版本处理"
              aria-describedby={state === 'failed' ? `${id}-error` : undefined}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                // Enter that picks a Chinese candidate must not save.
                if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault()
              }}
              className="w-auto flex-1 basis-48"
            />
            <Button type="submit" loading={state === 'saving'} disabled={!draft.trim()}>记下来</Button>
          </div>
          {state === 'failed' && <p id={`${id}-error`} role="alert" className="m-0 mt-2 text-[length:var(--fu-text)] text-[var(--fu-danger-fg)]">没存上，内容还在，可以再试一次</p>}
        </form>
      )}
    </Card>
  )
}
