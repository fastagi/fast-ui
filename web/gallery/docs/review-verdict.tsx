import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { ReviewVerdict, type Verdict } from '@/components/fastui/review-verdict'
import { attrs, defineDoc } from '../doc'

const next: Record<Verdict, string> = {
  passed: '5 条都有证据，可以合并',
  accepted: '1 条已转为问题 #14',
  rejected: '2 条没过，已发给前端员工',
}
const actions: Record<Verdict, [string, string, string[]]> = {
  passed: ['查看证据', '收起证据', ['新建 · 列表多出一条便签', '勾选 · 已完成数量加一', '刷新 · 勾选状态保留', '键盘 · 空格可切换状态', '窄屏 · 375px 下可提交']],
  accepted: ['查看问题', '收起问题', ['#14 · 窄屏下按钮换行，仍可操作', '前端员工将在下个版本修复并复测。']],
  rejected: ['查看原因', '收起原因', ['刷新后丢失勾选状态', '按 Tab 无法进入自填区']],
}

function Demo({ verdict, note, label, action }: { verdict: Verdict; note: string; label: string; action: boolean }) {
  const [open, setOpen] = useState(false)
  const [before, after, details] = actions[verdict]
  return (
    <ReviewVerdict
      className="w-full max-w-[380px]"
      verdict={verdict}
      label={label || undefined}
      next={<>{note || next[verdict]}
        {open && <ul className="mt-2 list-disc pl-5">{details.map((item) => <li key={item}>{item}</li>)}</ul>}
      </>}
      action={action && <Button variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? after : before}</Button>}
    />
  )
}

export default defineDoc({
  slug: 'review-verdict',
  restartOn: ['verdict', 'action'],
  source: 'review-verdict',
  summary: '一眼看到过没过，也知道接下来会发生什么。',
  controls: {
    verdict: { type: 'select', label: '结论', default: 'passed', options: [{ value: 'passed', label: '通过' }, { value: 'accepted', label: '带缺陷通过' }, { value: 'rejected', label: '打回' }] },
    note: { type: 'text', label: '下一步，留空用示例', default: '' },
    label: { type: 'text', label: '换个说法', default: '' },
    action: { type: 'boolean', label: '带一个按钮', default: false },
  },
  render: (v) => <Demo {...v} />,
  code: ({ verdict, note, label, action }) => `${action ? `import { useState } from 'react'
import { Button } from '@/components/fastui/button'
` : ''}import { ReviewVerdict } from '@/components/fastui/review-verdict'

export function Example() {
${action ? `  const [open, setOpen] = useState(false)
  const details = ${JSON.stringify(actions[verdict][2])}

` : ''}  return (
    <ReviewVerdict${attrs({ verdict, label, next: action ? undefined : note || next[verdict] }, {}, 4)}${action ? `
      next={<>
        {${JSON.stringify(note || next[verdict])}}
        {open && <ul className="mt-2 list-disc pl-5">{details.map((item) => <li key={item}>{item}</li>)}</ul>}
      </>}
      action={
        <Button variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? '${actions[verdict][1]}' : '${actions[verdict][0]}'}
        </Button>
      }
   ` : ''} />
  )
}`,
  examples: [
    {
      title: '三种结论',
      render: () => <div className="flex w-full flex-col gap-3">{(['passed', 'accepted', 'rejected'] as const).map((v) => <ReviewVerdict key={v} verdict={v} next={next[v]} />)}</div>,
      code: `import { ReviewVerdict } from '@/components/fastui/review-verdict'

export function Example() {
  return (
    <div className="flex flex-col gap-3">
      <ReviewVerdict verdict="passed" next="${next.passed}" />
      <ReviewVerdict verdict="accepted" next="${next.accepted}" />
      <ReviewVerdict verdict="rejected" next="${next.rejected}" />
    </div>
  )
}`,
    },
  ],
  api: [{ component: 'ReviewVerdict', props: [
    { name: 'verdict', type: "'passed' | 'accepted' | 'rejected'", description: 'accepted 是带缺陷通过。' },
    { name: 'next', type: 'ReactNode', description: '必填。写原因和下一步，比如发给了谁。' },
    { name: 'label', type: 'string', description: '替换默认的“通过”“带缺陷通过”“打回”。' },
    { name: 'action', type: 'ReactNode', description: '最多放一个按钮。' },
  ] }],
  whenToUse: ['一次验收结束后，告诉人结果', '在任务详情或消息里回顾当时的结论'],
  whenNot: ['还有条目没看完，用 CheckList', '只要一个小标签，用 StatusBadge'],
  forAgents: [
    '有缺陷但放行用 accepted，不要用 passed 带过',
    'rejected 的 next 要写清几条没过、交给了谁',
    '条目全部落定后再显示结论，不要提前写通过',
  ],
})
