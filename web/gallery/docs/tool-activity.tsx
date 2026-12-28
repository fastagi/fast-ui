import { useEffect, useState } from 'react'
import { ToolActivity, type ToolCall, type ToolConnection, type ToolStatus } from '@/components/fastui/tool-activity'
import { attrs, defineDoc } from '../doc'

const calls: ToolCall[] = [
  { id: '1', kind: 'read', target: 'src/store/notes.ts', status: 'done', durationMs: 120, output: 'export function createStore() {\n  const items = ref([])' },
  { id: '2', kind: 'edit', target: 'src/store/notes.ts', status: 'done', durationMs: 1800, output: '+6 −2，加入读取和保存' },
  { id: '3', kind: 'execute', target: 'pnpm test notes', status: 'failed', durationMs: 4200, input: 'pnpm test notes', output: '刷新后应有 2 条，实际 0 条\nnotes.spec.ts 第 31 行' },
  { id: '4', kind: 'edit', target: 'src/store/notes.ts', status: 'done', durationMs: 900, output: '+1，启动时先读取一次' },
]
const notes: Record<ToolConnection, string | undefined> = { connecting: undefined, live: undefined, reconnecting: '日志停在 10:42', failed: '保留到 10:42' }

function StreamDemo({ title, connection: first, lastStatus }: { title: string; connection: ToolConnection; lastStatus: ToolStatus }) {
  const [connection, setConnection] = useState(first)
  const [last, setLast] = useState<ToolCall>(() => ({
    id: '5', kind: 'execute', target: 'pnpm test notes', status: lastStatus, startedAt: Date.now(), input: 'pnpm test notes',
    ...((lastStatus === 'paused' || lastStatus === 'cancelled') && { durationMs: 2100 }),
    ...(lastStatus === 'done' && { durationMs: 3800, output: '4 条通过' }),
    ...(lastStatus === 'failed' && { durationMs: 5100, output: '1 条没通过：空内容不能提交' }),
  }))
  const online = connection === 'live'
  useEffect(() => {
    if (!online || last.status !== 'running') return
    const timer = setTimeout(() => setLast((call) => ({ ...call, status: 'done', durationMs: 8000, output: '4 条通过' })), 8000)
    return () => clearTimeout(timer)
  }, [online, last.status])
  useEffect(() => {
    if (connection !== 'reconnecting' || first === 'reconnecting') return
    const timer = setTimeout(() => setConnection('live'), 1500)
    return () => clearTimeout(timer)
  }, [connection, first])
  return <ToolActivity className="max-w-[560px]" title={title} connection={connection} connectionNote={notes[connection]} onRetry={() => setConnection('reconnecting')} calls={[...calls, last]} />
}

const lastCode: Record<ToolStatus, string> = {
  paused: `durationMs: 2100, input: 'pnpm test notes'`,
  cancelled: `durationMs: 2100, input: 'pnpm test notes'`,
  running: `startedAt: Date.now(), input: 'pnpm test notes'`,
  done: `durationMs: 3800, input: 'pnpm test notes', output: '4 条通过'`,
  failed: `durationMs: 5100, input: 'pnpm test notes', output: '1 条没通过：空内容不能提交'`,
}

