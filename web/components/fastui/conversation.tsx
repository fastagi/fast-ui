'use client'

import { useState, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { Switch } from '@/components/fastui/selection'

export function CodeHighlight({ code }: { code: string }) {
  const parts = code.split(
    /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\/\/[^\n]*|\b(?:function|return|const|let|export|import|from|true|false|null|\d+)\b)/g,
  )
  return (
    <pre className="fu-box fu-json">
      <code>
        {parts.map((p, i) =>
          i % 2 ? (
            <span data-token={p.startsWith('//') ? 'comment' : /^['"]/.test(p) ? 'string' : 'keyword'} key={i}>
              {p}
            </span>
          ) : (
            p
          ),
        )}
      </code>
    </pre>
  )
}
type Line = { role: 'user' | 'assistant'; body: ReactNode }
export function ChatDialogue({ messages }: { messages: Line[] }) {
  return (
    <div className="fu-dialogue" role="log">
      {messages.map((m, i) => (
        <div key={i} data-role={m.role}>
          {m.body}
        </div>
      ))}
    </div>
  )
}
type Compose = { label: string; send: string; onSend: (value: string) => void }
export function ChatInput({ label, send, onSend }: Compose) {
  const [value, set] = useState('')
  function submit() {
    if (value.trim()) {
      onSend(value.trim())
      set('')
    }
  }
  return (
    <form
      className="fu-box fu-chat"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <textarea
        rows={2}
        placeholder={label}
        aria-label={label}
        value={value}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submit()
          }
        }}
      />
      <Button size="sm" type="submit" disabled={!value.trim()}>
        {send}
      </Button>
    </form>
  )
}
export function Chat({ initial = [], ...props }: Compose & { initial?: Line[] }) {
  const [messages, set] = useState(initial)
  return (
    <div className="fu-stack">
      <ChatDialogue messages={messages} />
      <ChatInput
        {...props}
        onSend={(v) => {
          set([...messages, { role: 'user', body: v }])
          props.onSend(v)
        }}
      />
    </div>
  )
}
export function ToolSettings({
  name,
  tools,
  endpoint,
  saveLabel,
  onConfigure,
  onChange,
}: {
  name: string
  tools: string[]
  endpoint?: string
  saveLabel?: string
  onConfigure?: (configuration: { endpoint: string; enabled: string[] }) => void
  onChange?: (enabled: string[]) => void
}) {
  const [enabled, set] = useState<string[]>([])
  const [address, setAddress] = useState(endpoint ?? '')
  const parsed = URL.canParse(address) ? new URL(address) : null
  const valid = parsed?.protocol === 'https:' && !parsed.username && !parsed.password && !parsed.search && !parsed.hash
  const selected = enabled.filter((value) => tools.includes(value))
  return (
    <div className="fu-box fu-stack">
      <strong>
        {name} · {selected.length} / {tools.length}
      </strong>
      {onConfigure && (
        <label className="fu-stack">
          HTTPS · URL
          <input
            type="url"
            required
            autoComplete="off"
            className="fu-field fu-edit"
            value={address}
            onChange={(event) => {
              setAddress(event.target.value)
              onChange?.(selected)
            }}
            aria-invalid={!valid}
          />
        </label>
      )}
      {tools.map((tool) => (
        <Switch
          key={tool}
          label={tool}
          checked={enabled.includes(tool)}
          onChange={(e) => {
            const next = e.target.checked ? [...selected, tool] : selected.filter((v) => v !== tool)
            set(next)
            onChange?.(next)
          }}
        />
      ))}
      {onConfigure && (
        <Button
          disabled={!valid}
          onClick={() => {
            if (valid) onConfigure({ endpoint: parsed.href, enabled: selected })
          }}
        >
          {saveLabel ?? 'Save'}
        </Button>
      )}
    </div>
  )
}
