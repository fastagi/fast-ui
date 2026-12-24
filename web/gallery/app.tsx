import { useEffect } from 'react'
import { entries } from './catalog'
import { kit } from './kit-index'
import { pageAt, titleOf } from './pages'
import { Link, usePath } from './router'
import { screens } from './screens'
import { Boundary } from './ui/boundary'
import { ComponentPage } from './ui/component-page'
import { Home } from './ui/home'
import { KitPage, KitHome } from './ui/kit-page'
import { Shell } from './ui/shell'
import { Spec } from './ui/spec'
import { Start } from './ui/start'
import { Themes } from './ui/themes'

export function App() {
  const path = usePath().replace(/(.)\/$/, '$1')
  const [, kind, slug] = path.split('/')
  const entry = kind === 'components' ? entries.find((e) => e.slug === slug) : undefined
  const kitDoc = kind === 'kit' ? kit.find((o) => o.slug === slug) : undefined
  const screen = kind === 'screens' ? screens.find((s) => s.slug === slug) : undefined
  useEffect(() => {
    const page = pageAt(path)
    document.title = titleOf(page)
    document.querySelector('meta[name="description"]')?.setAttribute('content', page?.description ?? '')
  }, [path])
  if (screen) return <Shell bare><Boundary key={slug}><screen.Component /></Boundary></Shell>
  return (
    <Shell>
      {path === '/' ? <Home /> : path === '/kit' ? <KitHome /> : path === '/start' ? <Start /> : path === '/themes' ? <Themes /> : path === '/spec' ? <Spec /> : kitDoc ? <KitPage key={slug} doc={kitDoc} /> : entry?.doc ? <ComponentPage key={slug} entry={entry} doc={entry.doc} /> : (
        <><h1 className="text-[20px] font-medium">这里还没有内容</h1><p className="mt-2 text-[var(--fu-ink-2)]">组件可能还在开发，或者地址写错了。</p><Link href="/" className="mt-4 inline-block underline">看全部组件</Link></>
      )}
    </Shell>
  )
}
