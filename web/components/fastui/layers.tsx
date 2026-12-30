'use client'

import { useEffect, useId, useState, useRef, type ReactNode, type ComponentProps } from 'react'
import { Check, Info, ChevronLeft, ChevronRight, X, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import * as Dialog from '@radix-ui/react-dialog'

type Message = { title: string; children?: ReactNode; closeLabel?: string; onClose?: () => void }
export function Banner({ title, children, closeLabel, onClose }: Message) {
  const [visible, set] = useState(true)
  return visible ? (
    <div className="fu-banner" role="status">
      <Info size={16} />
      <div>
        <strong>{title}</strong>
        {children}
      </div>
      {closeLabel && (
        <Button
          size="icon"
          variant="ghost"
          aria-label={closeLabel}
          onClick={() => {
            set(false)
            onClose?.()
          }}
        >
          <X />
        </Button>
      )}
    </div>
  ) : null
}
export function Notification({ title, children, closeLabel, onClose }: Message) {
  return (
    <div className="fu-note">
      <Banner title={title} closeLabel={closeLabel} onClose={onClose}>
        {children}
      </Banner>
    </div>
  )
}
export function Spin({ label }: { label: string }) {
  return (
    <span role="status" className="fu-flow">
      <LoaderCircle className="fu-spin" size={16} />
      {label}
    </span>
  )
}
export function SideSheet({
  label,
  title,
  children,
  closeLabel,
}: {
  label: string
  title: string
  children: ReactNode
  closeLabel: string
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="secondary">{label}</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fu-curtain" />
        <Dialog.Content className="fu-material fu-drawer" aria-describedby={undefined}>
          <header>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close asChild>
              <Button size="icon" variant="ghost" aria-label={closeLabel}>
                <X />
              </Button>
            </Dialog.Close>
          </header>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
export function Popover({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  const ref = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const update = () => {
      if (panel.current && ref.current) place(panel.current)
    }
    const observer = new ResizeObserver(update)
    if (ref.current) observer.observe(ref.current)
    if (panel.current) observer.observe(panel.current)
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [open])
  function place(node: HTMLElement) {
    const r = ref.current!.getBoundingClientRect()
    node.style.left =
      Math.max(8, Math.min(innerWidth - node.offsetWidth - 8, r.left + (r.width - node.offsetWidth) / 2)) + 'px'
    node.style.top =
      Math.max(8, r.bottom + node.offsetHeight + 12 > innerHeight ? r.top - node.offsetHeight - 6 : r.bottom + 6) + 'px'
  }
  return (
    <div>
      <Button ref={ref} variant="secondary" aria-expanded={open} popoverTarget={id}>
        {label}
      </Button>
      <div
        className="fu-material fu-floating"
        id={id}
        ref={panel}
        popover="auto"
        onToggle={(e) => {
          setOpen(e.newState === 'open')
          if (e.newState === 'open') place(e.currentTarget)
        }}
      >
        {children}
      </div>
    </div>
  )
}
export function Popconfirm({
  label,
  title,
  confirm,
  cancel,
  onConfirm,
}: {
  label: string
  title: string
  confirm: string
  cancel: string
  onConfirm: () => void
}) {
  function hide(button: HTMLElement) {
    button.closest<HTMLElement>('[popover]')?.hidePopover()
  }
  return (
    <Popover label={label}>
      <div className="fu-stack">
        <strong>{title}</strong>
        <div className="fu-flow">
          <Button variant="secondary" onClick={(e) => hide(e.currentTarget)}>
            {cancel}
          </Button>
          <Button
            variant="danger"
            onClick={(e) => {
              hide(e.currentTarget)
              onConfirm()
            }}
          >
            {confirm}
          </Button>
        </div>
      </div>
    </Popover>
  )
}
export function UserGuide({ label, steps, done }: { label: string; steps: string[]; done: string }) {
  const [step, set] = useState(0)
  return (
    <Dialog.Root onOpenChange={() => set(0)}>
      <Dialog.Trigger asChild>
        <Button>{label}</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fu-curtain" />
        <Dialog.Content className="fu-material fu-tour">
          <Dialog.Title>{label}</Dialog.Title>
          <Dialog.Description aria-live="polite">{steps[step]}</Dialog.Description>
          <div className="fu-flow">
            <Button size="icon" variant="secondary" disabled={!step} aria-label="−1" onClick={() => set(step - 1)}>
              <ChevronLeft />
            </Button>
            <span>
              {step + 1} / {steps.length}
            </span>
            {step < steps.length - 1 ? (
              <Button size="icon" aria-label="+1" onClick={() => set(step + 1)}>
                <ChevronRight />
              </Button>
            ) : (
              <Dialog.Close asChild>
                <Button icon={<Check />}>{done}</Button>
              </Dialog.Close>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
export function FloatButton({ label, ...props }: Omit<ComponentProps<typeof Button>, 'size'> & { label: string }) {
  return <Button {...props} className="fu-fab" size="icon" aria-label={label} />
}
export function FloatButtonGroup({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="fu-fabs" role="group" aria-label={label}>
      {children}
    </div>
  )
}
export function HotKeys({
  shortcut,
  onTrigger,
  children,
}: {
  shortcut: string
  onTrigger: () => void
  children: ReactNode
}) {
  return (
    <div
      className="fu-box fu-flow"
      tabIndex={0}
      aria-keyshortcuts={shortcut}
      onKeyDown={(e) => {
        if (
          e.target === e.currentTarget &&
          !e.nativeEvent.isComposing &&
          !e.repeat &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.altKey &&
          e.key.toLowerCase() === shortcut.toLowerCase()
        ) {
          e.preventDefault()
          onTrigger()
        }
      }}
    >
      {children}
      <kbd>{shortcut}</kbd>
    </div>
  )
}
export function Feedback({
  label,
  options,
  onChange,
}: {
  label: string
  options: string[]
  onChange?: (value: string) => void
}) {
  const [value, set] = useState('')
  return (
    <div className="fu-stack">
      <span>{label}</span>
      <div className="fu-flow">
        {options.map((opt) => (
          <Button
            variant="secondary"
            aria-pressed={opt === value}
            key={opt}
            onClick={() => {
              set(opt)
              onChange?.(opt)
            }}
          >
            {opt}
          </Button>
        ))}
      </div>
    </div>
  )
}
