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
import type { Screen } from './index'
import { pageState, useDemo } from './parts/demo'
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

type Phase = 'asking' | 'testing' | 'review' | 'merged' | 'denied'

function Content() {
  const { mode } = useDemo()
  const [phase, setPhase] = useState<Phase>('asking')
  const [held, setHeld] = useState<'paused' | 'cancelled'>()
  const [since, setSince] = useState(() => Date.now())
  const [checked, setChecked] = useState(false)
  const [merging, setMerging] = useState(false)
  const [extra, setExtra] = useState<PageMessage[]>([])
  const [replying, setReplying] = useState(false)
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())
  useEffect(() => { const all = timers.current; return () => all.forEach(clearTimeout) }, [])
  const later = (ms: number, fn: () => void) => { const id = setTimeout(() => { timers.current.delete(id); fn() }, ms); timers.current.add(id) }

  useEffect(() => {
    if (phase !== 'testing' || held) return
    const timer = setTimeout(() => setPhase('review'), 5000)
    return () => clearTimeout(timer)
  }, [phase, held])

  const status: RunStatus = held ?? ({ asking: 'waiting', testing: 'running', review: 'waiting', merged: 'succeeded', denied: 'cancelled' } as const)[phase]
  const tested = phase === 'review' || phase === 'merged'
  const steps: RunStep[] = [
    { id: 'read', title: '读取代码', status: 'done', durationMs: 48_000, note: '完成状态只存在内存里' },
    { id: 'edit', title: '修改 notes.ts', status: 'done', durationMs: 123_000 },
    { id: 'install', title: '安装 zustand', status: phase === 'asking' ? 'waiting' : phase === 'denied' ? 'skipped' : 'done', startedAt: phase === 'asking' ? since : undefined, durationMs: phase === 'asking' ? undefined : 6000, note: phase === 'asking' ? '要你允许' : phase === 'denied' ? '你拒绝了' : undefined },
    { id: 'test', title: '运行测试', status: tested ? 'done' : phase === 'testing' ? 'active' : 'pending', startedAt: phase === 'testing' ? since : undefined, durationMs: tested ? 5000 : undefined },
    { id: 'review', title: '你来验收', status: phase === 'merged' ? 'done' : phase === 'review' ? 'waiting' : 'pending' },
  ]
  const calls: ToolCall[] = [
    { id: 'c1', kind: 'read', target: 'src/store/notes.ts', status: 'done', durationMs: 300 },
    { id: 'c2', kind: 'edit', target: 'src/store/notes.ts', status: 'done', durationMs: 1800 },
    ...(phase === 'testing' || tested ? [{ id: 'c3', kind: 'execute' as const, target: 'pnpm test notes', status: tested ? 'done' as const : 'running' as const, startedAt: since, durationMs: tested ? 5000 : undefined, output: tested ? '2 条全过' : undefined }] : []),
  ]
  const messages: PageMessage[] = mode === 'empty' ? [] : [
    { id: 'm1', author: 'person', name: '你', time: '10:24', text: '刷新后完成状态丢了，修一下。' },
    { id: 'm2', author: 'agent', name: '前端员工', time: '10:25', text: '找到了：完成状态只存在内存里。\n\n- 改成保存到本地\n- 补一条刷新后的测试' },
    { id: 'm3', author: 'agent', name: '前端员工', time: '10:28', text: '要装一个小依赖来做保存，需要你点头。', children: (
      <DecisionCard
        icon={<KeyRound />}
        kind="权限申请，前端员工"
        title="允许安装 zustand？"
        context="只加到 shift-notes 这个项目。"
        evidence={'zustand 5，MIT 许可'}
        actions={[{ id: 'allow', label: '允许', outcome: 'approved', result: '已允许安装' }, { id: 'deny', label: '拒绝', outcome: 'rejected', result: '已拒绝安装' }]}
        state={phase === 'asking' ? 'open' : phase === 'denied' ? 'rejected' : 'approved'}
        stateText={phase === 'asking' ? undefined : phase === 'denied' ? '已拒绝安装' : '已允许安装'}
        onCommit={async (action) => {
          if (mode === 'offline') throw new Error('现在没网，没有提交。连上后再点一次。')
          setSince(Date.now())
          setPhase(action.id === 'allow' ? 'testing' : 'denied')
        }}
      />
    ) },
    ...(tested ? [{ id: 'm4', author: 'agent' as const, name: '前端员工', text: '改好了，测试都过了。还有一条要你用键盘试一下，在右边的“验收”里。' }] : []),
    ...(phase === 'denied' ? [{ id: 'm5', author: 'agent' as const, name: '前端员工', text: '好，我不装依赖。告诉我是直接写本地存储，还是先停在这里。' }] : []),
    ...(phase === 'merged' ? [{ id: 'm6', author: 'system' as const, text: '已合并到 main' }] : []),
    ...extra,
  ]
  const activity = held ? undefined : replying ? <ThinkingIndicator label="正在回你" /> : phase === 'testing' ? <ThinkingIndicator label="正在运行测试" startedAt={since} /> : undefined

  const panel = (node: React.ReactNode) => <div className="flex min-w-0 flex-col gap-3 pt-3">{node}</div>
  return (
    <WorkbenchPage
      title={mode === 'empty' ? '新任务' : '刷新后丢状态'}
      subtitle={mode === 'empty' ? '还没派给谁' : '前端员工，shift-notes'}
      messages={messages}
      activity={mode === 'empty' ? undefined : activity}
      run={mode === 'empty' ? undefined : {
        status,
        onPause: () => setHeld('paused'),
        onResume: () => { setSince(Date.now()); setHeld(undefined) },
        onStop: () => setHeld('cancelled'),
        stopNote: '已经改好的文件会留在分支上。',
      }}
      panels={mode === 'empty' ? undefined : [
        { value: 'run', label: '进度', content: panel(<><RunTimeline title="执行过程" status={status} steps={steps} /><ToolActivity calls={calls} connection={phase === 'testing' && !held ? 'live' : undefined} /></>) },
        { value: 'diff', label: '改动', count: 1, content: panel(<DiffView patch={patch} onComment={async (anchor, body) => { setExtra((list) => [...list, { id: crypto.randomUUID(), author: 'person', name: '你', text: `${anchor.file} 第 ${anchor.line} 行：${body}` }]) }} />) },
        { value: 'check', label: '验收', content: panel(
          <CheckList
            items={[
              { id: 'add', title: '新增事项', status: tested ? 'passed' : 'pending', evidence: tested ? '端到端测试，0.8s' : undefined },
              { id: 'reload', title: '刷新后状态保留', status: tested ? 'passed' : 'pending', evidence: tested ? '端到端测试，1.2s' : undefined },
              { id: 'keys', title: '只用键盘能操作', status: checked ? 'passed' : tested ? 'manual' : 'pending', evidence: checked ? '你刚刚确认' : undefined, note: checked || !tested ? undefined : '需要你试一下' },
            ]}
            onPass={() => setChecked(true)}
            onMerge={() => { setMerging(true); later(1200, () => { setMerging(false); setPhase('merged') }) }}
            mergeState={phase === 'merged' ? 'merged' : merging ? 'merging' : 'idle'}
          />,
        ) },
      ]}
      composer={{
        people,
        commands,
        busy: replying,
        onStop: () => setReplying(false),
        placeholder: mode === 'empty' ? '说说要做什么' : '继续补充',
        onSend: async (text) => {
          if (mode === 'offline') throw new Error('offline')
          setExtra((list) => [...list, { id: crypto.randomUUID(), author: 'person', name: '你', text }])
          setReplying(true)
          later(1600, () => {
            setReplying(false)
            setExtra((list) => [...list, { id: crypto.randomUUID(), author: 'agent', name: '前端员工', text: '收到，我会和当前改动一起处理。（演示里的固定回复）' }])
          })
        },
      }}
      {...pageState(mode)}
    />
  )
}

const Workbench = () => <Stage slug="workbench" block="workbench-page"><Content /></Stage>

export default { slug: 'workbench', title: '工作台', order: 2, summary: '一边说话，一边看进度、改动和验收。', Component: Workbench } satisfies Screen
