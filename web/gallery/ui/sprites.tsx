import { MotionIcon } from '@/components/fastui/motion-icons'
import { NumberTicker } from '@/components/fastui/number-ticker'
import { useRef, useState } from 'react'
import { ArrowUpRight, CodeXml, Heart, Monitor, Search, X } from 'lucide-react'
import { AgentSprite, spriteKinds, type SpriteKind } from '@/components/fastui/agent-sprite'
import { Button } from '@/components/fastui/button'
import { families, familyOf, saveSprite, sprites } from '../sprites'
import { useEnglish } from '../locale'
import { Link } from '../router'
import { Snapshot } from './snapshot'
import { CopyButton } from './copy'
import { ProductOption } from './product-avatars'
import './sprites.css'

const key = 'fastui-desktop-v1'
function readSaved(): SpriteKind[] {
  if (typeof window === 'undefined') return []
  try {
    const ids = JSON.parse(localStorage.getItem(key) || '{}').saved
    if (Array.isArray(ids)) return spriteKinds.filter(id => ids.includes(id))
  } catch { /* Local preferences are optional. */ }
  return []
}

export function Sprites() {
  const en = useEnglish()
  const t = (zh: string, english: string) => en ? english : zh
  const [picked, setPicked] = useState<SpriteKind>('drift')
  const [group, setGroup] = useState(-1)
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState(readSaved)
  const [onlySaved, setOnlySaved] = useState(false)
  const sample = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const name = (id: SpriteKind) => sprites[id][en ? 1 : 0]
  const visible = spriteKinds.filter(id => (group < 0 || familyOf(id) === group) &&
    (!onlySaved || saved.includes(id)) &&
    [id, ...sprites[id].slice(0,2), ...families[familyOf(id)]].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const active = visible.includes(picked) ? picked : visible[0] ?? picked
  const favorite = saved.includes(active)
  const toggle = () => {
    const next = favorite ? saved.filter(id => id !== active) : [...saved,active]
    setSaved(next)
    try {
      localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) || '{}'), saved:next }))
    } catch { /* Retain the current session when persistence is unavailable. */ }
  }
  return (
    <article className="sprite-library">
      <header>
        <div>
          <h1 className="gallery-title">{t('精灵','Sprites')} <small>{spriteKinds.length}</small></h1>
          <p>{t('为产品助手分配头像，或选择一只桌面伙伴。','Assign a sprite to a product role or choose a desktop companion.')}</p>
        </div>
        <Button asChild variant="secondary">
          <Link className="gap-2" href="/components/agent-sprite"><CodeXml size={16}/>AgentSprite</Link>
        </Button>
      </header>
      <div className="sl-controls">
        <label><Search size={16} aria-hidden />
          <input ref={search} type="search" value={query} aria-label={t('搜索精灵','Search sprites')} placeholder={t('搜索名称或分类','Search by name or category')}
            onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (!event.nativeEvent.isComposing && event.key === 'Escape') setQuery('') }} />
          {query && <button type="button" aria-label={t('清空','Clear')} onClick={() => {setQuery(''); search.current?.focus()}}><X size={15}/></button>}
        </label>
        <Button variant="secondary" aria-pressed={onlySaved} icon={<Heart size={15} fill={onlySaved ? 'currentColor' : 'none'} />} onClick={() => setOnlySaved(!onlySaved)}>
          {t('我的收藏','Favorites')} <NumberTicker value={saved.length}/>
        </Button>
      </div>
      <nav aria-label={t('精灵分类','Sprite categories')}>
        <button aria-pressed={group === -1} onClick={() => setGroup(-1)}>{t('全部','All')}</button>
        {families.map(([zh, english], i) => <button key={english} aria-pressed={i === group} onClick={() => setGroup(i)}>{t(zh,english)}</button>)}
      </nav>
      <div className="sl-layout">
        <div>
          <div className="sr-only" role="status">{t('结果','Results')} {visible.length}</div>
          <div className="sl-grid" role="group" aria-label={t('精灵图鉴','Sprite gallery')}>
            {visible.map(id => (
              <button key={id} aria-pressed={active === id} onClick={() => setPicked(id)}>
                <AgentSprite kind={id} size={78}/>
                <span>{name(id)}</span>
                {saved.includes(id) && <Heart size={13} fill="currentColor" aria-hidden />}
              </button>
            ))}
          </div>
          {!visible.length && <div className="sl-empty">
            <AgentSprite kind="jelly" size={76}/>
            {t('没有符合条件的精灵','No matching sprites')}
            <Button variant="secondary" onClick={() => {setQuery('');setGroup(-1);setOnlySaved(false)}}>{t('查看全部','Show all')}</Button>
          </div>}
        </div>
        <aside>
          <div className="sl-actions">
            <span>{families[familyOf(active)][en ? 1 : 0]} · {String(spriteKinds.indexOf(active)+1).padStart(3,'0')}</span>
            <Snapshot target={sample} name={'Sprite-' + active} title={name(active)} settings={'AgentSprite · ' + active}/>
            <Button variant="ghost" size="icon" aria-label={t('收藏精灵','Favorite sprite')} aria-pressed={favorite} onClick={toggle}
              icon={<MotionIcon name="heart" key={String(favorite)} play={favorite} width={16} height={16} fill={favorite ? 'currentColor' : 'none'} className={favorite ? 'text-rose-500' : undefined}/>}/>
          </div>
          <div className="sl-image" ref={sample}>
            <AgentSprite key={active} kind={active} size={152} animated aria-label={name(active)}/>
          </div>
          <div className="sl-info">
            <h2>{name(active)} <span>{sprites[active][en ? 0 : 1]}</span></h2>
            <p>{sprites[active][en ? 3 : 2]}</p>
          </div>
          <div className="sl-use">
            <Button variant="secondary" icon={<MotionIcon name="download" width={15} height={15}/>} onClick={() => {
              const svg = sample.current?.querySelector('svg')
              if (svg) saveSprite(svg,active)
            }}>SVG</Button>
            <CopyButton size="md" label={t('复制用法','Copy JSX')} text={`import { AgentSprite } from '@/components/fastui/agent-sprite'\n\nexport function Sprite() {\n  return <AgentSprite kind="${active}" size={96} animated aria-label="${name(active)}" />\n}`}/>
          </div>
          <ProductOption sprite={active}/>
          <Button asChild variant="secondary" className="w-full gap-2"><a href={`fastuisprites://select/${active}`}><Monitor size={16}/>{t('在 Mac 中打开','Open on Mac')}</a></Button>
          <Link className="sl-link" href={`/screens/desktop?preview=1&sprite=${active}`}>{t('浏览器预览','Web preview')} <ArrowUpRight size={14}/></Link>
        </aside>
      </div>
    </article>
  )
}
