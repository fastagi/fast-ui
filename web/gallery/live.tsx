import { FolderGit2, KeyRound, RotateCcw } from 'lucide-react'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { AgentCard } from '@/components/fastui/agent-card'
import { AgentPicker } from '@/components/fastui/agent-picker'
import { AgentTree } from '@/components/fastui/agent-tree'
import { ArtifactCard } from '@/components/fastui/artifact-card'
import { BudgetField } from '@/components/fastui/budget-field'
import { Button } from '@/components/fastui/button'
import { CapacityBar } from '@/components/fastui/capacity-bar'
import { Card } from '@/components/fastui/card'
import { CheckList } from '@/components/fastui/check-list'
import { Composer } from '@/components/fastui/composer'
import { MentionMenu, SlashMenu } from '@/components/fastui/composer-menu'
import { ContextMeter } from '@/components/fastui/context-meter'
import { DecisionCard, type DecisionActions } from '@/components/fastui/decision-card'
import { DecisionQueue } from '@/components/fastui/decision-queue'
import { DeviceStatus } from '@/components/fastui/device-status'
import { Field, Input } from '@/components/fastui/field'
import { LogStream, type LogLine } from '@/components/fastui/log-stream'
import { MarkdownBlock } from '@/components/fastui/markdown-block'
import { MergeStatus } from '@/components/fastui/merge-status'
import { Message } from '@/components/fastui/message'
import { PairDevice } from '@/components/fastui/pair-device'
import { PermissionScope, defaultPermissionScopes } from '@/components/fastui/permission-scope'
import { PlanCard } from '@/components/fastui/plan-card'
import { PullRequestCard, type PullRequestStop } from '@/components/fastui/pull-request-card'
import { RepoPicker } from '@/components/fastui/repo-picker'
import { ReviewVerdict } from '@/components/fastui/review-verdict'
import { RunControls } from '@/components/fastui/run-controls'
import { RunTimeline, type StepStatus } from '@/components/fastui/run-timeline'
import { ScheduleList } from '@/components/fastui/schedule-list'
import { Skeleton } from '@/components/fastui/skeleton'
import { StatusBadge, StatusDot, type Tone } from '@/components/fastui/status'
import { Tabs } from '@/components/fastui/tabs'
import { TaskCard, type TaskStatus } from '@/components/fastui/task-card'
import { ThinkingIndicator, type ThinkingState } from '@/components/fastui/thinking-indicator'
import { Toast } from '@/components/fastui/toast'
import { ToolActivity, type ToolCall } from '@/components/fastui/tool-activity'
import { VersionHistory } from '@/components/fastui/version-history'

/** True while the user is exploring a visible card. */
export const Playing = createContext(false)

/** Walks through the frames of a preview, one duration in ms per frame, then starts over. */
function useFrames(durations: readonly number[]) {
  const playing = useContext(Playing)
  const [frame, setFrame] = useState(0)
  const wait = durations[frame]
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setFrame((frame + 1) % durations.length), wait)
    return () => clearTimeout(timer)
  }, [playing, frame, wait, durations.length])
  // The longest pause usually shows the completed example, including typed text.
  return playing ? frame : durations.indexOf(Math.max(...durations))
}
const even = (count: number, ms = 1400) => Array<number>(count).fill(ms)
/** Letter by letter, then a rest. */
const typing = (text: string, ms: number, rest: number) => [...even(text.length, ms), rest]
const nothing = () => {}

const ask = '@前端员工 刷新后丢状态，修一下'
const askFrames = [600, ...typing(ask, 70, 1800)]
function LiveComposer() {
  return <Composer value={ask.slice(0, useFrames(askFrames))} onValueChange={nothing} onSend={nothing} />
}

const taskStates: TaskStatus[] = ['queued', 'running', 'waiting', 'running', 'succeeded']
const taskFrames = even(5, 1600)
function LiveTasks() {
  const f = useFrames(taskFrames)
  return (
    <div className="flex w-[250px] flex-col gap-2">
      <TaskCard title="刷新后丢状态" status={taskStates[f]} agent={{ name: '前端员工' }} className="py-3" />
      <TaskCard title="计费接口迁移" status={taskStates[(f + 2) % 5]} agent={{ name: '后端员工' }} className="py-3" />
    </div>
  )
}

