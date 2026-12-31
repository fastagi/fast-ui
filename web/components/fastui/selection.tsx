'use client'

import { TransferMeter } from '@/components/fastui/motion-signals'
import { useEffect, useRef, useId, useState, type ReactNode, type ComponentProps } from 'react'
import { CloudUpload, Plus, Minus, X, ChevronRight } from 'lucide-react'
import { Button } from '@/components/fastui/button'

export function Switch({ label, ...props }: Omit<ComponentProps<'input'>, 'type' | 'role'> & { label: ReactNode }) {
  return (
    <label className="fu-toggle">
      <input {...props} type="checkbox" role="switch" />
      <span aria-hidden />
      {label}
    </label>
  )
}
export function InputGroup({
  prefix,
  suffix,
  ...props
}: ComponentProps<'input'> & { prefix?: string; suffix?: ReactNode }) {
  return (
    <label className="fu-inputgroup">
      {prefix}
      <input {...props} />
      {suffix}
    </label>
  )
}
export function AutoComplete({
  options,
  label,
  onChange,
}: {
  options: string[]
  label: string
  onChange?: (value: string) => void
}) {
  const id = useId()
  const [value, set] = useState(''),
    [open, show] = useState(false),
    [active, focus] = useState(-1)
  const matches = options.filter((opt) => opt.toLowerCase().includes(value.toLowerCase()))
  const visible = open && matches.length > 0
  function update(s: string, expanded: boolean) {
    set(s)
    onChange?.(s)
    focus(-1)
    show(expanded)
  }
  return (
    <div className="fu-lookup">
      <input
        className="fu-field fu-edit"
        autoComplete="off"
        role="combobox"
        aria-label={label}
        placeholder={label}
        aria-autocomplete="list"
        aria-expanded={visible}
        data-state={visible ? 'open' : 'closed'}
        aria-controls={visible ? id : undefined}
        aria-activedescendant={visible && matches[active] ? id + active : undefined}
        value={value}
        onChange={(e) => update(e.target.value, true)}
        onFocus={() => show(true)}
        onClick={() => show(true)}
        onBlur={() => {
          show(false)
          focus(-1)
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return
          if (e.key === 'Escape') {
            show(false)
            focus(-1)
          }
          if (e.key === 'Enter' && visible && matches[active]) {
            e.preventDefault()
            update(matches[active], false)
          }
          if (matches.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
            e.preventDefault()
            show(true)
            focus(e.key === 'ArrowDown' ? (active + 1) % matches.length : active <= 0 ? matches.length - 1 : active - 1)
          }
        }}
      />
      {visible && (
        <ul className="fu-material fu-popup" id={id} role="listbox" aria-label={label}>
          {matches.map((opt, i) => (
            <li
              className="fu-option"
              role="option"
              key={opt}
              id={id + i}
              aria-selected={i === active}
              data-highlighted={i === active || undefined}
              ref={(el) => {
                if (i === active) el?.scrollIntoView?.({ block: 'nearest' })
              }}
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => focus(i)}
              onClick={() => update(opt, false)}
            >
              {opt}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
type Options = { label: string; items: string[]; disabled?: string[] }
export function CheckboxGroup({
  items,
  label,
  disabled = [],
  onChange,
}: Options & { onChange?: (values: string[]) => void }) {
  const [chosen, set] = useState<string[]>([])
  return (
    <fieldset className="fu-options">
      <legend>{label}</legend>
      {items.map((v) => (
        <label key={v}>
          <input
            className="fu-check"
            type="checkbox"
            disabled={disabled.includes(v)}
            checked={chosen.includes(v)}
            onChange={(e) => {
              const next = e.target.checked ? [...chosen, v] : chosen.filter((x) => x !== v)
              set(next)
              onChange?.(next)
            }}
          />
          {v}
        </label>
      ))}
    </fieldset>
  )
}
export function RadioGroup({
  items,
  label,
  disabled = [],
  onChange,
}: Options & { onChange?: (value: string) => void }) {
  const name = useId()
  return (
    <fieldset className="fu-options">
      <legend>{label}</legend>
      {items.map((v, i) => (
        <label key={v}>
          <input
            className="fu-radio"
            type="radio"
            name={name}
            defaultChecked={i === 0}
            disabled={disabled.includes(v)}
            onChange={() => onChange?.(v)}
          />
          {v}
        </label>
      ))}
    </fieldset>
  )
}
export function Transfer({
  items,
  labels,
  initial = [],
  onChange,
}: {
  items: string[]
  labels: [string, string]
  initial?: string[]
  onChange?: (values: string[]) => void
}) {
  const [chosen, set] = useState(initial)
  return (
    <div className="fu-transfer">
      {labels.map((label, i) => {
        const shown = items.filter((v) => chosen.includes(v) === !!i)
        return (
          <section className="fu-box" key={label}>
            <header aria-live="polite">
              {label} <small>{shown.length}</small>
            </header>
            {shown.map((v) => (
              <button
                type="button"
                className="fu-action"
                key={v}
                aria-label={labels[1 - i] + ' ' + v}
                onClick={() => {
                  const next = i ? chosen.filter((o) => o !== v) : [...chosen, v]
                  set(next)
                  onChange?.(next)
                }}
              >
                {v}
                {i ? <Minus size={14} /> : <Plus size={14} />}
              </button>
            ))}
          </section>
        )
      })}
    </div>
  )
}
export type Branch = { label: string; children?: Branch[] }
export function Cascader({
  options,
  label,
  onChange,
}: {
  options: Branch[]
  label: string
  onChange?: (path: string[]) => void
}) {
  const [path, set] = useState<string[]>([])
  function level(items: Branch[], i: number): ReactNode {
    const children = items.find((n) => n.label === path[i])?.children
    return (
      <>
        <select
          className="fu-edit fu-field"
          value={path[i] ?? ''}
          aria-label={label + ' ' + (i + 1)}
          onChange={(e) => {
            const next = path.slice(0, i)
            if (e.target.value) next.push(e.target.value)
            set(next)
            onChange?.(next)
          }}
        >
          <option value="">{label}</option>
          {items.map((n) => (
            <option key={n.label}>{n.label}</option>
          ))}
        </select>
        {children?.length ? (
          <>
            <ChevronRight size={14} />
            {level(children, i + 1)}
          </>
        ) : null}
      </>
    )
  }
  return <div className="fu-flow">{level(options, 0)}</div>
}
export function TreeSelect({
  options,
  label,
  onChange,
}: {
  options: Branch[]
  label: string
  onChange?: (path: string[]) => void
}) {
  const [path, set] = useState<string[]>([])
  function group(nodes: Branch[], keys: string[]): ReactNode {
    return nodes.map((n) => {
      const next = [...keys, n.label]
      return n.children?.length ? (
        <details open={keys.length === 0} key={n.label}>
          <summary>{n.label}</summary>
          {group(n.children, next)}
        </details>
      ) : (
        <button
          type="button"
          key={n.label}
          className="fu-action"
          aria-pressed={JSON.stringify(path) === JSON.stringify(next)}
          onClick={() => {
            set(next)
            onChange?.(next)
          }}
        >
          {n.label}
        </button>
      )
    })
  }
  return (
    <div className="fu-box fu-tree" role="group" aria-label={label}>
      {group(options, [])}
    </div>
  )
}
export function ScrollList({ items, label, onChange }: Options & { onChange?: (v: string) => void }) {
  return (
    <select
      className="fu-box fu-wheel"
      aria-label={label}
      size={Math.min(5, Math.max(2, items.length))}
      onChange={(e) => onChange?.(e.target.value)}
    >
      {items.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  )
}
export function Upload({
  label,
  multiple,
  accept,
  transfer,
  onChange,
}: {
  label: string
  multiple?: boolean
  accept?: string
  transfer?: {
    start: string
    retry: string
    cancel: string
    done: string
    run: (files: File[], signal: AbortSignal, report: (percent: number) => void) => Promise<void>
  }
  onChange?: (files: File[]) => void
}) {
  const [files, set] = useState<File[]>([])
  const [phase, setPhase] = useState<'ready' | 'pending' | 'failed' | 'done'>('ready')
  const [progress, report] = useState<number>()
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])
  async function send() {
    if (!transfer || !files.length || request.current) return
    const current = new AbortController()
    request.current = current
    report(undefined)
    setPhase('pending')
    try {
      await transfer.run([...files], current.signal, (value) => {
        if (request.current === current && !current.signal.aborted && Number.isFinite(value))
          report(Math.min(100, Math.max(0, value)))
      })
      if (!current.signal.aborted) setPhase('done')
    } catch {
      if (!current.signal.aborted) setPhase('failed')
    } finally {
      if (request.current === current) request.current = null
    }
  }
  function update(next: File[]) {
    setPhase('ready')
    set(next)
    onChange?.(next)
  }
  return (
    <div className="fu-stack">
      <label className="fu-drop">
        <CloudUpload size={20} />
        {label}
        <input
          type="file"
          disabled={phase === 'pending'}
          className="sr-only"
          multiple={multiple}
          accept={accept}
          onChange={(e) => {
            if (e.target.files?.length) update(Array.from(e.target.files))
            e.target.value = ''
          }}
        />
      </label>
      {files.map((f, i) => (
        <button
          type="button"
          key={i}
          disabled={phase === 'pending'}
          className="fu-action"
          onClick={() => update(files.filter((x) => x !== f))}
        >
          {f.name}
          <X size={14} />
        </button>
      ))}
      {transfer && progress !== undefined && (phase === 'pending' || phase === 'done') && (
        <div className="fu-mx fu-upload-meter" data-phase={phase === 'done' ? 'complete' : 'sending'}>
          <TransferMeter label={label} value={phase === 'done' ? 100 : progress} />
          <small>{phase === 'done' ? 100 : Math.round(progress)}%</small>
        </div>
      )}
      {transfer && files.length > 0 && (
        <div className="fu-flow">
          {phase === 'done' ? (
            <output>{transfer.done}</output>
          ) : (
            <Button loading={phase === 'pending'} onClick={send}>
              {phase === 'failed' ? transfer.retry : transfer.start}
            </Button>
          )}
          {phase === 'pending' && (
            <Button
              variant="secondary"
              onClick={() => {
                request.current?.abort()
                request.current = null
                setPhase('ready')
              }}
            >
              {transfer.cancel}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
export function Form({
  children,
  submit,
  onSubmit,
}: {
  children: ReactNode
  submit: string
  onSubmit: (data: FormData) => void
}) {
  return (
    <form
      className="fu-stack"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(new FormData(e.currentTarget))
      }}
    >
      {children}
      <Button type="submit">{submit}</Button>
    </form>
  )
}
export function ArrayField({ name, label, add }: { name: string; label: string; add: string }) {
  const [ids, set] = useState([0])
  return (
    <div className="fu-stack">
      {ids.map((id, i) => (
        <div className="fu-flow" key={id}>
          <input className="fu-edit fu-field" name={name} placeholder={label} aria-label={label + ' ' + (i + 1)} />
          <Button
            size="icon"
            variant="ghost"
            aria-label={'− ' + label + ' ' + (i + 1)}
            onClick={() => set(ids.filter((v) => v !== id))}
          >
            <X />
          </Button>
        </div>
      ))}
      <Button variant="secondary" icon={<Plus />} onClick={() => set([...ids, (ids.at(-1) ?? 0) + 1])}>
        {add}
      </Button>
    </div>
  )
}
export function DatePicker({ label, ...props }: Omit<ComponentProps<'input'>, 'type'> & { label: string }) {
  return <input className="fu-edit fu-field" {...props} type="date" aria-label={label} />
}
export function TimePicker({ label, ...props }: Omit<ComponentProps<'input'>, 'type'> & { label: string }) {
  return <input className="fu-edit fu-field" {...props} type="time" aria-label={label} />
}
export function InputNumber({ label, ...props }: Omit<ComponentProps<'input'>, 'type'> & { label: string }) {
  return <input className="fu-edit fu-field" {...props} type="number" aria-label={label} />
}
export function TextArea(props: ComponentProps<'textarea'>) {
  return <textarea className="fu-edit fu-field" {...props} />
}
export function ColorPicker({
  label,
  initial,
  onChange,
}: {
  label: string
  initial: string
  onChange?: (v: string) => void
}) {
  const [v, set] = useState(initial)
  return (
    <label className="fu-flow fu-box">
      <input
        type="color"
        aria-label={label}
        value={v}
        onChange={(e) => {
          set(e.target.value)
          onChange?.(e.target.value)
        }}
      />
      {v.toUpperCase()}
    </label>
  )
}
export function PinCode({
  label,
  length = 6,
  onComplete,
}: {
  label: string
  length?: number
  onComplete?: (v: string) => void
}) {
  const [value, set] = useState('')
  return (
    <input
      className="fu-edit fu-field fu-pin"
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      aria-label={label}
      placeholder={'·'.repeat(length)}
      value={value}
      onChange={(e) => {
        const next = e.target.value.replace(/\D/g, '').slice(0, length)
        set(next)
        if (next.length === length && next !== value) onComplete?.(next)
      }}
    />
  )
}
export function Rating({ label, onChange }: { label: string; onChange?: (score: number) => void }) {
  const [value, set] = useState(3)
  return (
    <div className="fu-flow" role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          className="fu-action"
          key={n}
          aria-label={n + ' / 5'}
          aria-pressed={value === n}
          onClick={() => {
            set(n)
            onChange?.(n)
          }}
        >
          {n <= value ? '★' : '☆'}
        </button>
      ))}
    </div>
  )
}
export function TagInput({
  label,
  initial = [],
  onChange,
}: {
  label: string
  initial?: string[]
  onChange?: (items: string[]) => void
}) {
  const [items, set] = useState(initial)
  function update(next: string[]) {
    set(next)
    onChange?.(next)
  }
  return (
    <div className="fu-flow">
      {items.map((v) => (
        <button type="button" key={v} className="fu-action" onClick={() => update(items.filter((x) => x !== v))}>
          {v}
          <X size={12} />
        </button>
      ))}
      <input
        className="fu-field fu-edit"
        aria-label={label}
        placeholder={label}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.key !== 'Enter') return
          e.preventDefault()
          const v = e.currentTarget.value.trim()
          if (v && !items.includes(v)) {
            update([...items, v])
            e.currentTarget.value = ''
          }
        }}
      />
    </div>
  )
}
/** A document outline. Disclosure controls keep their native keyboard semantics. */
export function Tree({ items, label }: { items: Branch[]; label: string }) {
  function children(nodes: Branch[]): ReactNode {
    return (
      <ul>
        {nodes.map((node) => (
          <li key={node.label}>
            {node.children?.length ? (
              <details open>
                <summary>{node.label}</summary>
                {children(node.children)}
              </details>
            ) : (
              <span>{node.label}</span>
            )}
          </li>
        ))}
      </ul>
    )
  }
  return (
    <div className="fu-box fu-tree fu-outline" role="group" aria-label={label}>
      {children(items)}
    </div>
  )
}
