'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from '@/components/fastui/button'
import { Textarea } from '@/components/fastui/field'
import { Card, type CardProps } from '@/components/fastui/card'
import { StatusBadge } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export type ReleaseNoteStatus = 'draft' | 'published'

export interface ReleaseNoteProps extends Omit<CardProps, 'title' | 'description' | 'action' | 'footer' | 'selected' | 'padded' | 'children'> {
  version: string
  status: ReleaseNoteStatus
  /** One change per entry, plain text. */
  items: string[]
  /** Shown next to the badge, such as "今天 10:48". */
  meta?: string
  /** Return a promise to show saving. If it rejects, the editor stays open with the text intact. */
  onSave?: (items: string[]) => void | Promise<void>
  /** Return a promise to show publishing. Set status to published yourself when it is done. */
  onPublish?: () => void | Promise<void>
  /** Use it to warn before in-app navigation. Closing the browser tab is already covered. */
  onDirtyChange?: (dirty: boolean) => void
}

const toItems = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean)

export function ReleaseNote({ version, status, items, meta, onSave, onPublish, onDirtyChange, className, ...props }: ReleaseNoteProps) {
  const id = useId()
  const saved = items.join('\n')
  /** Text in the editor and what it started from. null when not editing. */
  const [edit, setEdit] = useState<{ text: string; base: string } | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [busy, setBusy] = useState<'save' | 'publish' | null>(null)
  const [error, setError] = useState('')
  const editor = useRef<HTMLTextAreaElement>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  const saveButton = useRef<HTMLButtonElement>(null)
  const publishButton = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const publishing = useRef(false)
  const wasEditing = useRef(false)
  const editing = edit !== null
  const dirty = edit !== null && edit.text !== edit.base
  const canSave = edit !== null && dirty && toItems(edit.text).length > 0

  useEffect(() => {
    if (editing) editor.current?.focus()
    else if (wasEditing.current && document.activeElement === document.body) editButton.current?.focus()
    wasEditing.current = editing
  }, [editing])

  useEffect(() => {
    // A native disabled button can drop focus during an async request.
    if (busy === 'publish') publishing.current = true
    if (busy || document.activeElement !== document.body) return
    if (error) (editing ? saveButton : publishButton).current?.focus()
    else if (publishing.current && status === 'published') heading.current?.focus()
    publishing.current = false
  }, [busy, editing, error, status])

  useEffect(() => {
    onDirtyChange?.(dirty)
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
    // Reports changes of dirty only, so an inline callback does not fire on every render.
  }, [dirty])

  const close = () => {
    setEdit(null)
    setLeaving(false)
    setError('')
  }
  const cancel = () => (dirty ? setLeaving(true) : close())

  const attempt = async (kind: 'save' | 'publish', action: () => void | Promise<void>, message: string) => {
    setBusy(kind)
    setError('')
    try {
      await action()
      if (kind === 'save') close()
    } catch {
      setError(message)
    } finally {
      setBusy(null)
    }
  }
  const save = () => {
    if (edit && canSave && !busy) void attempt('save', () => onSave?.(toItems(edit.text)), '没保存上，你写的内容还在，可以再试一次。')
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape' && !busy) {
      event.stopPropagation()
      if (leaving) keepEditing()
      else cancel()
    }
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      save()
    }
  }
  const keepEditing = () => {
    setLeaving(false)
    editor.current?.focus()
  }

  return (
    <Card className={cn('w-full px-[var(--fu-pad)] py-[var(--fu-pad)]', className)} {...props}>
      <div className="flex min-h-8 flex-wrap items-center gap-2">
        <h3 tabIndex={-1} ref={heading} className="m-0 min-w-0 text-[length:var(--fu-text-title)] font-medium leading-7 [overflow-wrap:anywhere]">{version}</h3>
        <StatusBadge tone={status === 'published' ? 'success' : 'neutral'} icon={status === 'published' ? undefined : false}>{status === 'published' ? '已发布' : '草稿'}</StatusBadge>
        {meta && <span className="text-[length:var(--fu-text-2)] text-[var(--fu-ink-3)]">{meta}</span>}
        {status === 'draft' && !editing && (
          <div className="ml-auto flex gap-2">
            {onSave && <Button ref={editButton} variant="secondary" disabled={busy !== null} onClick={() => { setError(''); setEdit({ text: saved, base: saved }) }}>修改</Button>}
            {onPublish && <Button ref={publishButton} loading={busy === 'publish'} disabled={items.length === 0} onClick={() => void attempt('publish', onPublish, '没发出去，草稿还在，可以再试一次。')}>发布</Button>}
          </div>
        )}
      </div>

      {edit ? (
        <div className="fu-in mt-3.5" onKeyDown={onKeyDown}>
          <label htmlFor={`${id}-text`} className="mb-2 block text-[length:var(--fu-text)] text-[var(--fu-ink-2)]">一行写一条变化</label>
          <Textarea
            ref={editor}
            id={`${id}-text`}
            value={edit.text}
            readOnly={busy === 'save'}
            onChange={(event) => { setEdit({ ...edit, text: event.target.value }); setLeaving(false) }}
            rows={Math.min(12, Math.max(4, edit.text.split('\n').length + 1))}
            className="px-3 py-2.5"
          />
          {saved !== edit.base && <p role="status" className="m-0 mt-2 text-[length:var(--fu-text)] leading-5 text-[var(--fu-warning-fg)]">你修改的时候，草稿被更新过。现在保存会盖掉那次更新。</p>}
          <div className="mt-3 flex min-h-8 flex-wrap items-center justify-end gap-2">
            <span role="status" className="mr-auto text-[length:var(--fu-text)] text-[var(--fu-ink-2)]">{leaving ? '修改还没保存，要放弃吗？' : dirty ? '有修改没保存' : ''}</span>
            {leaving ? (
              <>
                <Button variant="danger" onClick={close}>放弃修改</Button>
                <Button autoFocus variant="secondary" onClick={keepEditing}>继续修改</Button>
              </>
            ) : (
              <>
                <Button variant="secondary" disabled={busy !== null} onClick={cancel}>取消</Button>
                <Button ref={saveButton} loading={busy === 'save'} disabled={!canSave} onClick={save}>保存</Button>
              </>
            )}
          </div>
        </div>
      ) : items.length ? (
        <ul className="m-0 mt-3.5 list-disc pl-5 text-[length:var(--fu-text)] leading-6 marker:text-[var(--fu-ink-3)] [overflow-wrap:anywhere]">
          {items.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      ) : (
        <p className="m-0 mt-3.5 text-[length:var(--fu-text)] leading-6 text-[var(--fu-ink-2)]">还没有内容，写一条再发布。</p>
      )}
      {error && <p role="alert" className="m-0 mt-3 text-[length:var(--fu-text)] leading-5 text-[var(--fu-danger-fg)]">{error}</p>}
    </Card>
  )
}
