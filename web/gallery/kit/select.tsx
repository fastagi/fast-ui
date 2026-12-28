import { Select } from '@/components/kit/select-clean'
import { defineKit } from '../kit'
import { SelectExample, agents } from '../examples/select'
import code from '../examples/select.tsx?raw'

export default defineKit({
  slug: 'select',
  name: 'Select',
  title: '下拉选择',
  summary: '从列表里选一项，选项可以带图标和说明，支持键盘、首字母定位和错误提示。',
  thumb: () => <Select label="任务类型" options={agents} defaultValue="fix" />,
  render: () => <SelectExample />,
  code,
})
