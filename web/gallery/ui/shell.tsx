import { mount } from '../mount'
import { setLanguage, useEnglish, translate, displayName } from '../locale'
import { controlSpecs } from '../control-spec'
import * as Dialog from '@radix-ui/react-dialog'
import { Activity, Smartphone, Layers, SwatchBook, Smile, BookOpen, Boxes, ChevronDown, Droplets, GalleryVerticalEnd, Shapes, Palette, Ruler, SlidersHorizontal, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { cn } from '@/lib/utils'
import { modules, docs, entries } from '../catalog'
import { setLook, themes, useLook } from '../look'
import { kitGroups } from '../kit-groups'
import { pageAt } from '../pages'
import { Link, usePath, useScreenPreview } from '../router'
import { screens } from '../screens'
import { defaults, isCustomized } from '../theme-design'
import { ThemePanel } from './theme-panel'
import { SearchDialog } from './search'
import { Logo } from './logo'
import { screenIcons } from '../navigation-icons'

function NavGroup({ title, children, active, folded }: { folded?: boolean; title: string; children: ReactNode; active?: string }) {
  const en = useEnglish()
  const id = useId()
  const [expanded, setExpanded] = useState(!folded || !!active)
  useEffect(() => { if (active) setExpanded(true) }, [active])
  return (
    <div>
      <button type="button" className="nav-heading" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
        {en ? translate(title) : title}<ChevronDown size={13} aria-hidden />
      </button>
      <div id={id} hidden={!expanded}>{children}</div>
    </div>
  )
}

const guideGroups = [
  { label: '控件交互', links: [
    ['button-states', '按钮状态'], ['action-cases', '场景搭配'], ...controlSpecs.map(({ kind, title }) => [kind + '-states', title + '状态']),
  ] },
  { label: '尺寸与配色', links: [
    ['pixels', '按钮标尺'], ['line-weights', '线条与像素'],
    ['brand', '品牌标识'], ['materials', '表面材质'], ['motion-examples', '动效试验台'],
    ['palette', '基础配色'], ['tones', '状态色'],
  ] },
  { label: '使用规范', links: [
    ['principles', '原则'], ['buttons', '按钮选型'],
    ['heights', '高度'], ['radius', '圆角'], ['spacing', '间距'], ['type', '文字'],
    ['colors', '颜色变量'], ['shadows', '阴影和描边'], ['icons', '图标'], ['motion', '动效'], ['never', '使用限制'],
  ] },
]
const guideLinks = guideGroups.flatMap(({ links }) => links)

function GuideLinks({ onNavigate }: { onNavigate?: () => void }) {
  const en = useEnglish()
  const [active, setActive] = useState('button-states')
  useEffect(() => {
    const update = () => {
      // The reference page is loaded on demand, after its navigation can already be visible.
      const sections = guideLinks.map(([id]) => document.getElementById(id))
      if (!sections[0]) return
      const current = sections.filter((section) => section && section.getBoundingClientRect().top <= 130).at(-1)
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      setActive(atEnd ? 'never' : current?.id ?? 'button-states')
    }
    update()
    const observer = new ResizeObserver(update)
    const main = document.getElementById('main')
    if (main) observer.observe(main)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
    }
  }, [])
  return (
    <div className="guide-index">
      {guideGroups.map(({ label, links }) => (
        <NavGroup key={label} title={label} active={links.find(([id]) => id === active)?.[0]}>
          {links.map(([id, title]) => (
            <a key={id} href={`#${id}`} className="fu-nav-item nav-child" aria-current={active === id ? 'location' : undefined}
              onClick={onNavigate}>{en ? translate(title) : title}</a>
          ))}
        </NavGroup>
      ))}
    </div>
  )
}

