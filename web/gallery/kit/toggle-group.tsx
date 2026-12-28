import { defineKit } from '../kit'
import { ToggleGroupExample } from '../examples/toggle-group'
import code from '../examples/toggle-group.tsx?raw'

export default defineKit({
  slug: 'toggle-group',
  name: 'ToggleGroup',
  title: '切换按钮组',
  summary: '一排可以按下的按钮，能同时选中多个，也能只选一个并再次点击取消。',
  render: () => <ToggleGroupExample />,
  code,
})