const planSteps = [{ id: 'a', title: '把状态保存到本地', minutes: 4, cost: 8 }, { id: 'b', title: '补一条刷新后的测试', minutes: 2, cost: 4 }]
const planFrames = [900, 1000, 2000, 1600]
function LivePlan() {
  const f = useFrames(planFrames)
  return <PlanCard className="w-[270px] px-4 py-3.5 [&_ul]:my-2" title="修好丢状态" status={f < 2 ? 'planning' : f === 2 ? 'ready' : 'starting'} steps={planSteps.slice(0, Math.min(2, f + 1))} onStart={nothing} />
}

const pickAgents = [
  { id: 'web', name: '前端员工', fit: 92, reason: '改过 notes.ts，现在空闲' },
  { id: 'test', name: '测试员工', fit: 70, reason: '写过这里的测试' },
  { id: 'api', name: '后端员工', fit: 40, reason: '还有 1 个任务' },
]
const threeFrames = even(3, 1500)
function LiveAgents() {
  return <AgentPicker className="w-[270px]" agents={pickAgents} value={pickAgents[useFrames(threeFrames)].id} onValueChange={nothing} />
}

const pickRepos = [{ id: 'notes', name: 'shift-notes', access: 'write' as const, branch: 'main', synced: '2 分钟前同步' }, { id: 'site', name: 'site', access: 'write' as const, branch: 'main', synced: '刚刚同步' }]
const twoFrames = even(2, 1800)
function LiveRepos() {
  return <RepoPicker className="w-[270px] [&>span]:sr-only" repos={pickRepos} value={pickRepos[useFrames(twoFrames)].id} onValueChange={nothing} />
}

const budgets = [60, 70, 80, 90, 100, 110, 120, 110, 100, 90, 80, 70]
const budgetFrames = budgets.map((n) => (n === 60 || n === 120 ? 1500 : 160))
function LiveBudget() {
  return <BudgetField className="w-[270px]" value={budgets[useFrames(budgetFrames)]} costPerTask={12} onValueChange={nothing} />
}

const timelineFrames = [1500, 1500, 1800, 1300, 1600]
const timeline: [string, number][] = [['修改代码', 123_000], ['运行测试', 48_000], ['等你确认', 6_000], ['合并', 4_000]]
function LiveTimeline() {
  const f = useFrames(timelineFrames)
  return <RunTimeline className="max-w-[270px] p-4" steps={timeline.map(([title, durationMs], i) => ({ id: title, title, durationMs, status: (i < f ? 'done' : i > f ? 'pending' : i === 2 ? 'waiting' : 'active') satisfies StepStatus }))} />
}

const calls: [ToolCall['kind'], string, number][] = [['read', 'src/notes.ts', 100], ['edit', 'src/notes.ts', 1800], ['execute', 'pnpm test', 4200]]
const callFrames = [900, 1300, 1800, 2000]
function LiveTools() {
  const f = useFrames(callFrames)
  return <ToolActivity className="w-[290px]" connection="live" calls={calls.slice(0, f + 1).map(([kind, target, durationMs], i) => ({ id: target + kind, kind, target, durationMs, status: i < f ? 'done' : 'running' }))} />
}

const thoughts: [ThinkingState, string][] = [['working', '读取 notes.ts'], ['working', '修改保存逻辑'], ['working', '运行 48 个测试'], ['waiting', '在等你允许安装依赖'], ['done', '完成']]
const thoughtFrames = [1900, 1900, 1900, 1900, 1900]
function LiveThinking() {
  const [state, label] = thoughts[useFrames(thoughtFrames)]
  return <ThinkingIndicator state={state} label={label} durationMs={372_000} />
}

const logs: LogLine[] = [
  { id: 1, text: 'pnpm test notes', level: 'command' },
  { id: 2, text: '新增一条', level: 'success' },
  { id: 3, text: '空内容不能提交', level: 'success' },
  { id: 4, text: '刷新后保留：应有 2，实际 0', level: 'error' },
  { id: 5, text: '修改 src/notes.ts' },
  { id: 6, text: 'pnpm test notes', level: 'command' },
  { id: 7, text: '3 条全部通过', level: 'success' },
]
const logFrames = [700, 450, 450, 1100, 900, 700, 2200]
function LiveLog() {
  return <LogStream className="w-[280px]" height={170} live lines={logs.slice(0, useFrames(logFrames) + 1)} />
}

function LiveControls() {
  const f = useFrames(twoFrames)
  return <RunControls className="max-w-[270px]" status={f ? 'paused' : 'running'} onPause={nothing} onResume={nothing} onStop={nothing} />
}

