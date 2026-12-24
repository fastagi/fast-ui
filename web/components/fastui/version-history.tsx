'use client'

import { Check, LoaderCircle, TriangleAlert } from 'lucide-react'
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { Card, type CardProps } from '@/components/fastui/card'
import { StatusBadge } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export interface Version {
  id: string
  name: string
  /** What people got in this version. */
  summary: string
  time?: string
  /** Link to the delivery behind this version. */
  href?: string
}

export type RollbackStatus = 'running' | 'done' | 'failed'

export interface VersionRollback {
  versionId: string
  status: RollbackStatus
  /** Replaces the built-in line, for example with the reason it failed. */
  message?: string
}

export interface VersionHistoryProps extends Omit<CardProps, 'title' | 'description' | 'action' | 'footer' | 'selected' | 'padded' | 'children'> {
  /** Newest first. */
  versions: Version[]
  currentId: string
  /** The rollback being shown. You own it, so progress survives a page reload. */
  rollback?: VersionRollback
  /** Called only after the person confirms. Without it the list is read only. */
  onRollback?: (versionId: string) => void
  /** What happens if they go ahead. Shown in the confirmation. */
  confirmNote?: ReactNode
  /** Older versions past this number are folded. */
  visible?: number
  emptyText?: string
}

const rollbackText = ({ status, message }: VersionRollback, name: string) =>
  message ?? { running: `正在退回到 ${name}`, done: `已退回到 ${name}`, failed: `没能退回到 ${name}，线上版本没有变` }[status]

export function VersionHistory({ versions, currentId, rollback, onRollback, confirmNote, visible = 5, emptyText = '还没有版本', className, ...props }: VersionHistoryProps) {
  const id = useId()
  const [confirming, setConfirming] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const running = rollback?.status === 'running'
  const position = (versionId?: string) => versions.findIndex((v) => v.id === versionId) + 1
  // Never fold away the live version or the one being rolled back to.
  const limit = expanded ? versions.length : Math.max(visible, position(currentId), position(rollback?.versionId))
  const hidden = versions.length - limit
  const currentName = versions.find((v) => v.id === currentId)?.name
  const target = versions.find((v) => v.id === rollback?.versionId)

  const close = (row: HTMLElement | null) => {
    setConfirming(null)
    row?.querySelector<HTMLElement>('[data-rollback]')?.focus()
  }

  return (
    <Card padded={false} className={cn('w-full overflow-hidden text-[length:var(--fu-text)] leading-5', className)} {...props}>
      <p role="status" className="sr-only">{rollback && target && rollbackText(rollback, target.name)}</p>
      {versions.length === 0 && <p className="m-0 px-[var(--fu-pad)] py-8 text-center text-[var(--fu-ink-2)]">{emptyText}</p>}
      <ul className="m-0 list-none p-0">
        {versions.slice(0, limit).map((version) => {
          const current = version.id === currentId
          const progress = rollback?.versionId === version.id ? rollback : undefined
          const asking = confirming === version.id && !running && !current
          return (
            <li
              key={version.id}
              tabIndex={-1}
              aria-current={current || undefined}
              onKeyDown={(event: KeyboardEvent<HTMLLIElement>) => {
                if (event.key !== 'Escape' || !asking) return
                event.stopPropagation()
                close(event.currentTarget)
              }}
              className="border-t border-[var(--fu-line)] px-[var(--fu-pad)] py-[var(--fu-row)] outline-none first:border-t-0"
            >
              <div className="flex min-h-8 items-center gap-3">
                <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  <div className="font-medium tabular-nums">
                    {version.href ? <a href={version.href} className="rounded-[var(--fu-r-tag)] text-inherit no-underline hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)]">{version.name}</a> : version.name}
                    {current && <> <StatusBadge tone="success" icon={false} className="ml-1">当前版本</StatusBadge></>}
                  </div>
                  <div className="text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{version.summary}</div>
                </div>
                {version.time && <span className="shrink-0 whitespace-nowrap text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-3)]">{version.time}</span>}
                {onRollback && !current && progress?.status !== 'running' && (
                  <Button
                    data-rollback
                    variant="ghost"
                    size="sm"
                    className="-mr-2"
                    disabled={running}
                    aria-label={`退回到 ${version.name}`}
                    aria-expanded={asking}
                    aria-controls={asking ? `${id}-confirm` : undefined}
                    onClick={() => setConfirming(asking ? null : version.id)}
                  >
                    退回
                  </Button>
                )}
              </div>

              {asking && (
                <div id={`${id}-confirm`} role="group" aria-labelledby={`${id}-question`} aria-describedby={`${id}-note`} className="fu-in flex flex-wrap items-center gap-x-4 gap-y-3 pb-2 pt-2">
                  <div className="min-w-0 flex-1 basis-52">
                    <p id={`${id}-question`} className="m-0 font-medium">退回到 {version.name}？</p>
                    <p id={`${id}-note`} className="m-0 text-[length:var(--fu-text)] text-[var(--fu-ink-2)]">{confirmNote ?? `线上会换成这个版本。${currentName ? `${currentName} 还在记录里，随时能换回来。` : ''}`}</p>
                  </div>
                  <div className="ml-auto flex gap-2">
                    <Button autoFocus variant="secondary" onClick={(event) => close(event.currentTarget.closest('li'))}>取消</Button>
                    <Button
                      onClick={(event) => {
                        // This button is about to disappear, so keep keyboard focus in the row.
                        event.currentTarget.closest('li')?.focus()
                        setConfirming(null)
                        onRollback?.(version.id)
                      }}
                    >
                      确认退回
                    </Button>
                  </div>
                </div>
              )}

              {progress && !asking && (
                <div className={cn('fu-in flex items-center gap-2 py-1 text-[length:var(--fu-text)]', { running: 'text-[var(--fu-running-fg)]', done: 'text-[var(--fu-success-fg)]', failed: 'text-[var(--fu-danger-fg)]' }[progress.status])}>
                  {progress.status === 'running' && <LoaderCircle aria-hidden className="fu-spin size-4 shrink-0" />}
                  {progress.status === 'done' && <Check aria-hidden className="fu-draw size-4 shrink-0" />}
                  {progress.status === 'failed' && <TriangleAlert aria-hidden className="size-4 shrink-0" />}
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{rollbackText(progress, version.name)}</span>
                  {progress.status === 'failed' && onRollback && <Button variant="secondary" size="sm" onClick={(event) => { event.currentTarget.closest('li')?.focus(); onRollback(version.id) }}>重试</Button>}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {(hidden > 0 || (expanded && versions.length > visible)) && (
        <div className="border-t border-[var(--fu-line)] p-1.5">
          <Button variant="ghost" size="sm" className="w-full" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? '收起' : `看更早的 ${hidden} 个版本`}</Button>
        </div>
      )}
    </Card>
  )
}
