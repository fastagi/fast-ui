import { useState } from 'react'
import { AgentTree, type AgentTreeNode } from '@/components/fastui/agent-tree'
import type { RunStatus } from '@/components/fastui/run-controls'
import { defineDoc } from '../doc'

const testMeta: Partial<Record<RunStatus, string>> = { waiting: '等你确认数据', failed: '1 条没通过' }
const tree = (testStatus: RunStatus): AgentTreeNode[] => [
  { id: 'root', title: '修好丢状态', status: 'running', meta: '组长', children: [
    { id: 'store', title: '改存储', status: 'succeeded', meta: '前端员工' },
    { id: 'test', title: '补测试', status: testStatus, meta: testMeta[testStatus] ?? '测试员工', children: [
      { id: 'unit', title: '单元测试', status: 'succeeded', meta: '4 条通过' },
      { id: 'e2e', title: '刷新后再打开页面', status: testStatus, meta: testMeta[testStatus] ?? '测试员工' },
    ] },
    { id: 'doc', title: '写说明', status: 'queued', meta: '等测试完成' },
  ] },
]

function SelectDemo() {
  const [selected, setSelected] = useState<AgentTreeNode>()
  return (
    <div className="flex w-full flex-col gap-3">
      <AgentTree nodes={tree('waiting')} selectedId={selected?.id} onSelect={setSelected} />
      <p role="status" className="text-[13px] text-[var(--fu-ink-2)]">{selected ? `正在看：${selected.title}` : '点一个任务看详情'}</p>
    </div>
  )
}

export default defineDoc({
  slug: 'agent-tree',
  source: 'agent-tree',
  summary: '看清谁派给了谁，哪一支在等你。',
  controls: {
    testStatus: { type: 'select', label: '“补测试”的状态', default: 'running', options: [{ value: 'running', label: '运行中' }, { value: 'waiting', label: '等你' }, { value: 'failed', label: '失败' }, { value: 'succeeded', label: '完成' }] },
    startCollapsed: { type: 'boolean', label: '一开始收起这一支', default: false },
  },
  render: ({ testStatus, startCollapsed }) => <AgentTree className="max-w-[480px]" nodes={tree(testStatus)} defaultCollapsedIds={startCollapsed ? ['test'] : undefined} />,
  code: ({ testStatus, startCollapsed }) => `import { AgentTree, type AgentTreeNode } from '@/components/fastui/agent-tree'

const nodes: AgentTreeNode[] = [
  {
    id: 'root',
    title: '修好丢状态',
    status: 'running',
    meta: '组长',
    children: [
      { id: 'store', title: '改存储', status: 'succeeded', meta: '前端员工' },
      {
        id: 'test',
        title: '补测试',
        status: '${testStatus}',
        meta: '${testMeta[testStatus] ?? '测试员工'}',
        children: [
          { id: 'unit', title: '单元测试', status: 'succeeded', meta: '4 条通过' },
          { id: 'e2e', title: '刷新后再打开页面', status: '${testStatus}', meta: '${testMeta[testStatus] ?? '测试员工'}' },
        ],
      },
      { id: 'doc', title: '写说明', status: 'queued', meta: '等测试完成' },
    ],
  },
]

export function Example() {
  return <AgentTree nodes={nodes}${startCollapsed ? ` defaultCollapsedIds={['test']}` : ''} />
}`,
  thumb: () => <AgentTree className="max-w-[260px]" nodes={[{ id: 'r', title: '修好丢状态', status: 'running', meta: '组长', children: [{ id: 'a', title: '改存储', status: 'succeeded', meta: '前端员工' }, { id: 'b', title: '补测试', status: 'running', meta: '测试员工' }] }]} />,
  examples: [
    {
      title: '点任务看详情',
      note: '传了 onSelect，点整行是选中，点箭头才是展开。',
      render: () => <SelectDemo />,
      code: `import { useState } from 'react'
import { AgentTree, type AgentTreeNode } from '@/components/fastui/agent-tree'

export function TreeWithDetail({ nodes }: { nodes: AgentTreeNode[] }) {
  const [selected, setSelected] = useState<AgentTreeNode>()
  return (
    <div className="flex flex-col gap-3">
      <AgentTree nodes={nodes} selectedId={selected?.id} onSelect={setSelected} />
      <p role="status">{selected ? \`正在看：\${selected.title}\` : '点一个任务看详情'}</p>
    </div>
  )
}`,
    },
  ],
  api: [
    { component: 'AgentTree', props: [
      { name: 'nodes', type: 'AgentTreeNode[]', description: '最上层的任务。空数组会显示 emptyText。' },
      { name: 'label', type: 'string', default: "'子任务'", description: '给读屏软件的名字。' },
      { name: 'defaultCollapsedIds', type: 'string[]', default: '[]', description: '一开始收起的任务。后来新增的会默认展开。' },
      { name: 'selectedId', type: 'string', description: '当前选中的任务，和 onSelect 一起用。' },
      { name: 'onSelect', type: '(node: AgentTreeNode) => void', description: '点击或按 Enter 时调用。不传时，这两个动作改为展开和收起。' },
      { name: 'emptyText', type: 'ReactNode', default: "'还没有拆出子任务。'", description: '没有任务时的文字。' },
    ] },
    { component: 'AgentTreeNode', props: [
      { name: 'id', type: 'string', description: '整棵树里不能重复。' },
      { name: 'title', type: 'string', description: '任务名，太长会截断。' },
      { name: 'status', type: 'RunStatus', description: '和运行状态用同一套。' },
      { name: 'meta', type: 'ReactNode', description: '右侧小字，写谁在做，或在等什么。' },
      { name: 'children', type: 'AgentTreeNode[]', description: '它派出去的任务。' },
    ] },
  ],
  whenToUse: ['一个任务拆给了几个员工，要看全局', '找出是哪一支卡住了'],
  whenNot: ['只有一个员工按顺序做，用时间线', '任务之间是依赖关系，不是派发关系'],
  keyboard: [{ keys: '↑ / ↓', action: '上下移动' }, { keys: '→', action: '展开，已展开就进到第一个子任务' }, { keys: '←', action: '收起，已收起就回到上一级' }, { keys: 'Home / End', action: '到第一个或最后一个' }, { keys: 'Enter / 空格', action: '选中。没有 onSelect 时展开或收起' }],
  forAgents: [
    'children 表示谁派给谁，不表示先后顺序',
    'waiting 只给等人的任务。等别的任务完成用 queued，并在 meta 里写等谁',
    'id 在整棵树里唯一，展开状态靠它记住',
    '不用自己汇总。收起的分支里有人在等或失败时，会自动显示数量',
    'meta 只放短文字，不放按钮，树里的行不能再嵌可点的东西',
  ],
})
