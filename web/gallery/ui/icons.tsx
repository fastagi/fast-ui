import { useEffect, useRef, useState } from 'react'
import { Check, Download, RotateCcw, Search, SearchX, X } from 'lucide-react'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { Button } from '@/components/fastui/button'
import license from '../licenses/lucide.txt?raw'
import { iconGroups, glyphs, type Glyph } from '../icons'
import { useEnglish, displayName } from '../locale'
import { useLook } from '../look'
import { resolveLook } from '../theme-design'
import { Link } from '../router'
import { CopyButton } from './copy'

const teams = [
  ['前端员工', 'Frontend', 'CodeXml'], ['后端员工', 'Backend', 'Database'],
  ['产品员工', 'Product', 'Layers'], ['测试员工', 'Testing', 'FlaskConical'],
]
const normalize = (s: string) => s.toLowerCase().replace(/[\s_-]/g, '')
const initial = glyphs.find((g) => g.name === 'CodeXml')!
const sizes = [16, 20, 24, 32]
const strokes = [1.5, 1.75, 2, 2.5]

function Options({ label, choices, value, change }: {
  label: string; choices: number[]; value: number; change: (n: number) => void
}) {
  return <fieldset className="glyph-options">
    <legend>{label}</legend>
    <div className="theme-choices single-line">
      {choices.map((n) => <button type="button" key={n} aria-pressed={value === n} onClick={() => change(n)}>{n}</button>)}
    </div>
  </fieldset>
}

export function exportSvg(source: SVGSVGElement, size: number, stroke: number, color: string) {
  const svg = source.cloneNode(true) as SVGSVGElement
  for (const attr of ['class', 'style', 'aria-hidden', 'xmlns']) svg.removeAttribute(attr)
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('stroke-width', String(stroke))
  svg.setAttribute('stroke', color)
  const metadata = document.createElementNS(svg.namespaceURI, 'metadata')
  metadata.textContent = license
  svg.prepend(metadata)
  return new XMLSerializer().serializeToString(svg)
}

