import { useState } from 'react'
import { BudgetField, type BudgetLimitAction } from '@/components/fastui/budget-field'
import { attrs, defineDoc } from '../doc'

function BudgetDemo({ initial = 60, ...props }: { initial?: number; costPerTask?: number; max?: number; step?: number; label?: string; warnAt?: number; atLimit?: BudgetLimitAction; disabled?: boolean }) {
  const [budget, setBudget] = useState(initial)
  return <BudgetField {...props} className="max-w-[380px]" value={budget} onValueChange={setBudget} />
}

export default defineDoc({
  slug: 'budget-field',
  source: 'budget-field',
  summary: '拖动时直接告诉你这些钱大概能做几个任务，用完会怎样也写在下面。',
  controls: {
    costPerTask: { type: 'number', label: '同类任务平均花费', default: 12, min: 1, max: 100 },
    max: { type: 'number', label: '最多能设到', default: 200, min: 100, max: 1000, step: 50 },
    warnAt: { type: 'number', label: '用到百分之几时提醒', default: 80, min: 50, max: 95, step: 5 },
    atLimit: { type: 'select', label: '用完以后', default: 'pause', options: [{ value: 'pause', label: '直接暂停' }, { value: 'ask', label: '先问人' }] },
    disabled: { type: 'boolean', label: '不可用', default: false },
  },
  render: (v) => <BudgetDemo {...v} />,
  code: ({ costPerTask, ...v }) => `import { useState } from 'react'
import { BudgetField } from '@/components/fastui/budget-field'

export function Example() {
  const [budget, setBudget] = useState(60)

  return (
    <BudgetField
      value={budget}
      onValueChange={setBudget}
      costPerTask={${costPerTask}}${Object.entries(v).map(([key, value]) => attrs({ [key]: value }, { max: 200, warnAt: 80, atLimit: 'pause', disabled: false })).filter(Boolean).map((line) => `\n     ${line}`).join('')}
    />
  )
}`,
  thumb: () => <BudgetField className="w-[260px]" value={60} costPerTask={12} onValueChange={() => {}} />,
  examples: [
    {
      title: '还没有历史花费',
      note: '没有同类任务可以参考时不要猜，不传 costPerTask 就只显示金额。',
      render: () => <BudgetDemo initial={500} max={2000} step={100} label="这个月最多花" />,
      code: `import { useState } from 'react'
import { BudgetField } from '@/components/fastui/budget-field'

export function MonthlyBudget() {
  const [budget, setBudget] = useState(500)
  return <BudgetField label="这个月最多花" value={budget} onValueChange={setBudget} max={2000} step={100} />
}`,
    },
  ],
  api: [{ component: 'BudgetField', props: [
    { name: 'value', type: 'number', description: '当前预算。' },
    { name: 'onValueChange', type: '(value: number) => void', description: '拖动时会一直触发。提交时再保存，别在这里发请求。' },
    { name: 'costPerTask', type: 'number', description: '同类任务平均花多少，用来换算。不传就不显示换算。' },
    { name: 'min', type: 'number', default: '10', description: '最少能设多少。' },
    { name: 'max', type: 'number', default: '200', description: '最多能设多少。' },
    { name: 'step', type: 'number', default: '10', description: '每次变多少。' },
    { name: 'label', type: 'string', default: "'这个任务最多花'", description: '说明这笔预算管什么。' },
    { name: 'currency', type: 'string', default: "'元'", description: '金额的单位。' },
    { name: 'warnAt', type: 'number', default: '80', description: '用到百分之几时提醒。' },
    { name: 'atLimit', type: "'pause' | 'ask'", default: "'pause'", description: '用完以后暂停，还是先问人。只改说明文字，真正的限制由你的后端执行。' },
    { name: 'disabled', type: 'boolean', default: 'false', description: '不能改。' },
  ] }],
  whenToUse: ['派任务前设一个花费上限', '人对金额没概念，需要换算成能做多少事'],
  whenNot: ['预算已经用完，要人决定加不加，用 BudgetGate', '要输入精确到分的金额，用 Field'],
  keyboard: [{ keys: '← →', action: '减少或增加一格' }, { keys: 'Home / End', action: '跳到最少或最多' }],
  forAgents: [
    'atLimit 要和后端真正的行为一致。后端不会自动停，就不能写“不会超支”',
    'costPerTask 用真实的历史平均值，没有就不传，不要编一个',
    'warnAt 传 0 到 100 的百分数，不是 0.8',
    'min、max、step 要配套，value 必须落在某一格上',
  ],
})
