import '@fontsource-variable/inter'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/noto-sans-sc'
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './gallery.css'
import { entries } from './catalog'
import { originals } from './originals-index'
import { Link, usePath } from './router'
import { screens } from './screens'
import { Boundary } from './ui/boundary'
import { ComponentPage } from './ui/component-page'
import { Home } from './ui/home'
import { OriginalPage, OriginalsHome } from './ui/original-page'
import { Shell } from './ui/shell'

function App() {
  const path = usePath()
  const [, kind, slug] = path.split('/')
  const entry = kind === 'components' ? entries.find((e) => e.slug === slug) : undefined
  const original = kind === 'originals' ? originals.find((o) => o.slug === slug) : undefined
  const screen = kind === 'screens' ? screens.find((s) => s.slug === slug) : undefined
  useEffect(() => {
    document.title = `${entry?.title ?? original?.title ?? screen?.title ?? 'agent 工作的界面组件'}，FastUI`
  }, [entry, original, screen])
  if (screen) return <Shell bare><Boundary key={slug}><screen.Component /></Boundary></Shell>
  return (
    <Shell>
      {path === '/' ? <Home /> : path === '/originals' ? <OriginalsHome /> : original ? <OriginalPage key={slug} doc={original} /> : entry?.doc ? <ComponentPage key={slug} entry={entry} doc={entry.doc} /> : (
        <><h1 className="text-[28px] font-semibold">这里还没有内容</h1><p className="mt-2 text-[var(--fu-ink-2)]">组件可能还在开发，或者地址写错了。</p><Link href="/" className="mt-4 inline-block underline">看全部组件</Link></>
      )}
    </Shell>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
