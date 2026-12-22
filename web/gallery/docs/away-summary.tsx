import { KeyRound } from 'lucide-react'
import { useState } from 'react'
import { AwaySummary, type AwayItem } from '@/components/fastui/away-summary'
import { attrs, defineDoc } from '../doc'

const items: AwayItem[] = [
  { id: 'a-1', title: '允许安装 zustand', status: 'waiting' },
  { id: 'a-2', title: '登录页窄屏修复', status: 'done' },
  { id: 'a-3', title: '补了 4 条测试', status: 'done' },
  { id: 'a-4', title: '更新接口文档', status: 'done' },
]
const failure: AwayItem = { id: 'a-5', title: '同步演示数据', status: 'failed' }
const literal = (value: unknown) => JSON.stringify(value, null, 2).replace(/"(\w+)":/g, '$1:')

function AwayDemo({ duration, limit, failed }: { duration: string; limit: number; failed: boolean }) {
  const [opened, setOpened] = useState('')
  return (
    <div className="w-full max-w-[400px]">
      <AwaySummary duration={duration} limit={limit} items={(failed ? [...items, failure] : items).map((item) => (item.id === 'a-1' ? { ...item, icon: <KeyRound /> } : item))} onOpen={(item) => setOpened(item.title)} />
      <p role="status" className="mt-3 px-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">{opened ? `打开了：${opened}` : '点一件看看'}</p>
    </div>
  )
}

export default defineDoc({
  slug: 'away-summary',
  source: 'away-summary',
  summary: '你回来时先看一句结论，再看哪件事在等你。',
  controls: {
    duration: { type: 'text', label: '离开多久', default: '2 小时' },
    limit: { type: 'number', label: '最多先显示几件', default: 5, min: 1, max: 8 },
    failed: { type: 'boolean', label: '有一件没成功', default: false },
  },
  render: (v) => <AwayDemo {...v} />,
  code: ({ duration, limit, failed }) => `import { AwaySummary, type AwayItem } from '@/components/fastui/away-summary'

const items: AwayItem[] = ${literal(failed ? [...items, failure] : items)}

function openItem(item: AwayItem) {
  window.location.assign(\`/tasks/\${item.id}\`)
}

export function Example() {
  return (
    <AwaySummary${attrs({ duration, limit }, { limit: 5 }, 4).trimEnd()}
      items={items}
      onOpen={openItem}
    />
  )
}`,
  thumb: () => <AwaySummary className="text-left" duration="2 小时" items={items.slice(0, 3)} />,
  examples: [
    {
      title: '没有新进展',
      render: () => <AwaySummary className="max-w-[400px]" duration="10 分钟" items={[]} />,
      code: `import { AwaySummary } from '@/components/fastui/away-summary'

export function Example() {
  return <AwaySummary duration="10 分钟" items={[]} />
}`,
    },
  ],
  api: [
    { component: 'AwaySummary', props: [
      { name: 'duration', type: 'string', description: '离开了多久，写好单位再传。' },
      { name: 'items', type: 'readonly AwayItem[]', description: '这段时间发生的事。标题里的数量由它算出来。' },
      { name: 'limit', type: 'number', default: '5', description: '先显示几件，其余收起来。等你的事永远不会被收起。' },
      { name: 'onOpen', type: '(item: AwayItem) => void', description: '传了以后每一行都能点。' },
    ] },
    { component: 'AwayItem', props: [
      { name: 'id', type: 'string', description: '固定且不重复。' },
      { name: 'title', type: 'string', description: '做了什么，或在等什么。' },
      { name: 'status', type: "'waiting' | 'failed' | 'done'", description: '等你、没成功、已完成。' },
      { name: 'icon', type: 'ReactNode', description: '换掉默认图标，比如用钥匙表示权限。' },
    ] },
  ],
  whenToUse: ['人离开一段时间再回来时，放在首页最上面', 'agent 在没人看着的时候继续干活'],
  whenNot: ['要在这里直接处理，用 DecisionQueue', '想看完整经过，用 RunTimeline'],
  keyboard: [{ keys: 'Tab', action: '在每件事之间移动' }, { keys: 'Enter', action: '打开这件事' }],
  forAgents: ['状态映射：needs_you → waiting，failed → failed，succeeded 和 merged → done', '正在进行的任务不要放进来', '不要自己写结论文字，组件按 items 计算', '数据没取到时先不要显示，空数组会写成“没有新进展”'],
})
