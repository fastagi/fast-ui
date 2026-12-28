import { useState } from 'react'
import { BudgetGate } from '@/components/fastui/budget-gate'
import { attrs, defineDoc } from '../doc'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function GateDemo({ used, limit, topUp, undoSeconds }: { used: number; limit: number; topUp: number; undoSeconds: number }) {
  const [note, setNote] = useState(limit - used >= 180 ? '无需追加，当前额度可以覆盖剩余任务。' : '3 个任务停在这里等你')
  return (
    <div className="w-full max-w-[400px]">
      <BudgetGate used={used} limit={limit} topUp={topUp} undoSeconds={undoSeconds} estimate={[140, 180]} remaining="剩下 3 个任务" onCommit={async (choice) => { await wait(600); setNote(choice === 'topup' ? `新上限 ${limit + topUp} 元${limit + topUp - used < 180 ? '，仍需核对剩余用量' : '，任务继续'}` : '任务已暂停') }} />
      <p role="status" className="mt-3 px-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">{note}</p>
    </div>
  )
}

export default defineDoc({
  slug: 'budget-gate',
  source: 'budget-gate',
  summary: '预算快用完时停下来问你：用了多少，还差多少，要不要追加。',
  controls: {
    used: { type: 'number', label: '已用（元）', default: 920, min: 0, max: 1200, step: 20 },
    limit: { type: 'number', label: '上限（元）', default: 1000, min: 200, max: 2000, step: 100 },
    topUp: { type: 'number', label: '追加（元）', default: 200, min: 50, max: 1000, step: 50 },
    undoSeconds: { type: 'number', label: '撤销时间（秒）', default: 5, min: 0, max: 15 },
  },
  render: (v) => <GateDemo {...v} />,
  code: ({ used, limit, topUp, undoSeconds }) => `import { BudgetGate, type BudgetChoice } from '@/components/fastui/budget-gate'

// 撤销时间过了才会执行。
async function sendChoice(choice: BudgetChoice) {
  const response = await fetch('/api/budgets/week', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(choice === 'topup' ? { add: ${topUp} } : { pause: true }),
    keepalive: true,
  })
  if (!response.ok) throw new Error('网络不太稳，请再试一次')
}

export function Example() {
  return (
    <BudgetGate${attrs({ used, limit, topUp, undoSeconds }, { undoSeconds: 5 }, 4).trimEnd()}
      estimate={[140, 180]}
      remaining="剩下 3 个任务"
      onCommit={sendChoice}
    />
  )
}`,
  thumb: () => <BudgetGate className="text-left" used={920} limit={1000} topUp={200} onCommit={() => {}} />,
  examples: [
    {
      title: '按 token 算',
      note: '换掉金额的写法，就能用在别的额度上。',
      render: () => <BudgetGate className="max-w-[400px]" used={1_240_000} limit={1_200_000} topUp={500_000} estimate={[200_000, 300_000]} formatAmount={(n) => `${n / 10_000} 万 token`} onCommit={() => wait(600)} />,
      code: `import { BudgetGate, type BudgetChoice } from '@/components/fastui/budget-gate'

const tokens = (value: number) => \`\${value / 10_000} 万 token\`

function sendChoice(choice: BudgetChoice) {
  return fetch('/api/budgets/tokens', { method: 'POST', body: choice })
}

export function Example() {
  return (
    <BudgetGate
      used={1_240_000}
      limit={1_200_000}
      topUp={500_000}
      estimate={[200_000, 300_000]}
      formatAmount={tokens}
      onCommit={sendChoice}
    />
  )
}`,
    },
  ],
  api: [
    { component: 'BudgetGate', props: [
      { name: 'used', type: 'number', description: '已经用了多少。' },
      { name: 'limit', type: 'number', description: '现在的上限。' },
      { name: 'topUp', type: 'number', description: '主按钮一次追加多少。' },
      { name: 'onCommit', type: "(choice: 'topup' | 'pause') => void | Promise<unknown>", description: '撤销时间过了才执行，只执行一次。失败时抛出原因。' },
      { name: 'estimate', type: 'readonly [low: number, high: number]', description: '剩下的工作预计要用多少。已覆盖最高估算时，只显示用量，不再请求追加。' },
      { name: 'remaining', type: 'string', default: "'剩下的工作'", description: '剩下什么，比如“剩下 3 个任务”。' },
      { name: 'formatAmount', type: '(value: number) => string', default: '1,000 元', description: '数字怎么写。' },
      { name: 'undoSeconds', type: 'number', default: '5', description: '能撤销多久。0 表示马上提交。' },
    ] },
  ],
  whenToUse: ['花费快到上限，继续之前必须有人同意', '能估出剩下的工作要花多少'],
  whenNot: ['派任务之前设预算，用 BudgetField', '只想显示用量，不需要决定'],
  keyboard: [{ keys: 'Tab', action: '在按钮之间移动' }, { keys: 'Enter / 空格', action: '选择' }],
  forAgents: ['used、limit、topUp、estimate 必须是同一个单位', 'estimate 传剩余工作的预计花费，不要自己先减掉余额，组件会算还差多少', '没有可靠的预计就不要传 estimate', 'onCommit 成功后更新 limit，并给下一次确认换一个 key'],
})
