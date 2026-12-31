import { createElement, useSyncExternalStore } from 'react'
import type { ScheduleItem } from '@/components/fastui/schedule-list'
import type { HandledDecision } from '@/components/blocks/inbox-page'
import type { PageTask, PendingDecision } from '@/components/blocks/tasks-page'
import type { DecisionAction } from '@/components/fastui/decision-card'
import { MergeProof } from './merge-proof'

// Invented sample data, shared so a decision made on one page is gone from the others.
export type DemoState = 'ready' | 'loading' | 'empty' | 'offline' | 'error'

const decisions: PendingDecision[] = [
  {
    id: 'merge', title: '验收 5/5，合并到 main？', agent: '前端员工', task: '空内容不能提交', waited: '等了 18 分钟',
    context: '改了 2 个文件，和 main 没有冲突。', evidence: '端到端测试 5 条全过，用时 3.4 秒\n改动：notes-form.tsx、notes-form.spec.ts\n预览地址 10:24 更新', detail: createElement(MergeProof),
    actions: [{ id: 'merge', label: '合并', outcome: 'approved', result: '已同意合并' }, { id: 'back', label: '打回', outcome: 'rejected', result: '已打回，员工继续改' }],
  },
  {
    id: 'install', title: '允许安装 zustand？', agent: '前端员工', task: '刷新后丢状态', waited: '等了 9 分钟',
    context: '用它把完成状态保存到本地，刷新后还在。', evidence: 'zustand 5，MIT 许可\n只加到 shift-notes 这个项目',
    actions: [{ id: 'allow', label: '允许', outcome: 'approved', result: '已允许安装' }, { id: 'deny', label: '拒绝', outcome: 'rejected', result: '已拒绝，员工会换个做法' }],
  },
  {
    id: 'done-style', title: '完成后隐藏还是置灰？', agent: '产品员工', task: '完成后的样子', waited: '等了 6 分钟',
    context: '需求里没写。置灰能看到今天做过什么，隐藏更干净。',
    actions: [{ id: 'dim', label: '置灰', outcome: 'approved', result: '已选置灰' }, { id: 'hide', label: '隐藏', outcome: 'approved', result: '已选隐藏' }],
  },
  {
    id: 'budget', title: '追加 200 元预算？', agent: '后端员工', task: '计费接口迁移', waited: '等了 2 分钟',
    context: '已经用了 920 元，上限 1,000 元。剩下的迁移大约还要 150 元。',
    actions: [{ id: 'add', label: '追加', outcome: 'approved', result: '已追加 200 元' }, { id: 'pause', label: '先暂停', outcome: 'rejected', result: '任务已暂停' }],
  },
]
const tasks: PageTask[] = [
  { id: 'spec', title: '补刷新后的测试', status: 'running', agent: '测试员工', meta: '做完 2/3' },
  { id: 'deps', title: '每日依赖检查', status: 'queued', statusLabel: '等设备恢复', agent: '测试员工', meta: 'build-mac-02' },
  { id: 'narrow', title: '登录页窄屏修复', status: 'succeeded', agent: '前端员工', meta: '今天 09:12' },
  { id: 'export', title: '导出交班记录', status: 'failed', agent: '后端员工', meta: '今天 08:40' },
]

interface RunDemo {
  phase: 'asking' | 'testing' | 'review' | 'merged' | 'denied'
  since: number
  checked: boolean
  held?: 'paused' | 'cancelled'
  pausedAt?: number
}

interface Demo {
  mode: DemoState
  decisions: PendingDecision[]
  handled: HandledDecision[]
  tasks: PageTask[]
  focusIds: string[]
  archivedIds: string[]
  favoriteApps: string[]
  schedules: ScheduleItem[]
  notes: Record<string, string[]>
  run: RunDemo
  version: number
}

function nextSlot(id: string) {
  const date = new Date()
  const [day, hour] = id === 'index' ? [1, 6] : id === 'branch' ? [5, 18] : [-1, 2]
  const days = day < 0 ? 1 : (day - date.getDay() + 7) % 7
  date.setDate(date.getDate() + (days || (date.getHours() < hour ? 0 : 7)))
  date.setHours(hour, 0, 0, 0)
  return date
}

