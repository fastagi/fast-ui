'use client'

import * as Radix from '@radix-ui/react-dialog'
import { useRef, useState, type ReactElement, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { cn } from '@/lib/utils'

export interface DialogProps {
  /** Button that opens the dialog. Leave out and use open when something else opens it, such as a menu item. */
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Ask about the exact thing: 删除“交班便签”？ */
  title: ReactNode
  /** What is lost, and what is not. */
  description: ReactNode
  /** Names the action, never 确定. */
  confirmLabel: ReactNode
  cancelLabel?: ReactNode
  /** Return a promise to show progress. The dialog closes when it resolves and stays open when it rejects. */
  onConfirm: () => void | Promise<unknown>
  /** Shown when onConfirm fails. */
  errorText?: ReactNode
  /** Extra content between the description and the buttons. */
  children?: ReactNode
  className?: string
}

export function Dialog({ trigger, open, onOpenChange, title, description, confirmLabel, cancelLabel = '取消', onConfirm, errorText = '没有成功，什么都没改。可以再试一次。', children, className }: DialogProps) {
  const [ownOpen, setOwnOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const cancel = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  const setOpen = (next: boolean) => {
    setFailed(false)
    setOwnOpen(next)
    onOpenChange?.(next)
  }

  const confirm = async () => {
    setPending(true)
    setFailed(false)
    try {
      await onConfirm()
      setOpen(false)
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <Radix.Root open={open ?? ownOpen} onOpenChange={(next) => { if (!pending) setOpen(next) }}>
      {trigger && <Radix.Trigger asChild>{trigger}</Radix.Trigger>}
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4">
          <Radix.Content
            role="alertdialog"
            aria-busy={pending || undefined}
            onOpenAutoFocus={(event) => {
              event.preventDefault()
              const active = document.activeElement
              if (active instanceof HTMLElement && !(event.currentTarget as HTMLElement).contains(active)) opener.current = active
              // The safe choice gets focus, so a stray Enter deletes nothing.
              cancel.current?.focus()
            }}
            onCloseAutoFocus={(event) => {
              // Radix only returns focus to its own trigger.
              if (trigger) return
              event.preventDefault()
              opener.current?.focus()
            }}
            className={cn('fu-in w-full min-w-0 max-w-[440px] rounded-[14px] border border-[var(--fu-line)] bg-[var(--fu-surface)] px-[22px] py-5 text-[var(--fu-ink)] shadow-2xl outline-none', className)}
          >
            <Radix.Title className="m-0 break-words text-[17px] font-semibold leading-[25px]">{title}</Radix.Title>
            <Radix.Description className="m-0 mt-2 break-words text-sm leading-[22px] text-[var(--fu-ink-2)]">{description}</Radix.Description>
            {children && <div className="mt-4">{children}</div>}
            <div role="alert">
              {failed && <p className="m-0 mt-3 break-words text-sm leading-[22px] text-[var(--fu-danger-fg)]">{errorText}</p>}
            </div>
            <div className="mt-[18px] flex flex-wrap justify-end gap-2">
              <Button ref={cancel} variant="secondary" disabled={pending} onClick={() => setOpen(false)}>{cancelLabel}</Button>
              <Button variant="danger" loading={pending} onClick={confirm} className="bg-[var(--fu-danger-fg)] text-[var(--fu-surface)] hover:opacity-90 hover:brightness-100">{confirmLabel}</Button>
            </div>
          </Radix.Content>
        </Radix.Overlay>
      </Radix.Portal>
    </Radix.Root>
  )
}
