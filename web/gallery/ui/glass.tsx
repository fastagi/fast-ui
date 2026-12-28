import { ArrowUpRight, Droplets } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { glassOptions } from '../glass-options'
import { entries, type Entry } from '../catalog'
import { descriptions } from '../descriptions'
import { displayName, useEnglish } from '../locale'
import { pageAt } from '../pages'
import { Link } from '../router'
import { installCommand } from '../site'
import { CopyButton } from './copy'
import { ForAI } from './for-ai'
import { useManager } from './install'
import { Snapshot } from './snapshot'

const tones = [['mix', '组合', 'Mix'], ...glassOptions] as const
const items = entries.filter((entry) => entry.module.id === 'glass')
type Tone = typeof tones[number][0]
const backdrop = ['blue', 'jade', 'dusk', 'blue', 'jade', 'dusk', 'blue', 'jade'] as const

function Example({ entry, tone }: { entry: Entry; tone: Exclude<Tone, 'mix'> }) {
  const target = useRef<HTMLDivElement>(null)
  const en = useEnglish()
  const href = '/components/' + entry.slug
  const doc = entry.doc!
  const title = en ? displayName(entry.name) : entry.title
  const locale = en ? 'en' : 'zh-CN'
  const code = doc.code({ tone }, locale)
  return <section className="glass-example" aria-label={title}>
    <div ref={target} className="glass-example-frame" data-example-tone={tone}>{doc.render({ tone }, locale)}</div>
    <div className="flex items-center justify-between gap-2 pt-3">
      <Link href={href} className="group flex min-w-0 items-center gap-2 text-sm font-medium hover:underline underline-offset-4">
        {title}
        {!en && <span className="truncate font-mono text-[12px] font-normal text-[var(--fu-ink-3)]">{entry.name}</span>}
        <ArrowUpRight size={14} className="shrink-0 text-[var(--fu-ink-3)]" aria-hidden />
      </Link>
      <div className="flex shrink-0 gap-1">
        <Snapshot target={target} name={entry.name} title={title} settings={entry.name + ' · Liquid Glass · ' + tone} />
        <CopyButton size="icon" variant="ghost" title={en ? 'Copy example' : '复制用法'} label={en ? 'Copy example' : '复制用法'} text={code} />
      </div>
    </div>
    <p className="text-[13px] leading-5 text-[var(--fu-ink-2)]">{en ? descriptions[href] : doc.summary}</p>
  </section>
}

export function GlassCollection() {
  const en = useEnglish()
  const [tone, setTone] = useState<Tone>('mix')
  const manager = useManager()
  return <article>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="gallery-title">{en ? 'Liquid Glass' : '液态玻璃组件'}</h1>
        <p className="mt-1.5 text-sm text-[var(--fu-ink-2)]">{en ? 'Try the controls, then open a title for source and usage.' : '直接操作下方组件，点击名称查看源码和用法。'}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <ForAI path="/glass" markdown={pageAt('/glass')!.markdown!} />
        <CopyButton size="md" variant="primary" label={en ? 'Copy install command' : '复制安装命令'} text={installCommand('glass', manager)} />
      </div>
    </div>
    <div className="mb-5 mt-7 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div role="group" aria-label={en ? 'Demo background' : '示例背景'} className="glass-background-options flex flex-wrap items-center gap-1">
        <span className="mr-2 hidden items-center gap-1.5 sm:inline-flex text-[13px] text-[var(--fu-ink-2)]"><Droplets size={15} aria-hidden />{en ? 'Background' : '示例背景'}</span>
        {tones.map(([value, name, english]) => (
          <Button size="sm" key={value} variant="ghost" aria-pressed={tone === value} onClick={() => setTone(value)}>
            <span className="glass-swatch" data-color={value} />{en ? english : name}
          </Button>
        ))}
      </div>
      <a href="https://github.com/Duoasa/Liquid-Glass-Design-Spec" className="text-xs text-[var(--fu-ink-3)] hover:underline" target="_blank" rel="noopener">Duoasa · Liquid Glass Design Spec ↗</a>
    </div>
    <div className="glass-examples">
      {items.map((item, index) => <Example key={item.slug} entry={item} tone={tone === 'mix' ? backdrop[index] : tone} />)}
    </div>
  </article>
}
