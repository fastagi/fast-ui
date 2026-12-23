import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { cn } from '@/lib/utils'
import { entries, modules, type Entry } from '../catalog'
import { live } from '../live'
import { exampleOf, installCommand, type Manager } from '../site'
import { agentRule, llms } from '../pages'
import { Link } from '../router'
import { ForAI } from './for-ai'
import { useManager } from './install'
import { LibraryCard } from './library-card'

const ready = entries.filter((e) => e.doc)
const filters = [{ id: 'all', title: '全部', count: ready.length }, ...modules.map((m) => ({ id: m.id as string, title: m.title, count: ready.filter((e) => e.module.id === m.id).length }))]

/** Ready to paste: how to install it, then a working example. */
const usage = ({ doc }: Entry, manager: Manager) => `// ${installCommand(doc!.source, manager)}\n\n${exampleOf(doc!)}\n`

export function Home() {
  const [pick, setPick] = useState('all')
  const manager = useManager()
  return (
    <>
      <h1 className="max-w-[22em] text-[20px] font-medium leading-[1.4] tracking-[-0.01em]">看得懂 agent 在做什么。<br />从派单到交付的 React 组件，代码归你。</h1>
      <div className="mt-4 flex gap-2">
        <Button asChild variant="primary"><Link href="/start">开始使用</Link></Button>
        <ForAI path="/" markdown={llms} prompt={agentRule} />
      </div>
      <div role="group" aria-label="按类别筛选" className="-mx-2.5 mb-4 mt-7 flex flex-wrap gap-0.5">
        {filters.map((f) => (
          <button key={f.id} type="button" aria-pressed={pick === f.id} onClick={() => setPick(f.id)} className={cn('h-7 cursor-pointer rounded-[7px] px-2.5 text-[13px] text-[var(--fu-ink-2)] transition-colors duration-150 hover:text-[var(--fu-ink)] pointer-coarse:h-11', pick === f.id && 'bg-[var(--fu-soft)] font-medium text-[var(--fu-on-soft)]')}>
            {f.title}<span className={cn('ml-1.5 tabular-nums', pick === f.id ? 'text-[var(--fu-ink-2)]' : 'text-[var(--fu-ink-3)]')}>{f.count}</span>
          </button>
        ))}
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-3 p-0">
        {ready.filter((e) => pick === 'all' || e.module.id === pick).map((entry, i) => {
          const Live = live[entry.slug]
          return <LibraryCard key={entry.slug} eager={i < 12} href={`/components/${entry.slug}`} title={entry.title} name={entry.name} summary={entry.doc!.summary} code={() => usage(entry, manager)}>{Live ? <Live /> : entry.doc!.thumb?.()}</LibraryCard>
        })}
      </ul>
    </>
  )
}
