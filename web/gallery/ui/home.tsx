import { useEnglish, translate, type Locale } from '../locale'
import { Search, X } from 'lucide-react'
import { Fragment, useRef, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { LibraryFilters } from './library-filters'
import type { Entry } from '../catalog'
import { findComponents, library } from '../library'
import { KitLibraryCard } from './kit-page'
import { live } from '../live'
import { exampleItems, exampleOf, installCommand, type Manager } from '../site'
import { agentRule, llms } from '../pages'
import { Link, navigate, useKitCollection } from '../router'
import { ForAI } from './for-ai'
import { useManager } from './install'
import { LibraryCard } from './library-card'

const matches = (kind: string, entry: typeof library[number]) => kind === 'all' || entry.kind === kind
const scopes = [['all', '全部'], ['agent', 'Agent'], ['extensions', '扩展'], ['motion', '动效'], ['kit', '通用'], ['glass', '玻璃']] as const

/** Ready to paste: how to install it, then a working example. */
const usage = ({ doc }: Entry, manager: Manager, locale: Locale) => {
  const example = exampleOf(doc!, locale)
  return `// ${installCommand(exampleItems(doc!.source, example), manager)}\n\n${example}\n`
}

export function Home() {
  const en = useEnglish()
  const locale = en ? 'en' : 'zh-CN'
  const collection = useKitCollection()
  const pick = scopes.find(([id]) => id === collection)?.[0] ?? 'all'
  const setPick = (id: string) => navigate(id === 'motion' ? '/motion' : id === 'all' ? '/' : '/?collection=' + id)
  const manager = useManager()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const results = useRef<HTMLUListElement>(null)
  const hits = findComponents(query)
  const groups = [...new Set(library.filter((entry) => matches(pick, entry)).map((entry) => entry.group))]
  const visible = hits.filter((entry) => matches(pick, entry) && (!category || category === entry.group))
  const counts = new Map<string, number>()
  for (const row of visible) counts.set(row.group, (counts.get(row.group) ?? 0) + 1)
  const filters = scopes.map(([id, title]) => ({
    id, title, count: id === pick ? visible.length : hits.filter((entry) => matches(id, entry)).length,
  }))
  const backToResults = () => {
    const grid = results.current
    if (grid && grid.getBoundingClientRect().top < 120) grid.scrollIntoView({ block: 'start' })
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="gallery-title">{pick === 'extensions' ? (en ? 'FastUI extensions' : '扩展组件') : en ? 'Component library' : '组件库'}</h1>
          <p className="mt-1.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">{pick === 'extensions' ? (en ? 'Adjust the theme, then open a component to try it or copy its source.' : '用主题设计器对比样式，打开组件试用交互、复制源码。') : en ? 'Explore agent workflows and UI controls. Open a preview to try it or copy the code.' : '试用组件、调整主题，复制代码或截图发给 Agent。'}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="primary"><Link href="/start">{en ? 'Get started' : '开始使用'}</Link></Button>
          <ForAI path="/" markdown={llms} prompt={agentRule} />
        </div>
      </div>
      <section aria-label={en ? 'Browse components' : '浏览组件'} className="library-toolbar">
        <LibraryFilters inline filters={filters} pick={pick} onChange={(id) => { setPick(id); setCategory(''); backToResults() }} />
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <select aria-label={en ? 'Category' : '组件分类'} value={category} onChange={(e) => { setCategory(e.target.value); backToResults() }}
            className="h-8 cursor-pointer rounded-lg bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)] px-2 text-[13px] text-[var(--fu-ink-2)]">
            <option value="">{en ? 'All categories' : '全部分类'}</option>
            {groups.map((title) => <option key={title} value={title}>{en ? translate(title) : title}</option>)}
          </select>
          <div className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)] px-2.5 text-[var(--fu-ink-3)] focus-within:ring-1 focus-within:ring-[var(--fu-focus)]">
            <Search size={14} aria-hidden />
            <input ref={search} aria-label={en ? 'Filter components' : '筛选组件'} placeholder={en ? 'Name or purpose' : '名称或用途'} value={query} onChange={(e) => { setQuery(e.target.value); backToResults() }}
              className="w-28 min-w-0 flex-1 bg-transparent text-[13px] text-[var(--fu-ink)] outline-none" />
            {query && <button aria-label={en ? 'Clear search' : '清空搜索'} type="button" className="cursor-pointer" onClick={() => { setQuery(''); search.current?.focus(); backToResults() }}><X size={14} /></button>}
          </div>
        </div>
      </section>
      {!visible.length && (
        <div className="grid justify-items-center gap-3 py-12 text-sm text-[var(--fu-ink-2)]">
          <p role="status">{en ? 'No components match your filters.' : '当前范围没有匹配的组件'}</p>
          <Button variant="secondary" onClick={() => { setQuery(''); setCategory(''); setPick('all'); search.current?.focus() }}>{en ? 'Clear filters' : '清除筛选'}</Button>
        </div>
      )}
      <ul ref={results} className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-x-4 gap-y-5 p-0">
        {visible.map((row, i) => {
          const groupStart = !query.trim() && !category && row.group !== visible[i - 1]?.group
          const entry = row.item
          const Live = row.kind === 'agent' ? live[entry.slug] : undefined
          return <Fragment key={row.href}>
            {groupStart && <li className="library-heading">
              <h2>{en ? translate(row.group) : row.group}</h2>
              <span>{counts.get(row.group)}</span>
              {!en && row.kind === 'agent' && <p>{row.item.module.question}</p>}
            </li>}
            {row.kind === 'kit'
              ? <KitLibraryCard doc={row.item} eager={i < 6} />
              : <LibraryCard eager={i < 6} href={row.href} title={entry.title} name={entry.name} summary={row.summary}
                  code={() => usage(row.item, manager, locale)}>{Live ? <Live /> : row.item.doc!.thumb?.(locale)}</LibraryCard>}
          </Fragment>
        })}
      </ul>
    </>
  )
}
