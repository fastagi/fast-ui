import { Coins, GitMerge, KeyRound, MessageCircleQuestion, Type } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { DecisionCard, type DecisionActions, type DecisionServerState } from '@/components/fastui/decision-card'
import { PermissionScope } from '@/components/fastui/permission-scope'
import { attrs, defineDoc } from '../doc'

type Kind = 'permission' | 'merge' | 'question' | 'budget'
interface Sample { icon: ReactNode; iconName: string; kind: string; title: string; context: string; evidence: string; actions: DecisionActions; confirmText: string }

const samples: Record<Kind, Sample> = {
  permission: { icon: <KeyRound />, iconName: 'KeyRound', kind: '权限申请，前端员工', title: '允许安装 zustand？', context: '保存状态需要一个本地存储库，会改 package.json 和锁文件。', evidence: '+ "zustand": "^5.0.0"\n锁文件新增 1 个包\n许可证 MIT', confirmText: '安装后会马上执行包里的脚本，不能撤销。', actions: [{ id: 'allow', label: '允许', outcome: 'approved', result: '已允许安装' }, { id: 'deny', label: '拒绝', outcome: 'rejected' }] },
  merge: { icon: <GitMerge />, iconName: 'GitMerge', kind: '合并确认，PR #12', title: '验收 4/4，合并到 main？', context: '四条验收都有证据，和 main 没有冲突。', evidence: '4 条验收通过\n2 个文件，+24 −6\n冲突：无', confirmText: '合并后会自动发布，不能撤销。', actions: [{ id: 'merge', label: '合并', outcome: 'approved', result: '已同意合并' }, { id: 'return', label: '打回修改', outcome: 'rejected' }] },
  question: { icon: <MessageCircleQuestion />, iconName: 'MessageCircleQuestion', kind: '需求澄清，产品员工', title: '完成的事项，隐藏还是置灰？', context: '需求里没写。置灰能看到历史，隐藏更清爽。', evidence: '需求原文：接班人可以标记完成。\n没有说明完成后的样子。', confirmText: '员工会马上照这个答案改，不能撤销。', actions: [{ id: 'dim', label: '置灰保留', outcome: 'approved', result: '已选择置灰保留' }, { id: 'hide', label: '隐藏', outcome: 'approved', result: '已选择隐藏' }] },
  budget: { icon: <Coins />, iconName: 'Coins', kind: '预算确认，计费迁移', title: '本周预算用了 92%，追加 200 元？', context: '剩下 3 个任务大约还要 140 到 180 元。不追加会暂停。', evidence: '已用 920 / 1000 元\n剩余任务 3 个', confirmText: '追加的预算会马上生效，不能撤销。', actions: [{ id: 'topup', label: '追加 200 元', outcome: 'approved', result: '已追加 200 元' }, { id: 'pause', label: '先暂停', outcome: 'rejected' }] },
}

const withRisk = ({ actions, confirmText }: Sample, highRisk: boolean) =>
  (highRisk ? actions.map((action, i) => (i ? action : { ...action, highRisk, confirmText })) : actions) as DecisionActions

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function CardDemo({ kind, undoSeconds, highRisk, state }: { kind: Kind; undoSeconds: number; highRisk: boolean; state: DecisionServerState }) {
  const [sent, setSent] = useState('')
  const sample = samples[kind]
  return (
    <div className="w-full max-w-[560px]">
      <DecisionCard
        icon={sample.icon}
        kind={sample.kind}
        title={sample.title}
        meta="6 分钟前"
        context={sample.context}
        evidence={sample.evidence}
        actions={withRisk(sample, highRisk)}
        undoSeconds={undoSeconds}
        state={state}
        stateText={state === 'expired' ? '已过期，员工先跳过了这一步' : undefined}
        onCommit={async (action) => {
          await wait(700)
          setSent(action.label)
        }}
      />
      <p className="mt-3 px-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">{sent ? `员工收到了：${sent}` : '员工还没收到决定'}</p>
    </div>
  )
}

function RetryDemo() {
  const [tries, setTries] = useState(0)
  const sample = samples.merge
  return (
    <DecisionCard
      className="max-w-[480px]"
      icon={sample.icon}
      kind={sample.kind}
      title={sample.title}
      actions={sample.actions}
      undoSeconds={2}
      onCommit={async () => {
        await wait(600)
        setTries(tries + 1)
        if (!tries) throw new Error('main 刚有新提交，请再点一次合并')
      }}
    />
  )
}

function ScopeDemo() {
  const [scope, setScope] = useState('once')
  return (
    <DecisionCard
      className="max-w-[480px]"
      icon={<KeyRound />}
      kind="权限申请，测试员工"
      title="允许运行浏览器测试？"
      actions={[{ id: 'allow', label: '允许', outcome: 'approved', result: scope === 'once' ? '已允许这一次' : scope === 'task' ? '已允许，到任务结束' : '已允许，这个仓库一直有效' }, { id: 'deny', label: '拒绝', outcome: 'rejected' }]}
      onCommit={() => wait(600)}
    >
      <PermissionScope value={scope} onValueChange={setScope} />
    </DecisionCard>
  )
}

