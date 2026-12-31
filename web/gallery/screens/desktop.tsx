import { MotionIcon } from '@/components/fastui/motion-icons'
import { NumberTicker } from '@/components/fastui/number-ticker'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight, Check, Heart, Image as Picture, Inbox, ListChecks, Maximize2, Minimize2, Minus, Moon, Plus, Smile, Sun, X } from 'lucide-react'
import { AgentSprite, spriteKinds, type SpriteKind, type SpriteMood } from '@/components/fastui/agent-sprite'
import { Button } from '@/components/fastui/button'
import { setLanguage, useEnglish } from '../locale'
import { Link, toggleScreenPreview, useScreenPreview, useScreenSelection } from '../router'
import { sprites } from '../sprites'
import { Logo } from '../ui/logo'
import { Snapshot } from '../ui/snapshot'
import { setLook, useLook } from '../look'
import { CopyButton } from '../ui/copy'
import './desktop.css'

const moods = ['auto', 'calm', 'smile', 'wink', 'squint'] as const
const labels = { auto: ['默认', 'Default'], calm: ['平静', 'Calm'], smile: ['微笑', 'Smile'], wink: ['眨眼', 'Wink'], squint: ['眯眼', 'Squint'] }
type Mood = SpriteMood | 'auto'
type Tab = 'all' | 'saved' | 'inbox' | 'tasks'
type Prefs = { kind: SpriteKind; mood: Mood; saved: SpriteKind[]; wallpaper: number }
const initial: Prefs = { kind: 'drift', mood: 'auto', saved: [], wallpaper: 0 }
const key = 'fastui-desktop-v1'
const isKind = (s: unknown): s is SpriteKind => spriteKinds.some((k) => s === k)
function readPrefs(): Prefs {
  if (typeof window === 'undefined') return initial
  try {
    const p = JSON.parse(localStorage.getItem(key) || '{}')
    return {
      kind: isKind(p.kind) ? p.kind : initial.kind,
      mood: moods.includes(p.mood) ? p.mood : 'auto',
      saved: Array.isArray(p.saved) ? spriteKinds.filter((s) => p.saved.includes(s)) : [],
      wallpaper: [0, 1, 2].includes(p.wallpaper) ? p.wallpaper : 0,
    }
  } catch { return initial }
}

const items = [
  ['pixel', '复查桌面窗口的间距', 'Review window spacing', '标题栏和图标已经对齐，请确认窄屏下的布局。', 'The title and icons are aligned. Check the narrow layout.'],
  ['spark', '整理今天的设计灵感', 'Organize design ideas', '把收藏的配色和图标整理到同一份笔记。', 'Collect the saved colors and icons in one note.'],
  ['puff', '归档本周的交付文件', 'Archive this week’s files', '本周的截图和评审记录已经准备好。', 'The screenshots and review notes are ready.'],
] as const

