import { useEffect, useRef, useState } from 'react'
import { PlanCard, type PlanStatus, type PlanStep } from '@/components/fastui/plan-card'
import { attrs, defineDoc } from '../doc'

const steps: PlanStep[] = [
  { id: 'save', title: '把状态保存到本地', detail: '改 notes.ts', minutes: 4, cost: 8 },
  { id: 'test', title: '补一条刷新后的测试', detail: '改 notes.spec.ts', minutes: 2, cost: 4 },
  { id: 'tidy', title: '顺便整理旧的设置代码', detail: '不影响这次修复', minutes: 5, cost: 9, defaultSelected: false },
]

function PlanDemo({ status, error, ...props }: { title: string; status: PlanStatus; error: string; startLabel: string }) {
  const [current, setCurrent] = useState(status)
  const [problem, setProblem] = useState(error)
  const [note, setNote] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <div className="w-full max-w-[520px]">
      <PlanCard
        {...props}
        steps={current === 'planning' ? steps.slice(0, 1) : steps}
        status={current}
        error={problem}
        onStart={(ids) => {
          setProblem('')
          setNote('')
          setCurrent('starting')
          timer.current = setTimeout(() => { setCurrent('ready'); setNote(`已开始，共 ${ids.length} 个步骤`) }, 900)
        }}
        onEdit={() => setNote('这里打开你的计划编辑框')}
      />
      <p aria-live="polite" className="mt-3 min-h-5 text-center text-[13px] leading-5 text-[var(--fu-ink-2)]">{note}</p>
    </div>
  )
}

export default defineDoc({
  slug: 'plan-card',
  source: 'plan-card',
  summary: '开工前先看方案。不需要的步骤可以去掉，时间和花费马上跟着变。',
  controls: {
    title: { type: 'text', label: '标题', default: '修好刷新后丢状态' },
    status: { type: 'select', label: '状态', default: 'ready', options: [{ value: 'ready', label: '可以开始' }, { value: 'planning', label: '正在拆步骤' }, { value: 'starting', label: '正在启动' }] },
    startLabel: { type: 'text', label: '主按钮文字', default: '开始执行' },
    error: { type: 'text', label: '错误提示', default: '' },
  },
  render: (v) => <PlanDemo {...v} />,
  code: ({ title, status, startLabel, error }) => `import { useState } from 'react'
import { PlanCard, type PlanStatus, type PlanStep } from '@/components/fastui/plan-card'

const steps: PlanStep[] = [
  { id: 'save', title: '把状态保存到本地', detail: '改 notes.ts', minutes: 4, cost: 8 },
  { id: 'test', title: '补一条刷新后的测试', detail: '改 notes.spec.ts', minutes: 2, cost: 4 },
  { id: 'tidy', title: '顺便整理旧的设置代码', detail: '不影响这次修复', minutes: 5, cost: 9, defaultSelected: false },
]

async function startRun(stepIds: string[]) {
  // 换成你的接口，只执行 stepIds 里的步骤。
  console.log('开始执行', stepIds)
}

function openPlanEditor() {
  console.log('打开计划编辑')
}

export function Example() {
  const [status, setStatus] = useState<PlanStatus>('${status}')
  const [error, setError] = useState(${JSON.stringify(error)})

  async function start(stepIds: string[]) {
    setError('')
    setStatus('starting')
    try {
      await startRun(stepIds)
    } catch {
      setError('没能启动，请再试一次。')
    } finally {
      setStatus('ready')
    }
  }

  return (
    <PlanCard
      title={${JSON.stringify(title)}}
      steps={steps}
      status={status}
      error={error}${startLabel !== '开始执行' && startLabel ? `\n     ${attrs({ startLabel })}` : ''}
      onStart={start}
      onEdit={openPlanEditor}
    />
  )
}`,
  thumb: () => <PlanCard className="w-[260px] px-4 py-3.5 [&_ul]:my-2" title="修好丢状态" steps={steps.slice(0, 2).map(({ detail: _, ...step }) => step)} onStart={() => {}} />,
  examples: [
    {
      title: '有的步骤估不准',
      note: '没有 minutes 或 cost 的步骤不会被当成 0，总数会写成“至少”。',
      render: () => <PlanCard title="计费接口迁移" steps={[{ id: 'a', title: '改接口和调用方', minutes: 50, cost: 60 }, { id: 'b', title: '迁移旧账单数据', detail: '数据量还不清楚，先跑一次统计' }]} startLabel="先这样开始" onStart={() => {}} />,
      code: `import { PlanCard } from '@/components/fastui/plan-card'

function startRun(stepIds: string[]) {
  console.log('开始执行', stepIds)
}

export function UnsurePlan() {
  return (
    <PlanCard
      title="计费接口迁移"
      steps={[
        { id: 'a', title: '改接口和调用方', minutes: 50, cost: 60 },
        { id: 'b', title: '迁移旧账单数据', detail: '数据量还不清楚，先跑一次统计' },
      ]}
      startLabel="先这样开始"
      onStart={startRun}
    />
  )
}`,
    },
  ],
  api: [
    { component: 'PlanCard', props: [
      { name: 'title', type: 'string', description: '这份计划要解决的事。' },
      { name: 'steps', type: 'PlanStep[]', description: '按执行顺序排好的步骤。' },
      { name: 'status', type: "'planning' | 'ready' | 'starting'", default: "'ready'", description: 'planning 时步骤还在写，不能开始。starting 时锁住勾选并防止连点。' },
      { name: 'error', type: 'string', description: '拆计划或启动失败的原因，显示在按钮上面。' },
      { name: 'currency', type: 'string', default: "'元'", description: '花费的单位。' },
      { name: 'startLabel', type: 'string', default: "'开始执行'", description: '主按钮文字。' },
      { name: 'onStart', type: '(stepIds: string[]) => void', description: '点开始时触发，只带勾选的步骤，顺序和计划一致。' },
      { name: 'onEdit', type: '() => void', description: '点“改计划”时触发。不传就不显示这个按钮。' },
    ] },
    { component: 'PlanStep', props: [
      { name: 'id', type: 'string', description: '步骤的固定编号，计划更新后不能变。' },
      { name: 'title', type: 'string', description: '要做什么。' },
      { name: 'detail', type: 'string', description: '会改哪里，或者为什么可以不做。' },
      { name: 'minutes', type: 'number', description: '预计几分钟。不知道就不传。' },
      { name: 'cost', type: 'number', description: '预计花多少。不知道就不传。' },
      { name: 'defaultSelected', type: 'boolean', default: 'true', description: '附加的步骤设为 false，让人自己勾。' },
    ] },
  ],
  whenToUse: ['员工拆好步骤，开工前要人看一眼', '想让人去掉多余的步骤，省时间和钱'],
  whenNot: ['已经开始执行，用 RunTimeline 看进度', '只要回答批准或拒绝，用 DecisionCard'],
  keyboard: [{ keys: 'Tab', action: '在步骤和按钮之间移动' }, { keys: '空格', action: '勾选或去掉步骤' }],
  forAgents: [
    '只执行 onStart 传回的步骤，没勾的不能偷偷做',
    '任务没要求的改动设 defaultSelected: false，并在 detail 里写清楚影响',
    '不知道时间或花费就不传，不要填 0',
    '步骤之间有依赖时合成一步，组件不检查依赖关系',
    '新计划是另一件事时换一个 key，不然会保留上一次的勾选',
  ],
})
