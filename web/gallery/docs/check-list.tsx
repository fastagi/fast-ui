import { useState } from 'react'
import { CheckList, type CheckItem } from '@/components/fastui/check-list'
import { EvidenceViewer } from '@/components/fastui/evidence-viewer'
import { attrs, defineDoc } from '../doc'

const proven: CheckItem[] = [
  { id: 'add', title: '新增事项', status: 'passed', evidence: '端到端测试，0.8s' },
  { id: 'empty', title: '空内容不能提交', status: 'passed', evidence: '单元测试，3 个用例' },
  { id: 'done', title: '标记完成', status: 'passed', evidence: '端到端测试，0.9s' },
  { id: 'reload', title: '刷新后状态保留', status: 'passed', evidence: '端到端测试，1.2s' },
]
const last = {
  manual: { status: 'manual', note: '机器判断不了，需要你试一下' },
  failed: { status: 'failed', note: 'Tab 键到不了“完成”按钮' },
  unproven: { status: 'passed' },
  pending: { status: 'pending' },
  skipped: { status: 'skipped', note: '这次没有改到键盘操作' },
} as const satisfies Record<string, Partial<CheckItem>>
type Last = keyof typeof last

const itemsFor = (state: Last): CheckItem[] => [...proven, { id: 'keyboard', title: '只用键盘能操作', ...last[state] }]

