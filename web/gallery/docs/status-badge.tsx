import { GitMerge } from 'lucide-react'
import { StatusBadge, type Tone } from '@/components/fastui/status'
import { attrs, defineDoc } from '../doc'

const tones: { tone: Tone; label: string; note: string }[] = [
  { tone: 'neutral', label: '排队中', note: '排队、暂停、离线' },
  { tone: 'running', label: '运行中', note: '正在做，圆点会扩散' },
  { tone: 'attention', label: '等你', note: '只给需要人处理的' },
  { tone: 'success', label: '已完成', note: '完成、通过、在线' },
  { tone: 'warning', label: '已限流', note: '限流、过期、带缺陷' },
  { tone: 'danger', label: '失败', note: '失败、冲突、撤销' },
]
const toneOptions = [{ value: 'attention', label: '等你' }, { value: 'neutral', label: '中性' }, { value: 'running', label: '运行' }, { value: 'success', label: '成功' }, { value: 'warning', label: '警告' }, { value: 'danger', label: '失败' }] as const

/** Plain JSX text, or a string expression when it holds characters JSX would read as code. */
const jsxText = (value: string) => (/^[^<>{}&]+$/.test(value) ? value : `{${JSON.stringify(value)}}`)

export default defineDoc({
  slug: 'status-badge',
  source: 'status',
  summary: '一眼看出这件事是在跑、做完了，还是在等你。',
  controls: {
    tone: { type: 'select', label: '色调', default: 'attention', options: toneOptions },
    label: { type: 'text', label: '文字', default: '等你' },
    count: { type: 'number', label: '数量', default: 3, min: 0, max: 120 },
    dot: { type: 'boolean', label: '圆点', default: true },
  },
  render: ({ tone, label, count, dot }) => <StatusBadge tone={tone} count={count} icon={dot ? undefined : false}>{label}</StatusBadge>,
  code: ({ tone, label, count, dot }) => `import { StatusBadge } from '@/components/fastui/status'

export function Example() {
  return <StatusBadge${attrs({ tone, count }, { tone: 'neutral' })}${dot ? '' : ' icon={false}'}>${jsxText(label)}</StatusBadge>
}`,
  thumb: () => <div className="flex flex-wrap justify-center gap-2">{tones.map((t) => <StatusBadge key={t.tone} tone={t.tone}>{t.label}</StatusBadge>)}</div>,
  examples: [
    {
      title: '六档色调',
      note: '产品里的状态再多，也只归到这六档。',
      render: () => (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {tones.map((t) => <li key={t.tone} className="flex items-center gap-3 text-[13px]"><span className="w-24 shrink-0"><StatusBadge tone={t.tone}>{t.label}</StatusBadge></span>{t.note}</li>)}
        </ul>
      ),
      code: `import { StatusBadge, type Tone } from '@/components/fastui/status'

const runStatus: Record<string, { tone: Tone; label: string }> = {
  queued: { tone: 'neutral', label: '排队中' },
  running: { tone: 'running', label: '运行中' },
  waiting: { tone: 'attention', label: '等你' },
  succeeded: { tone: 'success', label: '已完成' },
  limited: { tone: 'warning', label: '已限流' },
  failed: { tone: 'danger', label: '失败' },
}

export function RunStatus({ status }: { status: string }) {
  const { tone, label } = runStatus[status] ?? { tone: 'neutral', label: status }
  return <StatusBadge tone={tone}>{label}</StatusBadge>
}`,
    },
    {
      title: '换成图标',
      render: () => <StatusBadge tone="success" icon={<GitMerge aria-hidden className="size-3.5" />}>已合并</StatusBadge>,
      code: `import { GitMerge } from 'lucide-react'
import { StatusBadge } from '@/components/fastui/status'

export function Merged() {
  return (
    <StatusBadge tone="success" icon={<GitMerge aria-hidden className="size-3.5" />}>
      已合并
    </StatusBadge>
  )
}`,
    },
  ],
  api: [{ component: 'StatusBadge', props: [
    { name: 'tone', type: "'neutral' | 'running' | 'success' | 'warning' | 'danger' | 'attention'", default: "'neutral'", description: '色调。attention 只给需要人处理的事。' },
    { name: 'icon', type: 'ReactNode | false', description: '不传就是圆点。传 false 不显示，也可以换成自己的图标。' },
    { name: 'count', type: 'number', description: '文字后面的数量，超过 99 显示 99+。' },
    { name: 'children', type: 'ReactNode', description: '状态文字，必须有。' },
  ] }],
  whenToUse: ['列表、卡片、标题旁边标一个状态', '导航上显示有几件事在等你'],
  whenNot: ['普通分类或标签，直接写文字', '已经有文字说明状态，只想加个颜色提示，用 StatusDot', '当按钮点，它不能点'],
  forAgents: ['queued、paused、offline 用 neutral', 'running 用 running', 'waiting、needs_you 用 attention，别的都不许用', 'succeeded、passed、online 用 success', 'rate_limited、stale 用 warning', 'failed、conflict、revoked 用 danger', '一定要有文字，不能只靠颜色', '文字控制在 6 个字以内'],
})
