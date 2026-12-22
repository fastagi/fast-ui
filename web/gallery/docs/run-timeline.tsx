import { Button } from '@/components/fastui/button'
import { RunTimeline, useRunReplay, type RecordedStep, type RunStep } from '@/components/fastui/run-timeline'
import { ToolActivity } from '@/components/fastui/tool-activity'
import { defineDoc } from '../doc'

const recorded: RecordedStep[] = [
  { id: 'read', title: '读取需求和代码', note: '看了 6 个文件', durationMs: 48_000 },
  { id: 'plan', title: '制定计划', note: '存储、接入、测试，共 3 步', durationMs: 21_000 },
  { id: 'edit', title: '修改代码', note: 'notes.ts，+24 −6', durationMs: 123_000 },
  { id: 'install', title: '确认安装依赖', note: '需要你允许 zustand', durationMs: 35_000, needsPerson: true },
  { id: 'test', title: '运行测试', note: '4 条通过', durationMs: 72_000 },
]

function ReplayDemo({ title, meta, position, stepMs, showPlayback }: { title: string; meta: string; position: number; stepMs: number; showPlayback: boolean }) {
  const replay = useRunReplay(recorded, { initialPosition: position, stepMs })
  const steps = replay.steps.map((step) =>
    step.status === 'waiting' ? { ...step, content: <Button size="sm" onClick={replay.allow}>允许安装</Button> } : step,
  )
  return <RunTimeline className="max-w-[560px]" title={title} status={replay.status} meta={meta} steps={steps} playback={showPlayback ? replay.playback : undefined} />
}

const failedSteps: RunStep[] = [
  { id: 'edit', title: '修改代码', status: 'done', note: 'notes.ts，+24 −6', durationMs: 123_000 },
  {
    id: 'test', title: '运行测试', status: 'failed', note: '1 条没通过', durationMs: 4200,
    content: <ToolActivity title="这一步的调用" calls={[{ id: 't1', kind: 'execute', target: 'pnpm test notes', status: 'failed', durationMs: 4200, output: '刷新后应有 2 条，实际 0 条' }]} />,
  },
  { id: 'pr', title: '提交改动', status: 'skipped', note: '测试没过，先不提交' },
]