const fresh = (version: number, mode: DemoState = 'ready'): Demo => ({
  mode, decisions, handled: [], tasks, focusIds:['spec'], archivedIds:[], favoriteApps:[], notes: {}, version,
  schedules: [
    { id: 'index', title: '重建帮助中心索引', schedule: '每周一 06:00', lastResult: 'succeeded', lastDetail: '上次用了 12 分钟', nextRunAt: nextSlot('index') },
    { id: 'deps', title: '每日依赖检查', schedule: '每天 02:00', lastResult: 'missed', nextRunAt: nextSlot('deps') },
    { id: 'branch', title: '清理旧分支', schedule: '每周五 18:00', lastResult: 'none', paused: true, pausedBy: '王磊' },
  ],
  run: { phase: 'asking', since: Date.now(), checked: false },
})
let demo = fresh(0)
const listeners = new Set<() => void>()
export function setDemo(next: Partial<Demo>) {
  demo = { ...demo, ...next }
  listeners.forEach((fn) => fn())
}
export const resetDemo = (mode: DemoState = 'ready') => setDemo(fresh(demo.version + 1, mode))
export const useDemo = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn) }, () => demo, () => demo)

const clock = () => new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })

export async function decide(decision: PendingDecision, action: DecisionAction) {
  const version = demo.version
  await new Promise((done) => setTimeout(done, 500))
  if (version !== demo.version || !demo.decisions.some((item) => item.id === decision.id)) return
  if (demo.mode === 'offline') throw new Error('现在没网，没有提交。连上后再点一次。')
  setDemo({
    run: decision.id === 'install'
      ? { phase: action.outcome === 'approved' ? 'testing' : 'denied', since: Date.now(), checked: false }
      : demo.run,
    decisions: demo.decisions.filter((item) => item.id !== decision.id),
    handled: [{ id: decision.id, title: decision.title, result: action.result ?? action.label, time: clock() }, ...demo.handled],
  })
}
export function updateRun(change: Partial<RunDemo>) {
  setDemo({ run: { ...demo.run, ...change } })
}

export function stopRun() {
  setDemo({
    run: { ...demo.run, held: 'cancelled', pausedAt: demo.run.pausedAt ?? Date.now() },
    decisions: demo.decisions.filter((item) => item.id !== 'install'),
  })
}

export function addTask(text: string) {
  const id = crypto.randomUUID()
  const empty = demo.mode === 'empty'
  const title = text.trim().split('\n')[0]
  setDemo({
    mode: 'ready',
    tasks: [{ id, title, status: 'queued', agent: '前端员工', meta: '刚刚派出' }, ...(empty ? [] : demo.tasks)],
    decisions: empty ? [] : demo.decisions,
    notes: { ...demo.notes, [id]: [text] },
  })
  return id
}

export function addNote(taskId: string, text: string) {
  setDemo({ notes: { ...demo.notes, [taskId]: [...(demo.notes[taskId] ?? []), text] } })
}

/** What the page gets in each demo state. */
export const pageState = (mode: DemoState) => ({
  loading: mode === 'loading',
  error: mode === 'error' ? '服务器没有回应。已派出的任务不受影响，还在继续。' : undefined,
  onRetry: () => setDemo({ mode: 'ready' }),
})

// Keep the device, schedule, task list and conversation in the same local scenario.
export async function changeSchedule(id: string, action: 'run' | 'pause' | 'resume') {
  const { version } = demo
  const item = demo.schedules.find((schedule) => schedule.id === id)
  if (!item || (action === 'run' && (item.paused || !['failed', 'missed'].includes(item.lastResult)))) return
  await new Promise((resolve) => setTimeout(resolve, action === 'run' ? 1200 : 400))
  if (version !== demo.version || !demo.schedules.includes(item)) return
  if (demo.mode === 'offline') throw new Error('重新连接后再试')
  const change: Partial<ScheduleItem> = action === 'pause' ? { paused: true, pausedBy: '你' }
    : action === 'resume' ? { paused: false, pausedBy: undefined, nextRunAt: nextSlot(id) }
    : { lastResult: 'succeeded', lastDetail: '已在 studio-mini 补跑完成' }
  setDemo({
    schedules: demo.schedules.map((row) => row === item ? { ...row, ...change } : row),
    tasks: action === 'run' ? demo.tasks.map((task) => task.id === id
      ? { ...task, status: 'succeeded', statusLabel: undefined, meta: 'studio-mini · 补跑完成' }
      : task) : demo.tasks,
  })
}
