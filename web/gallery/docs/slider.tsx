import { useState } from 'react'
import { Slider } from '@/components/fastui/slider'
import { attrs, defineDoc } from '../doc'

function aligned(value: number, { min, max, step }: { min: number; max: number; step: number }) {
  const ticks = Math.min(Math.floor((max - min) / step), Math.max(0, Math.round((value - min) / step)))
  return min + ticks * step
}

function Demo({ start = 60, ...v }: { min: number; max: number; step: number; disabled: boolean; start?: number }) {
  const [requested, setValue] = useState(start)
  const value = aligned(requested, v)
  return (
    <label className="block w-full max-w-[280px] text-[13px] text-[var(--fu-ink-2)]">
      用到多少提醒我 <span className="font-medium tabular-nums text-[var(--fu-ink)]">{value}%</span>
      <Slider {...v} value={value} onValueChange={setValue} aria-valuetext={`用到 ${value}% 提醒`} />
    </label>
  )
}

export default defineDoc({
  slug: 'slider',
  source: 'slider',
  summary: '拖一下定一个大概的数，比如预算、提醒比例、回看到第几步。',
  restartOn: [],
  controls: {
    min: { type: 'number', label: '最小', default: 0, min: 0, max: 50, step: 10 },
    max: { type: 'number', label: '最大', default: 100, min: 60, max: 200, step: 20 },
    step: { type: 'number', label: '每格', default: 5, min: 1, max: 20 },
    disabled: { type: 'boolean', label: '禁用', default: false },
  },
  render: (v) => <Demo {...v} />,
  thumb: () => <Demo min={0} max={100} step={5} disabled={false} />,
  code: (v) => `import { useState } from 'react'
import { Slider } from '@/components/fastui/slider'

export function Example() {
  const [value, setValue] = useState(${aligned(60, v)})
  return (
    <label className="block w-full max-w-[280px]">
      用到多少提醒我 {value}%
      <Slider${attrs(v, { min: 0, max: 100, step: 1, disabled: false }, 6)} value={value} onValueChange={setValue} aria-valuetext={\`用到 \${value}% 提醒\`} />
    </label>
  )
}`,
  api: [{ component: 'Slider', props: [
    { name: 'value', type: 'number', description: '当前值。' },
    { name: 'onValueChange', type: '(value: number) => void', description: '拖动或按方向键时触发。' },
    { name: 'min', type: 'number', default: '0', description: '最小值。' },
    { name: 'max', type: 'number', default: '100', description: '最大值。' },
    { name: 'step', type: 'number', default: '1', description: '每次变多少。' },
    { name: 'aria-valuetext', type: 'string', description: '读屏念的内容，带上单位，比如"120 元"。' },
    { name: '...props', type: "ComponentProps<'input'>", description: '其余原生属性照常传。' },
  ] }],
  whenToUse: ['数值不用很精确，看个大概就行', '想让人边拖边看到结果变化'],
  whenNot: ['需要精确到个位的数，用输入框', '只是展示进度不能改，用 Progress'],
  keyboard: [{ keys: '左右方向键', action: '减少或增加一格' }, { keys: 'Home / End', action: '到最小或最大' }],
  forAgents: ['一定要有标签：用 label 包住，或传 aria-label', '在旁边把当前值写出来，光看滑块读不出数', '触屏上高度会自动变成 44，不要用 className 改矮'],
})