export function Icons() {
  const en = useEnglish()
  const look = useLook()
  const { colors } = resolveLook(look)
  const [selected, setSelected] = useState(initial)
  const [size, setSize] = useState(20)
  const [weight, setWeight] = useState(1.75)
  const [tone, setTone] = useState<'ink' | 'ink-3' | 'primary'>('ink')
  const [group, setGroup] = useState('')
  const [query, setQuery] = useState('')
  const [detail, setDetail] = useState(false)
  const inspector = useRef<HTMLElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const Icon = selected.icon
  const label = (item: Glyph) => en ? displayName(item.name) : item.label
  const matches = iconGroups.filter((g) => !group || group === g.label).map((g) => ({
    ...g, items: g.items.filter((item) => normalize([item.name, item.label, item.aliases, g.label, g.en].join(' ')).includes(normalize(query))),
  })).filter((g) => g.items.length)
  const count = matches.reduce((n, g) => n + g.items.length, 0)
  const color = colors[tone]
  const svgText = () => exportSvg(svg.current!, size, weight, color)
  const react = `import { ${selected.name} } from 'lucide-react'

export function Example() {
  return <${selected.name} aria-hidden size={${size}} strokeWidth={${weight}} style={{ color: 'var(--fu-${tone}, ${color})', strokeWidth: ${weight} }} />
}`
  const download = () => {
    const url = URL.createObjectURL(new Blob([svgText()], { type: 'image/svg+xml;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = selected.name + '.svg'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const choose = (item: Glyph) => {
    const trigger = document.activeElement
    if (trigger instanceof HTMLElement && !inspector.current?.contains(trigger)) opener.current = trigger
    setSelected(item)
    setDetail(true)
    if (window.matchMedia('(max-width: 830px)').matches) {
      requestAnimationFrame(() => inspector.current?.querySelector<HTMLButtonElement>('.glyph-close')?.focus({ preventScroll: true }))
    }
  }
  useEffect(() => {
    if (!detail) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !inspector.current?.contains(event.target)) setDetail(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [detail])
  const close = () => {
    setDetail(false)
    opener.current?.focus({ preventScroll: true })
  }
  const clear = () => { setQuery(''); setGroup(''); input.current?.focus() }
  const search = en ? 'Search icons' : '搜索图标'
  return <article className="glyph-page">
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="gallery-title">{en ? 'Icon library' : '图标库'}</h1>
        <p className="mt-1.5 text-[13px] text-[var(--fu-ink-2)]">{en ? 'Lucide icons for navigation, team roles and actions.' : '选一个图标，查看实际大小、线宽和使用场景。'}</p>
      </div>
      <Link href="/screens/inbox?preview=1" className="text-[13px] text-[var(--fu-ink-2)] hover:underline">{en ? 'View in inbox' : '在待处理页查看'} ↗</Link>
    </header>
    <div className="glyph-layout">
      <div className="min-w-0">
        <div className="glyph-bar">
          <div className="glyph-search">
            <Search size={16} aria-hidden />
            <input ref={input} aria-label={search} placeholder={en ? 'Search by name or role' : '搜索名称或用途，如前端、Inbox'}
              value={query} onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return
                if (e.key === 'Escape') clear()
                if (e.key === 'Enter' && count) choose(matches[0].items[0])
              }} />
            {query && <button aria-label={en ? 'Clear search' : '清空搜索'} onClick={() => { setQuery(''); input.current?.focus() }}><X size={15} /></button>}
            <span role="status">{count} / {glyphs.length}</span>
          </div>
          <div className="glyph-filters" role="group" aria-label={en ? 'Icon category' : '图标分类'}>
            {[{ label: '', en: 'All' }, ...iconGroups].map((g) => <button key={g.label} aria-pressed={group === g.label}
              onClick={() => setGroup(g.label)}>{en ? g.en : g.label || '全部'}</button>)}
          </div>
        </div>
        {!count && <div className="grid justify-items-center gap-3 py-12 text-sm text-[var(--fu-ink-2)]">
          <SearchX size={24} /><p>{en ? 'No icons match these filters.' : '当前分类没有匹配的图标'}</p>
          <Button size="sm" variant="secondary" onClick={clear}>{en ? 'Clear filters' : '清除筛选'}</Button>
        </div>}
        {matches.map((g) => <section key={g.label} className="glyph-group">
          <h2>{en ? g.en : g.label}<span>{g.items.length}</span></h2>
          <div className="glyph-grid">
            {g.items.map((item) => <button type="button" key={item.name} title={item.name}
              aria-pressed={selected === item} aria-label={label(item) + ' · ' + item.name}
              onClick={() => choose(item)}>
              <item.icon aria-hidden size={size} style={{ strokeWidth: weight, color }} />
              <span>{label(item)}</span>
            </button>)}
          </div>
        </section>)}
      </div>
      <aside ref={inspector} onKeyDown={(e) => { if (e.key === 'Escape') close() }} className="glyph-inspector" aria-label={en ? 'Icon details' : '图标详情'} data-open={detail}>
        <div className="glyph-heading">
          <div className="glyph-actual" title={en ? 'Actual size' : '实际大小'}>
            <Icon aria-hidden size={size} style={{ strokeWidth: weight, color }} />
          </div>
          <div className="min-w-0">
            <h2 aria-live="polite">{selected.name}</h2>
            <p>{label(selected)} · Lucide</p>
          </div>
          <Button variant="ghost" size="icon" aria-label={en ? 'Reset appearance' : '重置外观'} title={en ? 'Reset appearance' : '重置外观'}
            onClick={() => { setSize(20); setWeight(1.75); setTone('ink') }} icon={<RotateCcw />} />
          <button className="glyph-close" onClick={close} aria-label={en ? 'Close details' : '收起详情'}><X size={17} /></button>
        </div>
        <div className="glyph-stage">
          <Icon ref={svg} aria-hidden size={64} style={{ strokeWidth: weight, color }} />
          <span>{size} px · {weight}</span>
        </div>
        <Options label={en ? 'Size · px' : '尺寸 · px'} choices={sizes} value={size} change={setSize} />
        <Options label={en ? 'Stroke' : '线宽'} choices={strokes} value={weight} change={setWeight} />
        <div className="glyph-colors" role="group" aria-label={en ? 'Color' : '颜色'}>
          {(['ink', 'ink-3', 'primary'] as const).map((key, index) => <button key={key} aria-pressed={tone === key} onClick={() => setTone(key)}
            title={colors[key]} aria-label={(en ? ['Text', 'Muted', 'Accent'] : ['正文色', '辅助色', '主题色'])[index]}>
            <span style={{ backgroundColor: colors[key] }}>{key === tone && <Check size={13} color={key === 'primary' ? colors['on-primary'] : colors.surface} />}</span>
          </button>)}
          <code>{color.toUpperCase()}</code>
        </div>
        <div className="glyph-export" key={selected.name + size + weight + tone}>
          <CopyButton size="md" variant="primary" label={en ? 'Copy JSX' : '复制 JSX'} text={react} />
          <CopyButton size="md" label={en ? 'Copy SVG' : '复制 SVG'} text={svgText} />
          <Button variant="secondary" size="icon" aria-label={en ? 'Download SVG' : '下载 SVG'} title={en ? 'Download SVG' : '下载 SVG'} onClick={download} icon={<Download />} />
        </div>
        <div className="glyph-team">
          <h3>{en ? 'Team roles' : '团队角色'}</h3>
          {teams.map(([cn, english, name]) => <button key={name} onClick={() => choose(glyphs.find((item) => item.name === name)!)}>
            <AgentAvatar name={cn} size={22} aria-hidden />{en ? english : cn}<code>{name}</code>
          </button>)}
        </div>
        <details className="glyph-license">
          <summary className="cursor-pointer">Lucide · ISC / MIT</summary>
          <p className="mt-2 whitespace-pre-wrap break-words">{license}</p>
        </details>
      </aside>
    </div>
  </article>
}