export default defineDoc({
  slug: 'run-timeline',
  source: 'run-timeline',
  summary: '让人一眼看出做到哪、卡在哪，还能回放每一步。',
  controls: {
    title: { type: 'text', label: '标题', default: '修好刷新后丢状态' },
    meta: { type: 'text', label: '谁在做', default: '前端员工，studio-mbp' },
    position: { type: 'number', label: '从第几步开始', default: 2, min: 0, max: 5 },
    stepMs: { type: 'number', label: '每步停留毫秒', default: 1300, min: 400, max: 3000, step: 100 },
    showPlayback: { type: 'boolean', label: '显示回放条', default: true },
  },
  render: (v) => <ReplayDemo {...v} />,
  code: (v) => `import { Button } from '@/components/fastui/button'
import { RunTimeline, useRunReplay, type RecordedStep } from '@/components/fastui/run-timeline'

const recorded: RecordedStep[] = [
  { id: 'read', title: '读取需求和代码', note: '看了 6 个文件', durationMs: 48_000 },
  { id: 'plan', title: '制定计划', note: '存储、接入、测试，共 3 步', durationMs: 21_000 },
  { id: 'edit', title: '修改代码', note: 'notes.ts，+24 −6', durationMs: 123_000 },
  { id: 'install', title: '确认安装依赖', note: '需要你允许 zustand', durationMs: 35_000, needsPerson: true },
  { id: 'test', title: '运行测试', note: '4 条通过', durationMs: 72_000 },
]

export function Example() {
  const replay = useRunReplay(recorded, { initialPosition: ${v.position}, stepMs: ${v.stepMs} })

  const steps = replay.steps.map((step) =>
    step.status === 'waiting'
      ? { ...step, content: <Button size="sm" onClick={replay.allow}>允许安装</Button> }
      : step,
  )

  return (
    <RunTimeline${v.title ? `\n      title={${JSON.stringify(v.title)}}` : ''}${v.meta ? `\n      meta={${JSON.stringify(v.meta)}}` : ''}
      status={replay.status}
      steps={steps}${v.showPlayback ? '\n      playback={replay.playback}' : ''}
    />
  )
}`,
  thumb: () => <RunTimeline className="max-w-[260px] p-4" steps={[{ id: '1', title: '修改代码', status: 'done', durationMs: 123_000 }, { id: '2', title: '运行测试', status: 'active' }, { id: '3', title: '等你确认', status: 'pending' }]} />,
  examples: [
    {
      title: '正在进行的运行',
      note: '不传 playback 就是实时状态。给当前步骤传 startedAt，时间会自己走。',
      render: () => (
        <RunTimeline
          title="补上便签搜索"
          status="running"
          steps={[
            { id: 'read', title: '读取代码', status: 'done', note: '看了 4 个文件', durationMs: 31_000 },
            { id: 'edit', title: '加上搜索框', status: 'active', note: '正在改 search.tsx', startedAt: Date.now() - 42_000 },
            { id: 'test', title: '运行测试', status: 'pending' },
          ]}
        />
      ),
      code: `import { RunTimeline, type RunStep } from '@/components/fastui/run-timeline'

export function LiveRun({ steps }: { steps: RunStep[] }) {
  // { id: 'edit', title: '加上搜索框', status: 'active', startedAt: 1766200000000 }
  return <RunTimeline title="补上便签搜索" status="running" steps={steps} />
}`,
    },
    {
      title: '失败的步骤里放工具调用',
      note: '步骤的 content 可以放任何内容，常见的是工具活动或按钮。',
      render: () => <RunTimeline title="修好刷新后丢状态" status="failed" steps={failedSteps} />,
      code: `import { RunTimeline } from '@/components/fastui/run-timeline'
import { ToolActivity } from '@/components/fastui/tool-activity'

export function FailedRun() {
  return (
    <RunTimeline
      title="修好刷新后丢状态"
      status="failed"
      steps={[
        { id: 'edit', title: '修改代码', status: 'done', note: 'notes.ts，+24 −6', durationMs: 123_000 },
        {
          id: 'test',
          title: '运行测试',
          status: 'failed',
          note: '1 条没通过',
          durationMs: 4200,
          content: (
            <ToolActivity
              title="这一步的调用"
              calls={[{ id: 't1', kind: 'execute', target: 'pnpm test notes', status: 'failed', durationMs: 4200, output: '刷新后应有 2 条，实际 0 条' }]}
            />
          ),
        },
        { id: 'pr', title: '提交改动', status: 'skipped', note: '测试没过，先不提交' },
      ]}
    />
  )
}`,
    },
  ],
  api: [
    { component: 'RunTimeline', props: [
      { name: 'steps', type: 'RunStep[]', description: '按顺序排好的步骤。空数组会显示 emptyText。' },
      { name: 'title', type: 'ReactNode', description: '这次运行在做什么。' },
      { name: 'status', type: 'RunStatus', description: '整次运行的状态，显示成标题旁的标签。' },
      { name: 'meta', type: 'ReactNode', description: '右侧小字，写谁在做、在哪台设备。' },
      { name: 'playback', type: 'RunPlayback', description: '传了才有播放按钮和拖动条。一般直接用 useRunReplay 返回的。' },
      { name: 'emptyText', type: 'ReactNode', default: "'还没有开始，步骤会出现在这里。'", description: '没有步骤时的文字。' },
    ] },
    { component: 'RunStep', props: [
      { name: 'id', type: 'string', description: '稳定的唯一标识。' },
      { name: 'title', type: 'string', description: '步骤名，用动词开头。' },
      { name: 'status', type: "'pending' | 'active' | 'waiting' | 'done' | 'skipped' | 'failed'", description: '步骤状态。waiting 只表示在等人。' },
      { name: 'note', type: 'ReactNode', description: '一行说明，写结果或需要什么。' },
      { name: 'durationMs', type: 'number', description: '最终用时，步骤结束后显示。' },
      { name: 'startedAt', type: 'number', description: '开始时间，毫秒时间戳。进行中和等待时用来计时。' },
      { name: 'content', type: 'ReactNode', description: '说明下面的内容，比如允许按钮或工具活动。' },
    ] },
    { component: 'RunPlayback', props: [
      { name: 'position', type: 'number', description: '已经走完几步，从 0 到步骤总数。' },
      { name: 'playing', type: 'boolean', description: '是否正在播放。' },
      { name: 'onPositionChange', type: '(position: number) => void', description: '拖动时调用。' },
      { name: 'onPlayingChange', type: '(playing: boolean) => void', description: '点播放或暂停时调用。' },
    ] },
    { component: 'useRunReplay(recorded, options)', props: [
      { name: 'recorded', type: 'RecordedStep[]', description: '跑完的步骤。status 写它怎么结束的，默认 done。needsPerson 的步骤会停下来。' },
      { name: 'options.initialPosition', type: 'number', default: '0', description: '一开始停在哪一步。' },
      { name: 'options.stepMs', type: 'number', default: '1300', description: '播放时每步停多久。' },
      { name: '返回值', type: '{ steps, status, playback, allow }', description: '前三个直接传给 RunTimeline。allow 回答正在等人的那一步并继续播放。' },
    ] },
  ],
  whenToUse: ['看一次运行走到哪一步', '复盘一次跑完的任务，逐步回放', '展示需求或任务的历史经过'],
  whenNot: ['只想说它现在在干什么，用思考状态', '要看每一次工具调用，用工具活动', '步骤之间没有先后，用清单'],
  keyboard: [{ keys: '← / →', action: '焦点在拖动条上时，前后移动一步' }, { keys: 'Home / End', action: '跳到开头或结尾' }, { keys: '空格', action: '焦点在播放按钮上时，播放或暂停' }],
  forAgents: [
    '后端状态先映射到这六个：pending、active、waiting、done、skipped、failed',
    'waiting 只给等人处理的步骤，排队或等别的任务用 pending',
    '实时运行不要传 playback，也不要用 useRunReplay，直接更新 steps',
    'useRunReplay 只回放记录，allow 不会真的批准任何事。真正的批准要自己调接口',
    '同一时间只有一个步骤是 active 或 waiting',
  ],
})
