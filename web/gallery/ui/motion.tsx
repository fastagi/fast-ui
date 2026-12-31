import { motionContext } from '../motion-context'
import { useRef, useState } from 'react'
import { ArrowUpRight, RotateCcw, Search, X } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { entries, type Entry } from '../catalog'
import { descriptions } from '../descriptions'
import { useEnglish, displayName } from '../locale'
import { Link } from '../router'
import { defaultsOf, exampleOf, exampleItems, installCommand } from '../site'
import { Boundary } from './boundary'
import { Snapshot } from './snapshot'
import { CopyButton } from './copy'
import { useManager } from './install'
import './motion.css'

const filters = [
  ['all', '全部', 'All'],
  ['feedback', '状态反馈', 'Feedback'],
  ['gesture', '手势', 'Gestures'],
  ['navigation', '切换', 'Navigation'],
  ['icons', '图标', 'Icons'],
] as const
const order = [
  'thinking-orb',
  'voice-wave',
  'task-board',
  'card-deck',
  'motion-icon',
  'elastic-slider',
  'upload-progress',
  'rolling-amount',
  'page-transition',
  'motion-menu',
  'trace-disclosure',
  'metric-scrubber',
  'swipe-archive',
  'async-action',
  'sliding-choice',
  'bookmark-action',
]
const samples = entries
  .filter((entry) => entry.module.motion && entry.doc)
  .sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug))
function kind(entry: Entry) {
  if (entry.module.id === 'motion-icons' || entry.slug === 'bookmark-action') return 'icons'
  if (entry.module.id === 'motion-gestures' || ['swipe-archive', 'metric-scrubber'].includes(entry.slug))
    return 'gesture'
  if (entry.module.id === 'motion-navigation' || entry.slug === 'sliding-choice') return 'navigation'
  return 'feedback'
}
function MotionTile({ entry }: { entry: Entry }) {
  const en = useEnglish()
  const locale = en ? 'en' : 'zh-CN'
  const [version, reset] = useState(0)
  const target = useRef<HTMLDivElement>(null)
  const manager = useManager()
  const doc = entry.doc!
  const context = motionContext[entry.slug]
  const path = '/components/' + entry.slug
  const title = en ? displayName(entry.name) : entry.title
  const copy = () => {
    const text = exampleOf(doc, locale)
    return '// ' + installCommand(exampleItems(doc.source, text), manager) + '\n\n' + text
  }
  return (
    <li className="motion-tile" data-demo={entry.slug}>
      <div ref={target} className="motion-stage">
        <Boundary key={version}>{doc.render(defaultsOf(doc.controls), locale)}</Boundary>
      </div>
      <div className="motion-caption">
        <Link href={path}>
          {title}
          <ArrowUpRight size={13} aria-hidden />
        </Link>
        <div role="group" aria-label={title}>
          <Button
            size="icon"
            variant="ghost"
            aria-label={en ? 'Reset example' : '重置示例'}
            title={en ? 'Reset example' : '重置示例'}
            onClick={() => reset((v) => v + 1)}
          >
            <RotateCcw />
          </Button>
          <Snapshot target={target} title={title} name={entry.name} />
          <CopyButton
            size="icon"
            variant="ghost"
            text={copy}
            label={en ? 'Copy usage' : '复制用法'}
            title={en ? 'Copy usage' : '复制用法'}
          />
        </div>
      </div>
      <p>{en ? descriptions[path] : doc.summary}</p>
      {context && <Link href={context.href} className="motion-usage">
        <span>{en?'In use':'实际场景'}</span>{en?context.en:context.zh}<ArrowUpRight size={13} aria-hidden/>
      </Link>}
    </li>
  )
}

export function Motion() {
  const en = useEnglish()
  const [query, search] = useState('')
  const [pick, filter] = useState<string>('all')
  const [slow, change] = useState(false)
  const matches = samples.filter((entry) =>
    [entry.name, entry.title, entry.doc!.summary, descriptions['/components/' + entry.slug]]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  const visible = matches.filter((entry) => pick === 'all' || kind(entry) === pick)
  return (
    <section className="motion-gallery" data-slow={slow}>
      <header>
        <div>
          <h1 className="gallery-title">{en ? 'Interactive motion' : '交互动效'}</h1>
          <p>
            {en
              ? 'Try an example, open its title for code or follow In use to see it in context.'
              : '直接试用动效，点标题查看源码，点「实际场景」进入应用。'}
          </p>
        </div>
        <div className="motion-speed" role="group" aria-label={en ? 'Transition speed' : '过渡速度'}>
          {[false, true].map((value) => (
            <button type="button" key={String(value)} aria-pressed={slow === value} onClick={() => change(value)}>
              {value ? '0.5×' : '1×'}
            </button>
          ))}
        </div>
      </header>
      <div className="motion-tools">
        <div role="group" aria-label={en ? 'Filter motion' : '动效分类'}>
          {filters.map(([id, zh, english]) => (
            <button type="button" key={id} aria-pressed={pick === id} onClick={() => filter(id)}>
              {en ? english : zh}
              <span>{matches.filter((e) => id === 'all' || kind(e) === id).length}</span>
            </button>
          ))}
        </div>
        <label>
          <Search size={15} />
          <input
            type="text"
            aria-label={en ? 'Find motion' : '搜索动效'}
            placeholder={en ? 'Find motion' : '搜索动效'}
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      {visible.length ? (
        <ul className="motion-tiles">
          {visible.map((entry) => (
            <MotionTile key={entry.slug} entry={entry} />
          ))}
        </ul>
      ) : (
        <div className="motion-empty">
          <p role="status">{en ? 'No matching examples' : '没有匹配的动效'}</p>
          <Button
            variant="secondary"
            icon={<X />}
            onClick={() => {
              search('')
              filter('all')
            }}
          >
            {en ? 'Clear filters' : '清除筛选'}
          </Button>
        </div>
      )}
    </section>
  )
}
