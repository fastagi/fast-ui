import { useEffect, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { ThinkingIndicator, type ThinkingState } from '@/components/fastui/thinking-indicator'
import { attrs, defineDoc } from '../doc'

const actionText = (state: ThinkingState, label: string) => {
  const subject = label.trim() || '读取 notes.ts'
  switch (state) {
    case 'slow': return subject + '，耗时比平时长'
    case 'waiting': return '等待确认后继续' + subject
    case 'failed': return subject + '失败，请重试'
    case 'done': return subject + '已完成'
    default: return subject
  }
}

const following = ['定位丢失原因', '修改保存逻辑', '运行 4 条测试']

function RollingDemo({ state, label, showTime }: { state: ThinkingState; label: string; showTime: boolean }) {
  const [step, setStep] = useState(0)
  const [startedAt] = useState(() => Date.now() - 12_000)
  useEffect(() => {
    if (state !== 'working') return
    const timer = setInterval(() => setStep((n) => (n + 1) % (following.length + 1)), 2400)
    return () => clearInterval(timer)
  }, [state])
  return <ThinkingIndicator state={state} label={step ? following[step - 1] : actionText(state, label)} startedAt={showTime ? startedAt : undefined} durationMs={showTime ? 372_000 : undefined} />
}

function WaitingDemo() {
  const [allowed, setAllowed] = useState(false)
  return allowed
    ? <ThinkingIndicator label="正在安装 zustand" />
    : <ThinkingIndicator state="waiting" label="在等你允许安装依赖" action={<Button size="sm" variant="secondary" className="rounded-full" onClick={() => setAllowed(true)}>允许</Button>} />
}

export default defineDoc({
  slug: 'thinking-indicator',
  source: 'thinking-indicator',
  summary: '用一句具体的话，告诉人它此刻在忙什么。',
  controls: {
    state: { type: 'select', label: '状态', default: 'working', options: [{ value: 'working', label: '正常' }, { value: 'slow', label: '比平时慢' }, { value: 'waiting', label: '等你' }, { value: 'done', label: '完成' }, { value: 'failed', label: '失败' }] },
    label: { type: 'text', label: '文字', default: '读取 notes.ts' },
    showTime: { type: 'boolean', label: '显示用时', default: true },
  },
  render: (v) => <RollingDemo {...v} />,
  code: ({ state, label, showTime }) => {
    const over = state === 'done' || state === 'failed'
    const time = !showTime ? '' : over ? ' durationMs={run.durationMs}' : ' startedAt={run.startedAt}'
    return `import { ThinkingIndicator } from '@/components/fastui/thinking-indicator'

interface Run {
  /** 智能体刚上报的动作。换一句，文字就跟着换。 */
  action: string
  startedAt: number
  durationMs?: number
}

export function RunThinking({ run }: { run: Run }) {
  return <ThinkingIndicator${attrs({ state }, { state: 'working' })} label={run.action}${time} />
}

export function Example() {
  return <RunThinking run={{ action: ${JSON.stringify(actionText(state, label))}, startedAt: Date.now() - 12_000${over ? ', durationMs: 372_000' : ''} }} />
}`
  },
  examples: [
    {
      title: '四种情况，四种说法',
      note: '慢了就说慢在哪，停了就说在等什么，结束了就留下总时长。',
      render: () => (
        <div className="flex flex-col items-start gap-3">
          <ThinkingIndicator label="运行 4 条测试" />
          <ThinkingIndicator state="slow" label="测试比平时慢，已 4 分钟" />
          <ThinkingIndicator state="waiting" label="在等你允许安装依赖" />
          <ThinkingIndicator state="done" label="完成，用了 6 分 12 秒" />
        </div>
      ),
      code: `import { ThinkingIndicator } from '@/components/fastui/thinking-indicator'

export function States() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ThinkingIndicator label="运行 4 条测试" />
      <ThinkingIndicator state="slow" label="测试比平时慢，已 4 分钟" />
      <ThinkingIndicator state="waiting" label="在等你允许安装依赖" />
      <ThinkingIndicator state="done" label="完成，用了 6 分 12 秒" />
    </div>
  )
}`,
    },
    {
      title: '等人时给一个按钮',
      note: '点“允许”，它会接着干活。',
      render: () => <WaitingDemo />,
      code: `import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { ThinkingIndicator } from '@/components/fastui/thinking-indicator'

export function WaitingForYou() {
  const [allowed, setAllowed] = useState(false)
  if (allowed) return <ThinkingIndicator label="正在安装 zustand" />
  return (
    <ThinkingIndicator
      state="waiting"
      label="在等你允许安装依赖"
      action={<Button size="sm" variant="secondary" className="rounded-full" onClick={() => setAllowed(true)}>允许</Button>}
    />
  )
}`,
    },
  ],
  api: [{ component: 'ThinkingIndicator', props: [
    { name: 'state', type: "'working' | 'slow' | 'waiting' | 'done' | 'failed'", default: "'working'", description: '现在是哪种情况，决定图标。' },
    { name: 'label', type: 'string', description: '此刻在做的具体事情。内容一变，新文字会滑进来。' },
    { name: 'startedAt', type: 'number', description: '开始时间，毫秒时间戳。没结束时显示走动的用时。' },
    { name: 'durationMs', type: 'number', description: '总用时，完成或失败后显示。' },
    { name: 'action', type: 'ReactNode', description: '末尾的小按钮或链接，比如去处理等你的事。' },
  ] }],
  whenToUse: ['对话底部，说明它还在忙', '列表或标题旁，一句话交代进展'],
  whenNot: ['页面在加载数据，用 Skeleton', '要看完整过程，用 RunTimeline'],
  forAgents: [
    'label 写真实动作，例如“运行 4 条测试”。不要写“思考中”，也不要循环播放编出来的词',
    '超过平时用时就传 state="slow"，并在 label 里说慢在哪',
    'waiting 只用于等人。等接口、等排队仍然是 working 或 slow',
    '一段对话里只放一个，结束后换成 done，不要直接消失',
  ],
})
