import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { MergeStatus, type MergeState } from '@/components/fastui/merge-status'
import { attrs, defineDoc } from '../doc'

const metas: Partial<Record<MergeState, string>> = { mergeable: '无冲突', checking: '还剩 2 项', merged: '10:48' }
const isStuck = (status: MergeState) => status === 'conflict' || status === 'blocked'

function Demo({ status: initial, reason, resolver, kind }: { status: MergeState; reason: string; resolver: string; kind: 'agent' | 'person' }) {
  const [status, setStatus] = useState(initial)
  const [left, setLeft] = useState(2)
  const [merging, setMerging] = useState(false)
  const result = useRef<HTMLDivElement>(null)
  const requested = useRef(false)
  useEffect(() => {
    if (!requested.current) return
    requested.current = false
    if (document.activeElement === document.body) result.current?.focus()
  }, [status, merging])

  useEffect(() => {
    if (status !== 'checking') return
    const timer = setTimeout(() => (left > 1 ? setLeft(left - 1) : setStatus('mergeable')), 1600)
    return () => clearTimeout(timer)
  }, [status, left])
  useEffect(() => {
    if (!merging) return
    const timer = setTimeout(() => { setMerging(false); setStatus('merged') }, 1200)
    return () => clearTimeout(timer)
  }, [merging])

  return (
    <MergeStatus
      ref={result}
      tabIndex={-1}
      className="max-w-[520px]"
      status={status}
      reason={reason}
      meta={status === 'checking' ? `还剩 ${left} 项` : metas[status]}
      resolver={isStuck(status) && resolver ? { name: resolver, kind } : undefined}
      action={
        status === 'mergeable' ? <Button loading={merging} onClick={() => { requested.current = true; setMerging(true) }}>合并</Button>
        : isStuck(status) ? <Button variant="secondary" onClick={() => { requested.current = true; setLeft(2); setStatus('checking') }}>重新检查</Button>
        : undefined
      }
    />
  )
}

export default defineDoc({
  slug: 'merge-status',
  restartOn: ['status'],
  source: 'merge-status',
  summary: '能不能合并，一眼就知道。不能合并时，说清谁来解决。',
  controls: {
    status: { type: 'select', label: '状态', default: 'conflict', options: [{ value: 'mergeable', label: '可以合并' }, { value: 'checking', label: '检查中' }, { value: 'conflict', label: '有冲突' }, { value: 'blocked', label: '不能合并' }, { value: 'merged', label: '已合并' }] },
    reason: { type: 'text', label: '说明', default: '' },
    resolver: { type: 'text', label: '谁来解决', default: '前端员工' },
    kind: { type: 'select', label: '解决的是', default: 'agent', options: [{ value: 'agent', label: '员工' }, { value: 'person', label: '人' }] },
  },
  render: (v) => <Demo {...v} />,
  code: ({ status, reason, resolver, kind }) => {
    const action = status === 'mergeable' ? ['merge', '<Button onClick={merge}>合并</Button>'] : isStuck(status) ? ['recheck', '<Button variant="secondary" onClick={recheck}>重新检查</Button>'] : undefined
    const lines = [
      `status="${status}"`,
attrs({ reason }).trim(),
      attrs({ meta: metas[status] }).trim(),
      isStuck(status) && resolver && `resolver={{ name: ${JSON.stringify(resolver)}, kind: '${kind}' }}`,
      action && `action={${action[1]}}`,
    ].filter(Boolean)
    return `${action ? "import { Button } from '@/components/fastui/button'\n" : ''}import { MergeStatus } from '@/components/fastui/merge-status'
${action ? `
function ${action[0]}() {
  // 换成你的接口，完成后更新 status
  console.log('${action[0] === 'merge' ? '开始合并' : '重新检查'}')
}
` : ''}
export function Example() {
  return (
    <MergeStatus
${lines.map((line) => `      ${line}`).join('\n')}
    />
  )
}`
  },
  examples: [
    {
      title: '卡在人这里',
      note: '要人来处理时，这一行会变成琥珀色。',
      render: () => <MergeStatus status="blocked" reason="登录相关的改动要有人看过" resolver={{ name: '王磊', kind: 'person' }} />,
      code: `import { MergeStatus } from '@/components/fastui/merge-status'

export function Example() {
  return (
    <MergeStatus
      status="blocked"
      reason="登录相关的改动要有人看过"
      resolver={{ name: '王磊', kind: 'person' }}
    />
  )
}`,
    },
    {
      title: '多个改动排成一列',
      note: '放进同一张卡片时，去掉每行自己的边框。',
      render: () => (
        <div className="w-full overflow-hidden rounded-[10px] [box-shadow:var(--fu-shadow)]">
          <MergeStatus className="rounded-none border-0" status="mergeable" label="完成状态还在" meta="可以合并" />
          <MergeStatus className="rounded-none border-0 border-t" status="checking" label="新增交接事项" meta="检查中，还剩 2 项" />
          <MergeStatus className="rounded-none border-0 border-t" status="merged" label="标记完成" meta="已合并，10:48" />
        </div>
      ),
      code: `import { MergeStatus } from '@/components/fastui/merge-status'

export function Example() {
  return (
    <div className="w-full overflow-hidden rounded-[10px] [box-shadow:var(--fu-shadow)]">
      <MergeStatus className="rounded-none border-0" status="mergeable" label="完成状态还在" meta="可以合并" />
      <MergeStatus className="rounded-none border-0 border-t" status="checking" label="新增交接事项" meta="检查中，还剩 2 项" />
      <MergeStatus className="rounded-none border-0 border-t" status="merged" label="标记完成" meta="已合并，10:48" />
    </div>
  )
}`,
    },
  ],
  api: [{ component: 'MergeStatus', props: [
    { name: 'status', type: "'mergeable' | 'checking' | 'conflict' | 'blocked' | 'merged'", description: '可以合并、检查中、有冲突、条件没满足、已合并。' },
    { name: 'label', type: 'ReactNode', description: '替换自带的状态文字。替换后，状态要写进 meta。' },
    { name: 'reason', type: 'ReactNode', description: '第二行：为什么卡住，或者在检查什么。' },
    { name: 'meta', type: 'ReactNode', description: '右边的一句短话，比如剩几项或时间。' },
    { name: 'resolver', type: "{ name: string; kind?: 'agent' | 'person' }", description: '谁来解决。只在 conflict 和 blocked 时显示，不传会写“还没人处理”。' },
    { name: 'action', type: 'ReactNode', description: '右边的操作，一般是一个 Button。' },
  ] }],
  whenToUse: ['改动做完，等着合并的时候', '有冲突或缺条件，要告诉大家谁在处理'],
  whenNot: ['要看从需求到合并的全过程，用 PullRequestCard', '要看每一条检查的结果，用 CheckList'],
  forAgents: [
    '代码冲突用 conflict；缺批准、检查没过、分支受保护用 blocked，并在 reason 里写原因',
    'conflict 和 blocked 都要传 resolver。员工自己能解决传 kind agent，必须由人处理才传 person',
    '只有 mergeable 才放“合并”按钮',
    '检查结果还没回来时用 checking，不要先显示 mergeable',
  ],
})