function Clock({ en }: { en: boolean }) {
  const [now, setNow] = useState<Date>()
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const timer = setInterval(tick, 15000)
    return () => clearInterval(timer)
  }, [])
  return <time>{now?.toLocaleTimeString(en ? 'en-GB' : 'zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}</time>
}

function Desktop() {
  const en = useEnglish()
  const t = (zh: string, english: string) => en ? english : zh
  const preview = useScreenPreview()
  const { dark } = useLook()
  const requested = useScreenSelection('sprite')
  const expression = useScreenSelection('mood')
  const [prefs, setPrefs] = useState(readPrefs)
  const [choice, setChoice] = useState<SpriteKind>(isKind(requested) ? requested : prefs.kind)
  const [mood, setMood] = useState<Mood>(moods.find((m) => m === expression) ?? (choice === prefs.kind ? prefs.mood : 'auto'))
  const [tab, setTab] = useState<Tab>('all')
  const [hidden, setHidden] = useState(false)
  const [large, setLarge] = useState(false)
  const [read, setRead] = useState<number[]>([])
  const [done, setDone] = useState<string[]>([])
  const [jobs, setJobs] = useState<Array<{ id: string; kind: SpriteKind; title: string }>>([])
  const [draft, setDraft] = useState('')
  const [point, setPoint] = useState({ x: .72, y: .57 })
  const frame = useRef<HTMLDivElement>(null)
  const pet = useRef<HTMLButtonElement>(null)
  const appNav = useRef<HTMLElement>(null)
  const dragged = useRef(false)
  const seq = useRef(0)
  const update = (patch: Partial<Prefs>) => {
    const next = { ...prefs, ...patch }
    setPrefs(next)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* usable without persistence */ }
  }
  const choose = (kind: SpriteKind) => {
    setChoice(kind)
    setMood(kind === prefs.kind ? prefs.mood : 'auto')
  }
  const minimize = (apply = false) => {
    if (apply) update({ kind: choice, mood })
    setHidden(true)
    requestAnimationFrame(() => pet.current?.focus({ preventScroll: true }))
  }
  const open = () => {
    setHidden(false)
    requestAnimationFrame(() => appNav.current?.querySelector<HTMLButtonElement>('button[aria-pressed=true]')?.focus({ preventScroll: true }))
  }
  const moveStart = useRef({ x: 0, y: 0 })
  const drag = (e: PointerEvent<HTMLButtonElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const box = frame.current!.getBoundingClientRect()
    const x = e.clientX - box.left
    const y = e.clientY - box.top
    if (!dragged.current && Math.hypot(e.clientX - moveStart.current.x, e.clientY - moveStart.current.y) < 6) return
    dragged.current = true
    setPoint({ x: Math.max(70, Math.min(box.width - 70, x)) / box.width, y: Math.max(80, Math.min(box.height - 100, y)) / box.height })
  }
  useEffect(() => {
    const tile = frame.current?.querySelector<HTMLElement>('.sd-grid button[aria-pressed=true]')
    if (tile) tile.scrollIntoView({ block: 'nearest' })
  }, [tab, hidden])
  const favorite = prefs.saved.includes(choice)
  const name = (id: SpriteKind) => sprites[id][en ? 1 : 0]
  const allJobs = [...jobs, ...items.map(([kind, zh, english], i) => ({ id: String(i), kind, title: t(zh, english) }))]
  const tabs = [
    ['all', Smile, t('精灵图鉴', 'Sprites'), 0],
    ['saved', Heart, t('收藏', 'Favorites'), prefs.saved.length],
    ['inbox', Inbox, t('消息', 'Inbox'), items.length - read.length],
    ['tasks', ListChecks, t('任务', 'Tasks'), allJobs.length - done.length],
  ] as const
  const current = tab === 'all' ? spriteKinds : prefs.saved
  const hide = t('最小化', 'Minimize')
  const zoom = large ? t('还原窗口', 'Restore window') : t('放大窗口', 'Zoom window')
  const back = t('打开精灵工作台', 'Open sprite workspace')
  const full = preview ? t('退出独立预览', 'Exit preview') : t('独立预览', 'Standalone preview')
  return (
    <div className="sprite-desktop" data-full={preview} data-sky={prefs.wallpaper}>
      <header className="sd-menubar">
        <Link href="/" aria-label={t('返回组件库', 'Back to library')}><Logo />FastUI</Link>
        <span className="sd-bar-title">{t('精灵桌面', 'Sprite desktop')}</span>
        <div className="sd-tools">
          <button onClick={() => setLanguage(en ? 'zh-CN' : 'en')}>{en ? '中文' : 'EN'}</button>
          <button title={t('切换壁纸', 'Change wallpaper')} aria-label={t('切换壁纸', 'Change wallpaper')} onClick={() => update({ wallpaper: (prefs.wallpaper + 1) % 3 })}><Picture /></button>
          <button title={t('切换明暗', 'Switch appearance')} aria-label={t('切换明暗', 'Switch appearance')} onClick={() => setLook({ dark: !dark })}>{dark ? <Sun /> : <Moon />}</button>
          <Snapshot target={frame} title={t('精灵桌面', 'Sprite desktop')} name="SpriteDesktop" settings={`AgentSprite · ${hidden ? prefs.kind : choice} · ${hidden ? prefs.mood : mood}`} />
          <button title={full} aria-label={full} onClick={toggleScreenPreview}>{preview ? <Minimize2 /> : <Maximize2 />}</button>
          <Clock en={en} />
        </div>
      </header>
      <div ref={frame} className="sd-scene" data-large={large}>
        <div className="sd-land" aria-hidden><i /><i /><i /></div>
        {hidden ? <>
          <button ref={pet} className="sd-pet" aria-label={name(prefs.kind) + t('，打开工作台', ', open workspace')} style={{ left: `clamp(68px, ${point.x * 100}%, 100% - 68px)`, top: `clamp(72px, ${point.y * 100}%, 100% - 150px)` }}
            onPointerDown={(e) => { dragged.current = false; moveStart.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) }}
            onPointerMove={drag} onClick={(event) => { if (!dragged.current || !event.detail) open() }}
            onKeyDown={(e) => {
              const step = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[e.key]
              if (step) {
                e.preventDefault()
                setPoint(({ x, y }) => ({ x: Math.max(.18, Math.min(.82, x + step[0] * .04)), y: Math.max(.18, Math.min(.78, y + step[1] * .04)) }))
              }
            }}>
            <AgentSprite kind={prefs.kind} mood={prefs.mood} size={116} animated />
            <span>{name(prefs.kind)}</span>
          </button>
          <button className="sd-open" onClick={open}><Smile size={17} />{back}</button>
        </> : (
          <section className="sd-window" aria-label={t('精灵工作台', 'Sprite workspace')}>
            <div className="sd-title">
              <div className="sd-lights">
                <Link href="/components/agent-sprite" title={t('返回精灵组件', 'Back to sprites')} aria-label={t('返回精灵组件', 'Back to sprites')}><X /></Link>
                <button title={hide} aria-label={hide} onClick={() => minimize()}><Minus /></button>
                <button title={zoom} aria-label={zoom} aria-pressed={large} onClick={() => setLarge(!large)}><Maximize2 /></button>
              </div>
              <nav ref={appNav} aria-label={t('桌面应用', 'Desktop apps')}>
                {tabs.map(([id, Icon, text, count]) => <button key={id} aria-label={count ? text + ' ' + count : text} aria-pressed={tab === id} onClick={() => setTab(id)}>
                  <Icon />{text}{count > 0 && <small><NumberTicker value={count} /></small>}
                </button>)}
              </nav>
              <Link className="sd-source" href="/components/agent-sprite">{t('组件', 'Source')}<ArrowUpRight /></Link>
            </div>
            <div className="sd-body">
              <div className="sd-main">
                <h1>{tabs.find(([id]) => id === tab)![2]}<span>{tab === 'tasks' ? allJobs.length : tab === 'inbox' ? items.length : current.length}</span></h1>
                {tab === 'inbox' ? <div className="sd-lines">
                  {items.map(([id, zh, english, detail, note], i) => (
                    <details key={id} onToggle={(e) => { if (e.currentTarget.open) setRead(old => old.includes(i) ? old : [...old, i]) }}>
                      <summary><AgentSprite kind={id} size={32} />{t(zh, english)}{!read.includes(i) && <i />}</summary>
                      <p>{t(detail, note)}</p><button onClick={() => { setTab('tasks'); requestAnimationFrame(() => document.getElementById('sd-job-' + i)?.focus()) }}>{t('查看任务', 'View tasks')} ↗</button>
                    </details>
                  ))}
                </div> : tab === 'tasks' ? <div className="sd-lines">
                  <form data-snapshot-omit onSubmit={(e) => {
                    e.preventDefault()
                    if (!draft.trim()) return
                    const id = 'local-' + seq.current++
                    setJobs(old => [{ kind: choice, title: draft.trim(), id }, ...old])
                    setDraft('')
                  }}>
                    <input aria-label={t('新任务', 'New task')} placeholder={t('添加本次演示任务', 'Add a local demo task')} value={draft} maxLength={100} onChange={(e) => setDraft(e.target.value)} />
                    <Button disabled={!draft.trim()} type="submit" icon={<Plus size={16}/>}>{t('添加', 'Add')}</Button>
                  </form>
                  {allJobs.map(job => <label key={job.id} data-snapshot-omit={job.id.startsWith('local-') || undefined}>
                    <input id={'sd-job-' + job.id} type="checkbox" checked={done.includes(job.id)} onChange={() => setDone(old => old.includes(job.id) ? old.filter(x => x !== job.id) : [...old, job.id])} />
                    <span>{job.title}</span><AgentSprite size={28} kind={job.kind}/>
                  </label>)}
                </div> : current.length ? (
                  <div className="sd-grid">
                    {current.map(id => <button type="button" key={id} aria-label={name(id) + (id === prefs.kind ? t(' 当前桌面精灵',' On desktop') : '')} aria-pressed={id === choice} onClick={() => choose(id)}>
                      <AgentSprite kind={id} size={72} />
                      <span>{name(id)}</span>{id === prefs.kind && <Check className="sd-active" aria-hidden />}
                    </button>)}
                  </div>
                ) : <div className="sd-empty"><Heart />{t('点击精灵旁的爱心即可收藏', 'Use the heart to save a sprite.')}<Button variant="secondary" onClick={() => setTab('all')}>{t('浏览精灵', 'Browse sprites')}</Button></div>}
              </div>
              <aside className="sd-info">
                <button className="sd-love" title={favorite ? t('取消收藏','Unfavorite') : t('收藏精灵','Favorite sprite')}
                  aria-label={t('收藏精灵', 'Favorite sprite')} aria-pressed={favorite}
                  onClick={() => update({ saved: favorite ? prefs.saved.filter(x => x !== choice) : [...prefs.saved, choice] })}>
                  <MotionIcon key={String(favorite)} name="heart" play={favorite} fill={favorite ? 'currentColor' : 'none'} />
                </button>
                <div className="sd-portrait" key={choice}><AgentSprite kind={choice} size={152} mood={mood} animated /></div>
                <h2>{name(choice)} <span>{sprites[choice][en ? 0 : 1]}</span></h2>
                <p>{sprites[choice][en ? 3 : 2]}</p>
                <div className="sd-moods" role="group" aria-label={t('表情','Expression')}>
                  {moods.map(m => <button key={m} aria-label={labels[m][en ? 1 : 0]} title={labels[m][en ? 1 : 0]} aria-pressed={mood === m} onClick={() => setMood(m)}>
                    {m === 'auto' ? <Smile /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.3" aria-hidden>
                      <path d={{ calm: 'M8 9v6m8-6v6', smile: 'M3 13q4-8 8 0m2 0q4-8 8 0', wink: 'M7 9v6m11-6-4 3 4 3', squint: 'M5 9l5 3-5 3m14-6-5 3 5 3' }[m]} />
                    </svg>}
                  </button>)}
                </div>
                <div className="sd-actions">
                  <Button onClick={() => minimize(true)}>{t('放到桌面','Place on desktop')}</Button>
                  <CopyButton size="md" label={t('复制用法','Copy example')} text={`import { AgentSprite } from '@/components/fastui/agent-sprite'\n\nexport function Companion() {\n  return <AgentSprite kind="${choice}" mood="${mood}" animated size={120} aria-label="${name(choice)}" />\n}`} />
                </div>
              </aside>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
export default { Component: Desktop }
