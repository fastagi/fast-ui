import { useState } from 'react'
import { Checkbox } from '@/components/fastui/choice'
import { attrs, defineDoc, jsxText } from '../doc'

const steps = ['把状态保存到本地', '补一条刷新后的测试', '更新说明文档']

function Steps() {
  const [on, setOn] = useState([true, true, false])
  return (
    <div className="flex w-full max-w-[280px] flex-col gap-3 text-[13px]">
      {steps.map((step, i) => (
        <label key={step} className="flex min-h-8 cursor-pointer items-center gap-2.5 pointer-coarse:min-h-11">
          <Checkbox checked={on[i]} onChange={(event) => setOn(on.map((v, j) => (j === i ? event.target.checked : v)))} />
          {step}
        </label>
      ))}
    </div>
  )
}

function One({ label, ...v }: { label: string; disabled: boolean }) {
  const [checked, setChecked] = useState(true)
  return <label className="inline-flex min-h-8 max-w-full cursor-pointer items-center gap-2.5 break-words has-[:disabled]:cursor-not-allowed pointer-coarse:min-h-11 text-[13px]"><Checkbox {...v} checked={checked} onChange={(event) => setChecked(event.target.checked)} />{label}</label>
}

export default defineDoc({
  slug: 'checkbox',
  source: 'choice',
  summary: '勾上或去掉一项，可以同时勾多项。',
  restartOn: [],
  controls: {
    label: { type: 'text', label: '文字', default: '合并后删除分支' },
    disabled: { type: 'boolean', label: '禁用', default: false },
  },
  render: (v) => <One {...v} />,
  thumb: () => <Steps />,
  code: ({ label, disabled }) => `import { useState } from 'react'
import { Checkbox } from '@/components/fastui/choice'

export function Example() {
  const [checked, setChecked] = useState(true)
  return (
    <label className="inline-flex min-h-8 max-w-full cursor-pointer items-center gap-2.5 break-words has-[:disabled]:cursor-not-allowed pointer-coarse:min-h-11">
      <Checkbox${attrs({ disabled }, { disabled: false }, 6)} checked={checked} onChange={(event) => setChecked(event.target.checked)} />
      ${jsxText(label)}
    </label>
  )
}`,
  api: [{ component: 'Checkbox', props: [
    { name: 'checked', type: 'boolean', description: '是否勾上。' },
    { name: 'onChange', type: '(event) => void', description: '从 event.target.checked 读新值。' },
    { name: 'disabled', type: 'boolean', default: 'false', description: '不能点，颜色变淡。' },
    { name: '...props', type: "ComponentProps<'input'>", description: '其余原生属性照常传。' },
  ] }],
  whenToUse: ['几项可以同时选', '一个开关式的确认，比如"合并后删除分支"'],
  whenNot: ['几项里只能选一个，用 Radio', '点了马上生效的设置，用开关更合适'],
  keyboard: [{ keys: '空格', action: '勾上或去掉' }],
  forAgents: ['一定要有可见文字：用 label 包住它和文字，或者传 aria-label', '它是原生 input，表单提交和校验照常用', '不要自己再画勾，样式来自 styles/fastui.css 的 fu-check'],
})
