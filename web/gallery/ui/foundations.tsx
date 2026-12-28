import { useRef, useState } from 'react'
import { ArrowUpRight, Check, ChevronRight, Layers, Moon, Sun, SwatchBook } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { Input } from '@/components/fastui/field'
import { Checkbox } from '@/components/fastui/choice'
import { StatusBadge } from '@/components/fastui/status'
import { useLook, setLook } from '../look'
import { useEnglish } from '../locale'
import { contrast, resolveLook, designCss } from '../theme-design'
import { palette, groups, label, formats, ramps } from '../foundations'
import { Link } from '../router'
import { CopyButton } from './copy'
import { Snapshot } from './snapshot'
import './foundations.css'

function Overview() {
  const en = useEnglish()
  const t = (zh: string, english: string) => (en ? english : zh)
  const look = useLook()
  const { shape } = resolveLook(look)
  const [name, rename] = useState('FastUI Studio')
  const [saved, save] = useState(name)
  const [notify, toggle] = useState(true)
  const [last, remember] = useState(true)
  const changed = saved !== name || notify !== last
  const ramp = ramps(look)
  return (
    <>
      <div className="fd-demo">
        <div className="fd-sample fu-material">
          <div className="fd-row">
            <strong>
              <Layers size={17} />
              {t('工作区设置', 'Workspace settings')}
            </strong>
            <StatusBadge tone={changed ? 'attention' : 'success'}>
              {changed ? t('未保存', 'Unsaved') : t('已保存', 'Saved')}
            </StatusBadge>
          </div>
          <label>
            {t('工作区名称', 'Workspace name')}
            <Input value={name} onChange={(e) => rename(e.target.value)} />
          </label>
          <label className="fd-check">
            <Checkbox checked={notify} onChange={(e) => toggle(e.target.checked)} />
            {t('任务完成时通知我', 'Notify me when tasks finish')}
          </label>
          <div className="fd-row justify-end">
            <Button
              variant="secondary"
              onClick={() => {
                rename(saved)
                toggle(last)
              }}
            >
              {t('取消', 'Cancel')}
            </Button>
            <Button
              disabled={!name.trim()}
              onClick={() => {
                save(name.trim())
                rename(name.trim())
                remember(notify)
              }}
            >
              {t('保存更改', 'Save changes')}
            </Button>
          </div>
        </div>
      </div>
      <Link href="/foundations/colors" className="fd-palette">
        <div className="fd-row">
          <strong>
            <SwatchBook size={17} />
            {t('颜色系统', 'Colors')}
          </strong>
          <span>
            {t('查看色板', 'Explore colors')} <ArrowUpRight size={15} />
          </span>
        </div>
        {ramp.slice(0, 2).map((row, i) => (
          <div className="fd-strip" key={i}>
            {row.map((hex, j) => (
              <i key={j} style={{ background: hex }} />
            ))}
          </div>
        ))}
      </Link>
      <h2>{t('控件状态', 'Control states')}</h2>
      <div className="fd-states" inert>
        {(['default', 'hover', 'down', 'focus', 'disabled'] as const).map((s, i) => (
          <div key={s}>
            <small>
              {en
                ? ['Default', 'Hover', 'Pressed', 'Focus', 'Disabled'][i]
                : ['默认', '悬浮', '按下', '焦点', '禁用'][i]}
            </small>
            {(['primary', 'secondary', 'ghost', 'danger'] as const).map((v, j) => (
              <Button key={v} data-fu-preview={s} disabled={i === 4} variant={v}>
                {en ? ['Save', 'Cancel', 'More', 'Delete'][j] : ['保存', '取消', '更多', '删除'][j]}
              </Button>
            ))}
          </div>
        ))}
      </div>
      <Link className="fd-next" href="/spec">
        {t('查看表单、菜单、开关和键盘交互规范', 'Explore fields, menus, switches and keyboard behavior')}
        <ChevronRight size={16} />
      </Link>
      <h2>{t('表面与层级', 'Surfaces & elevation')}</h2>
      <div className="fd-elevation">
        {['shadow', 'shadow-card', 'shadow-pop', 'shadow-modal'].map((key, i) => (
          <div key={key} style={{ boxShadow: 'var(--fu-' + key + ')' }}>
            {en ? ['Control', 'Card', 'Popover', 'Modal'][i] : ['控件', '卡片', '浮层', '弹窗'][i]}
            <code>{key}</code>
          </div>
        ))}
      </div>
      <h2>{t('尺寸与节奏', 'Dimensions & rhythm')}</h2>
      {[
        [
          t('文字', 'Typography'),
          ...['text-2', 'text', 'text-title'].map((k) => (
            <span key={k} style={{ fontSize: 'var(--fu-' + k + ')' }}>
              Aa {shape[k as keyof typeof shape]}
            </span>
          )),
        ],
        [
          t('圆角', 'Radius'),
          ...['r-button', 'r-card', 'r-panel'].map((k) => (
            <span key={k} className="fd-radius" style={{ borderRadius: 'var(--fu-' + k + ')' }}>
              {shape[k as keyof typeof shape]}px
            </span>
          )),
        ],
        [
          t('间距', 'Spacing'),
          ...[4, 8, 12, 16, 24].map((n) => (
            <span key={n}>
              <i style={{ width: n }} />
              {n}
            </span>
          )),
        ],
        [t('线条', 'Lines'), t('描边 1px · 焦点环 2px', 'Stroke 1px · Focus ring 2px')],
        [
          t('动效', 'Motion'),
          t('悬浮 120ms · 展开 200ms · 跟随系统减少动效', 'Hover 120ms · Expand 200ms · Reduced motion'),
        ],
      ].map(([title, ...items], i) => (
        <div className="fd-metric" key={i}>
          <strong>{title}</strong>
          {items}
        </div>
      ))}
      <Link className="fd-next" href="/icons">
        {t('图标尺寸和线宽', 'Icon sizes & strokes')} <ChevronRight size={16} />
      </Link>
    </>
  )
}

