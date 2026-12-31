'use client'

import { BookmarkAction, SlidingChoice } from '@/components/fastui/interaction'
import { NumberTicker } from '@/components/fastui/number-ticker'
import { MotionIcon } from '@/components/fastui/motion-icons'
import { Blocks, Check, CloudOff, Link2Off, Plus, Search, SearchX, X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { PageSection, type PageStateProps } from '@/components/blocks/app-frame'
import { Button } from '@/components/fastui/button'
import { Dialog } from '@/components/fastui/dialog'
import { EmptyState } from '@/components/fastui/empty-state'
import { Input } from '@/components/fastui/field'
import { Select } from '@/components/fastui/select'
import { Skeleton } from '@/components/fastui/skeleton'
import { ToastProvider, useToast } from '@/components/fastui/toast'
import { cn } from '@/lib/utils'

export interface Integration {
  id: string
  name: string
  icon: ReactNode
  description: string
  category: string
  permissions: readonly string[]
  connected: boolean
  keywords?: readonly string[]
  disconnectNote?: string
}

export interface IntegrationsPageProps extends PageStateProps {
  apps: readonly Integration[]
  /** Update apps on success. Reject to leave the confirmation open for retry. */
  onConnectionChange: (id: string, connected: boolean) => Promise<void> | void
  offline?: boolean
  notice?: ReactNode
  /** Optional personal favorites. Independent of account authorization. */
  favoriteIds?: readonly string[]
  onFavoriteChange?: (ids:string[])=>void
}

const scopes = [['all', '全部'], ['connected', '已连接'], ['available', '可连接']] as const
type Scope = typeof scopes[number][0]

function Directory({ apps, loading, error, onRetry, offline, notice, favoriteIds=[], onFavoriteChange, onConnectionChange }: IntegrationsPageProps) {
  const [scrolled, setScrolled] = useState(false)
  const [scope, setScope] = useState<Scope>('all')
  const [category, setCategory] = useState('')
  const [favoritesOnly,setFavoritesOnly]=useState(false)
  const [query, setQuery] = useState('')
  const [choice, setChoice] = useState<Integration>()
  const search = useRef<HTMLInputElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const toast = useToast()
  const categories = [...new Set(apps.map((app) => app.category))]
  const selected = categories.includes(category) ? category : ''
  const words = query.toLowerCase().trim().split(/\s+/)
  const matches = apps.filter((app) => {
    if (onFavoriteChange && favoritesOnly && !favoriteIds.includes(app.id)) return false
    if (selected && selected !== app.category) return false
    const text = [app.name, app.category, app.description, ...(app.keywords ?? [])].join(' ').toLowerCase()
    return words.every((word) => text.includes(word))
  })
  const connected = matches.filter((app) => app.connected)
  const lists = { all: matches, connected, available: matches.filter((app) => !app.connected) }
  const visible = lists[scope]
  const otherScope = scope === 'connected' ? 'available' : 'connected'
  const otherLabel = scope === 'connected' ? '切换到可连接' : '切换到已连接'
  const top = () => { if (scroll.current) scroll.current.scrollTop = 0 }
  const show = (next: Scope) => { setScope(next); top() }
  const switchScope = (next: Scope) => {
    show(next)
    search.current?.focus({ preventScroll: true })
  }
  const clear = () => { setFavoritesOnly(false); setQuery(''); setCategory(''); show('all'); search.current?.focus() }
  const change = async (item: Integration) => {
    const next = !item.connected
    if (offline || !apps.some((app) => app.id === item.id && app.connected === item.connected)) throw new Error('状态已变化')
    await onConnectionChange(item.id, next)
    toast.show({
      message: `${item.name} 已${next ? '连接' : '断开'}`,
      action: scope === 'all' ? undefined : {
        label: next ? '查看已连接' : '查看可连接',
        onClick: () => switchScope(next ? 'connected' : 'available'),
      },
    })
  }
  return (
    <div ref={scroll} onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 2)} className="@container h-full overflow-y-auto bg-[var(--fu-surface)] text-[length:var(--fu-text)] text-[var(--fu-ink)]">
      <div className="mx-auto max-w-[1120px] px-4 pb-12 @lg:px-8 @4xl:px-10">
        <header data-scrolled={scrolled} className="fu-integrations-head sticky top-0 z-10 [@media(max-height:520px)]:static bg-[var(--fu-surface)] pb-4 pt-5 @lg:pt-8 @4xl:pt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-[length:var(--fu-text-page)] font-medium leading-7 tracking-[-0.02em]">应用集成</h1>
            {notice}
          </div>
          <p className="mt-1.5 leading-5 text-[var(--fu-ink-2)]">{offline ? '当前离线，可以浏览应用。恢复网络后才能连接或断开。' : '连接团队工具，让助手读取资料、跟进任务。'}</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 @2xl:mt-8">
            <div className="fu-app-scopes">
              <SlidingChoice buttons label="连接状态" value={scope} onChange={(v)=>show(v as Scope)} items={scopes.map(([id,label])=>({
                id, accessibleName:loading||error?label:label+' '+lists[id].length,
                label:<>{label}{!loading&&!error&&<NumberTicker value={lists[id].length}/>}</>
              }))}/>
              {onFavoriteChange && !loading && !error && <BookmarkAction label="只看收藏" compact saved={favoritesOnly} onChange={(v)=>{setFavoritesOnly(v);top()}}/>}
            </div>
            <div className="flex w-full min-w-0 items-center gap-2 @2xl:w-auto">
              <div className="relative min-w-0 flex-1 @2xl:w-48 @4xl:w-60">
                <Search aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--fu-ink-3)]" />
                <Input ref={search} aria-label="搜索应用" value={query} placeholder="搜索应用或用途" className="fu-directory-control h-[var(--fu-h)] px-8"
                  onChange={(e) => { setQuery(e.target.value); top() }}
                  onKeyDown={(e) => { if (!e.nativeEvent.isComposing && e.key === 'Escape') { setQuery(''); top() } }} />
                {query && <button type="button" aria-label="清空搜索" className="absolute inset-y-0 right-0 grid w-8 cursor-pointer place-items-center text-[var(--fu-ink-2)]" onClick={() => { setQuery(''); top(); search.current?.focus() }}><X aria-hidden className="size-4" /></button>}
              </div>
              <Select aria-label="应用分类" className="fu-directory-control h-[var(--fu-h)] w-28 shrink-0" value={selected ? '#' + selected : 'all'}
                onValueChange={(v) => { setCategory(v === 'all' ? '' : v.slice(1)); top() }}
                options={[{ value: 'all', label: '全部分类' }, ...categories.map((name) => ({ value: '#' + name, label: name }))]} />
            </div>
          </div>
        </header>
        {loading ? (
          <div role="status" aria-label="正在加载应用" className="grid gap-6 py-6 @2xl:grid-cols-2">
            {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} avatar lines={2} delay={0} />)}
          </div>
        ) : error ? (
          <EmptyState icon={<CloudOff />} title="无法加载应用" description={error} action={onRetry && <Button variant="secondary" onClick={() => { search.current?.focus(); onRetry() }}>重试</Button>} />
        ) : !apps.length ? (
          <EmptyState icon={<Blocks />} title="暂无应用" description="管理员添加的应用会显示在这里。" />
        ) : !visible.length && matches.length ? (
          <EmptyState icon={<Blocks />} title={scope === 'connected' ? '当前范围内暂无已连接应用' : '当前范围内的应用都已连接'}
            description={scope === 'connected' ? `有 ${matches.length} 个应用可连接。` : `可前往已连接列表管理这 ${matches.length} 个应用。`}
            action={<Button variant="secondary" onClick={() => switchScope(otherScope)}>{otherLabel}</Button>} />
        ) : !visible.length ? (
          <EmptyState icon={<SearchX />} title="没有匹配的应用"
            description={query.trim() ? `试试其他关键词，或清除“${query.trim()}”和筛选条件。` : '调整筛选范围，查看其他应用。'}
            action={<Button variant="secondary" onClick={clear}>查看全部应用</Button>} />
        ) : (
          <div className="pb-2">
            <p className="sr-only" role="status">找到 {visible.length} 个应用</p>
            {categories.map((name) => {
              const rows = visible.filter((app) => app.category === name)
              if (!rows.length) return null
              return (
                <PageSection key={name} title={name} count={rows.length} className="mt-5 @2xl:mt-8 [&>h2]:mb-3 [&>h2>span]:text-[length:var(--fu-text-2)]">
                  <ul className="-mx-2.5 grid list-none gap-x-3 gap-y-0.5 p-0 @2xl:grid-cols-2">
                    {rows.map((app) => (
                      <li key={app.id} className="fu-integration-row flex min-w-0 items-center gap-3 rounded-[var(--fu-r-card)] px-2.5 py-2 transition-colors duration-[var(--fu-fast)] hover:bg-[var(--fu-bg)] focus-within:bg-[var(--fu-bg)]">
                        <span aria-hidden className="grid size-8 shrink-0 place-items-center">{app.icon}</span>
                        <div className="min-w-0 flex-1">
                          <h3 className="break-words font-medium leading-5">{app.name}</h3>
                          <p className="mt-0.5 break-words text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-3)]">{app.description}</p>
                        </div>
                        {onFavoriteChange&&<BookmarkAction compact label={'收藏 '+app.name} saved={favoriteIds.includes(app.id)} onChange={saved=>{
                          onFavoriteChange(saved?[...favoriteIds,app.id]:favoriteIds.filter(id=>id!==app.id))
                          if(!saved&&favoritesOnly)search.current?.focus({preventScroll:true})
                        }}/>}
                        <Button
                          size="icon"
                          variant={app.connected ? 'ghost' : 'secondary'}
                          aria-label={`${app.connected ? '断开' : '连接'} ${app.name}`}
                          data-connected={app.connected}
                          title={offline ? '恢复网络后可操作' : app.connected ? '已连接，点击断开' : `连接 ${app.name}`}
                          disabled={offline}
                          onClick={() => setChoice(app)}
                          className={cn(
                            'fu-connection size-7 text-[var(--fu-ink-2)] pointer-coarse:size-11',
                            !offline && (app.connected
                              ? 'group bg-[var(--fu-success-bg)] text-[var(--fu-success-fg)] hover:bg-[var(--fu-danger-bg)] hover:text-[var(--fu-danger-fg)]'
                              : 'hover:bg-[var(--fu-soft)] hover:text-[var(--fu-on-soft)]'),
                          )}
                        >
                          {app.connected ? <>
                            <MotionIcon name="check" play className="size-4 fu-connected-mark" />
                            <Link2Off aria-hidden className="fu-disconnect-mark size-4" />
                          </> : <Plus className="size-4" aria-hidden />}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </PageSection>
              )
            })}
          </div>
        )}
      </div>
      <Dialog open={!!choice} onOpenChange={(open) => { if (!open) setChoice(undefined) }}
        title={choice && <span className="flex items-center gap-3"><span aria-hidden>{choice.icon}</span>{choice.connected ? '断开' : '连接'} {choice.name}？</span>}
        description={choice?.connected ? choice.disconnectNote ?? '助手将无法再访问该应用，依赖它的自动化任务可能中断。' : '请检查助手将获得的访问范围。'}
        confirmLabel={choice?.connected ? '确认断开' : '确认连接'} confirmVariant={choice?.connected ? 'danger' : 'primary'}
        fallbackFocus={search} onConfirm={() => choice && change(choice)}
        errorText="操作未完成，连接状态没有改变。请检查网络后重试。">
        {choice && <>
          <p className="mb-2 text-[length:var(--fu-text-2)] text-[var(--fu-ink-2)]">{choice.connected ? '将撤销的权限' : '申请的权限'}</p>
          <ul className="grid gap-2 rounded-[var(--fu-r-control)] bg-[var(--fu-bg)] p-3 text-[length:var(--fu-text)]">
            {choice.permissions.map((permission) => <li key={permission} className="flex items-center gap-2"><Check aria-hidden className="size-4 text-[var(--fu-ink-2)]" />{permission}</li>)}
          </ul>
          {notice && <div className="mt-3">{notice}</div>}
        </>}
      </Dialog>
    </div>
  )
}

export function IntegrationsPage(props: IntegrationsPageProps) {
  return <ToastProvider><Directory {...props} /></ToastProvider>
}