function Nav({ path, onNavigate }: { path: string; onNavigate?: () => void }) {
  const en = useEnglish()
  const inKit = path === '/kit' || path.startsWith('/kit/')
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    const current = nav.current?.querySelector<HTMLElement>('[aria-current=page]')
    const pane = nav.current?.parentElement
    if (!current || !pane || onNavigate) return
    const reveal = () => {
      if (!current.getClientRects().length) return
      if (path === '/' || path === '/kit') {
        pane.scrollTop = 0
        return
      }
      const box = current.getBoundingClientRect()
      const frame = pane.getBoundingClientRect()
      // Keep navigation local to its own scroll area, including after a breakpoint change.
      if (box.top < frame.top || box.bottom > frame.bottom) {
        pane.scrollTop += box.top - frame.top - frame.height * 0.4
      }
    }
    const observer = new ResizeObserver(reveal)
    observer.observe(pane)
    observer.observe(current)
    return () => observer.disconnect()
  }, [path, onNavigate])
  const row = (href: string, title: string, Icon?: typeof Boxes) => (
    <Link key={href} href={href} onClick={onNavigate} aria-current={path === href ? 'page' : undefined}
      className={cn('fu-nav-item', !Icon && 'nav-child')}>
      {Icon && <Icon aria-hidden />}{en ? translate(title) : title}
    </Link>
  )
  return (
    <nav ref={nav} aria-label={en ? 'Components' : '组件'} className="gallery-links">
      <div>
        {row('/', '全部组件', Boxes)}
        {row('/kit', '通用组件', GalleryVerticalEnd)}
        {row('/motion', '交互动效', Activity)}
        {row('/mobile', '移动端', Smartphone)}
        {row('/foundations', '设计基础', Layers)}
        {row('/foundations/colors', '颜色系统', SwatchBook)}
        {row('/icons', '图标库', Shapes)}
        {row('/glass', '玻璃组件', Droplets)}
        {row('/sprites', '精灵', Smile)}
        {row('/start', '开始使用', BookOpen)}
        {row('/themes', '主题示例', Palette)}
        {row('/spec', '设计规范', Ruler)}
      </div>
      {path === '/spec' && <GuideLinks onNavigate={onNavigate} />}
      {path === '/glass' && <NavGroup title={en ? 'Components' : '玻璃系列'}>
        {modules.find((group) => group.id === 'glass')?.items.map((item) => row(`/components/${item.slug}`, en ? displayName(item.name) : item.title))}
      </NavGroup>}
      {path === '/motion' && modules.filter(group => group.motion).map(group => (
        <NavGroup key={group.id} title={group.id === 'interaction' ? (en ? 'Action feedback' : '操作反馈') : group.title}>
          {group.items.map(item => row('/components/' + item.slug, en ? displayName(item.name) : item.title))}
        </NavGroup>
      ))}
      {!inKit && path !== '/motion' && screens.length > 0 && (
        <NavGroup title="业务页面" active={path.startsWith('/screens/') ? path : undefined}>
          {screens.map((screen) => row(`/screens/${screen.slug}`, screen.title, screenIcons[screen.slug]))}
        </NavGroup>
      )}
      {path === '/spec' || path === '/motion' || path === '/glass' ? null : inKit ? kitGroups.map((group) => (
        <NavGroup key={group.title} title={group.title} active={group.items.find((item) => path === `/kit/${item.slug}`)?.slug}>
          {group.items.map((item) => row(`/kit/${item.slug}`, en ? displayName(item.name) : item.title))}
        </NavGroup>
      )) : modules.map((module) => (
        <NavGroup folded={module.extended} key={module.id} title={module.title} active={module.items.find((item) => path === `/components/${item.slug}`)?.slug}>
          {module.items.filter((item) => docs.has(item.slug)).map((item) => row(`/components/${item.slug}`, en ? displayName(item.name) : item.title))}
        </NavGroup>
      ))}
    </nav>
  )
}

function LookSwitch({ dock, open, onToggle }: { dock: boolean; open: boolean; onToggle: () => void }) {
  const look = useLook()
  const path = usePath().replace(/(.)\/$/, '$1')
  const en = useEnglish()
  const customized = isCustomized(look) || look.material !== defaults.material
  return (
    <div className="flex items-center gap-1">
      <div role="radiogroup" aria-label={en ? 'Presets' : '主题色'} className="preset-picker flex items-center rounded-[10px] bg-[var(--fu-fill)] p-1">
        {themes.map((theme) => (
          <label key={theme.id} title={en ? translate(theme.title) : theme.title} className="flex size-7 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] text-[13px] text-[var(--fu-ink-2)] has-checked:bg-[var(--fu-surface)] has-checked:text-[var(--fu-ink)] has-checked:[box-shadow:var(--fu-shadow)] has-focus-visible:outline-2 has-focus-visible:outline-[var(--fu-focus)] sm:w-auto sm:px-2.5 pointer-coarse:size-11 pointer-coarse:sm:w-auto">
            <input type="radio" name="theme" className="sr-only" aria-label={en ? translate(theme.title) : theme.title} checked={!isCustomized(look) && look.theme === theme.id} onChange={() => setLook({ theme: theme.id })} />
            <span aria-hidden className="size-3 rounded-full" style={{ background: look.dark ? theme.darkColor : theme.color }} />
            <span className="hidden sm:inline">{en ? translate(theme.title) : theme.title}</span>
          </label>
        ))}
      </div>
      {dock ? (
        <button id="theme-toggle" type="button" aria-label={en ? 'Customize' : '主题设计器'} aria-controls="library-theme" aria-expanded={open}
          title={open ? '收起主题设计器' : '展开主题设计器'} onClick={onToggle}
          className="ml-1 inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-2 rounded-lg text-[13px] text-[var(--fu-ink-2)] hover:bg-[var(--fu-fill)] aria-expanded:bg-[var(--fu-soft)] aria-expanded:text-[var(--fu-on-soft)] sm:px-3">
          <SlidersHorizontal size={16} aria-hidden /><span className="hidden sm:inline">{en ? 'Customize' : '主题设计器'}</span>
        </button>
      ) : (
        <>
          <button type="button" aria-label={en ? 'Customize' : '调整主题'} title="调整主题" popoverTarget="quick-theme" className={cn('grid size-8 cursor-pointer place-items-center rounded-lg hover:bg-[var(--fu-fill)]', customized && 'bg-[var(--fu-soft)] text-[var(--fu-on-soft)]', path === '/themes' && 'min-[900px]:hidden')}>
            <SlidersHorizontal size={16} />
          </button>
          <div id="quick-theme" popover="auto" className="quick-theme" key={path}><ThemePanel /></div>
        </>
      )}
      <Button variant="ghost" size="icon" aria-label={en ? look.dark ? 'Light mode' : 'Dark mode' : look.dark ? '换成浅色' : '换成深色'} icon={look.dark ? <Sun aria-hidden className="size-4" /> : <Moon aria-hidden className="size-4" />} onClick={() => setLook({ dark: !look.dark })} />
    </div>
  )
}

