import { useState } from 'react'
import { AgentCard, type AgentState } from '@/components/fastui/agent-card'
import { attrs, defineDoc } from '../doc'

interface DemoProps { name: string; role: string; status: AgentState; task: string; used: number; capacity: number }

function CardDemo(props: DemoProps) {
  const [handled, setHandled] = useState(false)
  const [opened, setOpened] = useState(false)
  const { task, status, ...rest } = props
  return (
    <div className="w-full max-w-[400px]">
      <AgentCard
        {...rest}
        status={handled ? 'working' : status}
        task={handled ? '收到答复，接着做' : task}
        onOpenTask={task || status === 'waiting' ? () => (status === 'waiting' ? setHandled(true) : setOpened(true)) : undefined}
      />
      <p role="status" className="mt-3 min-h-5 text-center text-[13px] text-[var(--fu-ink-2)]">{handled ? '你处理完了，它继续干活' : opened ? '这里会打开任务详情' : ''}</p>
    </div>
  )
}

export default defineDoc({
  slug: 'agent-card',
  source: 'agent-card',
  summary: '这个员工在做什么，还能接几个，是不是在等你。',
  controls: {
    status: { type: 'select', label: '状态', default: 'working', options: [{ value: 'working', label: '工作中' }, { value: 'waiting', label: '等你处理' }, { value: 'idle', label: '空闲' }, { value: 'offline', label: '离线' }] },
    name: { type: 'text', label: '名字', default: '前端员工' },
    role: { type: 'text', label: '擅长', default: '改界面、写测试' },
    task: { type: 'text', label: '当前任务', default: '修好丢状态' },
    used: { type: 'number', label: '正在跑', default: 1, min: 0, max: 8 },
    capacity: { type: 'number', label: '最多同时跑', default: 4, min: 0, max: 8 },
  },
  render: (v) => <CardDemo {...v} />,
  code: (v) => `import { AgentCard } from '@/components/fastui/agent-card'

function openTask() {
  // 打开任务详情，或跳到等你处理的地方
}

export function Example() {
  return (
    <AgentCard${attrs(v, {}, 4).trimEnd()}
      onOpenTask={openTask}
    />
  )
}`,
  thumb: () => <div className="w-[250px]"><AgentCard name="前端员工" status="waiting" role="改界面" task="计费迁移在等你" used={1} capacity={4} /></div>,
  examples: [
    {
      title: '一队员工',
      note: '需要你处理的排在最前面。',
      render: () => <div className="flex w-full max-w-[400px] flex-col gap-3"><AgentCard name="后端员工" role="接口、数据库" status="waiting" task="计费迁移在等你" used={3} capacity={4} /><AgentCard name="测试员工" role="回归、验收" status="idle" used={0} capacity={2} /></div>,
      code: `import { AgentCard, type AgentState } from '@/components/fastui/agent-card'

const team: { id: string; name: string; role: string; status: AgentState; task?: string; used: number; capacity: number }[] = [
  { id: 'backend', name: '后端员工', role: '接口、数据库', status: 'waiting', task: '计费迁移在等你', used: 3, capacity: 4 },
  { id: 'qa', name: '测试员工', role: '回归、验收', status: 'idle', used: 0, capacity: 2 },
]

export function Team() {
  return (
    <div className="flex max-w-[400px] flex-col gap-3">
      {team.map(({ id, ...agent }) => (
        <AgentCard key={id} {...agent} />
      ))}
    </div>
  )
}`,
    },
  ],
  api: [{ component: 'AgentCard', props: [
    { name: 'name', type: 'string', description: '员工名字，头像图案由它算出来。' },
    { name: 'status', type: "'idle' | 'working' | 'waiting' | 'offline'", description: 'waiting 只表示要人处理才能继续。' },
    { name: 'used', type: 'number', description: '正在跑的任务数。' },
    { name: 'capacity', type: 'number', description: '最多同时跑几个。' },
    { name: 'role', type: 'ReactNode', description: '擅长什么，几个字就够。' },
    { name: 'task', type: 'ReactNode', description: '正在做的事，或者在等你什么。不传时按状态给一句默认的话。' },
    { name: 'onOpenTask', type: '() => void', description: '传了以后，任务这一行可以点开。waiting 时一定要传。' },
    { name: 'statusLabel', type: 'string', description: '换掉状态文字。' },
    { name: 'avatarSrc', type: 'string', description: '用图片代替自动生成的图案。' },
    { name: 'selected', type: 'boolean', default: 'false', description: '选中时边框更深。' },
  ] }],
  whenToUse: ['团队页列出所有员工', '看谁有空、谁卡住了'],
  whenNot: ['派任务时选人，用 AgentPicker', '看一次执行的过程，用 RunTimeline'],
  keyboard: [{ keys: 'Tab', action: '移到任务这一行' }, { keys: 'Enter / 空格', action: '打开任务' }],
  forAgents: ['排队、限流、等别的员工，都不是 waiting，用 working 并在 task 里写清楚', 'task 只写一句话，别塞整段说明', '做满了不用换状态，格子和数字会表示', '列表里把 waiting 排在最前'],
})
