import { createElement, useSyncExternalStore } from 'react'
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

interface Demo { mode: DemoState; decisions: PendingDecision[]; handled: HandledDecision[]; tasks: PageTask[]; opened?: string; version: number }
const fresh = (version: number, mode: DemoState = 'ready'): Demo => ({ mode, decisions, handled: [], tasks, version })
let demo = fresh(0)
const listeners = new Set<() => void>()
export function setDemo(next: Partial<Demo>) {
  demo = { ...demo, ...next }
  listeners.forEach((fn) => fn())
}
export const resetDemo = (mode: DemoState = 'ready') => setDemo({ ...fresh(demo.version + 1, mode), opened: undefined })
export const useDemo = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn) }, () => demo, () => demo)

const clock = () => new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })

export async function decide(decision: PendingDecision, action: DecisionAction) {
  await new Promise((done) => setTimeout(done, 500))
  if (demo.mode === 'offline') throw new Error('现在没网，没有提交。连上后再点一次。')
  setDemo({
    decisions: demo.decisions.filter((item) => item.id !== decision.id),
    handled: [{ id: decision.id, title: decision.title, result: action.result ?? action.label, time: clock() }, ...demo.handled],
  })
}
export const addTask = (title: string) => setDemo({ tasks: [{ id: `t${Date.now()}`, title, status: 'queued', agent: '前端员工', meta: '刚刚派出' }, ...demo.tasks] })

/** What the page gets in each demo state. */
export const pageState = (mode: DemoState) => ({
  loading: mode === 'loading',
  error: mode === 'error' ? '服务器没有回应。已派出的任务不受影响，还在继续。' : undefined,
  onRetry: () => setDemo({ mode: 'ready' }),
})
