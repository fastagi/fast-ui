import { useState } from 'react'
import { TaskCard, type TaskStatus } from '@/components/fastui/task-card'
import { attrs, defineDoc } from '../doc'

function OpenDemo({ agentName, ...props }: { title: string; status: TaskStatus; agentName: string; meta: string; layout: 'card' | 'row' }) {
  const [opened, setOpened] = useState(0)
  return (
    <div className={props.layout === 'row' ? 'w-full max-w-[640px]' : 'w-full max-w-[340px]'}>
      <TaskCard {...props} agent={agentName ? { name: agentName } : undefined} onOpen={() => setOpened(opened + 1)} />
      <p aria-live="polite" className="mt-3 text-center text-[13px] text-[var(--fu-ink-2)]">{opened ? `已触发打开，共 ${opened} 次` : '点卡片任意位置打开任务'}</p>
    </div>
  )
}

const listTasks: { id: string; title: string; status: TaskStatus; agent?: string; meta: string }[] = [
  { id: 't1', title: '计费接口迁移', status: 'waiting', agent: '后端员工', meta: '等你确认数据库改动' },
  { id: 't2', title: '刷新后丢状态', status: 'running', agent: '前端员工', meta: '交班便签' },
  { id: 't3', title: '补一条刷新后的测试', status: 'queued', meta: '交班便签' },
]

export default defineDoc({
  slug: 'task-card',
  source: 'task-card',
  summary: '一眼看出这件事是什么、谁在做、要不要你管。看板和列表用同一个组件。',
  controls: {
    title: { type: 'text', label: '标题', default: '刷新后丢状态' },
    status: { type: 'select', label: '状态', default: 'running', options: [{ value: 'running', label: '运行中' }, { value: 'waiting', label: '等你处理' }, { value: 'queued', label: '排队中' }, { value: 'succeeded', label: '已完成' }, { value: 'failed', label: '失败' }, { value: 'paused', label: '已暂停' }, { value: 'cancelled', label: '已取消' }] },
    agentName: { type: 'text', label: '员工，留空表示还没分配', default: '前端员工' },
    meta: { type: 'text', label: '补充信息', default: '' },
    layout: { type: 'select', label: '布局', default: 'card', options: [{ value: 'card', label: '看板卡片' }, { value: 'row', label: '列表行' }] },
  },
  render: (v) => <OpenDemo {...v} />,
  code: ({ title, status, agentName, meta, layout }) => `import { TaskCard } from '@/components/fastui/task-card'

function openTask(id: string) {
  // 换成你的路由跳转或侧边栏。
  console.log('打开任务', id)
}

export function Example() {
  return (
    <TaskCard
      title={${JSON.stringify(title)}}
      status="${status}"${agentName ? `\n      agent={{ name: ${JSON.stringify(agentName)} }}` : ''}${attrs({ meta }) && `\n     ${attrs({ meta }).replace(/\s+/g, ' ')}`}${layout === 'row' ? '\n      layout="row"' : ''}
      onOpen={() => openTask('task-1')}
    />
  )
}`,
  thumb: () => (
    <div className="flex w-[250px] flex-col gap-2">
      <TaskCard title="刷新后丢状态" status="running" agent={{ name: '前端员工' }} className="py-3" />
      <TaskCard title="计费接口迁移" status="waiting" agent={{ name: '后端员工' }} className="py-3" />
    </div>
  ),
  examples: [
    {
      title: '放进列表',
      note: '列表里用 layout="row"。给 href 就是真链接，可以新标签页打开。',
      render: () => (
        <ul className="flex w-full flex-col gap-2">
          {listTasks.map(({ id, agent, ...task }) => <li key={id}><TaskCard {...task} layout="row" agent={agent ? { name: agent } : undefined} href="#stage" onOpen={(event) => event.preventDefault()} /></li>)}
        </ul>
      ),
      code: `import { TaskCard, type TaskStatus } from '@/components/fastui/task-card'

const tasks: { id: string; title: string; status: TaskStatus; agent?: string; meta: string }[] = [
  { id: 't1', title: '计费接口迁移', status: 'waiting', agent: '后端员工', meta: '等你确认数据库改动' },
  { id: 't2', title: '刷新后丢状态', status: 'running', agent: '前端员工', meta: '交班便签' },
  { id: 't3', title: '补一条刷新后的测试', status: 'queued', meta: '交班便签' },
]

export function TaskList() {
  return (
    <ul className="flex flex-col gap-2">
      {tasks.map(({ id, agent, ...task }) => (
        <li key={id}>
          <TaskCard {...task} layout="row" agent={agent ? { name: agent } : undefined} href={\`/tasks/\${id}\`} />
        </li>
      ))}
    </ul>
  )
}`,
    },
  ],
  api: [{ component: 'TaskCard', props: [
    { name: 'title', type: 'string', description: '要做的事。太长会换行，不会截断。' },
    { name: 'status', type: "'queued' | 'running' | 'waiting' | 'succeeded' | 'failed' | 'paused' | 'cancelled'", description: '决定标签的颜色和默认文字。' },
    { name: 'statusLabel', type: 'string', description: '换掉默认的状态文字，颜色不变。' },
    { name: 'agent', type: '{ name: string; initial?: string; src?: string }', description: '谁在做。不传就显示“还没分配”。' },
    { name: 'meta', type: 'string', description: '标题下面的一行小字，比如项目或时间。' },
    { name: 'layout', type: "'card' | 'row'", default: "'card'", description: '看板列用 card，列表用 row。' },
    { name: 'href', type: 'string', description: '整张卡变成链接。' },
    { name: 'onOpen', type: '(event: MouseEvent<HTMLElement>) => void', description: '点卡片时触发。和 href 一起用时，可以在这里拦住默认跳转。' },
  ] }],
  whenToUse: ['看板的一列任务', '任务列表、搜索结果里的一行'],
  whenNot: ['要当场批准或拒绝，用 DecisionCard', '要看每一步做了什么，用 RunTimeline'],
  keyboard: [{ keys: 'Tab', action: '移到下一张卡，每张卡只停一次' }, { keys: 'Enter', action: '打开任务' }],
  forAgents: [
    'waiting 只用于必须有人处理的任务。等机器、等排队用 queued',
    '把自己系统的状态映射到 7 个固定值，不要把原始状态字符串直接传进来',
    '跳转页面传 href，打开侧边栏传 onOpen。都不传就是纯展示',
    '不要在外面再套一层可点击的元素，也不要往卡片里塞按钮',
  ],
})
