'use client'

import * as Radix from '@radix-ui/react-dialog'
import { useRef, useState, type ReactElement, type ReactNode, type RefObject } from 'react'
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
  /** Permission requests use a primary action. Destructive confirmations default to danger. */
  confirmVariant?: 'primary' | 'danger'
  /** Focus destination when confirming removes the initiating row. */
  fallbackFocus?: RefObject<HTMLElement | null>
  cancelLabel?: ReactNode
  /** Return a promise to show progress. The dialog closes when it resolves and stays open when it rejects. */
  onConfirm: () => void | Promise<unknown>
  /** Shown when onConfirm fails. */
  errorText?: ReactNode
  /** Extra content between the description and the buttons. */
  children?: ReactNode
  className?: string
}

export function Dialog({ trigger, open, onOpenChange, title, description, confirmLabel, confirmVariant = 'danger', fallbackFocus, cancelLabel = '取消', onConfirm, errorText = '没有成功，什么都没改。可以再试一次。', children, className }: DialogProps) {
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
        <Radix.Overlay className="fu-veil fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[var(--fu-veil)] p-4">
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
              const target = opener.current?.isConnected ? opener.current : fallbackFocus?.current
              target?.focus({ preventScroll: true })
            }}
            className={cn('fu-float fu-material w-full min-w-0 max-w-[440px] rounded-[var(--fu-r-panel)] [box-shadow:var(--fu-shadow-modal)] bg-[var(--fu-surface)] px-[var(--fu-pad)] py-[var(--fu-pad)] text-[var(--fu-ink)] outline-none', className)}
          >
            <Radix.Title className="m-0 break-words text-[length:var(--fu-text-title)] font-medium leading-5">{title}</Radix.Title>
            <Radix.Description className="m-0 mt-1.5 break-words text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]">{description}</Radix.Description>
            {children && <div className="mt-4">{children}</div>}
            <div role="alert">
              {failed && <p className="m-0 mt-3 break-words text-[length:var(--fu-text)] leading-5 text-[var(--fu-danger-fg)]">{errorText}</p>}
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button ref={cancel} variant="secondary" disabled={pending} onClick={() => setOpen(false)}>{cancelLabel}</Button>
              <Button variant={confirmVariant} loading={pending} onClick={confirm}>{confirmLabel}</Button>
            </div>
          </Radix.Content>
        </Radix.Overlay>
      </Radix.Portal>
    </Radix.Root>
  )
}
