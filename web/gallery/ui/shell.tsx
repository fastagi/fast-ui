import * as Dialog from '@radix-ui/react-dialog'
import { Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { cn } from '@/lib/utils'
import { modules, docs } from '../catalog'
import { setLook, themes, useLook } from '../look'
import { originals } from '../originals-index'
import { Link, usePath } from '../router'
import { screens } from '../screens'
import { SearchDialog } from './search'

export function Logo() {
  return (
    <svg aria-hidden width="24" height="24" viewBox="0 0 26 26" className="shrink-0">
      <path d="M2 13h22" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="13" cy="13" r="5.5" className="fill-[var(--fu-attention-dot)]" />
    </svg>
  )
}

function Nav({ path, onNavigate }: { path: string; onNavigate?: () => void }) {
  const row = (href: string, title: string) => (
    <Link key={href} href={href} onClick={onNavigate} aria-current={path === href ? 'page' : undefined} className={cn('flex min-h-8 items-center rounded-lg px-3 text-sm text-[var(--fu-ink-2)] hover:text-[var(--fu-ink)] pointer-coarse:min-h-11', path === href && 'bg-[var(--fu-soft)] font-medium text-[var(--fu-on-soft)]')}>
      {title}
    </Link>
  )
  return (
    <nav aria-label="组件" className="flex flex-col gap-5 pb-10">
      <div className="flex flex-col gap-0.5">{row('/', '全部组件')}{row('/originals', 'affectUI 原版')}</div>
      {screens.length > 0 && (
        <div className="flex flex-col gap-0.5">
          <div className="px-3 pb-1 text-[13px] font-semibold">业务页面</div>
          {screens.map((screen) => row(`/screens/${screen.slug}`, screen.title))}
        </div>
      )}
      {modules.map((module) => (
        <div key={module.id} className="flex flex-col gap-0.5">
          <div className="px-3 pb-1 text-[13px] font-semibold">{module.title}</div>
          {module.items.map((item) =>
            docs.has(item.slug) ? row(`/components/${item.slug}`, item.title) : <span key={item.slug} className="flex min-h-8 items-center px-3 text-sm text-[var(--fu-ink-3)]">{item.title}<span className="ml-auto text-[13px]">开发中</span></span>,
          )}
        </div>
      ))}
      <div className="flex flex-col gap-0.5">
        <div className="px-3 pb-1 text-[13px] font-semibold">affectUI 原版</div>
        {originals.map((item) => row(`/originals/${item.slug}`, item.title))}
      </div>
    </nav>
  )
}

export function LookSwitch() {
  const look = useLook()
  return (
    <div className="flex items-center gap-1">
      <div role="radiogroup" aria-label="主题色" className="flex items-center">
        {themes.map((theme) => (
          <label key={theme.id} title={theme.title} className="grid size-8 cursor-pointer place-items-center rounded-full has-focus-visible:outline-2 has-focus-visible:outline-[var(--fu-ink)]">
            <input type="radio" name="theme" className="sr-only" aria-label={theme.title} checked={look.theme === theme.id} onChange={() => setLook({ theme: theme.id })} />
            <span aria-hidden className={cn('size-4 rounded-full ring-offset-2 ring-offset-[var(--fu-bg)]', look.theme === theme.id && 'ring-2 ring-[var(--fu-ink)]')} style={{ background: theme.color }} />
          </label>
        ))}
      </div>
      <Button variant="ghost" size="icon" aria-label={look.dark ? '换成浅色' : '换成深色'} icon={look.dark ? <Sun aria-hidden className="size-4" /> : <Moon aria-hidden className="size-4" />} onClick={() => setLook({ dark: !look.dark })} />
    </div>
  )
}

export function Shell({ children, bare = false }: { children: ReactNode; bare?: boolean }) {
  const path = usePath()
  const [search, setSearch] = useState(false)
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearch(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const brand = (
    <Link href="/" className="flex items-center gap-2.5 text-[17px] font-semibold">
      <Logo />
      <span className="max-sm:sr-only">FastUI</span>
    </Link>
  )
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--fu-surface)] focus:p-3">跳到内容</a>
      <aside className="sticky top-0 hidden h-screen flex-col gap-4 bg-[var(--fu-side)] px-3 pt-5 lg:flex">
        <div className="px-3">{brand}</div>
        <button type="button" onClick={() => setSearch(true)} className="flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--fu-line)] bg-[var(--fu-surface)] px-3 text-sm text-[var(--fu-ink-3)]">
          <Search aria-hidden className="size-4" />
          搜索
          <kbd className="ml-auto font-[family-name:var(--fu-mono)] text-[13px]">⌘K</kbd>
        </button>
        <div className="-mx-3 min-h-0 flex-1 overflow-y-auto px-3"><Nav path={path} /></div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-[var(--fu-line)] bg-[var(--fu-bg)] px-4 lg:px-8">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="打开目录" icon={<Menu aria-hidden className="size-5" />} onClick={() => setMenu(true)} />
          <div className="lg:hidden">{brand}</div>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="搜索" icon={<Search aria-hidden className="size-4" />} onClick={() => setSearch(true)} />
            <LookSwitch />
          </div>
        </header>
        <main id="main" className={bare ? undefined : 'mx-auto max-w-[1180px] px-4 pb-24 pt-10 sm:px-8'}>{children}</main>
      </div>
      <SearchDialog open={search} onOpenChange={setSearch} />
      <Dialog.Root open={menu} onOpenChange={setMenu}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/30" />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 w-[280px] overflow-y-auto bg-[var(--fu-side)] p-3 text-[var(--fu-ink)]">
            <div className="mb-4 flex items-center justify-between pl-3">
              <Dialog.Title className="text-[17px] font-semibold">目录</Dialog.Title>
              <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="关闭目录" icon={<X aria-hidden className="size-5" />} /></Dialog.Close>
            </div>
            <Nav path={path} onNavigate={() => setMenu(false)} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
