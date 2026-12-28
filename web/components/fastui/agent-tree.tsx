'use client'

import { Check, ChevronRight, Minus, Pause, X } from 'lucide-react'
import { useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { runStatus, type RunStatus } from '@/components/fastui/run-controls'
import { StatusBadge, StatusDot } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export interface AgentTreeNode {
  id: string
  title: string
  status: RunStatus
  /** Short text at the right: who does it, or what it waits for. */
  meta?: ReactNode
  children?: AgentTreeNode[]
}

export interface AgentTreeProps extends Omit<ComponentProps<'ul'>, 'children' | 'onSelect'> {
  nodes: AgentTreeNode[]
  /** Name for screen readers. */
  label?: string
  /** Branches closed at first. New branches start open. */
  defaultCollapsedIds?: string[]
  selectedId?: string
  /** Called on click or Enter. Without it, those open and close the branch. */
  onSelect?: (node: AgentTreeNode) => void
  emptyText?: ReactNode
}

interface Row { node: AgentTreeNode; level: number; index: number; size: number; parent?: string }

function flatten(nodes: AgentTreeNode[], collapsed: Set<string>, level = 1, parent?: string): Row[] {
  return nodes.flatMap((node, i) => [
    { node, level, index: i + 1, size: nodes.length, parent },
    ...(node.children?.length && !collapsed.has(node.id) ? flatten(node.children, collapsed, level + 1, node.id) : []),
  ])
}
const countIn = (nodes: AgentTreeNode[] = [], status: RunStatus): number =>
  nodes.reduce((sum, node) => sum + Number(node.status === status) + countIn(node.children, status), 0)

function Mark({ status }: { status: RunStatus }) {
  const { tone, label } = runStatus[status]
  const Icon = { succeeded: Check, failed: X, paused: Pause, cancelled: Minus }[status as string]
  return (
    <span className="grid size-4 shrink-0 place-items-center">
      {Icon ? <Icon aria-hidden strokeWidth={2.5} className={cn('size-3.5', { success: 'text-[var(--fu-success-fg)]', danger: 'text-[var(--fu-danger-fg)]' }[tone as string] ?? 'text-[var(--fu-neutral-fg)]')} /> : <StatusDot tone={tone} />}
      <span className="sr-only">{label}</span>
    </span>
  )
}

export function AgentTree({ nodes, label = '子任务', defaultCollapsedIds = [], selectedId, onSelect, emptyText = '还没有拆出子任务。', className, ...props }: AgentTreeProps) {
  const listRef = useRef<HTMLUListElement>(null)
  const [collapsed, setCollapsed] = useState(() => new Set(defaultCollapsedIds))
  const [activeId, setActiveId] = useState(selectedId)
  const rows = flatten(nodes, collapsed)
  // The focused node can disappear when its branch closes or the data changes.
  const tabStop = rows.find((row) => row.node.id === activeId)?.node.id ?? rows[0]?.node.id

  const setOpen = (id: string, open: boolean) =>
    setCollapsed((current) => {
      const next = new Set(current)
      if (open) next.delete(id)
      else next.add(id)
      return next
    })
  const activate = (node: AgentTreeNode) => {
    if (onSelect) onSelect(node)
    else if (node.children?.length) setOpen(node.id, collapsed.has(node.id))
  }
  const focusRow = (i: number) => (listRef.current?.children[i] as HTMLElement | undefined)?.focus()

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const { node, parent } = rows[i]
    const branch = Boolean(node.children?.length)
    const open = branch && !collapsed.has(node.id)
    switch (e.key) {
      case 'ArrowDown': focusRow(i + 1); break
      case 'ArrowUp': focusRow(i - 1); break
      case 'Home': focusRow(0); break
      case 'End': focusRow(rows.length - 1); break
      case 'ArrowRight':
        if (open) focusRow(i + 1)
        else if (branch) setOpen(node.id, true)
        break
      case 'ArrowLeft':
        if (open) setOpen(node.id, false)
        else if (parent !== undefined) focusRow(rows.findIndex((row) => row.node.id === parent))
        break
      case 'Enter':
      case ' ': activate(node); break
      default: return
    }
    e.preventDefault()
  }

  const frame = 'w-full rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] text-[length:var(--fu-text)] text-[var(--fu-ink)]'
  if (!nodes.length) return <p className={cn(frame, 'px-[var(--fu-pad)] py-3.5 leading-5 text-[var(--fu-ink-2)]', className)}>{emptyText}</p>

  return (
    <ul ref={listRef} role="tree" aria-label={label} className={cn(frame, 'm-0 list-none overflow-hidden p-1.5', className)} {...props}>
      {rows.map(({ node, level, index, size }, i) => {
        const branch = Boolean(node.children?.length)
        const open = branch && !collapsed.has(node.id)
        // A closed branch must not hide that someone is needed inside it.
        const waiting = branch && !open ? countIn(node.children, 'waiting') : 0
        const failed = branch && !open ? countIn(node.children, 'failed') : 0
        return (
          <li
            key={node.id}
            role="treeitem"
            aria-level={level}
            aria-posinset={index}
            aria-setsize={size}
            aria-expanded={branch ? open : undefined}
            aria-selected={onSelect ? node.id === selectedId : undefined}
            tabIndex={node.id === tabStop ? 0 : -1}
            onFocus={() => setActiveId(node.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            onClick={() => activate(node)}
            style={{ paddingLeft: 8 + Math.min(level - 1, 6) * 22 }}
            className={cn(
              'flex min-h-9 select-none rounded-[var(--fu-r-control)] items-center gap-2.5 relative py-1.5 pr-2.5 leading-5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--fu-focus)] motion-reduce:transition-none',
                            level > 1 && 'fu-in',
              (onSelect || branch) && 'cursor-pointer hover:bg-[var(--fu-side)]',
              onSelect && node.id === selectedId && 'bg-[var(--fu-soft)] text-[var(--fu-on-soft)] hover:bg-[var(--fu-soft)]',
            )}
          >
            {/* One faint line per level shows which branch a row belongs to. */}
            {Array.from({ length: Math.min(level - 1, 6) }, (_, depth) => <span key={depth} aria-hidden className="absolute inset-y-0 w-px bg-[var(--fu-line)]" style={{ left: 16 + depth * 22 }} />)}
            <span
              aria-hidden
              className="-mx-1 grid size-6 shrink-0 place-items-center text-[var(--fu-ink-3)] pointer-coarse:-mx-3.5 pointer-coarse:size-11"
              onClick={branch ? (e) => { e.stopPropagation(); setOpen(node.id, !open) } : undefined}
            >
              {branch && <ChevronRight className={cn('size-3.5 transition-transform duration-[var(--fu-fast)] motion-reduce:transition-none', open && 'rotate-90')} />}
            </span>
            <Mark status={node.status} />
            <span title={node.title} className={cn('min-w-0 flex-1 truncate', level === 1 && 'font-medium')}>{node.title}</span>
            {waiting > 0 && <StatusBadge tone="attention">{waiting} 个等你</StatusBadge>}
            {failed > 0 && <StatusBadge tone="danger">{failed} 个失败</StatusBadge>}
            {node.meta && <span className={cn('max-w-[45%] shrink-0 truncate text-[length:var(--fu-text-2)] text-[var(--fu-ink-3)]', onSelect && node.id === selectedId && 'text-[var(--fu-ink-2)]', node.status === 'waiting' && 'text-[var(--fu-attention-fg)]', node.status === 'failed' && 'text-[var(--fu-danger-fg)]')}>{node.meta}</span>}
          </li>
        )
      })}
    </ul>
  )
}
