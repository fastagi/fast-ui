import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { DecisionQueue, type DecisionQueueItem } from '@/components/fastui/decision-queue'
import { attrs, defineDoc } from '../doc'

const items: DecisionQueueItem[] = [
  { id: 'd-1', title: '允许安装 zustand？', meta: '权限申请，交班便签', actions: [{ id: 'allow', label: '允许', outcome: 'approved', result: '已允许' }, { id: 'deny', label: '拒绝', outcome: 'rejected', result: '已拒绝' }] },
  { id: 'd-2', title: '验收 4/4，合并到 main？', meta: '合并确认，PR #12', actions: [{ id: 'merge', label: '合并', outcome: 'approved', result: '已合并', highRisk: true, confirmText: '合并后会自动发布，不能撤销。' }] },
  { id: 'd-3', title: '完成的事项，隐藏还是置灰？', meta: '需求澄清，产品员工', actions: [{ id: 'dim', label: '置灰保留', outcome: 'approved' }, { id: 'hide', label: '隐藏', outcome: 'approved' }] },
  { id: 'd-4', title: '本周预算用了 92%，追加 200 元？', meta: '预算确认，计费迁移', actions: [{ id: 'topup', label: '追加', outcome: 'approved', result: '已追加' }] },
]
const literal = (value: unknown) => JSON.stringify(value, null, 2).replace(/"(\w+)":/g, '$1:')
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function QueueDemo({ title, count, undoSeconds, loading }: { title: string; count: number; undoSeconds: number; loading: boolean }) {
  const [round, setRound] = useState(0)
  return (
    <div className="flex w-full max-w-[600px] flex-col items-center gap-3">
      <DecisionQueue key={round} title={title} items={items.slice(0, count)} undoSeconds={undoSeconds} loading={loading} emptyText="3 个任务正在继续，需要你时会出现在这里。" onCommit={() => wait(500)} />
      <Button variant="ghost" size="sm" onClick={() => setRound(round + 1)}>恢复示例</Button>
    </div>
  )
}

function ErrorDemo() {
  const [state, setState] = useState<'error' | 'loading' | 'ready'>('error')
  return (
    <DecisionQueue
      className="max-w-[480px]"
      items={state === 'ready' ? items.slice(0, 2) : []}
      loading={state === 'loading'}
      error={state === 'error' ? '没取到待处理的事，检查一下网络' : undefined}
      onRetry={() => { setState('loading'); setTimeout(() => setState('ready'), 900) }}
      onCommit={() => wait(500)}
    />
  )
}

function OpenDemo() {
  const [opened, setOpened] = useState('')
  return (
    <div className="w-full max-w-[480px]">
      <DecisionQueue items={items.slice(0, 2)} onOpen={(item) => setOpened(item.title)} onCommit={() => wait(500)} />
      <p role="status" className="mt-3 px-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">{opened ? `打开了：${opened}` : '点标题看看'}</p>
    </div>
  )
}

