import { useEffect, useState } from 'react'
import { RunControls, RunStatusBadge, type RunControlsProps, type RunStatus } from '@/components/fastui/run-controls'
import { attrs, defineDoc } from '../doc'

const next = { pause: 'paused', resume: 'running', stop: 'cancelled' } as const
const defaultNote = '终止后，没提交的改动会留在分支上。'

function ControlsDemo({ status: first, stopNote, canPause }: { status: RunStatus; stopNote: string; canPause: boolean }) {
  const [status, setStatus] = useState(first)
  const [pending, setPending] = useState<RunControlsProps['pending']>()
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => {
      setStatus(next[pending])
      setPending(undefined)
    }, 600)
    return () => clearTimeout(timer)
  }, [pending])
  return (
    <RunControls
      className="max-w-[460px]"
      status={status}
      pending={pending}
      stopNote={stopNote || undefined}
      onPause={canPause ? () => setPending('pause') : undefined}
      onResume={() => setPending('resume')}
      onStop={() => setPending('stop')}
    />
  )
}

export default defineDoc({
  slug: 'run-controls',
  source: 'run-controls',
  summary: '暂停随时能恢复，终止要再确认一次。',
  controls: {
    status: { type: 'select', label: '状态', default: 'running', options: [{ value: 'running', label: '运行中' }, { value: 'paused', label: '已暂停' }, { value: 'waiting', label: '等你处理' }, { value: 'queued', label: '排队中' }, { value: 'succeeded', label: '已完成' }, { value: 'failed', label: '失败' }, { value: 'cancelled', label: '已终止' }] },
    stopNote: { type: 'text', label: '终止前的说明', default: defaultNote },
    canPause: { type: 'boolean', label: '可以暂停', default: true },
  },
  render: (v) => <ControlsDemo {...v} />,
  code: ({ status, stopNote, canPause }) => `import { useState } from 'react'
import { RunControls, type RunControlsProps, type RunStatus } from '@/components/fastui/run-controls'

/** 换成你的接口。 */
async function sendToRun(action: 'pause' | 'resume' | 'stop') {
  await new Promise((resolve) => setTimeout(resolve, 600))
  return ({ pause: 'paused', resume: 'running', stop: 'cancelled' } as const)[action]
}

export function Example() {
  const [status, setStatus] = useState<RunStatus>('${status}')
  const [pending, setPending] = useState<RunControlsProps['pending']>()

  async function control(action: 'pause' | 'resume' | 'stop') {
    setPending(action)
    try {
      setStatus(await sendToRun(action))
    } finally {
      setPending(undefined)
    }
  }

  return (
    <RunControls
      status={status}
      pending={pending}${attrs({ stopNote }).replace(/^ (?=\S)/, '\n      ').trimEnd()}${canPause ? `\n      onPause={() => control('pause')}` : ''}
      onResume={() => control('resume')}
      onStop={() => control('stop')}
    />
  )
}`,
  thumb: () => <RunControls className="max-w-[260px]" status="running" onPause={() => {}} onStop={() => {}} />,
  examples: [
    {
      title: '只要状态标签',
      note: '列表里放不下按钮时，单独用同一套状态词。',
      render: () => <div className="flex flex-wrap gap-2">{(['queued', 'running', 'waiting', 'succeeded', 'failed', 'paused', 'cancelled'] as const).map((s) => <RunStatusBadge key={s} status={s} />)}</div>,
      code: `import { RunStatusBadge } from '@/components/fastui/run-controls'

export function StatusWords() {
  return (
    <div className="flex flex-wrap gap-2">
      <RunStatusBadge status="running" />
      <RunStatusBadge status="waiting">等你允许</RunStatusBadge>
      <RunStatusBadge status="succeeded" />
    </div>
  )
}`,
    },
  ],
  api: [
    { component: 'RunControls', props: [
      { name: 'status', type: "'queued' | 'running' | 'waiting' | 'succeeded' | 'failed' | 'paused' | 'cancelled'", description: '运行状态。结束后按钮会自动收起。' },
      { name: 'statusLabel', type: 'ReactNode', description: '换掉标签里的默认词。' },
      { name: 'onPause', type: '() => void', description: '点暂停时调用。不能暂停就不传。' },
      { name: 'onResume', type: '() => void', description: '点继续时调用。' },
      { name: 'onStop', type: '() => void', description: '确认终止后才会调用。不能终止就不传。' },
      { name: 'pending', type: "'pause' | 'resume' | 'stop'", description: '正在等结果的操作。对应按钮转圈，其他按钮点不了。' },
      { name: 'stopNote', type: 'ReactNode', default: "'终止后，这次运行不能再继续。'", description: '终止前给人看的话，写清楚没做完的东西会怎样。' },
    ] },
    { component: 'RunStatusBadge', props: [
      { name: 'status', type: 'RunStatus', description: '运行状态，颜色和默认词都由它决定。' },
      { name: 'children', type: 'ReactNode', description: '换掉默认词。' },
      { name: 'icon', type: 'ReactNode | false', description: '换掉圆点。传 false 不显示。' },
      { name: 'count', type: 'number', description: '标签后的数字，超过 99 显示 99+。' },
    ] },
  ],
  whenToUse: ['运行详情顶部，需要暂停、继续或终止', '终止会丢掉进度，要先让人知道后果'],
  whenNot: ['批量停掉很多运行，用弹窗一次确认', '只显示状态，单独用 RunStatusBadge'],
  keyboard: [{ keys: 'Enter / 空格', action: '触发按钮' }, { keys: 'Esc', action: '确认终止时，返回不终止' }],
  forAgents: [
    'onStop 已经包含确认，外面不要再弹一次窗',
    'stopNote 写真实后果，例如没提交的改动会留在哪',
    '状态以后端返回为准。点击后先传 pending，不要马上改 status',
    '状态映射：needs_you 用 waiting，quota_paused 用 paused，超时和报错用 failed',
  ],
})
