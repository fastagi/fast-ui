import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { AgentAvatar, type AgentAvatarProps } from '@/components/fastui/agent-avatar'
import { Card, type CardProps } from '@/components/fastui/card'

export type HandoffParty = Pick<AgentAvatarProps, 'name' | 'kind' | 'initial' | 'src'>

const defaultLabels = { done: '已做', remaining: '还差', notes: '注意', nothingLeft: '没有遗留' }

export interface HandoffNoteProps extends Omit<CardProps, 'title' | 'padded' | 'selected' | 'children'> {
  from: HandoffParty
  to: HandoffParty
  /** Defaults to who hands over to whom. */
  title?: ReactNode
  done?: readonly string[]
  /** Pass an empty list when nothing is left. The card says so instead of hiding the row. */
  remaining: readonly string[]
  /** Traps the next one should know about. */
  notes?: readonly string[]
  labels?: Partial<typeof defaultLabels>
}

export function HandoffNote({ from, to, title = `${from.name}交给${to.name}`, done = [], remaining, notes = [], labels, ...props }: HandoffNoteProps) {
  const words = { ...defaultLabels, ...labels }
  const rows = [
    [words.done, done],
    [words.remaining, remaining.length ? remaining : [words.nothingLeft]],
    [words.notes, notes],
  ] as const
  return (
    <Card
      title={
        <span className="flex items-center gap-2 text-[length:var(--fu-text)] font-medium">
          <AgentAvatar aria-hidden {...from} size={22} />
          <ArrowRight aria-hidden className="size-3.5 shrink-0 text-[var(--fu-ink-3)]" />
          <AgentAvatar aria-hidden {...to} size={22} />
          <span className="min-w-0 break-words">{title}</span>
        </span>
      }
      {...props}
    >
      <dl className="m-0 mt-1 flex flex-col gap-2 border-t border-[var(--fu-line)] pt-3 text-[length:var(--fu-text)] leading-5">
        {rows.filter(([, items]) => items.length).map(([label, items]) => (
          <div key={label} className="grid grid-cols-[40px_minmax(0,1fr)] gap-x-2.5">
            <dt className="text-[var(--fu-ink-2)]">{label}</dt>
            {items.map((item, i) => <dd key={i} className="col-start-2 m-0 break-words">{item}</dd>)}
          </div>
        ))}
      </dl>
    </Card>
  )
}
