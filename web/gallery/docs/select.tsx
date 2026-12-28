import { useState } from 'react'
import { Select } from '@/components/fastui/select'
import { attrs, defineDoc } from '../doc'

const rules = [
  { value: 'ask', label: '每次都问我', description: '最稳妥' },
  { value: 'risky', label: '只问高风险的', description: '安装依赖、合并' },
  { value: 'never', label: '都不用问', description: '只在试验项目里用' },
]
function RuleDemo({ descriptions, ...v }: { placeholder: string; descriptions: boolean; disabled: boolean }) {
  const [rule, setRule] = useState('')
  return <Select aria-label="什么时候问我" className="max-w-[300px]" value={rule} onValueChange={setRule} options={descriptions ? rules : rules.map(({ value, label }) => ({ value, label }))} {...v} />
}
const agents = [{ value: 'fe', label: '前端员工', description: '空闲' }, { value: 'be', label: '后端员工', description: '手上有 2 个任务' }, { value: 'qa', label: '测试员工', description: '设备离线，暂时不能派', disabled: true }]

export default defineDoc({
  slug: 'select',
  source: 'select',
  summary: '从几个选项里挑一个，每个选项可以带一行说明。',
  restartOn: [],
  controls: {
    placeholder: { type: 'text', label: '没选时的文字', default: '什么时候问我' },
    descriptions: { type: 'boolean', label: '第二行说明', default: true },
    disabled: { type: 'boolean', label: '不可用', default: false },
  },
  render: (v) => <RuleDemo {...v} />,
  code: ({ placeholder, descriptions, disabled }) => `import { useState } from 'react'
import { Select } from '@/components/fastui/select'

const rules = [
${rules.map((r) => `  { value: '${r.value}', label: '${r.label}'${descriptions ? `, description: '${r.description}'` : ''} },`).join('\n')}
]

export function AskRule() {
  const [rule, setRule] = useState('')
  return (
    <Select
      aria-label="什么时候问我"
     ${attrs({ placeholder })}${disabled ? '\n      disabled' : ''}
      options={rules}
      value={rule}
      onValueChange={setRule}
    />
  )
}`.replace(/\n {5}\n/g, '\n'),
  thumb: () => (
    <div className="w-full max-w-[240px]">
      <Select aria-label="什么时候问我" options={rules} defaultValue="ask" />
      <div className="mt-1.5 rounded-[calc(var(--fu-r-control)+4px)] [box-shadow:var(--fu-shadow-pop)] bg-[var(--fu-surface)] p-1.5 text-[13px] leading-5">
        {rules.slice(0, 2).map((r, i) => <div key={r.value} className={`rounded-[var(--fu-r-control)] px-2.5 py-1.5 ${i ? '' : 'bg-[var(--fu-soft)] text-[var(--fu-on-soft)]'}`}>{r.label}<span className="block text-[13px] text-[var(--fu-ink-2)]">{r.description}</span></div>)}
      </div>
    </div>
  ),
  examples: [{
    title: '有的选不了',
    note: '选不了的也留在列表里，第二行说清原因。',
    render: () => <Select aria-label="交给谁" className="max-w-[300px]" options={agents} defaultValue="fe" />,
    code: `import { Select } from '@/components/fastui/select'

const agents = [
  { value: 'fe', label: '前端员工', description: '空闲' },
  { value: 'be', label: '后端员工', description: '手上有 2 个任务' },
  { value: 'qa', label: '测试员工', description: '设备离线，暂时不能派', disabled: true },
]

export function AssignTo({ onAssign }: { onAssign: (id: string) => void }) {
  return <Select aria-label="交给谁" options={agents} defaultValue="fe" onValueChange={onAssign} />
}`,
  }],
  api: [
    { component: 'Select', props: [
      { name: 'options', type: 'SelectOption[]', description: '必填。选项列表。' },
      { name: 'value', type: 'string', description: '当前选中的值，由外面控制。' },
      { name: 'defaultValue', type: 'string', description: '一开始选中的值，之后由组件自己管。' },
      { name: 'onValueChange', type: '(value: string) => void', description: '选了以后调用。' },
      { name: 'placeholder', type: 'string', default: "'请选择'", description: '还没选时显示。' },
      { name: 'emptyText', type: 'ReactNode', default: "'没有可选项'", description: '选项为空时，打开后显示。' },
      { name: 'required', type: 'boolean', description: '表单里必须选一个。' },
      { name: 'disabled', type: 'boolean', description: '整个不可用。' },
      { name: 'name', type: 'string', description: '表单提交时的字段名。' },
    ] },
    { component: 'SelectOption', props: [
      { name: 'value', type: 'string', description: '不能是空字符串。' },
      { name: 'label', type: 'ReactNode', description: '选项文字，收起时也显示它。' },
      { name: 'description', type: 'ReactNode', description: '第二行说明，只在列表里显示。' },
      { name: 'disabled', type: 'boolean', description: '不能选，但还看得到。' },
    ] },
  ],
  whenToUse: ['三个以上互斥的选项', '选项需要一句话才说得清差别'],
  whenNot: ['点了就执行的操作，用 Menu', '只有开和关，用开关', '要选员工或仓库，用 AgentPicker 和 RepoPicker'],
  keyboard: [{ keys: 'Enter / 空格 / ↓', action: '打开列表' }, { keys: '↑ ↓', action: '上下移动' }, { keys: '打字', action: '跳到开头匹配的选项' }, { keys: 'Esc', action: '关闭，不改' }],
  forAgents: ['放在 Field 里用标签命名，单独用时必须传 aria-label', 'value 不能是空字符串，没选就传 undefined', '选项不能选时传 disabled，并在 description 写原因', '不要拿它当操作菜单'],
})
