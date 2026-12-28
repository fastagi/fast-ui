import { Download } from 'lucide-react'
import { AgentSprite, spriteKinds } from '@/components/fastui/agent-sprite'
import { attrs, defineDoc } from '../doc'
import { Link } from '../router'
import { sprites, saveSprite } from '../sprites'

export default defineDoc({
  slug: 'agent-sprite',
  source: 'agent-sprite',
  summary: '100 款矢量精灵，切换造型、表情和动效，在桌面工作台中试用。',
  controls: {
    kind: { type: 'select', label: '精灵', default: 'drift', options: spriteKinds.map((value) => ({ value, label: sprites[value][0], en: sprites[value][1] })) },
    mood: { type: 'select', label: '表情', default: 'auto', options: [
      { value: 'auto', label: '原始表情' }, { value: 'calm', label: '平静' }, { value: 'smile', label: '微笑' },
      { value: 'wink', label: '眨眼' }, { value: 'squint', label: '眯眼' },
    ] },
    size: { type: 'number', label: '大小', default: 124, min: 20, max: 200, step: 4 },
    dot: { type: 'boolean', label: '漂浮圆点', default: true },
    animated: { type: 'boolean', label: '动效', default: true },
  },
  restartOn: [],
  render: (v, locale, update) => (
    <div className="grid w-full max-w-[388px] justify-items-center gap-5">
      <div className="grid h-[200px] place-items-center"><AgentSprite {...v} aria-label={sprites[v.kind][locale === 'en' ? 1 : 0]} /></div>
      <div role="group" aria-label={locale === 'en' ? 'Sprite shapes' : '精灵造型'} className="grid max-h-32 w-full grid-cols-6 gap-1 overflow-y-auto p-1">
        {spriteKinds.map(kind => (
          <button key={kind} aria-pressed={kind === v.kind} aria-label={sprites[kind][locale === 'en' ? 1 : 0]}
            className="grid min-h-10 cursor-pointer place-items-center rounded-lg border border-transparent py-2 transition-colors hover:bg-[var(--fu-fill)] aria-pressed:border-[var(--fu-focus)] aria-pressed:bg-[var(--fu-surface)]"
            onClick={() => update?.({ kind })}>
            <AgentSprite kind={kind} size={36} className="max-w-full" />
          </button>
        ))}
      </div>
      <Link href="/sprites" className="text-sm underline underline-offset-4">{locale === 'en' ? 'Explore all 100 sprites' : '浏览全部 100 个精灵'}</Link>
      <div className="flex flex-wrap justify-center gap-2">
        <Link href={`/screens/desktop?preview=1&sprite=${v.kind}&mood=${v.mood}`} className="rounded-lg bg-[var(--fu-primary)] px-4 py-2 text-sm text-[var(--fu-on-primary)] hover:opacity-90">
          {locale === 'en' ? 'Try on desktop' : '在桌面试用'} ↗
        </Link>
        <button className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--fu-line)] bg-[var(--fu-surface)] px-3 py-2 text-sm hover:bg-[var(--fu-fill)]"
          onClick={(event) => {
            const svg = event.currentTarget.closest('[data-snapshot-example]')?.querySelector('svg[data-sprite]')
            if (!svg) return
            saveSprite(svg, v.kind)
          }}>
          <Download size={15} aria-hidden />{locale === 'en' ? 'Save SVG' : '下载 SVG'}
        </button>
      </div>
    </div>
  ),
  code: (v, locale) => `import { AgentSprite } from '@/components/fastui/agent-sprite'

export function Example() {
  return <AgentSprite${attrs(v, { mood: 'auto', size: 48, dot: true, animated: false })} aria-label="${sprites[v.kind][locale === 'en' ? 1 : 0]}" />
}`,
  thumb: () => <div className="grid grid-cols-4 gap-3">{spriteKinds.slice(0, 12).map(kind => <AgentSprite key={kind} kind={kind} size={48} />)}</div>,
  examples: [{
    title: '初见系列',
    render: () => <div className="grid grid-cols-4 gap-4">{spriteKinds.slice(0, 12).map(kind => <AgentSprite className="max-w-full" key={kind} kind={kind} size={60} aria-label={sprites[kind][0]} />)}</div>,
    code: `import { AgentSprite, spriteKinds } from '@/components/fastui/agent-sprite'

export function SpriteSheet() {
  return <div className="grid grid-cols-4 gap-4">
    {spriteKinds.slice(0, 12).map(kind => <AgentSprite key={kind} kind={kind} size={60} aria-label={kind} />)}
  </div>
}`,
  }],
  api: [{ component: 'AgentSprite', props: [
    { name: 'kind', type: 'SpriteKind', default: 'drift', description: '取自 spriteKinds 的100 种造型。' },
    { name: 'mood', type: 'auto | calm | smile | wink | squint', default: 'auto', description: '默认保留各自的表情。' },
    { name: 'size', type: 'number', default: '48', description: '正方形边长，单位为像素。' },
    { name: 'dot', type: 'boolean', default: 'true', description: '显示同色圆点。' },
    { name: 'animated', type: 'boolean', default: 'false', description: '眨眼和浮动。遵循系统减少动效设置。' },
  ] }],
  whenToUse: ['给助手分配形象', '桌面伙伴与消息通知'],
  whenNot: ['需要表达具体岗位时使用 AgentAvatar'],
  forAgents: ['精灵只代表身份，连接状态另用文字表示', '单独使用时传入 aria-label，旁边有名字时保持装饰性'],
})