function Demo({ title, state, mergeLabel }: { title: string; state: Last; mergeLabel: string }) {
  const [items, setItems] = useState(() => itemsFor(state))
  const [mergeState, setMergeState] = useState<'idle' | 'merging' | 'merged'>('idle')
  const update = (id: string, patch: Partial<CheckItem>) => setItems((all) => all.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  return (
    <CheckList
      className="max-w-[560px]"
      title={title}
      items={items}
      onPass={(id) => update(id, { status: 'passed', evidence: '你刚刚确认通过' })}
      onAcceptDefect={(id) => update(id, { status: 'accepted', note: '已记为问题 #14' })}
      mergeLabel={mergeLabel}
      mergeState={mergeState}
      onMerge={() => { setMergeState('merging'); setTimeout(() => setMergeState('merged'), 900) }}
    />
  )
}

const detailed: CheckItem[] = [
  {
    ...proven[3],
    detail: <EvidenceViewer flush defaultOpenId="reload" items={[{ id: 'reload', kind: 'test', title: 'reload.spec.ts', meta: '端到端测试，1.2s', status: 'passed', output: '✓ 刷新后还在 (1.2s)\n1 passed' }]} />,
  },
  { id: 'narrow', title: '窄屏不换行', status: 'accepted', note: '已建问题 #14，下个版本处理' },
]

export default defineDoc({
  slug: 'check-list',
  source: 'check-list',
  summary: '每一条都要有证据才算过，机器判断不了的留给你，全部落定才能合并。',
  controls: {
    title: { type: 'text', label: '标题', default: 'PR #12 验收' },
    state: { type: 'select', label: '最后一条的状态', default: 'manual', options: [{ value: 'manual', label: '等你确认' }, { value: 'failed', label: '没通过' }, { value: 'unproven', label: '说通过但没证据' }, { value: 'pending', label: '还没验' }, { value: 'skipped', label: '已跳过' }] },
    mergeLabel: { type: 'text', label: '合并按钮文字', default: '合并到 main' },
  },
  render: (v) => <Demo key={v.state} {...v} />,
  code: ({ title, state, mergeLabel }) => `import { useState } from 'react'
import { CheckList, type CheckItem } from '@/components/fastui/check-list'

const initialItems: CheckItem[] = ${JSON.stringify(itemsFor(state), null, 2)}

export function Example() {
  const [items, setItems] = useState(initialItems)
  const [mergeState, setMergeState] = useState<'idle' | 'merging' | 'merged'>('idle')

  function update(id: string, patch: Partial<CheckItem>) {
    setItems((all) => all.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  function confirmPass(id: string) {
    update(id, { status: 'passed', evidence: '你刚刚确认通过' })
  }

  function acceptDefect(id: string) {
    update(id, { status: 'accepted', note: '已记为问题 #14' })
  }

  async function merge() {
    setMergeState('merging')
    // 换成你的合并请求
    await new Promise((resolve) => setTimeout(resolve, 900))
    setMergeState('merged')
  }

  return (
    <CheckList${attrs({ title, mergeLabel }, {}, 4)}
      items={items}
      mergeState={mergeState}
      onPass={confirmPass}
      onAcceptDefect={acceptDefect}
      onMerge={merge}
    />
  )
}`,
  thumb: () => <CheckList title="PR #12 验收" items={[proven[0], proven[3], { id: 'keyboard', title: '只用键盘能操作', status: 'manual', note: '需要你试一下' }]} />,
  examples: [
    {
      title: '点开看证据',
      note: '给一条加上 detail，整行就能展开。不传 onMerge，底部的合并区就不出现。',
      render: () => <CheckList title="验收记录" items={detailed} />,
      code: `import { CheckList } from '@/components/fastui/check-list'
import { EvidenceViewer } from '@/components/fastui/evidence-viewer'

export function ReviewRecord() {
  return (
    <CheckList
      title="验收记录"
      items={[
        {
          id: 'reload',
          title: '刷新后状态保留',
          status: 'passed',
          evidence: '端到端测试，1.2s',
          detail: (
            <EvidenceViewer
              flush
              defaultOpenId="reload"
              items={[{ id: 'reload', kind: 'test', title: 'reload.spec.ts', meta: '端到端测试，1.2s', status: 'passed', output: '✓ 刷新后还在 (1.2s)\\n1 passed' }]}
            />
          ),
        },
        { id: 'narrow', title: '窄屏不换行', status: 'accepted', note: '已建问题 #14，下个版本处理' },
      ]}
    />
  )
}`,
    },
  ],
  api: [
    { component: 'CheckList', props: [
      { name: 'items', type: 'CheckItem[]', description: '验收项，按这个顺序显示。' },
      { name: 'title', type: 'ReactNode', default: "'验收清单'", description: '左上角标题，右边自动显示完成几条。' },
      { name: 'onPass', type: '(id: string) => void', description: '人确认通过。把这条改成 passed，并在 evidence 里写谁确认的。' },
      { name: 'onAcceptDefect', type: '(id: string) => void', description: '人带缺陷接受。把这条改成 accepted，并在 note 里写缺陷去了哪。' },
      { name: 'onMerge', type: '() => void', description: '点合并。还有没落定的条目时不会触发。不传就不显示底部。' },
      { name: 'mergeState', type: "'idle' | 'merging' | 'merged'", default: "'idle'", description: '合并进行到哪了。' },
      { name: 'mergeLabel', type: 'string', default: "'合并'", description: '合并按钮文字。' },
      { name: 'mergedLabel', type: 'string', default: "'已合并'", description: '合并完成后的文字。' },
      { name: 'mergeError', type: 'string', description: '上次合并失败的原因，显示在按钮旁边。' },
    ] },
    { component: 'CheckItem', props: [
      { name: 'id', type: 'string', description: '唯一标识，回调里会带上。' },
      { name: 'title', type: 'string', description: '要验的这件事。' },
      { name: 'status', type: "'pending' | 'passed' | 'failed' | 'manual' | 'accepted' | 'skipped'", description: 'accepted 是带缺陷接受，manual 是等人确认。' },
      { name: 'evidence', type: 'string', description: '通过的依据。passed 但没写这项，会显示缺证据，也不能合并。' },
      { name: 'note', type: 'string', description: '没过、跳过或要人看的原因，或者缺陷的去处。' },
      { name: 'detail', type: 'ReactNode', description: '点开这一行看到的内容。' },
    ] },
    { component: 'isCheckOpen', props: [{ name: 'item', type: 'CheckItem', description: '返回这一条是不是还没落定。服务端拦合并时用同一条规则。' }] },
  ],
  whenToUse: ['合并或上线前，逐条核对有没有做到', '大部分机器能验，只有几条要人看'],
  whenNot: ['只是展示执行步骤，用 RunTimeline', '普通待办清单，这里的通过需要证据'],
  keyboard: [{ keys: 'Tab', action: '在待确认的按钮和合并按钮之间移动' }, { keys: 'Enter / 空格', action: '触发按钮，或展开一条证据' }],
  forAgents: [
    '状态只有六种：pending、passed、failed、manual、accepted、skipped，自己的状态先映射过来',
    'passed 必须带 evidence，写清是哪个测试或谁确认的，不要编造',
    'failed 不能由界面改成 passed，要重新跑验收',
    'onAcceptDefect 之后要写明缺陷去处，可以配合 DefectNote',
    '界面拦截不等于权限控制，服务端合并前也要用 isCheckOpen 再查一遍',
  ],
})
