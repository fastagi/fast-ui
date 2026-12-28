import { useState } from 'react'
import { AgentPicker, type AgentOption } from '@/components/fastui/agent-picker'
import { attrs, defineDoc } from '../doc'

const agents: AgentOption[] = [
  { id: 'frontend', name: '前端员工', fit: 0.95, reason: '改过 notes.ts，现在空闲' },
  { id: 'qa', name: '测试员工', fit: 0.6, reason: '还有 2 个任务，约等 20 分钟' },
  { id: 'product', name: '产品员工', fit: 0.3, reason: '熟悉这个项目', unavailable: '不能改代码' },
]

function PickDemo({ list = agents, initial = 'frontend', ...props }: { list?: AgentOption[]; initial?: string | null; label?: string; loading?: boolean; disabled?: boolean }) {
  const [agentId, setAgentId] = useState(initial)
  return <AgentPicker {...props} className="max-w-[380px]" agents={list} value={agentId} onValueChange={setAgentId} />
}

const withBusy = (busy: boolean) => agents.map((agent) => busy && agent.id === 'frontend' ? { ...agent, unavailable: '设备离线，连上后才能接活' } : agent)

export default defineDoc({
  slug: 'agent-picker',
  source: 'agent-picker',
  summary: '最适合的员工排在最前面，并告诉你为什么。不能选的也说清原因。',
  restartOn: ['offline'],
  controls: {
    label: { type: 'text', label: '标题', default: '派给谁' },
    offline: { type: 'boolean', label: '前端员工掉线', default: false },
    loading: { type: 'boolean', label: '加载中', default: false },
    disabled: { type: 'boolean', label: '不可用', default: false },
  },
  render: ({ offline, ...v }) => <PickDemo {...v} list={withBusy(offline)} initial={offline ? null : 'frontend'} />,
  code: ({ offline, ...v }) => `import { useState } from 'react'
import { AgentPicker, type AgentOption } from '@/components/fastui/agent-picker'

const agents: AgentOption[] = [
  { id: 'frontend', name: '前端员工', fit: 0.95, reason: '改过 notes.ts，现在空闲'${offline ? ", unavailable: '设备离线，连上后才能接活'" : ''} },
  { id: 'qa', name: '测试员工', fit: 0.6, reason: '还有 2 个任务，约等 20 分钟' },
  { id: 'product', name: '产品员工', fit: 0.3, reason: '熟悉这个项目', unavailable: '不能改代码' },
]

export function Example() {
  const [agentId, setAgentId] = useState<string | null>(${offline ? 'null' : "'frontend'"})

  return (
    <AgentPicker${attrs(v, { label: '派给谁', loading: false, disabled: false }, 4).trimEnd()}
      agents={agents}
      value={agentId}
      onValueChange={setAgentId}
    />
  )
}`,
  examples: [
    {
      title: '还没有员工',
      note: '空的时候告诉人下一步做什么。',
      render: () => <PickDemo list={[]} initial={null} />,
      code: `import { useState } from 'react'
import { AgentPicker } from '@/components/fastui/agent-picker'

export function Example() {
  const [agentId, setAgentId] = useState<string | null>(null)
  return <AgentPicker agents={[]} value={agentId} onValueChange={setAgentId} emptyText="还没有员工，先去添加一个。" />
}`,
    },
  ],
  api: [
    { component: 'AgentPicker', props: [
      { name: 'agents', type: 'AgentOption[]', description: '全部员工，不用先排序。不能用的也要传进来。' },
      { name: 'value', type: 'string | null', description: '选中的员工 id。没选就传 null。' },
      { name: 'onValueChange', type: '(id: string) => void', description: '换人时触发。' },
      { name: 'label', type: 'string', default: "'派给谁'", description: '这组选项的标题。' },
      { name: 'loading', type: 'boolean', default: 'false', description: '正在计算谁合适。' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '整组都不能选。' },
      { name: 'emptyText', type: 'string', default: "'还没有员工，先去添加一个。'", description: '没有员工时显示的话。' },
    ] },
    { component: 'AgentOption', props: [
      { name: 'id', type: 'string', description: '员工的固定编号。' },
      { name: 'name', type: 'string', description: '员工名字。' },
      { name: 'fit', type: 'number', description: '适合程度，越大越靠前。只用来排序，不会显示。' },
      { name: 'reason', type: 'string', description: '为什么适合，或者要等多久。' },
      { name: 'unavailable', type: 'string', description: '不能选的原因。传了就排到最后，并替换 reason。' },
      { name: 'initial', type: 'string', description: '头像里的字，默认取名字第一个字。' },
      { name: 'src', type: 'string', description: '头像图片地址。' },
    ] },
  ],
  whenToUse: ['派任务时选一个员工', '想推荐人选，又想让人看到理由'],
  whenNot: ['要同时选多个员工，这里只能选一个', '只是在文字里提到员工，用 MentionMenu'],
  keyboard: [{ keys: 'Tab', action: '进入这组选项，再按一次离开' }, { keys: '↑ ↓', action: '换一个员工，跳过不能选的' }],
  forAgents: [
    'reason 写具体事实，比如改过哪个文件、要等多久。不要写“匹配度 95%”',
    '不能用的员工不要过滤掉，传 unavailable 说明原因',
    '忙但能排队的员工不算 unavailable，在 reason 里写要等多久',
    '选中的员工后来变成不能用时，组件不会自动换人，提交前要自己检查',
  ],
})