export default defineDoc({
  slug: 'tool-activity',
  source: 'tool-activity',
  summary: '成功的调用收成一行，失败的自己展开。',
  restartOn: ['connection', 'lastStatus'],
  controls: {
    title: { type: 'text', label: '标题', default: '工具活动' },
    connection: { type: 'select', label: '连接状态', default: 'live', options: [{ value: 'connecting', label: '连接中' }, { value: 'live', label: '实时' }, { value: 'reconnecting', label: '重连中' }, { value: 'failed', label: '已断开' }] },
    lastStatus: { type: 'select', label: '最后一次调用', default: 'running', options: [{ value: 'running', label: '进行中' }, { value: 'paused', label: '已暂停' }, { value: 'cancelled', label: '已终止' }, { value: 'done', label: '成功' }, { value: 'failed', label: '失败' }] },
  },
  render: (v) => <StreamDemo {...v} />,
  code: ({ title, connection, lastStatus }) => `import { useState } from 'react'
import { ToolActivity, type ToolCall, type ToolConnection } from '@/components/fastui/tool-activity'

const calls: ToolCall[] = [
  { id: '1', kind: 'read', target: 'src/store/notes.ts', status: 'done', durationMs: 120, output: 'export function createStore() {\\n  const items = ref([])' },
  { id: '2', kind: 'edit', target: 'src/store/notes.ts', status: 'done', durationMs: 1800, output: '+6 −2，加入读取和保存' },
  { id: '3', kind: 'execute', target: 'pnpm test notes', status: 'failed', durationMs: 4200, input: 'pnpm test notes', output: '刷新后应有 2 条，实际 0 条\\nnotes.spec.ts 第 31 行' },
  { id: '4', kind: 'execute', target: 'pnpm test notes', status: '${lastStatus}', ${lastCode[lastStatus]} },
]

export function Example() {
  const [connection, setConnection] = useState<ToolConnection>('${connection}')

  function reconnect() {
    setConnection('reconnecting')
    // 在这里重新打开事件流，连上后 setConnection('live')，失败就回到 'failed'
  }

  return (
    <ToolActivity${attrs({ title }, { title: '工具活动' }, 4).trimEnd()}
      calls={calls}
      connection={connection}${notes[connection] ? `\n      connectionNote="${notes[connection]}"` : ''}
      onRetry={reconnect}
    />
  )
}`,
  examples: [
    {
      title: '跑完以后的记录',
      note: '运行结束就不传 connection，标题右边不再显示连接状态。',
      render: () => <ToolActivity title="用了 3 次工具" calls={[{ id: 's', kind: 'search', target: 'localStorage', status: 'done', durationMs: 310, output: '3 个文件，7 处' }, { id: 'o', kind: 'other', label: '截图', target: '便签列表页', status: 'done', durationMs: 2400 }, { id: 'e', kind: 'execute', target: 'pnpm build', status: 'done', durationMs: 68_000, output: '构建完成' }]} />,
      code: `import { ToolActivity } from '@/components/fastui/tool-activity'

export function FinishedCalls() {
  return (
    <ToolActivity
      title="用了 3 次工具"
      calls={[
        { id: 's', kind: 'search', target: 'localStorage', status: 'done', durationMs: 310, output: '3 个文件，7 处' },
        { id: 'o', kind: 'other', label: '截图', target: '便签列表页', status: 'done', durationMs: 2400 },
        { id: 'e', kind: 'execute', target: 'pnpm build', status: 'done', durationMs: 68_000, output: '构建完成' },
      ]}
    />
  )
}`,
    },
    {
      title: '刚连上，还没有记录',
      render: () => <ToolActivity calls={[]} connection="connecting" />,
      code: `import { ToolActivity } from '@/components/fastui/tool-activity'

export function Connecting() {
  return <ToolActivity calls={[]} connection="connecting" />
}`,
    },
  ],
  api: [
    { component: 'ToolActivity', props: [
      { name: 'calls', type: 'ToolCall[]', description: '按发生顺序排列的调用。断线时继续传旧记录，不要清空。' },
      { name: 'title', type: 'ReactNode', default: "'工具活动'", description: '左上角标题。' },
      { name: 'connection', type: "'connecting' | 'live' | 'reconnecting' | 'failed'", description: '事件流的连接状态。运行结束后不传。' },
      { name: 'connectionNote', type: 'ReactNode', description: '跟在连接状态后面的话，比如日志停在几点。' },
      { name: 'onRetry', type: '() => void', description: '连接失败时显示“重新连接”，点了调用它。' },
      { name: 'emptyText', type: 'ReactNode', description: '没有记录时的文字。默认会按连接状态变化。' },
    ] },
    { component: 'ToolCall', props: [
      { name: 'id', type: 'string', description: '稳定的唯一标识。展开状态靠它记住。' },
      { name: 'kind', type: "'read' | 'edit' | 'execute' | 'search' | 'other'", description: '调用类型，决定行首的词。' },
      { name: 'target', type: 'string', description: '文件路径、命令或搜索词。太长会截断。' },
      { name: 'status', type: "'running' | 'paused' | 'cancelled' | 'done' | 'failed'", description: '调用状态。failed 会自动展开。' },
      { name: 'label', type: 'string', description: '换掉行首的词，比如“截图”。' },
      { name: 'startedAt', type: 'number', description: '开始时间，毫秒时间戳。进行中时用来计时。' },
      { name: 'durationMs', type: 'number', description: '最终用时，结束后显示。' },
      { name: 'input', type: 'string', description: '传给工具的内容，展开后可以复制。' },
      { name: 'output', type: 'string', description: '工具返回的内容，展开后可以复制。' },
    ] },
  ],
  whenToUse: ['显示智能体读了什么、改了什么、跑了什么', '排查失败，要看到当时的输入和输出'],
  whenNot: ['只想看大步骤，用 RunTimeline', '一条命令的连续输出，用 LogStream', '几千条调用一次全放，先分页'],
  keyboard: [{ keys: 'Tab', action: '在每次调用之间移动' }, { keys: 'Enter / 空格', action: '展开或收起这次调用' }],
  forAgents: [
    '工具名映射到 kind：读文件 read，写文件 edit，跑命令 execute，查找 search，其余 other 并写 label',
    '断线时 connection 传 reconnecting 或 failed，calls 保持原样，不要传空数组',
    '不要自己控制展开。失败会自动展开，人手动收起后会一直收着',
    '同一次调用从 running 到 done 要用同一个 id',
    '展示前先去掉输入输出里的密钥和口令，组件不会替你隐藏',
  ],
})