function LiveTree() {
  const f = useFrames(threeFrames)
  const at = (i: number) => (i < f ? 'succeeded' : i === f ? 'running' : 'queued')
  return <AgentTree className="w-[270px]" nodes={[{ id: 'r', title: '修好丢状态', status: f === 2 ? 'succeeded' : 'running', meta: '组长', children: [{ id: 'a', title: '改存储', status: at(0), meta: '前端员工' }, { id: 'b', title: '补测试', status: at(1), meta: '测试员工' }] }]} />
}

const contexts = [[40, 12, 6], [62, 28, 14], [84, 48, 24], [92, 58, 34]]
const fourFrames = even(4, 1500)
function LiveContext() {
  const [code, chat, log] = contexts[useFrames(fourFrames)]
  return <ContextMeter className="w-[270px]" limit={200_000} compactAt={0.8} segments={[{ label: '代码', tokens: code * 1000 }, { label: '对话', tokens: chat * 1000 }, { label: '日志', tokens: log * 1000 }]} />
}

const allow: DecisionActions = [{ id: 'yes', label: '允许', outcome: 'approved' }, { id: 'no', label: '拒绝', outcome: 'rejected' }]
const askThenDone = [2600, 1900]
function LiveDecision() {
  return <DecisionCard className="w-[280px] text-left" icon={<KeyRound />} kind="前端员工，权限申请" title="允许安装 zustand？" actions={allow} state={useFrames(askThenDone) ? 'approved' : 'open'} stateText="已允许安装" onCommit={nothing} />
}

function LiveQueue() {
  const f = useFrames(threeFrames)
  return <DecisionQueue className="w-[290px] text-left" items={[{ id: 'a', title: '允许安装 zustand？', state: f > 0 ? 'approved' : 'open', actions: [allow[0]] }, { id: 'b', title: '追加 200 元？', state: f > 1 ? 'approved' : 'open', actions: [{ id: 'ok', label: '追加', outcome: 'approved' }] }]} onCommit={nothing} />
}

function LiveScope() {
  return <PermissionScope className="w-[270px] text-left" legend="允许安装 zustand 5" options={defaultPermissionScopes.slice(0, 2)} value={defaultPermissionScopes[useFrames(twoFrames)].value} onValueChange={nothing} />
}

const checks = ['刷新后完成状态还在', '空内容不能提交', '只用键盘能操作']
function LiveChecks() {
  const f = useFrames(fourFrames)
  return <CheckList className="w-[290px]" title="PR #12 验收" items={checks.map((title, i) => (i < f ? { id: title, title, status: 'passed', evidence: `测试通过，${i + 1}.2s` } : { id: title, title, status: 'pending' }))} />
}

function LiveVerdict() {
  const f = useFrames(twoFrames)
  return <div key={f} className="fu-in w-full"><ReviewVerdict verdict={f ? 'passed' : 'rejected'} next={f ? '可以合并了。' : '前端员工正在补窄屏样式。'} /></div>
}

function LiveMerge() {
  const f = useFrames(threeFrames)
  return <MergeStatus className="w-[280px]" status={(['checking', 'mergeable', 'merged'] as const)[f]} meta={['还剩 2 项检查', '无冲突', '10:48'][f]} />
}

const stopFrames = [1300, 1300, 1300, 1300, 1800]
function LivePullRequest() {
  const f = useFrames(stopFrames)
  const stop = (i: number, detail: string): PullRequestStop => (i < f ? { state: 'done', detail } : { state: i === f ? 'active' : 'pending' })
  return <PullRequestCard className="p-4 sm:p-4" title="完成状态还在" status={f === 4 ? 'merged' : 'open'} number={12} stops={{ requirement: stop(0, '#8'), run: stop(1, '6 分钟'), review: stop(2, '5/5'), merge: stop(3, '今天') }} />
}

const loads = [8, 24, 47, 68, 86, 100]
const loadFrames = [500, 500, 500, 500, 500, 2200]
function LiveArtifact() {
  const f = useFrames(loadFrames)
  return <ArtifactCard className="w-[280px]" kind="file" name="验收报告" description="PDF，5 条证据" status={f < 5 ? 'preparing' : 'ready'} progress={loads[f]} onAction={nothing} />
}

const reply = '改好了。现在每次修改都会保存，刷新后还在。'
const replyFrames = [900, ...typing(reply, 60, 2400)]
function LiveMessage() {
  const f = useFrames(replyFrames)
  return (
    <div className="flex w-[290px] flex-col gap-3">
      <Message author="person" text="刷新后状态丢了，修一下" />
      <Message author="agent" name="前端员工" status={f <= reply.length ? 'streaming' : 'done'} text={reply.slice(0, f)} />
    </div>
  )
}

