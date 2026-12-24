import { CloudOff, RotateCw } from 'lucide-react'
import type { ComponentProps, MouseEvent, ReactNode } from 'react'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { Button } from '@/components/fastui/button'
import { EmptyState } from '@/components/fastui/empty-state'
import { Skeleton } from '@/components/fastui/skeleton'
import { StatusDot, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export interface FrameNavItem {
  id: string
  label: string
  href: string
  icon: ReactNode
  /** Things waiting for a person. Zero is not shown. */
  count?: number
}
export interface FrameTeamMember {
  name: string
  tone: Tone
  /** Read by screen readers, because the dot alone is only a color. */
  status: string
}

export interface AppFrameProps extends ComponentProps<'div'> {
  brand: ReactNode
  nav: readonly FrameNavItem[]
  current: string
  /** For a client router. Without it the links navigate normally. */
  onNavigate?: (item: FrameNavItem) => void
  team?: readonly FrameTeamMember[]
  /** Shown above the page while there is no connection. Say how old the content is. */
  offline?: ReactNode
}

/** Fills its parent. Give the parent a height, usually 100dvh. */
export function AppFrame({ brand, nav, current, onNavigate, team, offline, className, children, ...props }: AppFrameProps) {
  const go = (item: FrameNavItem) => (event: MouseEvent) => {
    if (!onNavigate || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    onNavigate(item)
  }
  return (
    <div className={cn('flex h-full min-h-0 flex-col bg-[var(--fu-bg)] text-[var(--fu-ink)] md:flex-row', className)} {...props}>
      <div className="hidden w-[208px] shrink-0 flex-col gap-1 overflow-y-auto bg-[var(--fu-side)] px-2.5 py-4 md:flex">
        <div className="px-3 pb-3.5 text-[length:var(--fu-text)] font-medium leading-5">{brand}</div>
        <nav aria-label="主导航" className="flex flex-col gap-px">
          {nav.map((item) => (
            <a key={item.id} href={item.href} onClick={go(item)} aria-current={item.id === current ? 'page' : undefined} className={cn('flex min-h-[calc(var(--fu-h)+4px)] items-center gap-2.5 rounded-[var(--fu-r-control)] px-3 text-[length:var(--fu-text)] transition-colors motion-reduce:transition-none hover:bg-[var(--fu-fill)] pointer-coarse:min-h-11 [&_svg]:size-4', item.id === current && 'bg-[var(--fu-soft)] font-medium text-[var(--fu-on-soft)] hover:bg-[var(--fu-soft)]')}>
              {item.icon}
              {item.label}
              {!!item.count && <Count n={item.count} className="ml-auto" />}
            </a>
          ))}
        </nav>
        {!!team?.length && (
          <section aria-label="团队" className="pt-4">
            <h2 className="m-0 px-3 pb-1 text-[length:var(--fu-text-2)] font-normal leading-5 text-[var(--fu-ink-2)]">团队</h2>
            {team.map((member) => (
              <div key={member.name} className="flex min-h-8 items-center gap-2 px-3 text-[length:var(--fu-text)]">
                <AgentAvatar name={member.name} size={20} />
                <span className="min-w-0 truncate">{member.name}</span>
                <StatusDot tone={member.tone} label={member.status} className="ml-auto" />
              </div>
            ))}
          </section>
        )}
      </div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {offline && (
          <div role="status" className="flex shrink-0 items-center gap-2 bg-[var(--fu-warning-bg)] px-4 py-2.5 text-[length:var(--fu-text)] leading-5 text-[var(--fu-warning-fg)] md:px-8">
            <CloudOff aria-hidden className="size-4 shrink-0" />
            {offline}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
      <nav aria-label="主导航" className="grid shrink-0 auto-cols-fr grid-flow-col border-t border-[var(--fu-line)] bg-[var(--fu-surface)] pb-[env(safe-area-inset-bottom)] md:hidden">
        {nav.map((item) => (
          <a key={item.id} href={item.href} onClick={go(item)} aria-current={item.id === current ? 'page' : undefined} className={cn('relative flex min-h-14 flex-col items-center justify-center gap-1 text-[length:var(--fu-text)] leading-[18px] text-[var(--fu-ink-2)] [&_svg]:size-5', item.id === current && 'font-medium text-[var(--fu-ink)]')}>
            {item.icon}
            {item.label}
            {!!item.count && <Count n={item.count} className="absolute left-1/2 top-1 ml-1.5" />}
          </a>
        ))}
      </nav>
    </div>
  )
}

function Count({ n, className }: { n: number; className?: string }) {
  return <span className={cn('grid h-5 min-w-5 place-items-center rounded-full bg-[var(--fu-attention-bg)] px-1 text-[length:var(--fu-text-2)] font-medium tabular-nums leading-none text-[var(--fu-attention-fg)]', className)}>{n > 99 ? '99+' : n}</span>
}

/** What every page needs besides its data. */
export interface PageStateProps {
  /** First load only. Keep the old content on screen while refreshing. */
  loading?: boolean
  /** Why the page could not load. */
  error?: ReactNode
  onRetry?: () => void
}

export interface PageProps extends PageStateProps {
  title: string
  action?: ReactNode
  className?: string
  children: ReactNode
}

/** Title row plus the loading and error states, so each page only writes its content. */
export function Page({ title, action, loading, error, onRetry, className, children }: PageProps) {
  return (
    <div className={cn('mx-auto max-w-[920px] px-4 pb-12 pt-6 md:px-8 md:pt-8', className)}>
      <div className="mb-5 flex min-h-8 items-center gap-3">
        <h1 className="m-0 text-[length:var(--fu-text-page)] font-medium leading-7 tracking-[-0.01em]">{title}</h1>
        {!loading && !error && action && <div className="ml-auto">{action}</div>}
      </div>
      {loading ? (
        <div className="flex flex-col gap-8"><Skeleton lines={3} /><Skeleton avatar lines={2} /><Skeleton avatar lines={2} /></div>
      ) : error ? (
        <EmptyState
          icon={<CloudOff aria-hidden />}
          title="没加载出来"
          description={error}
          action={onRetry && <Button variant="secondary" icon={<RotateCw aria-hidden className="size-4" />} onClick={onRetry}>重试</Button>}
        />
      ) : children}
    </div>
  )
}

export function PageSection({ title, count, tone, children, className }: { title: string; count?: number; tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <section className={cn('mt-7 first:mt-0', className)}>
      <h2 className="m-0 mb-2.5 flex items-center gap-2 text-[length:var(--fu-text)] font-medium leading-5">
        {tone && <StatusDot tone={tone} pulse={false} />}
        {title}
        {count !== undefined && <span className="font-normal tabular-nums text-[var(--fu-ink-3)]">{count}</span>}
      </h2>
      {children}
    </section>
  )
}
