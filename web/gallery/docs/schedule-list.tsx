import { useState } from 'react'
import { ScheduleList, type ScheduleItem, type ScheduleResult } from '@/components/fastui/schedule-list'
import { defineDoc } from '../doc'

const at = (days: number, hour: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, 0, 0, 0)
  return date
}
function nextWeekday(day: number, hour: number) {
  const now = new Date()
  const days = (day - now.getDay() + 7) % 7
  return at(days || (now.getHours() < hour ? 0 : 7), hour)
}
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

interface DemoProps { result: ScheduleResult; title: string; canPause: boolean; loading: boolean }

function ScheduleDemo({ result, title, canPause, loading }: DemoProps) {
  const [items, setItems] = useState<ScheduleItem[]>(() => [
    { id: 'deps', title, schedule: '每天 02:00', lastResult: result, lastDetail: result === 'missed' ? '上次因设备离线没跑' : undefined, nextRunAt: at(1, 2) },
    { id: 'index', title: '重建帮助中心索引', schedule: '每周一 06:00', lastResult: 'succeeded', lastDetail: '上次用了 12 分钟', nextRunAt: nextWeekday(1, 6) },
    { id: 'branches', title: '清理旧分支', schedule: '每周五 20:00', lastResult: 'succeeded', nextRunAt: nextWeekday(5, 20), paused: true, pausedBy: '王磊' },
  ])
  const patch = (id: string, next: Partial<ScheduleItem>) => setItems((list) => list.map((item) => (item.id === id ? { ...item, ...next } : item)))
  return (
    <ScheduleList
      className="max-w-[720px]"
      items={items.map((item) => item.id === 'deps' ? { ...item, title } : item)}
      loading={loading}
      onRunNow={async (id) => {
        await wait(500)
        patch(id, { lastResult: 'running', lastDetail: '正在补跑' })
        await wait(1800)
        patch(id, { lastResult: 'succeeded', lastDetail: '刚刚补跑完，用了 2 秒' })
      }}
      onPause={canPause ? (id) => patch(id, { paused: true, pausedBy: '你' }) : undefined}
      onResume={canPause ? (id) => patch(id, { paused: false }) : undefined}
    />
  )
}

