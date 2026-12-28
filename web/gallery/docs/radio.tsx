import { useState } from 'react'
import { OptionRow, Radio } from '@/components/fastui/choice'
import { attrs, defineDoc } from '../doc'

const scopes = [
  { value: 'once', label: '只这一次', description: '下次还会问你' },
  { value: 'task', label: '这个任务里都允许', description: '到任务结束失效' },
]

function Scopes({ disabled = false }: { disabled?: boolean }) {
  const [value, setValue] = useState('once')
  return (
    <div role="radiogroup" aria-label="允许多久" className="flex w-full max-w-[280px] flex-col gap-2">
      {scopes.map((scope) => (
        <OptionRow key={scope.value} title={scope.label} description={scope.description} disabled={disabled}>
          <Radio name="scope" value={scope.value} disabled={disabled} checked={value === scope.value} onChange={() => setValue(scope.value)} />
        </OptionRow>
      ))}
    </div>
  )
}

function Plain() {
  const [value, setValue] = useState('main')
  return (
    <div role="radiogroup" aria-label="合并到哪" className="flex gap-5 text-[13px]">
      {['main', 'release'].map((branch) => (
        <label key={branch} className="inline-flex min-h-8 cursor-pointer items-center gap-2 pointer-coarse:min-h-11"><Radio name="branch" checked={value === branch} onChange={() => setValue(branch)} />{branch}</label>
      ))}
    </div>
  )
}

export default defineDoc({
  slug: 'radio',
  source: 'choice',
  summary: '几项里只选一个。选项要解释时，用整行都能点的选项行。',
  restartOn: [],
  controls: {
    disabled: { type: 'boolean', label: '禁用', default: false },
  },
  render: (v) => <Scopes {...v} />,
  thumb: () => <Scopes />,
  code: ({ disabled }) => `import { useState } from 'react'
import { OptionRow, Radio } from '@/components/fastui/choice'

const scopes = [
  { value: 'once', label: '只这一次', description: '下次还会问你' },
  { value: 'task', label: '这个任务里都允许', description: '到任务结束失效' },
]

export function Example() {
  const [value, setValue] = useState('once')
  return (
    <div role="radiogroup" aria-label="允许多久" className="flex flex-col gap-2">
      {scopes.map((scope) => (
        <OptionRow key={scope.value} title={scope.label} description={scope.description}${attrs({ disabled }, { disabled: false }, 8)}>
          <Radio name="scope" value={scope.value}${attrs({ disabled }, { disabled: false }, 10)} checked={value === scope.value} onChange={() => setValue(scope.value)} />
        </OptionRow>
      ))}
    </div>
  )
}`,
  examples: [{
    title: '不带选项行',
    note: '选项很短、不用解释时，单独用 Radio 就够了。',
    render: () => <Plain />,
    code: `import { useState } from 'react'
import { Radio } from '@/components/fastui/choice'

export function Branch() {
  const [value, setValue] = useState('main')
  return (
    <div role="radiogroup" aria-label="合并到哪" className="flex gap-5">
      {['main', 'release'].map((branch) => (
        <label key={branch} className="inline-flex min-h-8 cursor-pointer items-center gap-2 pointer-coarse:min-h-11">
          <Radio name="branch" checked={value === branch} onChange={() => setValue(branch)} />
          {branch}
        </label>
      ))}
    </div>
  )
}`,
  }],
  api: [
    { component: 'Radio', props: [
      { name: 'name', type: 'string', description: '同名的是一组，组内只能选一个。' },
      { name: 'checked', type: 'boolean', description: '是否选中。' },
      { name: 'onChange', type: '(event) => void', description: '被选中时触发。' },
      { name: '...props', type: "ComponentProps<'input'>", description: '其余原生属性照常传。' },
    ] },
    { component: 'OptionRow', props: [
      { name: 'title', type: 'ReactNode', description: '选项名。' },
      { name: 'description', type: 'ReactNode', description: '一句解释，写选了会怎样。' },
      { name: 'descriptionId', type: 'string', description: '解释文字的 id，给里面控件的 aria-describedby 用。' },
      { name: 'leading', type: 'ReactNode', description: '文字前面的图标或头像。' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '文字变淡、不再有悬停效果。里面的控件也要一起禁用。' },
      { name: 'children', type: 'ReactNode', description: '一个 Radio 或 Checkbox。' },
    ] },
  ],
  whenToUse: ['2 到 6 个互斥的选项', '每个选项需要一句解释'],
  whenNot: ['可以多选，用 Checkbox', '选项很多，用 Select', '选员工、选仓库，直接用 AgentPicker、RepoPicker'],
  keyboard: [{ keys: '上下方向键', action: '在同一组里换一个选项' }, { keys: 'Tab', action: '进入或离开这一组' }],
  forAgents: ['同一组的 Radio 用同一个 name，外面包 role="radiogroup" 或 fieldset，并给它名字', 'OptionRow 是 label，里面只放一个控件，不要再套按钮', '禁用时 OptionRow 和里面的 Radio 都要传 disabled'],
})
