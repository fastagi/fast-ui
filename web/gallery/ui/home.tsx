import { useState } from 'react'
import { cn } from '@/lib/utils'
import { entries, modules } from '../catalog'
import { Link } from '../router'
import { Boundary } from './boundary'
import { Workline } from './workline'

export function Home() {
  const [pick, setPick] = useState<string>('all')
  const shown = entries.filter((e) => e.doc && (pick === 'all' || e.module.id === pick))
  const current = modules.find((m) => m.id === pick)
  const filters = [{ id: 'all', title: '全部', count: entries.filter((e) => e.doc).length }, ...modules.map((m) => ({ id: m.id as string, title: m.title, count: entries.filter((e) => e.doc && e.module.id === m.id).length }))]
  return (
    <>
      <h1 className="text-[clamp(34px,5.4vw,60px)] font-semibold leading-[1.2] tracking-[-0.02em]">看得懂 agent 在做什么</h1>
      <p className="mt-4 max-w-[34em] text-lg leading-8 text-[var(--fu-ink-2)]">派单、执行、拍板、验收、交付。FastUI 把 agent 工作的每一步做成 React 组件，代码归你。</p>
      <Workline />
      <h2 id="library" className="mt-20 text-[28px] font-semibold leading-10">按工作顺序找组件</h2>
      <p className="mt-1 text-[15px] leading-6 text-[var(--fu-ink-2)]">{current ? current.question : '不用背组件名。想想 agent 正做到哪一步，就去哪一类里找。'}</p>
      <div role="group" aria-label="按类别筛选" className="my-6 flex flex-wrap gap-1">
        {filters.map((f) => (
          <button key={f.id} type="button" aria-pressed={pick === f.id} onClick={() => setPick(f.id)} className={cn('h-9 cursor-pointer rounded-[10px] px-3.5 text-sm font-medium text-[var(--fu-ink-2)] hover:bg-[var(--fu-fill)] pointer-coarse:h-11', pick === f.id && 'bg-[var(--fu-soft)] text-[var(--fu-on-soft)] hover:bg-[var(--fu-soft)]')}>
            {f.title}<span className="ml-1.5 tabular-nums opacity-70">{f.count}</span>
          </button>
        ))}
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 p-0">
        {shown.map((entry) => (
          <li key={entry.slug} className="group relative flex flex-col overflow-hidden rounded-xl bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)] transition-shadow hover:[box-shadow:var(--fu-shadow-hover)]">
            <div inert className="flex h-[216px] items-center justify-center overflow-hidden bg-[var(--fu-bg)] p-5">
              <Boundary><div className="flex w-full justify-center">{entry.doc!.thumb()}</div></Boundary>
            </div>
            <div className="px-5 py-4">
              <Link href={`/components/${entry.slug}`} className="text-[13px] font-medium after:absolute after:inset-0">{entry.title}</Link>
              <span className="ml-2 font-[family-name:var(--fu-mono)] text-[13px] text-[var(--fu-ink-3)]">{entry.name}</span>
              <p className="mt-0.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">{entry.doc!.summary}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
