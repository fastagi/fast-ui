import { useEnglish, translate, displayName } from '../locale'
import * as Dialog from '@radix-ui/react-dialog'
import { Search } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { findComponents } from '../library'
import { navigate } from '../router'

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const en = useEnglish()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const guides = [
    { href: '/motion', item: { title: '交互动效', name: 'Interactive motion' } },
    { href: '/mobile', item: { title: '移动端', name: 'Mobile' } },
    { href: '/foundations', item: { title: '设计基础', name: 'Foundations' } },
    { href: '/foundations/colors', item: { title: '颜色系统', name: 'Colors' } },
  ].filter(({ item }) => query.trim() && (item.title + item.name).toLowerCase().includes(query.trim().toLowerCase()))
    .map(item => ({ ...item, group: item.href === '/motion' ? '交互动效' : item.href === '/mobile' ? '移动端' : '设计基础', kind: 'guide' }))
  const hits = [...guides, ...findComponents(query)]
  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) { setQuery(''); setActive(0) }
  }
  const go = (href?: string) => {
    if (!href) return
    close(false)
    navigate(href)
  }
  return (
    <Dialog.Root open={open} onOpenChange={close}>
      <Dialog.Portal>
        <Dialog.Overlay className="fu-veil fixed inset-0 z-40 bg-[var(--fu-veil)]" />
        <Dialog.Content aria-describedby={undefined} className="fu-float fu-material fixed inset-x-4 top-[14vh] z-50 mx-auto max-w-[560px] overflow-hidden rounded-[14px] bg-[var(--fu-surface)] text-[var(--fu-ink)] [box-shadow:var(--fu-shadow-pop)]">
          <Dialog.Title className="sr-only">搜索组件</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-[var(--fu-line)] px-4">
            <Search aria-hidden className="size-4 shrink-0 text-[var(--fu-ink-3)]" />
            <input
              autoFocus
              role="combobox"
              aria-expanded
              aria-controls="search-results"
              aria-activedescendant={hits[active] ? `hit-${hits[active].href}` : undefined}
              aria-label={en ? 'Search components' : '搜索组件'}
              placeholder={en ? 'Search by name or purpose' : '搜组件名，或者想做的事'}
              className="h-11 w-full bg-transparent text-[13px] outline-none placeholder:text-[var(--fu-ink-3)]"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActive(0) }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return
                if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, hits.length - 1)) }
                if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)) }
                if (e.key === 'Enter') go(hits[active]?.href)
              }}
            />
          </div>
          <div id="search-results" role="listbox" aria-label={en ? 'Results' : '结果'} className="max-h-[46vh] overflow-auto p-1">
            {hits.map((hit, i) => (
              <div
                key={hit.href}
                id={`hit-${hit.href}`}
                role="option"
                aria-selected={i === active}
                ref={i === active ? (node) => node?.scrollIntoView({ block: 'nearest' }) : undefined}
                onPointerMove={() => setActive(i)}
                onClick={() => go(hit.href)}
                className={cn('flex min-h-8 cursor-pointer items-center gap-2 rounded-[8px] px-2.5 text-[13px] pointer-coarse:min-h-11', i === active && 'bg-[var(--fu-soft)] text-[var(--fu-on-soft)]')}
              >
                <span className="font-medium">{en ? displayName(hit.item.name) : hit.item.title}</span>
                <span className="font-[family-name:var(--fu-mono)] text-[13px] opacity-75">{hit.item.name}</span>
                <span className="ml-auto text-[13px] opacity-75">{en ? translate(hit.group) : hit.kind === 'kit' ? '通用 · ' + hit.group : hit.group}</span>
              </div>
            ))}
            {!hits.length && <p className="px-3 py-8 text-center text-sm text-[var(--fu-ink-2)]">{en ? 'No matches. Try a different search.' : `没有找到“${query}”，换个说法试试。`}</p>}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
