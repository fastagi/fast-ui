'use client'

import { BookMarked, KeyRound } from 'lucide-react'
import { useId, useState, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/fastui/button'

/** write: can be picked. none: no write access. requesting: request in flight. requested: waiting for an admin. */
export type RepoAccess = 'write' | 'none' | 'requesting' | 'requested'

export interface RepoOption {
  id: string
  name: string
  access: RepoAccess
  branch?: string
  /** Ready to read, for example "2 分钟前同步". */
  synced?: string
}

export interface RepoPickerProps extends Omit<ComponentProps<'div'>, 'children'> {
  repos: RepoOption[]
  /** Selected repo id, or null when nothing is picked. */
  value: string | null
  onValueChange: (id: string) => void
  /** Move the repo's access to requesting, then requested. Leave out when people cannot ask for access. */
  onRequestAccess?: (id: string) => void
  label?: string
  loading?: boolean
  disabled?: boolean
  /** Why the list could not load, or why a request failed. */
  error?: string
  /** Shows a retry button next to the error. */
  onRetry?: () => void
  emptyText?: string
}

const accessText = { none: '没有写入权限', requesting: '没有写入权限', requested: '已申请，等管理员开通' }
const rowClass = 'flex min-h-11 items-center gap-3 rounded-[var(--fu-r-card)] py-2.5 pl-3.5 pr-3.5'
// Short lists are quicker to scan than to search.
const searchFrom = 8

export function RepoPicker({ repos, value, onValueChange, onRequestAccess, label = '在哪个仓库里改', loading = false, disabled = false, error, onRetry, emptyText = '还没有连接仓库。', className, ...props }: RepoPickerProps) {
  const id = useId()
  const [query, setQuery] = useState('')
  const searchable = repos.length > searchFrom
  const term = searchable ? query.trim().toLowerCase() : ''
  const shown = repos.filter((repo) => repo.name.toLowerCase().includes(term))
  const writable = shown.filter((repo) => repo.access === 'write')
  const locked = shown.filter((repo) => repo.access !== 'write')

  return (
    <div aria-busy={loading || undefined} className={cn('flex w-full min-w-0 flex-col gap-2 text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink)]', className)} {...props}>
      <span id={`${id}-label`} className="font-medium">{label}</span>
      {searchable && !loading && (
        <input
          type="search"
          aria-label="搜索仓库"
          placeholder="搜索仓库"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-[calc(var(--fu-h)+4px)] w-full rounded-[var(--fu-r-control)] [box-shadow:var(--fu-shadow)] bg-[var(--fu-surface)] px-[var(--fu-px)] text-[length:var(--fu-text)] placeholder:text-[var(--fu-ink-3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)] pointer-coarse:h-11"
        />
      )}
      {error && (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-[length:var(--fu-text)] text-[var(--fu-danger-fg)]">
          <span className="min-w-0 [overflow-wrap:anywhere]">{error}</span>
          {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>重试</Button>}
        </div>
      )}
      {loading && [0, 1, 2].map((i) => <div key={i} aria-hidden className="fu-shimmer h-[56px] rounded-[var(--fu-r-card)] bg-[var(--fu-fill)]" />)}
      {!loading && !repos.length && !error && <p className="py-3 text-[var(--fu-ink-2)]">{emptyText}</p>}
      <p role="status" className={term && !shown.length ? 'py-3 text-[var(--fu-ink-2)]' : 'sr-only'}>{loading ? '正在读取仓库' : term && !shown.length ? '没有找到这个仓库' : ''}</p>

      {!loading && shown.length > 0 && (
        // The padding keeps focus rings from being cut off by the scroll area.
        <div className={cn('flex flex-col gap-2', searchable && '-m-1 max-h-[340px] overflow-y-auto p-1')}>
          {writable.length > 0 && (
            <div role="radiogroup" aria-labelledby={`${id}-label`} className="flex flex-col gap-2">
              {writable.map((repo) => (
                <label key={repo.id} className={cn(rowClass, 'bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow-card)] transition-[color,background-color,box-shadow] has-[:checked]:[box-shadow:var(--fu-shadow-on)] motion-reduce:transition-none', disabled ? 'cursor-not-allowed text-[var(--fu-ink-2)]' : 'cursor-pointer hover:[box-shadow:var(--fu-shadow-hover)]')}>
                  <BookMarked aria-hidden className="size-4 shrink-0 text-[var(--fu-ink-2)]" />
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <span className="block font-medium">{repo.name}</span>
                    <span className="block text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{[repo.branch, repo.synced].filter(Boolean).join('，')}</span>
                  </span>
                  <input
                    type="radio"
                    name={id}
                    value={repo.id}
                    checked={value === repo.id}
                    disabled={disabled}
                    onChange={() => onValueChange(repo.id)}
                    className="fu-radio cursor-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)]"
                  />
                </label>
              ))}
            </div>
          )}
          {locked.length > 0 && (
            <ul aria-label="没有写入权限的仓库" className="flex flex-col gap-2">
              {locked.map((repo) => (
                <li key={repo.id} className={cn(rowClass, 'bg-[var(--fu-fill)]')}>
                  <KeyRound aria-hidden className="size-4 shrink-0 text-[var(--fu-ink-2)]" />
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <span className="block font-medium">{repo.name}</span>
                    <span aria-live="polite" className="block text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{accessText[repo.access as keyof typeof accessText]}</span>
                  </span>
                  {onRequestAccess && repo.access !== 'requested' && (
                    <Button variant="ghost" size="sm" className="-mr-1.5" disabled={disabled} loading={repo.access === 'requesting'} aria-label={`申请权限：${repo.name}`} onClick={() => onRequestAccess(repo.id)}>申请权限</Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