function Colors() {
  const look = useLook()
  const en = useEnglish()
  const t = (zh: string, english: string) => (en ? english : zh)
  const [id, pick] = useState('primary')
  const [chip, choose] = useState<[number, number]>()
  const [query, search] = useState('')
  const [category, filter] = useState(-1)
  const [format, select] = useState<keyof ReturnType<typeof formats>>('HEX')
  const [against, compare] = useState('')
  const light = palette({ ...look, dark: false }),
    dark = palette({ ...look, dark: true })
  const active = look.dark ? dark : light
  const scales = ramps(look)
  const hex = chip ? scales[chip[0]][chip[1]] : active[id]
  const value = formats(hex)[format]
  const families = en
    ? ['Neutral', 'Accent', 'Green', 'Amber', 'Rose', 'Violet']
    : ['中性', '主色', '翡翠', '琥珀', '玫瑰', '紫藤']
  function pairedToken() {
    if (chip) return 'surface'
    if (id === 'nav-icon') return 'nav-current'
    if (id.startsWith('primary')) return 'on-primary'
    if (id === 'on-primary') return 'primary'
    if (id.startsWith('soft')) return 'on-soft'
    if (id === 'on-soft') return 'soft'
    if (id.endsWith('-fg')) return id.replace('-fg', '-bg')
    if (id.endsWith('-bg')) return id.replace('-bg', '-fg')
    return [
      'surface',
      'bg',
      'fill',
      'side',
      'nav',
      'nav-current',
      'nav-hover',
      'nav-down',
      'button-hover',
      'button-down',
      'ghost-down',
    ].includes(id)
      ? 'ink'
      : 'surface'
  }
  const ground = against || pairedToken()
  const ratio = Math.floor(contrast(hex, active[ground]) * 100) / 100
  const result = groups.flatMap(([zh, english, keys, url], i) =>
    category !== -1 && i !== category
      ? []
      : keys
          .split(' ')
          .filter((k) =>
            ['--fu-' + k, label(k, false), label(k, true), light[k], dark[k], zh, english]
              .join(' ')
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
          )
          .map((k) => ({ k, url })),
  )
  const inspect = (key: string) => {
    pick(key)
    choose(undefined)
    compare('')
  }
  const reveal = (key: string) => {
    inspect(key)
    ref.current?.focus({ preventScroll: true })
    ref.current?.scrollIntoView({ block: 'center' })
  }
  const ref = useRef<HTMLDivElement>(null)
  const selected = chip ? families[chip[0]] + ' ' + (chip[1] + 1) : '--fu-' + id
  return (
    <>
      <div className="fd-row">
        <h2>{t('基础色阶', 'Color scales')}</h2>
        <small>{t('选择色块检查或设为主色', 'Inspect or apply a swatch')}</small>
      </div>
      <div className="fd-ramps">
        {scales.map((row, i) => (
          <div key={i}>
            <span>{families[i]}</span>
            <div className="fd-strip">
              {row.map((color, j) => (
                <button
                  type="button"
                  key={j}
                  aria-label={families[i] + ' ' + (j + 1) + ' ' + color}
                  title={color}
                  aria-pressed={chip?.[0] === i && chip[1] === j}
                  style={{ background: color, color: contrast(color, '#ffffff') >= 4.5 ? 'white' : 'black' }}
                  onClick={() => {
                    choose([i, j])
                    compare('')
                  }}
                >
                  {chip?.[0] === i && chip[1] === j ? <Check size={14} /> : null}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="fd-inspect" tabIndex={-1} ref={ref}>
        <div
          className="fd-color"
          aria-live="polite"
          style={{ background: hex, color: contrast(hex, '#ffffff') >= 4.5 ? 'white' : 'black' }}
        >
          <span>{selected}</span>
          <b>{hex.toUpperCase()}</b>
        </div>
        <div className="fd-info">
          <div className="fd-row">
            <div className="fd-tabs">
              {(Object.keys(formats(hex)) as (typeof format)[]).map((k) => (
                <button type="button" aria-pressed={format === k} key={k} onClick={() => select(k)}>
                  {k}
                </button>
              ))}
            </div>
            <Snapshot target={ref} title={selected} name="FastUI-color" settings={selected + ' ' + value} />
          </div>
          <div className="fd-row">
            <code>{value}</code>
            <CopyButton size="icon" text={value} label={t('复制色值', 'Copy value')} />
          </div>
          <div className="fd-row">
            <label>
              {t('对比', 'Against')}{' '}
              <select
                aria-label={t('对比颜色', 'Compare with')}
                value={ground}
                onChange={(e) => compare(e.target.value)}
              >
                {Object.keys(active).map((k) => (
                  <option key={k} value={k}>
                    {label(k, en)}
                  </option>
                ))}
              </select>
            </label>
            <span style={{ color: hex, background: active[ground], padding: '2px 6px', borderRadius: 5 }}>Aa</span>
            <b title={t('正文目标 4.5:1', 'Text target 4.5:1')}>
              {ratio.toFixed(2)}:1 · {ratio >= 4.5 ? 'AA' : t('正文不足', 'Low')}
            </b>
          </div>
          <div className="fd-row flex-wrap" data-snapshot-omit="">
            <Button
              size="sm"
              onClick={() => {
                setLook({ accent: hex })
                inspect('primary')
              }}
            >
              {t('设为主色', 'Set accent')}
            </Button>
            {!chip && <CopyButton text={'var(--fu-' + id + ')'} label={t('变量', 'CSS var')} />}
            <CopyButton text={'bg-[' + (chip ? hex : 'var(--fu-' + id + ')') + ']'} label="Tailwind" />
          </div>
        </div>
      </div>
      <div className="fd-row flex-wrap">
        <h2>
          {t('语义颜色', 'Semantic colors')} <small>{Object.keys(active).length}</small>
        </h2>
        <div className="fd-row">
          <CopyButton text={() => JSON.stringify({ light, dark }, null, 2)} label="JSON" />
          <CopyButton text={() => designCss(look)} label="CSS" />
        </div>
      </div>
      <div className="fd-search">
        <Input
          type="search"
          aria-label={t('搜索颜色', 'Search colors')}
          placeholder={t('搜索用途、变量名或色值', 'Search roles, tokens or values')}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label={t('颜色分组', 'Color group')}
          value={category}
          onChange={(e) => filter(Number(e.target.value))}
        >
          <option value={-1}>{t('全部分组', 'All groups')}</option>
          {groups.map((g, i) => (
            <option key={i} value={i}>
              {g[en ? 1 : 0]}
            </option>
          ))}
        </select>
      </div>
      <div className="fd-table">
        <div>
          <span>{t('用途与变量', 'Role & token')}</span>
          <span>
            <Sun size={14} />
            {t('浅色', 'Light')}
          </span>
          <span>
            <Moon size={14} />
            {t('深色', 'Dark')}
          </span>
          <span />
        </div>
        {result.map(({ k, url }) => (
          <div key={k} data-current={!chip && id === k}>
            <button
              type="button"
              onClick={() => {
                reveal(k)
              }}
            >
              <span>{label(k, en)}</span>
              <code>--fu-{k}</code>
            </button>
            {[light, dark].map((p, i) => (
              <button
                key={i}
                type="button"
                aria-label={label(k, en) + ' ' + (i ? t('深色', 'Dark') : t('浅色', 'Light')) + ' ' + p[k]}
                onClick={() => {
                  setLook({ dark: !!i })
                  reveal(k)
                }}
              >
                <i style={{ background: p[k] }} />
                <code>{p[k]}</code>
              </button>
            ))}
            <Link href={url} aria-label={t('使用示例', 'Example') + ' · ' + label(k, en)}>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        ))}
      </div>
      {!result.length && (
        <div className="fd-row">
          {t('没有匹配的颜色', 'No matching colors')}
          <Button
            variant="secondary"
            onClick={() => {
              search('')
              filter(-1)
            }}
          >
            {t('清空筛选', 'Clear filters')}
          </Button>
        </div>
      )}
    </>
  )
}

export function Foundations({ colors }: { colors: boolean }) {
  const en = useEnglish()
  return (
    <article className="fd">
      <div className="fd-row">
        <h1 className="gallery-title">{colors ? (en ? 'Colors' : '颜色系统') : en ? 'Foundations' : '设计基础'}</h1>
        <Link className="fd-next" href={colors ? '/foundations' : '/foundations/colors'}>
          {colors ? (en ? 'Foundations' : '设计基础') : en ? 'Colors' : '颜色系统'}
          <ChevronRight size={15} />
        </Link>
      </div>
      <p>
        {colors
          ? en
            ? 'Compare light and dark roles. Select a value to inspect the pair.'
            : '对照明暗模式下的颜色用途，点击色值检查对比度。'
          : en
            ? 'Adjust your theme and test it on a working settings form.'
            : '调整主题，在真实控件上检查文字、边缘和交互反馈。'}
      </p>
      {colors ? <Colors /> : <Overview />}
    </article>
  )
}
