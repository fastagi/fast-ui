'use client'

import { useLayoutEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { cn } from '@/lib/utils'

export interface MentionPerson {
  id: string
  name: string
  /** Quiet text on the right, such as how busy they are. */
  note?: string
  kind?: 'agent' | 'person'
  /** Extra text to match while filtering, such as pinyin. Never shown. */
  keywords?: string
}

export interface SlashCommand {
  /** Without the leading slash. */
  name: string
  description?: string
  /** Extra text to match while filtering, such as an English name. Never shown. */
  keywords?: string
}

/** True while an input method is choosing characters. Safari reports the confirming Enter only through keyCode 229. */
export const isComposing = (event: KeyboardEvent) => event.nativeEvent.isComposing || event.keyCode === 229

export function filterOptions<T extends { name: string; keywords?: string }>(options: readonly T[], query: string): T[] {
  const wanted = query.trim().toLowerCase()
  return options.filter((option) => `${option.name} ${option.keywords ?? ''}`.toLowerCase().includes(wanted))
}

export interface MenuKeysOptions {
  count: number
  /** The highlight goes back to the first row whenever this changes. */
  query: string
  onPick: (index: number) => void
  onClose: () => void
}

/** Keyboard control for a menu whose focus stays in the text field. onKeyDown returns true when it used the key. */
export function useMenuKeys({ count, query, onPick, onClose }: MenuKeysOptions) {
  const [state, setState] = useState({ query, index: 0 })
  const active = state.query === query ? Math.max(0, Math.min(state.index, count - 1)) : 0
  const setActive = (index: number) => setState({ query, index })

  const onKeyDown = (event: KeyboardEvent): boolean => {
    if (isComposing(event)) return false
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose()
    } else if (!count) return false
    else if (event.key === 'ArrowDown') setActive((active + 1) % count)
    else if (event.key === 'ArrowUp') setActive((active - 1 + count) % count)
    else if (event.key === 'Enter' && !event.shiftKey) onPick(active)
    else return false
    event.preventDefault()
    return true
  }
  return { active, setActive, onKeyDown }
}

/** Id of one row. Put it in aria-activedescendant on the text field. */
export const menuOptionId = (menuId: string, index: number) => `${menuId}-${index}`

interface MenuBaseProps extends Omit<ComponentProps<'div'>, 'onSelect' | 'children'> {
  /** Needed so the text field can point at the highlighted row. */
  id: string
  active: number
  onActiveChange?: (index: number) => void
  /** Accessible name of the list. */
  label?: string
  /** Shown when there is nothing to list. */
  emptyText?: string
}

interface OptionListProps extends MenuBaseProps {
  rows: { key: string; content: ReactNode }[]
  onPick: (index: number) => void
}

function OptionList({ id, rows, active, onActiveChange, onPick, label, emptyText, className, ...props }: OptionListProps) {
  const list = useRef<HTMLDivElement>(null)
  // Scrolls only the list. scrollIntoView would also move the page.
  useLayoutEffect(() => {
    const box = list.current
    const row = box?.children[active] as HTMLElement | undefined
    if (!box || !row) return
    if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop
    else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight
  }, [active, rows.length])

  const surface = cn('fu-in relative max-h-60 w-full overflow-y-auto rounded-[calc(var(--fu-r-control)+4px)] [box-shadow:var(--fu-shadow-pop)] bg-[var(--fu-surface)] p-1 text-[length:var(--fu-text)] text-[var(--fu-ink)]', className)
  if (!rows.length) return <div {...props} id={id} role="status" className={surface}><p className="px-3 py-2.5 text-[var(--fu-ink-2)]">{emptyText}</p></div>
  return (
    <div {...props} ref={list} id={id} role="listbox" aria-label={label} className={surface}>
      {rows.map((row, index) => (
        <div
          key={row.key}
          id={menuOptionId(id, index)}
          role="option"
          aria-selected={index === active}
          // Keeps focus, and the caret, in the text field.
          onMouseDown={(event) => event.preventDefault()}
          onMouseMove={() => index !== active && onActiveChange?.(index)}
          onClick={() => onPick(index)}
          className={cn('flex min-h-9 cursor-pointer items-center gap-2.5 rounded-[var(--fu-r-control)] px-2 py-1.5 pointer-coarse:min-h-11', index === active && 'bg-[var(--fu-soft)] text-[var(--fu-on-soft)]')}
        >
          {row.content}
        </div>
      ))}
    </div>
  )
}

const quiet = 'ml-auto min-w-0 truncate text-right text-[length:var(--fu-text-2)] text-[var(--fu-ink-2)]'

export interface MentionMenuProps extends MenuBaseProps {
  /** Already filtered. Use filterOptions. */
  people: readonly MentionPerson[]
  onSelect: (person: MentionPerson) => void
}

export function MentionMenu({ people, onSelect, label = '选择员工', emptyText = '没有找到这位员工', ...props }: MentionMenuProps) {
  return (
    <OptionList
      {...props}
      label={label}
      emptyText={emptyText}
      onPick={(index) => onSelect(people[index])}
      rows={people.map((person) => ({
        key: person.id,
        content: <><AgentAvatar aria-hidden name={person.name} kind={person.kind} size={22} /><span className="max-w-[60%] shrink-0 truncate font-medium">{person.name}</span>{person.note && <span className={quiet}>{person.note}</span>}</>,
      }))}
    />
  )
}

export interface SlashMenuProps extends MenuBaseProps {
  /** Already filtered. Use filterOptions. */
  commands: readonly SlashCommand[]
  onSelect: (command: SlashCommand) => void
}

export function SlashMenu({ commands, onSelect, label = '选择命令', emptyText = '没有这个命令', ...props }: SlashMenuProps) {
  return (
    <OptionList
      {...props}
      label={label}
      emptyText={emptyText}
      onPick={(index) => onSelect(commands[index])}
      rows={commands.map((command) => ({
        key: command.name,
        content: <><span className="max-w-[60%] shrink-0 truncate font-medium">/{command.name}</span>{command.description && <span className={quiet}>{command.description}</span>}</>,
      }))}
    />
  )
}