export default defineDoc({
  slug: 'decision-queue',
  source: 'decision-queue',
  summary: '所有等你的事排成一列，处理一件收起一件，下面的自动补上来。',
  controls: {
    title: { type: 'text', label: '标题', default: '等你处理' },
    count: { type: 'number', label: '待处理数量', default: 4, min: 0, max: 4 },
    undoSeconds: { type: 'number', label: '撤销时间（秒）', default: 5, min: 0, max: 15 },
    loading: { type: 'boolean', label: '加载中', default: false },
  },
  render: (v) => <QueueDemo {...v} />,
  code: ({ count, ...v }) => `import type { DecisionAction } from '@/components/fastui/decision-card'
import { DecisionQueue, type DecisionQueueItem } from '@/components/fastui/decision-queue'

const items: DecisionQueueItem[] = ${literal(items.slice(0, count))}

// 每件事的撤销时间过了才会执行。失败就抛出原因，这一行会重新打开。
async function sendDecision(item: DecisionQueueItem, action: DecisionAction) {
  const response = await fetch(\`/api/decisions/\${item.id}\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ choice: action.id }),
    keepalive: true,
  })
  if (!response.ok) throw new Error('网络不太稳，请再试一次')
}

export function Example() {
  return (
    <DecisionQueue${attrs(v, { title: '等你处理', undoSeconds: 5, loading: false }, 4).trimEnd()}
      items={items}
      emptyText="3 个任务正在继续，需要你时会出现在这里。"
      onCommit={sendDecision}
    />
  )
}`,
  thumb: () => <DecisionQueue className="text-left" items={[{ id: 'a', title: '允许安装 zustand？', actions: [{ id: 'ok', label: '允许', outcome: 'approved' }] }, { id: 'b', title: '追加 200 元？', actions: [{ id: 'ok', label: '追加', outcome: 'approved' }] }]} onCommit={() => {}} />,
  examples: [
    {
      title: '点标题看详情',
      note: '一行放不下依据。让标题能点开，去看完整的审批卡。',
      render: () => <OpenDemo />,
      code: `import { useState } from 'react'
import { DecisionQueue, type DecisionQueueItem } from '@/components/fastui/decision-queue'

const items: DecisionQueueItem[] = ${literal(items.slice(0, 2))}

function sendDecision(item: DecisionQueueItem, choice: string) {
  return fetch(\`/api/decisions/\${item.id}\`, { method: 'POST', body: choice })
}

export function Example() {
  const [opened, setOpened] = useState('')
  return (
    <>
      <DecisionQueue items={items} onOpen={(item) => setOpened(item.title)} onCommit={(item, action) => sendDecision(item, action.id)} />
      {opened && <p>打开了：{opened}</p>}
    </>
  )
}`,
    },
    {
      title: '没加载出来',
      note: '出错时要说出来，不能显示成“都处理完了”。点重试看恢复过程。',
      render: () => <ErrorDemo />,
      code: `import { DecisionQueue, type DecisionQueueItem } from '@/components/fastui/decision-queue'

interface Props {
  items: DecisionQueueItem[]
  loading: boolean
  failed: boolean
  reload: () => void
}

function sendDecision(item: DecisionQueueItem, choice: string) {
  return fetch(\`/api/decisions/\${item.id}\`, { method: 'POST', body: choice })
}

export function Example({ items, loading, failed, reload }: Props) {
  return (
    <DecisionQueue
      items={items}
      loading={loading}
      error={failed ? '没取到待处理的事，检查一下网络' : undefined}
      onRetry={reload}
      onCommit={(item, action) => sendDecision(item, action.id)}
    />
  )
}`,
    },
  ],
  api: [
    { component: 'DecisionQueue', props: [
      { name: 'items', type: 'readonly DecisionQueueItem[]', description: '待处理的事，按你给的顺序显示。' },
      { name: 'onCommit', type: '(item, action) => void | Promise<unknown>', description: '每件事撤销时间过了才执行，只执行一次。失败时抛出原因，这一行会重新打开。' },
      { name: 'title', type: 'string', default: "'等你处理'", description: '标题，后面跟着剩余数量。' },
      { name: 'onOpen', type: '(item) => void', description: '传了以后标题可以点，用来打开详情。' },
      { name: 'undoSeconds', type: 'number', default: '5', description: '能撤销多久。0 表示点了就提交。' },
      { name: 'loading', type: 'boolean', default: 'false', description: '第一次加载时显示占位。' },
      { name: 'error', type: 'ReactNode', description: '没加载出来的原因。' },
      { name: 'onRetry', type: '() => void', description: '传了以后，出错时显示重试按钮。' },
      { name: 'emptyTitle', type: 'string', default: "'都处理完了'", description: '全部处理完的标题。' },
      { name: 'emptyText', type: 'ReactNode', default: "'需要你决定时，会出现在这里。'", description: '全部处理完的说明。' },
    ] },
    { component: 'DecisionQueueItem', props: [
      { name: 'id', type: 'string', description: '固定且不重复。' },
      { name: 'title', type: 'string', description: '要决定什么。' },
      { name: 'meta', type: 'ReactNode', description: '类型和来源。' },
      { name: 'actions', type: 'DecisionActions', description: '1 到 3 个选择，格式和 DecisionCard 一样。' },
      { name: 'state', type: "'open' | 'approved' | 'rejected' | 'expired'", default: "'open'", description: '在别处处理完时改掉它，这一行会收起。' },
    ] },
  ],
  whenToUse: ['收件箱、首页这类要连着处理好几件事的地方', '每件事一句话就能看懂'],
  whenNot: ['只有一件事要决定，用 DecisionCard，依据更完整', '列的是任务进度，不需要人决定'],
  keyboard: [{ keys: 'Tab', action: '走到这一行的按钮' }, { keys: 'Enter / 空格', action: '选择。之后焦点自动到下一件' }, { keys: 'Esc', action: '退出再确认' }],
  forAgents: [
    'items 的 id 必须来自数据，不要用数组下标',
    '提交成功后可以晚点再从 items 里移除，组件已经把那一行收起来了',
    '数量由组件计算，不要在外面再减一次',
    '焦点会落到下一行，而不是下一行的按钮，这样连按 Enter 不会批准没看过的事。不要改成直接聚焦按钮',
    '还没加载完必须传 loading，出错必须传 error，否则会误报“都处理完了”',
    '别人处理完的事，把 state 改成 approved、rejected 或 expired，不要直接删除那一项',
  ],
})