const article = '## 原因\n状态只放在 `ref` 里，没有保存。\n- 启动时读取\n- 每次修改后保存'
const articleFrames = typing(article, 45, 2600)
function LiveMarkdown() {
  const f = useFrames(articleFrames)
  return <div className="min-h-[136px] w-[270px] rounded-[10px] bg-[var(--fu-surface)] px-4 py-3 [box-shadow:var(--fu-shadow)]"><MarkdownBlock streaming={f < article.length} text={article.slice(0, f + 1)} /></div>
}

const people = [{ id: 'web', name: '前端员工', note: '空闲' }, { id: 'test', name: '测试员工', note: '工作中' }, { id: 'api', name: '后端员工', note: '空闲' }]
const menuFrames = even(3, 900)
function LiveMention() {
  return <MentionMenu id="live-people" className="w-[240px]" people={people} active={useFrames(menuFrames)} onSelect={nothing} />
}
const commands = [{ name: 'plan', description: '先列计划' }, { name: 'review', description: '检查改动' }, { name: 'stop', description: '停下来' }]
function LiveSlash() {
  return <SlashMenu id="live-commands" className="w-[240px]" commands={commands} active={useFrames(menuFrames)} onSelect={nothing} />
}

function LiveDevices() {
  const f = useFrames(twoFrames)
  return <Card padded={false} className="w-[260px] divide-y divide-[var(--fu-line)]"><DeviceStatus name="studio-mbp" status={f ? 'online' : 'busy'} task={f ? undefined : '修丢状态'} /><DeviceStatus name="studio-mini" status={f ? 'busy' : 'online'} task={f ? '计费迁移' : undefined} /></Card>
}

const agentStates = [{ status: 'working', task: '正在改保存逻辑', used: 1 }, { status: 'waiting', task: '计费迁移在等你', used: 2 }, { status: 'working', task: '正在跑测试', used: 3 }] as const
function LiveAgentCard() {
  return <AgentCard className="w-[260px]" name="前端员工" role="改界面" capacity={4} {...agentStates[useFrames(threeFrames)]} />
}

function LiveCapacity() {
  const f = useFrames(fourFrames)
  return <Card className="flex w-[280px] flex-col gap-3"><CapacityBar label="studio-mbp" used={f + 1} capacity={4} /><CapacityBar label="studio-mini" used={3 - f} capacity={4} /></Card>
}

const pairFrames = [2400, 2000]
function LivePair() {
  return <PairDevice className="w-[270px]" status={useFrames(pairFrames) ? 'connected' : 'waiting'} code="K7M2QX" deviceName="studio-mini" onRefresh={nothing} />
}

const scheduleFrames = [1800, 1500, 1800]
function LiveSchedule() {
  const f = useFrames(scheduleFrames)
  return <ScheduleList className="w-[270px]" items={[{ id: 'index', title: '重建帮助中心索引', schedule: '每周一 06:00', lastResult: (['none', 'running', 'succeeded'] as const)[f] }, { id: 'deps', title: '每日依赖检查', schedule: '每天 02:00', lastResult: 'succeeded' }]} />
}

function LiveButtons() {
  const f = useFrames(twoFrames)
  return <div className="flex flex-wrap justify-center gap-2"><Button loading={f === 1}>批准并继续</Button><Button variant="secondary">查看详情</Button><Button variant="danger">终止</Button></div>
}

const tones: [Tone, string][] = [['neutral', '排队中'], ['running', '运行中'], ['attention', '等你处理'], ['success', '已完成']]
function LiveBadge() {
  const f = useFrames(fourFrames)
  return <div className="flex gap-2">{[0, 1, 2].map((i) => { const [tone, label] = tones[(f + i) % 4]; return <StatusBadge key={i} tone={tone}>{label}</StatusBadge> })}</div>
}
function LiveDot() {
  const f = useFrames(fourFrames)
  return <div className="flex flex-col gap-2.5 text-[13px]">{['前端员工', '测试员工', '后端员工'].map((name, i) => <span key={name} className="flex items-center gap-2.5"><StatusDot tone={tones[(f + i) % 4][0]} />{name}</span>)}</div>
}