const dockKey = 'fastui-theme-dock'

function useThemeDock() {
  const [open, setOpen] = useState(false)
  const anchor = useRef<{ node: HTMLElement; top: number } | null>(null)
  useEffect(() => {
    const wide = matchMedia('(min-width: 900px)')
    const restore = () => {
      // Reserve room for three readable columns unless the visitor has chosen a layout.
      let expanded = matchMedia('(min-width: 1440px)').matches
      try {
        const preference = localStorage.getItem(dockKey)
        if (preference) expanded = preference === 'open'
      } catch { /* use desktop default */ }
      setOpen(wide.matches && expanded)
    }
    restore()
    const roomy = matchMedia('(min-width: 1440px)')
    wide.addEventListener('change', restore)
    roomy.addEventListener('change', restore)
    return () => {
      wide.removeEventListener('change', restore)
      roomy.removeEventListener('change', restore)
    }
  }, [])
  useLayoutEffect(() => {
    const saved = anchor.current
    if (!saved) return
    if (!saved.node.isConnected) return
    window.scrollBy(0, saved.node.getBoundingClientRect().top - saved.top)
    saved.top = saved.node.getBoundingClientRect().top
  }, [open])
  const toggle = () => {
    if (matchMedia('(min-width: 900px)').matches) {
      // Changing the number of columns should keep the reader near the same component.
      const previous = anchor.current
      if (window.scrollY < 160) anchor.current = null
      else if (!previous?.node.isConnected || Math.abs(previous.node.getBoundingClientRect().top - previous.top) > 1) {
        const edge = document.querySelector('.library-toolbar')?.getBoundingClientRect().bottom ?? 64
        const previews = document.querySelectorAll<HTMLElement>('#main > ul > li > [inert]')
        const node = Array.from(previews).find((el) => {
          const box = el.getBoundingClientRect()
          return box.bottom - box.height / 2 > edge
        })
        anchor.current = node ? { node, top: node.getBoundingClientRect().top } : null
      }
      try { localStorage.setItem(dockKey, open ? 'closed' : 'open') } catch { /* session only */ }
    } else if (!open && window.scrollY < 120) {
      document.querySelector('#main > ul')?.scrollIntoView({ block: 'start' })
    }
    setOpen(!open)
    if (open) document.getElementById('theme-toggle')?.focus({ preventScroll: true })
  }
  return { open, toggle }
}

function LanguageButton() {
  const en = useEnglish()
  return <button type="button" className="locale-button" title={en ? '切换到中文' : 'Switch to English'}
    onClick={() => setLanguage(en ? 'zh-CN' : 'en')}>{en ? '中文' : 'EN'}</button>
}