export default defineDoc({
  slug: 'schedule-list',
  restartOn: ['result'],
  source: 'schedule-list',
  summary: '定时任务上次跑得怎么样，下次什么时候跑。漏跑的可以马上补。',
  controls: {
    result: { type: 'select', label: '第一条的结果', default: 'missed', options: [{ value: 'missed', label: '到点没跑' }, { value: 'failed', label: '没跑成功' }, { value: 'succeeded', label: '正常跑完' }, { value: 'running', label: '正在跑' }, { value: 'none', label: '还没跑过' }] },
    title: { type: 'text', label: '第一条的名字', default: '每日依赖检查' },
    canPause: { type: 'boolean', label: '可以暂停', default: true },
    loading: { type: 'boolean', label: '加载中', default: false },
  },
  render: (v) => <ScheduleDemo {...v} />,
  code: ({ result, title, canPause, loading }) => `import { useState } from 'react'
import { ScheduleList, type ScheduleItem } from '@/components/fastui/schedule-list'

const tomorrow = new Date()
tomorrow.setDate(tomorrow.getDate() + 1)
tomorrow.setHours(2, 0, 0, 0)

function nextWeekday(day: number, hour: number) {
  const date = new Date()
  const days = (day - date.getDay() + 7) % 7
  date.setDate(date.getDate() + (days || (date.getHours() < hour ? 0 : 7)))
  date.setHours(hour, 0, 0, 0)
  return date
}

const initialItems: ScheduleItem[] = [
  {
    id: 'deps',
    title: ${JSON.stringify(title)},
    schedule: '每天 02:00',
    lastResult: '${result}',${result === 'missed' ? `
    lastDetail: '上次因设备离线没跑',` : ''}
    nextRunAt: tomorrow,
  },
  { id: 'index', title: '重建帮助中心索引', schedule: '每周一 06:00', lastResult: 'succeeded', lastDetail: '上次用了 12 分钟', nextRunAt: nextWeekday(1, 6) },
  { id: 'branches', title: '清理旧分支', schedule: '每周五 20:00', lastResult: 'succeeded', paused: true, pausedBy: '王磊', nextRunAt: nextWeekday(5, 20) },
]

// 换成你的接口，返回 Promise 时按钮会显示处理中
async function startRun() {
  await new Promise((resolve) => setTimeout(resolve, 500))
}

export function Example() {
  const [items, setItems] = useState(initialItems)

  function update(id: string, next: Partial<ScheduleItem>) {
    setItems((list) => list.map((item) => (item.id === id ? { ...item, ...next } : item)))
  }

  async function runNow(id: string) {
    await startRun()
    update(id, { lastResult: 'running', lastDetail: '正在补跑' })
    await new Promise((resolve) => setTimeout(resolve, 1800))
    update(id, { lastResult: 'succeeded', lastDetail: '刚刚补跑完，用了 2 秒' })
  }

  return (
    <ScheduleList
      items={items}${loading ? '\n      loading' : ''}
      onRunNow={runNow}${canPause ? `
      onPause={(id) => update(id, { paused: true, pausedBy: '你' })}
      onResume={(id) => update(id, { paused: false })}` : ''}
    />
  )
}`,
  examples: [
    {
      title: '还没有任务',
      note: 'empty 里可以放一句话，告诉人怎么开始。',
      render: () => <ScheduleList items={[]} empty="还没有定时任务，派单时选“定时执行”就会出现在这里" />,
      code: `import { ScheduleList } from '@/components/fastui/schedule-list'

export function EmptySchedules() {
  return <ScheduleList items={[]} empty="还没有定时任务，派单时选“定时执行”就会出现在这里" />
}`,
    },
  ],
  api: [
    { component: 'ScheduleList', props: [
      { name: 'items', type: 'ScheduleItem[]', description: '定时任务，按传入的顺序显示。' },
      { name: 'onRunNow', type: '(id: string) => void | Promise<unknown>', description: '补跑漏掉的，或重跑失败的。返回 Promise 时显示处理中，出错会提示再试。' },
      { name: 'onPause', type: '(id: string) => void | Promise<unknown>', description: '暂停。不传就没有暂停按钮。' },
      { name: 'onResume', type: '(id: string) => void | Promise<unknown>', description: '恢复。不传就没有恢复按钮。' },
      { name: 'loading', type: 'boolean', default: 'false', description: '第一次加载时显示占位行。' },
      { name: 'empty', type: 'ReactNode', default: "'还没有定时任务'", description: '列表为空时显示。' },
    ] },
    { component: 'ScheduleItem', props: [
      { name: 'id', type: 'string', description: '唯一标识，回调里会带上。' },
      { name: 'title', type: 'string', description: '任务名。' },
      { name: 'schedule', type: 'string', description: '用大白话写的时间规则，比如每周一 06:00。' },
      { name: 'lastResult', type: "'succeeded' | 'failed' | 'missed' | 'running' | 'none'", description: '最近一次的结果。missed 是到点了没跑起来。' },
      { name: 'lastDetail', type: 'string', description: '最近一次的说明，比如上次用了 12 分钟。' },
      { name: 'nextRunAt', type: 'Date | number | string', description: '下次时间，按看的人所在时区显示。' },
      { name: 'paused', type: 'boolean', default: 'false', description: '是否暂停。暂停后不显示下次时间和补跑。' },
      { name: 'pausedBy', type: 'string', description: '谁暂停的。' },
    ] },
  ],
  whenToUse: ['列出会自动重复跑的任务', '设备掉线后看哪些任务漏跑了'],
  whenNot: ['一次执行的步骤，用 RunTimeline', '编辑时间规则，这里只看和开关'],
  keyboard: [{ keys: 'Tab', action: '在补跑、暂停、恢复之间移动' }, { keys: 'Enter / 空格', action: '触发按钮' }],
  forAgents: ['到点没启动用 missed，启动了但出错用 failed，别混用', 'schedule 传写好的话，不要传 cron 表达式', 'nextRunAt 传时间值，不要传“明天”', 'onRunNow 返回 Promise，成功后由你更新 items，组件不会自己改结果', '恢复后由服务端重新算 nextRunAt'],
})
