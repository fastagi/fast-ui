import { Progress } from '@/components/fastui/progress'
import { attrs, defineDoc } from '../doc'

const tones = [{ value: 'primary', label: '主色' }, { value: 'running', label: '运行' }, { value: 'success', label: '成功' }, { value: 'attention', label: '等你' }, { value: 'warning', label: '警告' }, { value: 'danger', label: '失败' }] as const

const Budget = () => (
  <div className="w-full max-w-[260px] text-[13px]">
    <div className="flex items-baseline justify-between"><span className="font-medium">已用 920 元</span><span className="text-[var(--fu-ink-3)]">上限 1,000 元</span></div>
    <Progress role="meter" label="预算用量" value={920} max={1000} valueText="已用 920 元，上限 1,000 元" tone="attention" className="mt-2" />
  </div>
)

export default defineDoc({
  slug: 'progress',
  source: 'progress',
  summary: '一条线说清做了多少、用了多少。',
  restartOn: [],
  controls: {
    value: { type: 'number', label: '当前值', default: 40, min: 0, max: 100, step: 10 },
    tone: { type: 'select', label: '色调', default: 'primary', options: tones },
  },
  render: (v) => <div className="w-full max-w-[260px]"><Progress {...v} label="测试进度" valueText={`跑完 ${v.value}%`} /></div>,
  thumb: () => <Budget />,
  code: ({ value, tone }) => `import { Progress } from '@/components/fastui/progress'

export function Example() {
  return <Progress value={${value}}${attrs({ tone }, { tone: 'primary' }, 4)} label="测试进度" valueText="跑完 ${value}%" />
}`,
  examples: [{
    title: '用量',
    note: '会涨也会落的量，把 role 设成 meter，快到上限时换色调。',
    render: () => <Budget />,
    code: `import { Progress } from '@/components/fastui/progress'

export function Budget({ used, limit }: { used: number; limit: number }) {
  return (
    <Progress
      role="meter"
      label="预算用量"
      value={used}
      max={limit}
      valueText={\`已用 \${used} 元，上限 \${limit} 元\`}
      tone={used > limit ? 'danger' : 'attention'}
    />
  )
}`,
  }],
  api: [{ component: 'Progress', props: [
    { name: 'value', type: 'number', description: '当前值，超出范围会被截住。' },
    { name: 'max', type: 'number', default: '100', description: '最大值。' },
    { name: 'tone', type: "'primary' | 'running' | 'success' | 'attention' | 'warning' | 'danger'", default: "'primary'", description: '填充的颜色，含义和状态标签一样。' },
    { name: 'label', type: 'string', description: '量的是什么，读屏会念。必填。' },
    { name: 'valueText', type: 'string', description: '怎么念这个值，带上单位。' },
    { name: 'role', type: "'progressbar' | 'meter'", default: "'progressbar'", description: '任务往终点走用 progressbar，会涨会落的用量用 meter。' },
  ] }],
  whenToUse: ['知道总量，也知道现在到哪了', '预算、额度这类用量'],
  whenNot: ['不知道还要多久，用 ThinkingIndicator', '按设备数格子，用 CapacityBar', '上下文分几段占用，用 ContextMeter'],
  forAgents: ['label 必填，valueText 写成人话', '旁边最好有可见的数字，线条只给个大概', '不要拿它当装饰线，没有真实数值就不要渲染'],
})