export function Shell({ children, bare = false }: { children: ReactNode; bare?: boolean }) {
  const path = usePath().replace(/(.)\/$/, '$1')
  const en = useEnglish()
  const preview = useScreenPreview()
  const currentPage = pageAt(path)
  const isComponent = path.startsWith('/components/') || path.startsWith('/kit/')
  const pageTitle = currentPage?.title ?? ''
  const breadcrumb = isComponent
    ? en ? displayName(pageTitle.split(' ').at(-1) ?? '') : pageTitle.split(' ')[0]
    : en ? translate(path === '/' ? '全部组件' : pageTitle.replace(/页面$/, '')) : path === '/' ? '全部组件' : pageTitle
  const motionDetail = isComponent && entries.some(item => item.module.motion && path === '/components/' + item.slug)
  const library = motionDetail || path === '/motion' || path === '/' || path === '/kit' || path.startsWith('/foundations')
  const dock = useThemeDock()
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
  const brand = mount ? (
    <a href="/" title={en ? 'Back to FastUI' : '返回官网'} className="flex items-center gap-2 text-base font-semibold">
      <Logo /><span className="max-sm:sr-only">FastUI</span>
    </a>
  ) : (
    <Link href="/" aria-label="FastUI" className="flex items-center gap-2 text-[16px] font-medium tracking-tight [&>img]:size-5">
      <Logo />
      <span className="max-sm:sr-only">FastUI</span>
    </Link>
  )
  return (
    <div className={bare && preview ? 'screen-preview' : 'min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:bg-[var(--fu-bg)]'}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--fu-surface)] focus:p-3">跳到内容</a>
      <aside className="sticky top-0 hidden h-screen z-[32] flex-col gap-3 bg-[var(--fu-nav)] px-3 pt-3.5 lg:flex">
        <div className="flex items-center justify-between pl-1.5">{brand}<LanguageButton /></div>
        <button type="button" onClick={() => setSearch(true)} className="flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[var(--fu-line)] bg-[var(--fu-surface)] px-2.5 text-[13px] text-[var(--fu-ink-3)] transition-colors hover:border-[var(--fu-edge-hover)]">
          <Search aria-hidden className="size-3.5" />
          {en ? 'Search' : '搜索组件'}
          <kbd className="ml-auto rounded border border-[var(--fu-line)] px-1 font-mono text-[11px] leading-4">⌘K</kbd>
        </button>
        <div className="gallery-nav -mx-3 min-h-0 flex-1 overflow-y-auto px-3"><Nav path={path} /></div>
      </aside>
      <div className={cn('min-w-0 bg-[var(--fu-surface)]', library && 'library-shell')}>
        <header className="sticky top-0 z-30 flex min-h-16 items-center gap-2 fu-material px-4 sm:px-8">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label={en ? 'Open navigation' : '打开目录'} icon={<Menu aria-hidden className="size-5" />} onClick={() => setMenu(true)} />
          <div className="lg:hidden">{brand}</div>
          <div className="hidden items-center gap-3 text-[13px] text-[var(--fu-ink-2)] lg:flex">
            <Link href="/" className="hover:text-[var(--fu-primary)]">{en ? 'Library' : '组件库'}</Link>
            {isComponent && currentPage?.group && <>
              <span aria-hidden className="text-[var(--fu-meter)]">/</span>
              <Link href={motionDetail ? '/motion' : path.startsWith('/kit/') ? '/kit' : path.startsWith('/components/glass-') ? '/glass' : '/'} className="hover:text-[var(--fu-primary)]">{en ? translate(currentPage.group) : currentPage.group}</Link>
            </>}
            <span aria-hidden className="text-[var(--fu-meter)]">/</span>
            <span className="font-medium text-[var(--fu-ink)]">{breadcrumb}</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-[13px] text-[var(--fu-ink-2)] md:inline">{en ? 'Presets' : '预设'}</span>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label={en ? 'Search' : '搜索'} icon={<Search aria-hidden className="size-4" />} onClick={() => setSearch(true)} />
            <LookSwitch dock={library} open={dock.open} onToggle={dock.toggle} />
          </div>
        </header>
        <div className={cn(library && 'library-layout', library && dock.open && 'with-designer')}>
          {library && (
            <aside id="library-theme" hidden={!dock.open} aria-label="主题设计工具" className="library-dock"
              onKeyDown={(event) => { if (event.key === 'Escape') dock.toggle() }}>
              <ThemePanel onCollapse={dock.toggle} />
            </aside>
          )}
          <main id="main" className={bare ? undefined : path === '/themes' ? 'mx-auto max-w-[1400px] px-4 py-6 sm:px-7' : 'mx-auto w-full min-w-0 max-w-[1180px] px-4 pb-24 pt-7 sm:px-8 sm:pt-10'}>{children}</main>
        </div>
      </div>
      <SearchDialog open={search} onOpenChange={setSearch} />
      <Dialog.Root open={menu} onOpenChange={setMenu}>
        <Dialog.Portal>
          <Dialog.Overlay className="fu-veil fixed inset-0 z-40 bg-[var(--fu-veil)]" />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 w-[280px] overflow-y-auto bg-[var(--fu-nav)] p-3 text-[var(--fu-ink)]">
            <div className="mb-4 flex items-center justify-between pl-3">
              <Dialog.Title className="text-[17px] font-semibold">{en ? 'Browse' : '目录'}</Dialog.Title><LanguageButton />
              <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label={en ? 'Close navigation' : '关闭目录'} icon={<X aria-hidden className="size-5" />} /></Dialog.Close>
            </div>
            <Nav path={path} onNavigate={() => setMenu(false)} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
