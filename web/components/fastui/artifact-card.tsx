'use client'

import { useEffect, useRef } from 'react'
import { FileText, Laptop, Package } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { Card, type CardProps } from '@/components/fastui/card'
import { cn } from '@/lib/utils'

export type ArtifactKind = 'web' | 'file' | 'package'
export type ArtifactStatus = 'ready' | 'preparing' | 'failed'

export interface ArtifactCardProps extends Omit<CardProps, 'title' | 'description' | 'action' | 'footer' | 'selected' | 'padded' | 'children'> {
  kind: ArtifactKind
  name: string
  /** Format, size or version. Shown when ready. */
  description?: string
  status?: ArtifactStatus
  /** 0 to 100 while preparing. Leave out when unknown. */
  progress?: number
  /** Replaces the built-in line while preparing or after a failure. */
  statusText?: string
  /** Opens in a new tab for web, downloads for file and package. */
  href?: string
  /** File name for the download. Browsers ignore it for other origins. */
  fileName?: string
  /** Called when the button is pressed. Use it alone when there is no plain address. */
  onAction?: () => void
  onRetry?: () => void
}

const icons = { web: Laptop, file: FileText, package: Package }

export function ArtifactCard({ kind, name, description, status = 'ready', progress, statusText, href, fileName, onAction, onRetry, className, ...props }: ArtifactCardProps) {
  const retrying = useRef(false)
  const summary = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!retrying.current || status === 'failed') return
    retrying.current = false
    if (document.activeElement === document.body) summary.current?.focus()
  }, [status])

  const Icon = icons[kind]
  const verb = kind === 'web' ? '打开' : '下载'
  const button = { variant: 'secondary', 'aria-label': `${verb} ${name}`, onClick: onAction } as const
  const percent = progress === undefined || !Number.isFinite(progress) ? undefined : Math.round(Math.min(100, Math.max(0, progress)))
  const line = status === 'ready' ? description : (statusText ?? (status === 'failed' ? '没有生成成功' : '正在准备'))

  return (
    <Card padded={false} aria-busy={status === 'preparing' || undefined} className={cn('flex w-full items-center gap-3 py-3 pl-3 pr-4 text-[length:var(--fu-text)] leading-5', className)} {...props}>
      <span className={cn('grid size-9 shrink-0 place-items-center rounded-[var(--fu-r-control)] bg-[var(--fu-side)] text-[var(--fu-ink-2)] shadow-[inset_0_0_0_var(--fu-stroke)_var(--fu-line)]', status === 'preparing' && 'fu-shimmer')}>
        <Icon aria-hidden className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium" title={name}>{name}</div>
        <div ref={summary} tabIndex={-1} role="status" className={cn('text-[length:var(--fu-text-2)] leading-[18px] [overflow-wrap:anywhere]', status === 'failed' ? 'text-[var(--fu-danger-fg)]' : 'text-[var(--fu-ink-2)]')}>{line}</div>
        {status === 'preparing' && percent !== undefined && (
          <div role="progressbar" aria-label={`${name}准备进度`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="mt-1.5 h-1 overflow-hidden rounded-full bg-[var(--fu-fill)]">
            <div className="h-full rounded-full bg-[var(--fu-meter)] transition-[width] duration-[var(--fu-base)] motion-reduce:transition-none" style={{ width: `${percent}%` }} />
          </div>
        )}
      </div>
      {status === 'preparing' && percent !== undefined && <span aria-hidden className="shrink-0 text-[length:var(--fu-text)] tabular-nums text-[var(--fu-ink-3)]">{percent}%</span>}
      {status === 'ready' && (href ? (
        <Button asChild {...button}>
          <a href={href} {...(kind === 'web' ? { target: '_blank', rel: 'noreferrer' } : { download: fileName ?? true })}>{verb}</a>
        </Button>
      ) : onAction && <Button {...button}>{verb}</Button>)}
      {status === 'failed' && onRetry && <Button variant="secondary" aria-label={`重试 ${name}`} onClick={() => { retrying.current = true; onRetry() }}>重试</Button>}
    </Card>
  )
}