const tabItems = [{ value: 'talk', label: '对话', content: '改好了，测试都过了。' }, { value: 'run', label: '过程', count: 6, content: '读取、修改、运行测试。' }, { value: 'file', label: '改动', count: 2, content: 'notes.ts，notes.spec.ts' }]
function LiveTabs() {
  return <Tabs label="项目" fill items={tabItems} value={tabItems[useFrames(threeFrames)].value} className="max-w-[270px]" />
}

const appearFrames = [900, 2400]
function LiveTooltip() {
  const f = useFrames(appearFrames)
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="h-6">{f === 1 && <span className="fu-float block rounded-[6px] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow-pop)] px-2.5 py-1.5 text-xs font-medium leading-4 text-[var(--fu-ink)]">重新运行 <span className="opacity-70">R</span></span>}</span>
      <Button size="icon" variant="secondary" aria-label="重新运行" icon={<RotateCcw aria-hidden className="size-4" />} />
    </div>
  )
}
const toastFrames = [500, 1300, 2600]
function LiveToast() {
  const f = useFrames(toastFrames)
  return (
    <div className="flex min-h-[88px] w-[280px] flex-col justify-end gap-2">
      {f > 0 && <Toast message="已归档 3 个任务" action={{ label: '撤销', onClick: nothing }} />}
      {f > 1 && <Toast tone="danger" message="没保存成功" action={{ label: '重试', onClick: nothing }} />}
    </div>
  )
}

const branch = 'feat/reload'
const branchFrames = [1900, ...typing(branch, 110, 2000)]
function LiveField() {
  const f = useFrames(branchFrames)
  return <Field label="分支" error={f ? undefined : '分支名不能有中文，试试 feat/reload'} hint={f ? '会从 main 新建' : undefined} className="w-[260px]"><Input readOnly value={f ? branch.slice(0, f) : 'feat/新功能'} /></Field>
}

function LiveSkeleton() {
  const f = useFrames(twoFrames)
  return (
    <div className="min-h-[96px] w-[260px] rounded-[10px] bg-[var(--fu-surface)] p-5 [box-shadow:var(--fu-shadow)]">
      {f ? <div className="fu-in flex gap-3 text-[13px] leading-5"><FolderGit2 aria-hidden className="mt-0.5 size-5 shrink-0" /><div><div className="font-medium">shift-notes</div><div className="text-[var(--fu-ink-2)]">main，刚刚同步，2 位员工在用</div></div></div> : <Skeleton avatar delay={0} />}
    </div>
  )
}

const versions = [{ id: 'v3', name: 'v0.3', summary: '刷新后状态还在' }, { id: 'v2', name: 'v0.2', summary: '支持搜索' }, { id: 'v1', name: 'v0.1', summary: '第一版' }]
const rollFrames = [2000, 1700, 2000]
function LiveVersions() {
  const f = useFrames(rollFrames)
  return <VersionHistory className="w-[290px]" versions={versions} currentId={f === 2 ? 'v2' : 'v3'} rollback={f ? { versionId: 'v2', status: f === 1 ? 'running' : 'done' } : undefined} onRollback={nothing} />
}

/** Previews that move. A component without one here shows the still `thumb` from its page. */
export const live: Record<string, () => ReactNode> = {
  composer: LiveComposer, 'task-card': LiveTasks, 'plan-card': LivePlan, 'agent-picker': LiveAgents, 'repo-picker': LiveRepos, 'budget-field': LiveBudget,
  'run-timeline': LiveTimeline, 'tool-activity': LiveTools, 'thinking-indicator': LiveThinking, 'log-stream': LiveLog, 'run-controls': LiveControls, 'agent-tree': LiveTree, 'context-meter': LiveContext,
  'decision-card': LiveDecision, 'decision-queue': LiveQueue, 'permission-scope': LiveScope,
  'check-list': LiveChecks, 'review-verdict': LiveVerdict,
  'pull-request-card': LivePullRequest, 'merge-status': LiveMerge, 'version-history': LiveVersions, 'artifact-card': LiveArtifact,
  message: LiveMessage, 'markdown-block': LiveMarkdown, 'mention-menu': LiveMention, 'slash-menu': LiveSlash,
  'device-status': LiveDevices, 'agent-card': LiveAgentCard, 'capacity-bar': LiveCapacity, 'pair-device': LivePair, 'schedule-list': LiveSchedule,
  button: LiveButtons, 'status-badge': LiveBadge, 'status-dot': LiveDot, field: LiveField, tabs: LiveTabs, tooltip: LiveTooltip, toast: LiveToast, skeleton: LiveSkeleton,
}
