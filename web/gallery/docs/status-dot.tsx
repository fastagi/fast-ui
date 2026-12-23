import { StatusDot } from '@/components/fastui/status'
import { attrs, defineDoc } from '../doc'

const tones = [{ value: 'running', label: '运行' }, { value: 'neutral', label: '中性' }, { value: 'attention', label: '等你' }, { value: 'success', label: '成功' }, { value: 'warning', label: '警告' }, { value: 'danger', label: '失败' }] as const
const team = [
  { name: '前端员工', tone: 'running', text: '正在改交班便签' },
  { name: '后端员工', tone: 'attention', text: '等你批准' },
  { name: '测试员工', tone: 'neutral', text: '空闲' },
] as const

const Team = () => (
  <ul className="m-0 flex w-full max-w-[280px] list-none flex-col gap-3 p-0 text-[13px]">
    {team.map((m) => <li key={m.name} className="flex items-center gap-2.5"><StatusDot tone={m.tone} />{m.name}<span className="ml-auto text-[13px] text-[var(--fu-ink-2)]">{m.text}</span></li>)}
  </ul>
)

/** Plain JSX text, or a string expression when it holds characters JSX would read as code. */
const jsxText = (value: string) => (/^[^<>{}&]+$/.test(value) ? value : `{${JSON.stringify(value)}}`)

export default defineDoc({
  slug: 'status-dot',
  source: 'status',
  summary: '地方小的时候，用一个点提示状态，在跑的会动。',
  controls: {
    tone: { type: 'select', label: '色调', default: 'running', options: tones },
    size: { type: 'number', label: '直径', default: 8, min: 6, max: 16 },
    pulse: { type: 'boolean', label: '扩散', default: true },
    text: { type: 'text', label: '旁边的文字', default: '前端员工正在干活' },
  },
  render: ({ text, ...v }) => <span className="inline-flex items-center gap-2 text-[13px]"><StatusDot {...v} />{text}</span>,
  code: ({ tone, size, pulse, text }) => `import { StatusDot } from '@/components/fastui/status'

export function Example() {
  return (
    <span className="inline-flex items-center gap-2 text-[13px]">
      <StatusDot${attrs({ tone, size }, { tone: 'neutral', size: 8 }, 6)}${pulse === (tone === 'running') ? '' : ` pulse={${pulse}}`} />
      ${jsxText(text)}
    </span>
  )
}`,
  thumb: () => <Team />,
  examples: [
    { title: '员工列表', note: '旁边有文字，点就不用再念一遍。', render: () => <Team />, code: `import { StatusDot, type Tone } from '@/components/fastui/status'

const team: { name: string; tone: Tone; text: string }[] = [
  { name: '前端员工', tone: 'running', text: '正在改交班便签' },
  { name: '后端员工', tone: 'attention', text: '等你批准' },
  { name: '测试员工', tone: 'neutral', text: '空闲' },
]

export function Team() {
  return (
    <ul className="flex w-full max-w-[280px] flex-col gap-3 text-[13px]">
      {team.map((member) => (
        <li key={member.name} className="flex items-center gap-2.5">
          <StatusDot tone={member.tone} />
          {member.name}
          <span className="ml-auto text-[13px] text-[var(--fu-ink-2)]">{member.text}</span>
        </li>
      ))}
    </ul>
  )
}` },
    { title: '旁边没有文字', note: '这时要传 label，不然读屏的人不知道它是什么意思。', render: () => <StatusDot tone="success" label="在线" size={10} />, code: `import { StatusDot } from '@/components/fastui/status'

export function Online() {
  return <StatusDot tone="success" label="在线" size={10} />
}` },
  ],
  api: [{ component: 'StatusDot', props: [
    { name: 'tone', type: "'neutral' | 'running' | 'success' | 'warning' | 'danger' | 'attention'", default: "'neutral'", description: '色调，含义和状态标签一样。' },
    { name: 'size', type: 'number', default: '8', description: '直径，单位像素。' },
    { name: 'pulse', type: 'boolean', default: "tone === 'running'", description: '向外扩散的圈。只有在跑的默认会动，系统开了减少动态就停下。' },
    { name: 'label', type: 'string', description: '给读屏用的说明。旁边已经有文字就不用传。' },
  ] }],
  whenToUse: ['列表行、头像旁边、标签页标题，放不下完整标签的地方'],
  whenNot: ['单独放一个点又没有文字或 label', '想让状态更醒目，用 StatusBadge'],
  forAgents: ['色调映射和 StatusBadge 完全一样', '旁边没有可见文字时必须传 label', '不要给已完成或失败的状态开 pulse，会让人以为还在跑'],
})
