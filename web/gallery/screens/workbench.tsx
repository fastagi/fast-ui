import { AsyncAction } from '@/components/fastui/interaction'
import { copyText } from '@/components/fastui/motion'
import { useScreenSelection } from '../router'
import { TaskConversation } from './parts/task-conversation'
import { KeyRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { WorkbenchPage, type PageMessage } from '@/components/blocks/workbench-page'
import { CheckList } from '@/components/fastui/check-list'
import { DecisionCard } from '@/components/fastui/decision-card'
import { DiffView } from '@/components/fastui/diff-view'
import type { RunStatus } from '@/components/fastui/run-controls'
import { RunTimeline, type RunStep } from '@/components/fastui/run-timeline'
import { ThinkingIndicator } from '@/components/fastui/thinking-indicator'
import { ToolActivity, type ToolCall } from '@/components/fastui/tool-activity'
import { decide, pageState, stopRun, updateRun, useDemo } from './parts/demo'
import { Stage } from './parts/stage'

const patch = `diff --git a/src/store/notes.ts b/src/store/notes.ts
--- a/src/store/notes.ts
+++ b/src/store/notes.ts
@@ -12,3 +12,6 @@ export function useNotes() {
 const items = ref([])
-function save() {}
+const KEY = 'notes'
+function save() {
+  write(KEY, items.value)
+}
`
const people = [{ id: 'fe', name: '前端员工', note: '正在做这件事' }, { id: 'qa', name: '测试员工', note: '还有 2 个任务' }]
const commands = [{ name: '计划', description: '先给方案，不动代码' }, { name: '验收', description: '按清单检查一遍' }]

function Content() {
  const { mode, run, decisions } = useDemo()
  const { phase, held, since, pausedAt, checked } = run
  const permission = decisions.find((item) => item.id === 'install')
  const [merging, setMerging] = useState(false)
  const [extra, setExtra] = useState<PageMessage[]>([])
  const [replying, setReplying] = useState(false)
  const replyTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())
  useEffect(() => { const all = timers.current; return () => all.forEach(clearTimeout) }, [])
  const later = (ms: number, fn: () => void) => { const id = setTimeout(() => { timers.current.delete(id); fn() }, ms); timers.current.add(id); return id }

  useEffect(() => {
    if (phase !== 'testing' || held) return
    const timer = setTimeout(() => updateRun({ phase: 'review' }), Math.max(0, since + 5000 - Date.now()))
    return () => clearTimeout(timer)
  }, [phase, held, since])

  const status: RunStatus = held ?? ({ asking: 'waiting', testing: 'running', review: 'waiting', merged: 'succeeded', denied: 'cancelled' } as const)[phase]
  const tested = phase === 'review' || phase === 'merged'
  const stopped = held === 'cancelled' || phase === 'denied'
  const testDuration = tested ? 5000 : pausedAt !== undefined ? Math.max(0, pausedAt - since) : undefined
  const steps: RunStep[] = [
    { id: 'read', title: '读取代码', status: 'done', durationMs: 48_000, note: '完成状态只存在内存里' },
    { id: 'edit', title: '修改 notes.ts', status: 'done', durationMs: 123_000 },
    {
      id: 'install', title: '安装 zustand',
      status: phase === 'asking' ? held ?? 'waiting' : phase === 'denied' ? 'skipped' : 'done',
      startedAt: phase === 'asking' && !held ? since : undefined,
      durationMs: phase === 'asking' || phase === 'denied' ? undefined : 6000,
      note: phase === 'asking' ? held ? '未安装' : '要你允许' : phase === 'denied' ? '你拒绝了' : undefined,
    },
    {
      id: 'test', title: '运行测试',
      status: tested ? 'done' : phase === 'testing' ? held ?? 'active' : stopped ? 'skipped' : 'pending',
      startedAt: phase === 'testing' && !held ? since : undefined,
      durationMs: phase === 'testing' || tested ? testDuration : undefined,
    },
    { id: 'review', title: '你来验收', status: phase === 'merged' ? 'done' : stopped ? 'skipped' : phase === 'review' ? 'waiting' : 'pending' },
  ]
  const calls: ToolCall[] = [
    { id: 'c1', kind: 'read', target: 'src/store/notes.ts', status: 'done', durationMs: 300, output: '完成状态只存在内存里' },
    { id: 'c2', kind: 'edit', target: 'src/store/notes.ts', status: 'done', durationMs: 1800, output: '切换到本地存储，保留刷新前的状态' },
  ]
  if (phase === 'testing' || tested) {
    calls.push({
      id: 'c3', kind: 'execute', target: 'pnpm test notes', status: tested ? 'done' : held ?? 'running',
      startedAt: since, durationMs: testDuration, output: tested ? '2 条全过' : undefined,
    })
  }
  const messages: PageMessage[] = [
    { id: 'm1', author: 'person', name: '你', time: '10:24', text: '刷新后完成状态丢了，修一下。' },
    { id: 'm2', author: 'agent', name: '前端员工', time: '10:25', text: '找到了：完成状态只存在内存里。\n\n- 改成保存到本地\n- 补一条刷新后的测试' },
    { id: 'm3', author: 'agent', name: '前端员工', time: '10:28', text: '要装一个小依赖来做保存，需要你点头。', children: (
      <DecisionCard
        icon={<KeyRound />}
        kind="前端员工，权限申请"
        title="允许安装 zustand？"
        context="只加到 shift-notes 这个项目。"
        evidence={'zustand 5，MIT 许可'}
        actions={[{ id: 'allow', label: '允许', outcome: 'approved', result: '已允许安装' }, { id: 'deny', label: '拒绝', outcome: 'rejected', result: '已拒绝安装' }]}
        state={held === 'cancelled' && phase === 'asking' ? 'expired' : phase === 'asking' ? 'open' : phase === 'denied' ? 'rejected' : 'approved'}
        stateText={held === 'cancelled' && phase === 'asking' ? '已终止，未安装' : phase === 'asking' ? undefined : phase === 'denied' ? '已拒绝安装' : '已允许安装'}
        onCommit={async (action) => {
          if (mode === 'offline') throw new Error('现在没网，没有提交。连上后再点一次。')
          if (permission) await decide(permission, action)
        }}
      />
    ) },
    ...(phase === 'review' && !held && !checked ? [{ id: 'm4', author: 'agent' as const, name: '前端员工', text: '改好了，测试都过了。还有一条要你用键盘试一下，请打开“验收”。' }] : []),
    ...(phase === 'denied' ? [{ id: 'm5', author: 'agent' as const, name: '前端员工', text: '好，我不装依赖。告诉我是直接写本地存储，还是先停在这里。' }] : []),
    ...(phase === 'merged' ? [{ id: 'm6', author: 'system' as const, text: '已合并到 main' }] : []),
    ...extra,
  ]
  const activity = held ? undefined : replying ? <ThinkingIndicator label="正在回你" /> : phase === 'testing' ? <ThinkingIndicator label="正在运行测试" startedAt={since} /> : undefined

  const panel = (node: React.ReactNode) => <div className="flex min-w-0 flex-col gap-3 pt-3">{node}</div>
  return (
    <WorkbenchPage
      title="刷新后丢状态"
      subtitle="前端员工，shift-notes"
      messages={messages}
      activity={activity}
      run={{
        status,
        onPause: () => updateRun({ held: 'paused', pausedAt: Date.now() }),
        onResume: () => updateRun({ held: undefined, pausedAt: undefined, since: since + (Date.now() - (pausedAt ?? Date.now())) }),
        onStop: merging ? undefined : stopRun,
        stopNote: '已经改好的文件会留在分支上。',
      }}
      panels={[
        { value: 'run', label: '进度', content: panel(<><RunTimeline title="执行过程" steps={steps} /><ToolActivity calls={calls} connection={phase === 'testing' && !held ? 'live' : undefined} /></>) },
        { value: 'diff', label: '改动', count: 1, content: panel(<><DiffView patch={patch} onComment={async (anchor, body) => { setExtra((list) => [...list, { id: crypto.randomUUID(), author: 'person', name: '你', text: `${anchor.file} 第 ${anchor.line} 行：${body}` }]) }} /><AsyncAction action="copy" labels={{idle:'复制补丁',pending:'复制中',done:'已复制',retry:'重新复制'}} run={()=>copyText(patch)}/></>) },
        { value: 'check', label: '验收', content: panel(
          <CheckList
            items={[
              { id: 'add', title: '新增事项', status: tested ? 'passed' : 'pending', evidence: tested ? '端到端测试，0.8s' : undefined },
              { id: 'reload', title: '刷新后状态保留', status: tested ? 'passed' : 'pending', evidence: tested ? '端到端测试，1.2s' : undefined },
              { id: 'keys', title: '只用键盘能操作', status: checked ? 'passed' : tested ? 'manual' : 'pending', evidence: checked ? '你刚刚确认' : undefined, note: checked || !tested ? undefined : '需要你试一下' },
            ]}
            onPass={held || mode === 'offline' ? undefined : () => updateRun({ checked: true })}
            onMerge={held || mode === 'offline' ? undefined : () => {
              setMerging(true)
              later(1200, () => { setMerging(false); updateRun({ phase: 'merged' }) })
            }}
            mergeState={phase === 'merged' ? 'merged' : merging ? 'merging' : 'idle'}
          />,
        ) },
      ]}
      composer={{
        people,
        commands,
        busy: replying,
        onStop: () => {
          if (replyTimer.current !== undefined) {
            clearTimeout(replyTimer.current)
            timers.current.delete(replyTimer.current)
          }
          setReplying(false)
        },
        placeholder: '继续补充',
        onSend: async (text) => {
          if (mode === 'offline') throw new Error('offline')
          setExtra((list) => [...list, { id: crypto.randomUUID(), author: 'person', name: '你', text }])
          setReplying(true)
          replyTimer.current = later(1600, () => {
            setReplying(false)
            setExtra((list) => [...list, { id: crypto.randomUUID(), author: 'agent', name: '前端员工', text: '收到，我会和当前改动一起处理。（演示里的固定回复）' }])
          })
        },
      }}
      {...pageState(mode)}
    />
  )
}

function Workbench() {
  const { mode, run, decisions, tasks } = useDemo()
  const task = useScreenSelection('task')
  const noExample = run.phase === 'asking' && !run.held && !decisions.some((item) => item.id === 'install')
  const id = mode === 'empty' ? 'new' : task ?? (noExample ? tasks[0]?.id ?? 'new' : undefined)
  return <Stage slug="workbench" block="workbench-page">
    {id ? <TaskConversation key={id} id={id} /> : <Content />}
  </Stage>
}

export default { Component: Workbench }