export default defineDoc({
  slug: 'decision-card',
  source: 'decision-card',
  summary: 'agent 停下来等你决定时，先说要决定什么，再给依据，最后给按钮。点错了 5 秒内能撤销。',
  controls: {
    kind: { type: 'select', label: '类型', default: 'permission', options: [{ value: 'permission', label: '权限' }, { value: 'merge', label: '合并' }, { value: 'question', label: '澄清' }, { value: 'budget', label: '预算' }] },
    undoSeconds: { type: 'number', label: '撤销时间（秒）', default: 5, min: 0, max: 15 },
    highRisk: { type: 'boolean', label: '高风险，再确认一次', default: false },
    state: { type: 'select', label: '服务器状态', default: 'open', options: [{ value: 'open', label: '待处理' }, { value: 'approved', label: '已同意' }, { value: 'rejected', label: '已拒绝' }, { value: 'expired', label: '已过期' }] },
  },
  render: (v) => <CardDemo {...v} />,
  code: ({ kind, undoSeconds, highRisk, state }) => {
    const sample = samples[kind]
    return `import { ${sample.iconName} } from 'lucide-react'
import { DecisionCard, type DecisionAction, type DecisionActions } from '@/components/fastui/decision-card'

const actions: DecisionActions = ${JSON.stringify(withRisk(sample, highRisk), null, 2).replace(/"(\w+)":/g, '$1:')}

// 撤销时间过了才会执行。失败就抛出看得懂的原因，卡片会重新打开。
async function sendDecision(action: DecisionAction) {
  const response = await fetch('/api/decisions/d-12', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ choice: action.id }),
    keepalive: true, // 关掉页面时也能发出去
  })
  if (!response.ok) throw new Error('网络不太稳，请再试一次')
}

export function Example() {
  return (
    <DecisionCard
      key="d-12"
      icon={<${sample.iconName} />}
      kind="${sample.kind}"
      title="${sample.title}"
      meta="6 分钟前"
      context="${sample.context}"
      evidence={${JSON.stringify(sample.evidence)}}
      actions={actions}${attrs({ undoSeconds, state, stateText: state === 'expired' ? '已过期，员工先跳过了这一步' : undefined }, { undoSeconds: 5, state: 'open' }, 4).trim().split('\n').filter(Boolean).map((line) => `\n      ${line.trim()}`).join('')}
      onCommit={sendDecision}
    />
  )
}`
  },
  thumb: () => <DecisionCard className="text-left" icon={<KeyRound />} kind="权限申请" title="允许安装 zustand？" actions={samples.permission.actions} onCommit={() => {}} />,
  examples: [
    {
      title: '没提交成功',
      note: '第一次故意失败。卡片重新打开，写明原因，再点一次就好。',
      render: () => <RetryDemo />,
      code: `import { GitMerge } from 'lucide-react'
import { DecisionCard } from '@/components/fastui/decision-card'

async function merge() {
  const response = await fetch('/api/pulls/12/merge', { method: 'POST' })
  if (!response.ok) throw new Error('main 刚有新提交，请再点一次合并')
}

export function Example() {
  return (
    <DecisionCard
      icon={<GitMerge />}
      kind="合并确认，PR #12"
      title="验收 4/4，合并到 main？"
      actions={[
        { id: 'merge', label: '合并', outcome: 'approved', result: '已同意合并' },
        { id: 'return', label: '打回修改', outcome: 'rejected' },
      ]}
      undoSeconds={2}
      onCommit={merge}
    />
  )
}`,
    },
    {
      title: '带上权限范围',
      note: '需要多选一项时，把控件放在卡片里面。撤销后，之前选的范围还在。',
      render: () => <ScopeDemo />,
      code: `import { KeyRound } from 'lucide-react'
import { useState } from 'react'
import { DecisionCard } from '@/components/fastui/decision-card'
import { PermissionScope } from '@/components/fastui/permission-scope'

async function sendPermission(choice: string, scope: string) {
  const response = await fetch('/api/permissions/p-3', { method: 'POST', body: JSON.stringify({ choice, scope }) })
  if (!response.ok) throw new Error('网络不太稳，请再试一次')
}

export function Example() {
  const [scope, setScope] = useState('once')
  return (
    <DecisionCard
      icon={<KeyRound />}
      kind="权限申请，测试员工"
      title="允许运行浏览器测试？"
      actions={[
        { id: 'allow', label: '允许', outcome: 'approved', result: '已允许' },
        { id: 'deny', label: '拒绝', outcome: 'rejected' },
      ]}
      onCommit={(action) => sendPermission(action.id, scope)}
    >
      <PermissionScope value={scope} onValueChange={setScope} />
    </DecisionCard>
  )
}`,
    },
    {
      title: '已过期',
      note: '说清没人回应之后，员工是怎么做的。',
      render: () => <DecisionCard className="max-w-[480px]" icon={<Type />} kind="需求澄清，前端员工" title="标题用哪种字体？" actions={samples.question.actions} state="expired" stateText="没人回应，先用了系统字体" onCommit={() => {}} />,
      code: `import { Type } from 'lucide-react'
import { DecisionCard } from '@/components/fastui/decision-card'

function saveChoice(id: string) {
  return fetch('/api/decisions/d-9', { method: 'POST', body: id })
}

export function Example() {
  return (
    <DecisionCard
      icon={<Type />}
      kind="需求澄清，前端员工"
      title="标题用哪种字体？"
      actions={[{ id: 'system', label: '系统字体', outcome: 'approved' }]}
      state="expired"
      stateText="没人回应，先用了系统字体"
      onCommit={(action) => saveChoice(action.id)}
    />
  )
}`,
    },
  ],
  api: [
    { component: 'DecisionCard', props: [
      { name: 'icon', type: 'ReactNode', description: '类型图标，放在琥珀色小方块里。' },
      { name: 'kind', type: 'string', description: '哪一类决定，谁在问。' },
      { name: 'title', type: 'string', description: '用一句问话说清要决定什么。' },
      { name: 'actions', type: 'DecisionActions', description: '1 到 3 个选择，第一个是主操作。' },
      { name: 'onCommit', type: '(action: DecisionAction) => void | Promise<unknown>', description: '撤销时间过了才执行，每个决定只执行一次。失败时抛出原因，卡片会重新打开。' },
      { name: 'meta', type: 'ReactNode', description: '右上角的小字，一般写等了多久。' },
      { name: 'context', type: 'ReactNode', description: '为什么要问，一两句话。' },
      { name: 'evidence', type: 'ReactNode', description: '依据，默认收起。纯文字会保留换行。' },
      { name: 'evidenceLabel', type: 'string', default: "'看依据'", description: '展开按钮上的字。' },
      { name: 'undoSeconds', type: 'number', default: '5', description: '能撤销多久。0 表示点了就提交。' },
      { name: 'state', type: "'open' | 'approved' | 'rejected' | 'expired'", default: "'open'", description: '服务器上的状态。不是 open 时以它为准，还没提交的选择会作废。' },
      { name: 'stateText', type: 'ReactNode', description: '服务器状态的一句说明，比如过期后员工怎么做的。' },
      { name: 'children', type: 'ReactNode', description: '决定时要一起填的控件，放在依据上面。' },
    ] },
    { component: 'DecisionAction', props: [
      { name: 'id', type: 'string', description: '传给服务器的值。' },
      { name: 'label', type: 'string', description: '按钮文字，直接写动作。' },
      { name: 'outcome', type: "'approved' | 'rejected'", description: '选了之后算同意还是拒绝。' },
      { name: 'result', type: 'string', default: '已选择：按钮文字', description: '选完以后显示的一句话。' },
      { name: 'highRisk', type: 'boolean', default: 'false', description: '不能撤销的动作。没有撤销时间，改成再确认一次。' },
      { name: 'confirmText', type: 'string', default: "'这一步不能撤销，确定继续吗？'", description: '再确认时的提醒，写清后果。' },
    ] },
    { component: 'useDecision', props: [
      { name: 'onCommit', type: '(value: T) => void | Promise<unknown>', description: '自己做新的决定组件时用。规则和卡片一样。' },
      { name: 'undoSeconds', type: 'number', default: '5', description: '能撤销多久。' },
      { name: 'closed', type: 'boolean', default: 'false', description: '已经在别处处理完。会取消还没提交的选择。' },
    ] },
  ],
  whenToUse: ['agent 必须等人点头才能继续，比如装依赖、合并、追加预算', '选择不超过三个，而且一眼能看懂'],
  whenNot: ['只是告诉你一件事，不需要决定，用通知', '选项很多或需要打字回答，用 QuestionBlock', '一次要处理很多件，用 DecisionQueue'],
  keyboard: [{ keys: 'Tab', action: '在依据和按钮之间移动' }, { keys: 'Enter / 空格', action: '选择，或展开依据' }, { keys: 'Esc', action: '退出再确认' }],
  forAgents: [
    '产品状态映射：needs_you → open，accepted → approved，denied → rejected，timeout → expired',
    'sending 由组件自己管，不要当 state 传进来',
    '请求只写在 onCommit 里。不要在点击时就发请求，也不要自己再做一个倒计时',
    '撤销时间内组件被卸载或页面关闭，会马上提交一次。请求要加 keepalive，接口要能接受重复请求',
    '卸载之后才失败的提交会作为未处理的异常抛出，由错误监控接住',
    '别人已经处理完时，先把 state 改掉再移除卡片，这样未提交的选择会作废，不会再发一次',
    '同一个位置换成另一件事时，用 key={id}',
    '删除、付款、发布这类不能撤销的动作必须写 highRisk 和 confirmText',
    '一屏只放一张展开的 DecisionCard，主操作只能有一个',
  ],
})
