import { lazy, Suspense, useEffect } from 'react'
import { AgentSpriteProvider } from '@/components/fastui/agent-sprite-provider'
import { useAvatars } from './product-avatars'
import { entries } from './catalog'
import { kit } from './kit-index'
import { pageAt, titleOf } from './pages'
import { Link, usePath, useKitCollection } from './router'
import { screens, screenComponent } from './screens'
import { Boundary } from './ui/boundary'
import { ComponentPage } from './ui/component-page'
import { GlassCollection } from './ui/glass'
import { Home } from './ui/home'
import { KitPage, KitHome } from './ui/kit-page'
import { Shell } from './ui/shell'
import { Start } from './ui/start'
import { useEnglish } from './locale'

// Static page generation renders synchronously. Keep the reference pages off the browser's entry path.
const Motion = import.meta.env.SSR ? (await import('./ui/motion')).Motion : lazy(() => import('./ui/motion').then(({ Motion }) => ({ default: Motion })))
const Mobile = import.meta.env.SSR ? (await import('./ui/mobile')).Mobile : lazy(() => import('./ui/mobile').then(({ Mobile }) => ({ default: Mobile })))
const Foundations = import.meta.env.SSR ? (await import('./ui/foundations')).Foundations : lazy(() => import('./ui/foundations').then(({ Foundations }) => ({ default: Foundations })))
const Themes = import.meta.env.SSR ? (await import('./ui/themes')).Themes : lazy(() => import('./ui/themes').then(({ Themes }) => ({ default: Themes })))
const Sprites = import.meta.env.SSR ? (await import('./ui/sprites')).Sprites : lazy(() => import('./ui/sprites').then(({ Sprites }) => ({ default: Sprites })))
const Icons = import.meta.env.SSR ? (await import('./ui/icons')).Icons : lazy(() => import('./ui/icons').then(({ Icons }) => ({ default: Icons })))
const Spec = import.meta.env.SSR ? (await import('./ui/spec')).Spec : lazy(() => import('./ui/spec').then(({ Spec }) => ({ default: Spec })))

export function App() {
  const avatars = useAvatars()
  return <AgentSpriteProvider {...avatars}><Gallery /></AgentSpriteProvider>
}

function Gallery() {
  const en = useEnglish()
  const loading = <div role="status" className="p-4 text-sm text-[var(--fu-ink-2)]">{en ? 'Loading…' : '加载中…'}</div>
  const path = usePath().replace(/(.)\/$/, '$1')
  const collection = useKitCollection()
  const [, kind, slug] = path.split('/')
  const entry = kind === 'components' ? entries.find((e) => e.slug === slug) : undefined
  const kitDoc = kind === 'kit' ? kit.find((o) => o.slug === slug) : undefined
  const screen = kind === 'screens' ? screens.find((s) => s.slug === slug) : undefined
  useEffect(() => {
    const page = pageAt(path)
    document.title = titleOf(page)
    document.querySelector('meta[name="description"]')?.setAttribute('content', page?.description ?? '')
  }, [path])
  if (screen) {
    const Page = screenComponent(screen)
    return <Shell bare><Boundary key={slug}><Suspense fallback={loading}><Page /></Suspense></Boundary></Shell>
  }
  return (
    <Shell>
      <Suspense fallback={loading}>
        {path === '/motion' || (path === '/' && collection === 'motion') ? <Motion /> : path === '/mobile' ? <Mobile /> : path === '/foundations' || path === '/foundations/colors' ? <Foundations colors={path.endsWith('/colors')} /> : path === '/' ? <Home /> : path === '/kit' ? <KitHome /> : path === '/glass' ? <GlassCollection /> : path === '/sprites' ? <Sprites /> : path === '/icons' ? <Icons /> : path === '/start' ? <Start /> : path === '/themes' ? <Themes /> : path === '/spec' ? <Spec /> : kitDoc ? <KitPage key={slug} doc={kitDoc} /> : entry?.doc ? <ComponentPage key={slug} entry={entry} doc={entry.doc} /> : (
          <><h1 className="text-[20px] font-medium">这里还没有内容</h1><p className="mt-2 text-[var(--fu-ink-2)]">组件可能还在开发，或者地址写错了。</p><Link href="/" className="mt-4 inline-block underline">看全部组件</Link></>
        )}
      </Suspense>
    </Shell>
  )
}
