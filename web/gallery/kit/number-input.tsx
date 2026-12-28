import { NumberInput } from '@/components/kit/number-input-clean'
import { defineKit } from '../kit'
import { NumberInputExample } from '../examples/number-input'
import code from '../examples/number-input.tsx?raw'

export default defineKit({
  slug: 'number-input',
  name: 'NumberInput',
  title: '数字输入框',
  summary: '用加减按钮、方向键或直接输入来调整一个数字，支持范围、步长、单位和格式。',
  thumb: () => <NumberInput label="单次预算" prefix="¥" locale="zh-CN" min={0} step={5} defaultValue={25} />,
  render: () => <NumberInputExample />,
  code,
})
